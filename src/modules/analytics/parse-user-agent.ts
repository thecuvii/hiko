import { UAParser } from 'ua-parser-js'
import { isAIAssistant, isAICrawler } from 'ua-parser-js/bot-detection'
import { isbot } from 'isbot'
import { Bots } from 'ua-parser-js/extensions'

// Link unfurlers fetch a short link to render a preview; nobody has clicked yet.
// Bare app agents are previews, but app names appended to browser UAs are human navigation.
const previews =
  /slackbot|twitterbot|facebookexternalhit|facebookcatalog|linkedinbot|discordbot|telegrambot|skypeuripreview|redditbot|pinterestbot|embedly|vkshare|iframely|line-poker|google-pagerenderer|snap url preview|bluesky cardyb|\(mastodon\/|^(?:whatsapp|pinterest|mastodon|bluesky|snapchat|viber)(?:\/|\s|$)/i

// Coarse, non-identifying traits of the client that followed a link.
export function parseUserAgent(userAgent: string) {
  const client = new UAParser(userAgent, Bots).getResult()
  const traffic = !userAgent.trim()
    ? 'bot'
    : isAICrawler(client)
      ? 'ai-crawler'
      : isAIAssistant(client)
        ? 'ai-assistant'
        : previews.test(userAgent)
          ? 'preview'
          : isbot(userAgent)
            ? 'bot'
            : 'human'
  const device =
    client.device.type === 'smarttv'
      ? 'tv'
      : client.device.type === 'mobile' || client.device.type === 'tablet'
        ? client.device.type
        : userAgent.trim()
          ? 'desktop'
          : 'unknown'
  return {
    traffic,
    device,
    browser: client.browser.name ?? 'Other',
    os: client.os.name ?? 'Other',
  }
}
