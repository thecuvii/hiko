import * as stylex from '@stylexjs/stylex'
import { ClickIcon } from '@/components/icons/click-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { DefaultDestinationIcon } from '@/components/icons/default-destination-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { space } from '@/styles/tokens.stylex'
import { LinkDestinationCard } from './link-destination-card'
import { LinkDestinationCardImage } from './link-destination-card-image'
import { LinkDestinationCardText } from './link-destination-card-text'
import { LinkNode } from './link-node'
import { LinkRoute } from './link-route'
import { LinkRouteBranch } from './link-route-branch'
import { LinkRouteBranches } from './link-route-branches'
import { LinkRouteCard } from './link-route-card'
import { LinkRouteEntry } from './link-route-entry'
import { LinkRouteShare } from './link-route-share'
import { LinkRouteStep } from './link-route-step'
import { LinkRouteTarget } from './link-route-target'
import { LinkRouteUrl } from './link-route-url'
import { sampleSocialImage } from './sample-social-image'

const destinations = [
  { key: 'ios', icon: <IosIcon />, label: 'iOS', url: 'apps.apple.com/app/example', edited: false },
  {
    key: 'jp',
    icon: <CountryIcon />,
    label: 'JP',
    value: 'Japan',
    url: 'www.example.com/ja/launch',
    edited: true,
  },
]

const shares = [
  { label: 'iOS', icon: <IosIcon />, band: 0.38, share: '38%', url: 'apps.apple.com/app/example' },
  { label: 'JP', icon: <CountryIcon />, band: 0.21, share: '21%', url: 'www.example.com/ja/launch' },
  {
    label: 'Default',
    icon: <DefaultDestinationIcon />,
    band: 0.37,
    share: '37%',
    url: 'www.example.com',
  },
]

// A route with every kind of node, a link without rules, which is a single line to its default destination's
// host, and a route whose branches carry their share of the last 7 days of clicks.
export default function LinkRoutePreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Card>
        <LinkRoute aria-label="Route">
          <LinkRouteEntry icon={<ClickIcon />}>Every click</LinkRouteEntry>
          <LinkRouteBranches>
            <LinkRouteBranch>
              <LinkRouteStep>
                <LinkNode icon={<SocialPreviewIcon />} label="Bot preview" />
                <LinkRouteTarget>
                  <LinkRouteCard>
                    <LinkDestinationCard aria-label="Social preview">
                      <LinkDestinationCardImage src={sampleSocialImage} />
                      <LinkDestinationCardText>
                        <strong>Spring launch</strong>
                      </LinkDestinationCardText>
                    </LinkDestinationCard>
                  </LinkRouteCard>
                </LinkRouteTarget>
              </LinkRouteStep>
            </LinkRouteBranch>
            <LinkRouteBranch>
              <LinkRouteStep>
                <LinkNode icon={<PasswordIcon />} label="Password">
                  required
                </LinkNode>
              </LinkRouteStep>
            </LinkRouteBranch>
            <LinkRouteBranch>
              <LinkRouteStep>
                <LinkNode icon={<ExpiryIcon />} label="Expires">
                  2026-12-31 23:59 UTC
                </LinkNode>
                <LinkRouteBranches>
                  {destinations.map((destination) => (
                    <LinkRouteBranch key={destination.key}>
                      <LinkRouteStep>
                        <LinkNode
                          icon={destination.icon}
                          label={destination.label}
                          edited={destination.edited}
                        >
                          {destination.value}
                        </LinkNode>
                        <LinkRouteTarget>
                          <LinkRouteUrl>{destination.url}</LinkRouteUrl>
                        </LinkRouteTarget>
                      </LinkRouteStep>
                    </LinkRouteBranch>
                  ))}
                  <LinkRouteBranch>
                    <LinkRouteStep>
                      <LinkNode icon={<DefaultDestinationIcon />} label="Default" aria-expanded />
                      <LinkRouteTarget>
                        <LinkRouteUrl>www.example.com</LinkRouteUrl>
                        <Badge>+ UTM</Badge>
                      </LinkRouteTarget>
                    </LinkRouteStep>
                  </LinkRouteBranch>
                </LinkRouteBranches>
              </LinkRouteStep>
            </LinkRouteBranch>
          </LinkRouteBranches>
        </LinkRoute>
      </Card>
      <Card>
        <LinkRoute aria-label="Route without rules">
          <LinkRouteEntry icon={<ClickIcon />}>Every click</LinkRouteEntry>
          <LinkRouteBranches>
            <LinkRouteBranch>
              <LinkRouteStep>
                <LinkNode icon={<DefaultDestinationIcon />} label="Default" />
                <LinkRouteTarget>
                  <LinkRouteUrl>www.example.com</LinkRouteUrl>
                </LinkRouteTarget>
              </LinkRouteStep>
            </LinkRouteBranch>
          </LinkRouteBranches>
        </LinkRoute>
      </Card>
      <Card>
        <LinkRoute aria-label="Route with click shares">
          <LinkRouteEntry icon={<ClickIcon />}>Every click</LinkRouteEntry>
          <LinkRouteBranches>
            {shares.map((branch) => (
              <LinkRouteBranch key={branch.label} band={branch.band}>
                <LinkRouteStep>
                  <LinkNode icon={branch.icon} label={branch.label} />
                  <LinkRouteShare>{branch.share}</LinkRouteShare>
                  <LinkRouteTarget band={branch.band}>
                    <LinkRouteUrl>{branch.url}</LinkRouteUrl>
                  </LinkRouteTarget>
                </LinkRouteStep>
              </LinkRouteBranch>
            ))}
          </LinkRouteBranches>
        </LinkRoute>
      </Card>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: space.xl },
})
