import { describe, expect, it } from 'vitest'
import { analyticsSearch } from '@/modules/analytics/analytics-search'
import { analyticsWhere } from '@/modules/analytics/analytics-where.server'
import { analyticsWindow } from '@/modules/analytics/analytics-window'
import { analyticsDateBounds } from '@/modules/analytics/analytics-date-bounds'
import { analyticsRetention } from '@/modules/analytics/analytics-retention'
import { visitorExpression } from '@/modules/analytics/analytics-engine.server'
import { bucketLabel } from '@/modules/analytics/bucket-label'
import { fillSeries } from '@/modules/analytics/fill-series'
import { parseUserAgent } from '@/modules/analytics/parse-user-agent'
import { referrerHost } from '@/modules/analytics/referrer-host'
import { visitorKey } from '@/modules/analytics/visitor-key.server'

const iphone =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const windowsEdge =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0'
const androidTablet =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

describe('click recording', () => {
  it('classifies clients without keeping the user agent', () => {
    expect(parseUserAgent(iphone)).toEqual({
      traffic: 'human',
      device: 'mobile',
      browser: 'Mobile Safari',
      os: 'iOS',
    })
    expect(parseUserAgent(windowsEdge)).toEqual({
      traffic: 'human',
      device: 'desktop',
      browser: 'Edge',
      os: 'Windows',
    })
    expect(parseUserAgent(androidTablet)).toMatchObject({
      device: 'tablet',
      browser: 'Chrome',
      os: 'Android',
    })
    expect(parseUserAgent('Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)').traffic).toBe(
      'preview',
    )
    expect(parseUserAgent('facebookexternalhit/1.1').traffic).toBe('preview')
    expect(parseUserAgent(`${iphone} WhatsApp/2.0`).traffic).toBe('human')
    expect(parseUserAgent(`${iphone} Pinterest/12.0`).traffic).toBe('human')
    expect(parseUserAgent(`${iphone} Snapchat/13.0`).traffic).toBe('human')
    expect(parseUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)').traffic).toBe('bot')
    expect(parseUserAgent('curl/8.7.1').traffic).toBe('bot')
    expect(parseUserAgent('UptimeRobot/2.0').traffic).toBe('bot')
    expect(parseUserAgent('')).toMatchObject({ traffic: 'bot', device: 'unknown' })
  })
  it('does not count a recognized headless browser as a human click', () => {
    expect(
      parseUserAgent(windowsEdge.replace(/Chrome\//, 'HeadlessChrome/').replace(/ Edg\/.*$/, '')),
    ).toEqual({ traffic: 'bot', device: 'desktop', browser: 'Chrome Headless', os: 'Windows' })
  })
  it.each([
    'http.rb/5.1.1 (Mastodon/4.2.0; +https://mastodon.social/)',
    'Mozilla/5.0 (compatible; Bluesky Cardyb/1.1; +mailto:support@bsky.app)',
    'Mozilla/5.0 (compatible; Snap URL Preview Service; bot; snapchat; https://developers.snap.com/robots)',
    'WhatsApp/2.23.20.0',
    'Pinterest/0.2 (+https://www.pinterest.com/bot.html)',
    'Viber/1.0',
  ])('treats the link unfurler %s as a preview', (ua) => {
    expect(parseUserAgent(ua).traffic).toBe('preview')
  })
  it.each([
    'Pingdom.com_bot_version_1.4_(http://www.pingdom.com/)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 (compatible; StatusCake)',
    'Mozilla/5.0 (Unknown; Linux x86_64) AppleWebKit/538.1 (KHTML, like Gecko) PhantomJS/2.1.1 Safari/538.1',
    'AcmeSpider/2.0',
    'SomeCustomCrawler/1.0',
    'UnknownBot/3.1',
  ])('counts the unlisted automation %s as a bot', (ua) => {
    expect(parseUserAgent(ua).traffic).toBe('bot')
  })
  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/500.0.0.0;FBBV/1;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.5;FBSS/3;FBCR/;FBID/phone;FBLC/en_US;FBOP/5]',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0 (iPhone15,2; iOS 18_5; en_US)',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50(0x1800322a) NetType/WIFI Language/zh_CN',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Line/14.0.0',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Snapchat/13.50.0.43 (like Safari/8618.1.15.10.15, panda)',
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 Viber/24.0',
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 Bluesky/1.100',
  ])('counts the in-app browser %s as a human click', (ua) => {
    expect(parseUserAgent(ua).traffic).toBe('human')
  })
  it('uses the coarse TV category for a recognized smart TV', () => {
    expect(
      parseUserAgent(
        'Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/2.2 TV Safari/537.36',
      ),
    ).toEqual({ traffic: 'human', device: 'tv', browser: 'Samsung Internet', os: 'Tizen' })
  })
  it.each([
    ['GPTBot/1.0', 'GPTBot', 'ai-crawler'],
    ['OAI-SearchBot/1.0', 'OAI-SearchBot', 'ai-crawler'],
    ['ClaudeBot/1.0', 'ClaudeBot', 'ai-crawler'],
    ['Claude-SearchBot/1.0', 'Claude-SearchBot', 'ai-crawler'],
    ['PerplexityBot/1.0', 'PerplexityBot', 'ai-crawler'],
    ['Applebot/0.1', 'Applebot', 'ai-crawler'],
    ['ChatGPT-User/1.0', 'ChatGPT-User', 'ai-assistant'],
    ['Claude-User/1.0', 'Claude-User', 'ai-assistant'],
    ['Perplexity-User/1.0', 'Perplexity-User', 'ai-assistant'],
    [
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ChatGPT-User/1.0; +https://openai.com/bot)',
      'ChatGPT-User',
      'ai-assistant',
    ],
  ])('distinguishes the declared AI client %s without retaining its UA', (ua, browser, traffic) => {
    expect(parseUserAgent(ua)).toEqual({ traffic, browser, device: 'desktop', os: 'Other' })
  })
  it('keeps only the referring site', () => {
    expect(referrerHost('https://www.News.example.com/story?id=1')).toBe('news.example.com')
    expect(referrerHost('android-app://com.google.android.gm/')).toBe('com.google.android.gm')
    expect(referrerHost('')).toBe('(direct)')
    expect(referrerHost('javascript:alert(1)')).toBe('(direct)')
  })
  it('uses stable organization-scoped HMAC and never synthesizes a missing visitor', async () => {
    const a = await visitorKey('secret', 'a', '192.0.2.1')
    expect(a).toMatch(/^[a-f0-9]{64}$/)
    expect(await visitorKey('secret', 'a', '192.0.2.1')).toBe(a)
    expect(await visitorKey('secret', 'b', '192.0.2.1')).not.toBe(a)
    expect(await visitorKey('secret', 'a', '')).toBe('')
  })
})

describe('analytics windows', () => {
  const now = Date.UTC(2026, 8, 29, 12, 30)
  it('turns custom days into local midnights and caps them at now', () => {
    const window = analyticsWindow(
      { range: 'custom', from: '2026-09-01', to: '2026-09-29', tz: 'Asia/Kolkata' },
      now,
    )
    expect(window?.start).toBe(Date.UTC(2026, 7, 31, 18, 30))
    expect(window?.end).toBe(now)
    // The day clocks go forward is 23 hours long.
    const spring = analyticsWindow(
      { range: 'custom', from: '2026-03-29', to: '2026-03-29', tz: 'Europe/Berlin' },
      Date.UTC(2026, 4, 1),
    )
    expect(spring?.start).toBe(Date.UTC(2026, 2, 28, 23))
    expect(spring?.end).toBe(Date.UTC(2026, 2, 29, 22))
  })
  it('only compares a complete previous period within the reporting window', () => {
    expect(
      analyticsWindow({ range: 'custom', from: '2026-07-02', to: '2026-07-03', tz: 'UTC' }, now)?.previous,
    ).toBeNull()
    expect(
      analyticsWindow(
        { range: 'custom', from: '2026-08-15', to: '2026-09-28', tz: 'UTC' },
        Date.UTC(2026, 8, 29),
      )?.previous,
    ).toBe(Date.UTC(2026, 6, 1))
  })
  it.each(['UTC', 'Asia/Kolkata', 'Europe/Berlin', 'America/New_York'])(
    'makes the custom picker and server agree at the retention boundary in %s',
    (tz) => {
      // Includes cases where the cutoff falls on a midnight or across a daylight-saving change.
      for (const instant of [now, Date.UTC(2026, 8, 29), Date.UTC(2026, 4, 1, 22, 30)]) {
        const { min, max } = analyticsDateBounds(instant, tz)
        const accepted = analyticsWindow({ range: 'custom', from: min, to: max, tz }, instant)
        expect(accepted).not.toBeNull()
        expect(accepted!.start).toBeGreaterThanOrEqual(instant - analyticsRetention)
        const precedingDay = new Date(`${min}T00:00:00Z`)
        precedingDay.setUTCDate(precedingDay.getUTCDate() - 1)
        expect(
          analyticsWindow(
            { range: 'custom', from: precedingDay.toISOString().slice(0, 10), to: max, tz },
            instant,
          ),
        ).toBeNull()
      }
    },
  )
  it('rejects unknown time zones and ranges beyond retention', () => {
    expect(analyticsWindow({ range: '7d', tz: 'Nowhere/City' }, now)).toBeNull()
    expect(
      analyticsWindow({ range: 'custom', from: '2026-01-01', to: '2026-01-02', tz: 'UTC' }, now),
    ).toBeNull()
    expect(
      analyticsWindow({ range: 'custom', from: '2026-09-10', to: '2026-09-01', tz: 'UTC' }, now),
    ).toBeNull()
    expect(
      analyticsWindow({ range: 'custom', from: '2026-09-01', to: '2026-09-31', tz: 'UTC' }, now),
    ).toBeNull()
    expect(
      analyticsWindow({ range: 'custom', from: '2026-06-30', to: '2026-09-29', tz: 'UTC' }, now),
    ).toBeNull()
  })
  it('fills every local bucket, including across an offset change', () => {
    const start = Date.UTC(2026, 9, 24, 22)
    const end = Date.UTC(2026, 9, 26, 12)
    const series = fillSeries(
      [{ bucket: '2026-10-25', visits: 3, visitors: 2 }],
      { start, end, bucket: 'day' },
      'Europe/Berlin',
    )
    expect(series.map((row) => row.bucket)).toEqual(['2026-10-25', '2026-10-26'])
    expect(series[0].visits).toBe(3)
    const hours = fillSeries([], { start: now - 86_400_000, end: now, bucket: 'hour' }, 'UTC')
    expect(hours).toHaveLength(25)
    expect(hours.at(-1)?.bucket).toBe('2026-09-29 12:00')
    expect(bucketLabel('2026-09-29 12:00', 'hour', 'long')).toBe('Tue, Sep 29, 12:00–13:00')
    const offset = fillSeries(
      [],
      { start: Date.UTC(2026, 8, 29, 10, 20), end: Date.UTC(2026, 8, 29, 13, 5), bucket: 'hour' },
      'Asia/Kolkata',
    )
    expect(offset.map((row) => row.bucket)).toEqual([
      '2026-09-29 15:00',
      '2026-09-29 16:00',
      '2026-09-29 17:00',
      '2026-09-29 18:00',
    ])
    expect(bucketLabel('2026-09-29', 'day', 'short')).toBe('Sep 29')
  })
})

describe('analytics queries', () => {
  it('always scopes SQL to an organization, escapes values and never weights distinct visitors', () => {
    const where = analyticsWhere("org'one", { range: '7d', tz: 'UTC', linkId: "x' OR 1=1 --", country: 'DE' })
    expect(where).toContain("index1 = 'org''one'")
    expect(where).toContain("blob3 = 'x'' OR 1=1 --'")
    expect(where).toContain("blob5 = 'DE'")
    expect(visitorExpression).toContain('COUNT(DISTINCT blob4)')
    expect(visitorExpression).not.toContain('_sample_interval')
  })
  it('reads a view from the URL and drops malformed values', () => {
    expect(analyticsSearch({ range: 'custom', from: '2026-09-01' })).toMatchObject({
      range: '7d',
      from: undefined,
    })
    expect(analyticsSearch({ range: '30d', country: 'DE', os: 5, extra: 'x' })).toEqual({
      range: '30d',
      from: undefined,
      to: undefined,
      domainId: undefined,
      linkId: undefined,
      referrer: undefined,
      country: 'DE',
      device: undefined,
      browser: undefined,
      os: undefined,
      bots: undefined,
    })
    expect(analyticsSearch({ bots: true }).bots).toBe(true)
    expect(analyticsSearch({ bots: 'yes' }).bots).toBeUndefined()
  })
})
