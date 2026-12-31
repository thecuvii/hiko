import { AccountIcon } from './account-icon'
import { AddIcon } from './add-icon'
import { AddRuleIcon } from './add-rule-icon'
import { AiSparkIcon } from './ai-spark-icon'
import { AnalyticsIcon } from './analytics-icon'
import { AndroidIcon } from './android-icon'
import { ApiKeyIcon } from './api-key-icon'
import { ArchiveIcon } from './archive-icon'
import { ArrangeNodesIcon } from './arrange-nodes-icon'
import { AuditIcon } from './audit-icon'
import { BrowserIcon } from './browser-icon'
import { CertificateIcon } from './certificate-icon'
import { CheckIcon } from './check-icon'
import { ChromeIcon } from './chrome-icon'
import { ChevronDownIcon } from './chevron-down-icon'
import { ChevronLeftIcon } from './chevron-left-icon'
import { ChevronRightIcon } from './chevron-right-icon'
import { ClickIcon } from './click-icon'
import { CloseIcon } from './close-icon'
import { CloudflareZoneIcon } from './cloudflare-zone-icon'
import { CommandIcon } from './command-icon'
import { CopyIcon } from './copy-icon'
import { CountryIcon } from './country-icon'
import { CsvIcon } from './csv-icon'
import { DarkThemeIcon } from './dark-theme-icon'
import { DefaultDestinationIcon } from './default-destination-icon'
import { DefaultIcon } from './default-icon'
import { DestinationArrowIcon } from './destination-arrow-icon'
import { DeleteIcon } from './delete-icon'
import { DestinationBrokenIcon } from './destination-broken-icon'
import { DeviceIcon } from './device-icon'
import { DnsFailedIcon } from './dns-failed-icon'
import { DomainsIcon } from './domains-icon'
import { DownloadIcon } from './download-icon'
import { DuplicateIcon } from './duplicate-icon'
import { EditIcon } from './edit-icon'
import { EditedIcon } from './edited-icon'
import { ErrorIcon } from './error-icon'
import { ExampleDataIcon } from './example-data-icon'
import { ExpiringIcon } from './expiring-icon'
import { ExpiryIcon } from './expiry-icon'
import { ExternalDnsIcon } from './external-dns-icon'
import { ExternalLinkIcon } from './external-link-icon'
import { FetchedIcon } from './fetched-icon'
import { FilterIcon } from './filter-icon'
import { FitViewIcon } from './fit-view-icon'
import { GlobeIcon } from './globe-icon'
import { HomeIcon } from './home-icon'
import { ImageIcon } from './image-icon'
import { ImportIcon } from './import-icon'
import { InboxIcon } from './inbox-icon'
import { InfoIcon } from './info-icon'
import { InvitationIcon } from './invitation-icon'
import { InviteIcon } from './invite-icon'
import { InviteLinkIcon } from './invite-link-icon'
import { IosIcon } from './ios-icon'
import { LinuxIcon } from './linux-icon'
import { JsonIcon } from './json-icon'
import { LightThemeIcon } from './light-theme-icon'
import { LinkBrokenIcon } from './link-broken-icon'
import { LinksIcon } from './links-icon'
import { LocationIcon } from './location-icon'
import { MoreIcon } from './more-icon'
import { MinusIcon } from './minus-icon'
import { MoversIcon } from './movers-icon'
import { OperatingSystemIcon } from './operating-system-icon'
import { OrganizationIcon } from './organization-icon'
import { OwnershipIcon } from './ownership-icon'
import { PasswordIcon } from './password-icon'
import { PathRouteIcon } from './path-route-icon'
import { PauseIcon } from './pause-icon'
import { PendingIcon } from './pending-icon'
import { PersonIcon } from './person-icon'
import { RecheckIcon } from './recheck-icon'
import { RemoveMemberIcon } from './remove-member-icon'
import { ResendIcon } from './resend-icon'
import { RestoreIcon } from './restore-icon'
import { ResumeIcon } from './resume-icon'
import { RollKeyIcon } from './roll-key-icon'
import { RouteIcon } from './route-icon'
import { SearchIcon } from './search-icon'
import { SelectorIcon } from './selector-icon'
import { SettingsIcon } from './settings-icon'
import { SignOutIcon } from './sign-out-icon'
import { SocialPreviewIcon } from './social-preview-icon'
import { StatusIcon } from './status-icon'
import { SuccessIcon } from './success-icon'
import { SuggestCodeIcon } from './suggest-code-icon'
import { SystemThemeIcon } from './system-theme-icon'
import { TagIcon } from './tag-icon'
import { TerminalIcon } from './terminal-icon'
import { UntagIcon } from './untag-icon'
import { UtmTemplateIcon } from './utm-template-icon'
import { VisitorsIcon } from './visitors-icon'
import { WarningIcon } from './warning-icon'
import { WindowsIcon } from './windows-icon'
import * as stylex from '@stylexjs/stylex'
import { content, space, text } from '@/styles/tokens.stylex'

const icons = [
  { name: 'Account', Icon: AccountIcon, filled: false },
  { name: 'Add', Icon: AddIcon, filled: false },
  { name: 'AddRule', Icon: AddRuleIcon, filled: false },
  { name: 'AiSpark', Icon: AiSparkIcon, filled: false },
  { name: 'Analytics', Icon: AnalyticsIcon, filled: true },
  { name: 'Android', Icon: AndroidIcon, filled: false },
  { name: 'ApiKey', Icon: ApiKeyIcon, filled: false },
  { name: 'Archive', Icon: ArchiveIcon, filled: false },
  { name: 'ArrangeNodes', Icon: ArrangeNodesIcon, filled: false },
  { name: 'Audit', Icon: AuditIcon, filled: false },
  { name: 'Browser', Icon: BrowserIcon, filled: false },
  { name: 'Certificate', Icon: CertificateIcon, filled: false },
  { name: 'Check', Icon: CheckIcon, filled: false },
  { name: 'Chrome', Icon: ChromeIcon, filled: false },
  { name: 'ChevronDown', Icon: ChevronDownIcon, filled: false },
  { name: 'ChevronLeft', Icon: ChevronLeftIcon, filled: false },
  { name: 'ChevronRight', Icon: ChevronRightIcon, filled: false },
  { name: 'Click', Icon: ClickIcon, filled: false },
  { name: 'Close', Icon: CloseIcon, filled: false },
  { name: 'CloudflareZone', Icon: CloudflareZoneIcon, filled: false },
  { name: 'Command', Icon: CommandIcon, filled: false },
  { name: 'Copy', Icon: CopyIcon, filled: false },
  { name: 'Country', Icon: CountryIcon, filled: false },
  { name: 'Csv', Icon: CsvIcon, filled: false },
  { name: 'DarkTheme', Icon: DarkThemeIcon, filled: false },
  { name: 'DestinationArrow', Icon: DestinationArrowIcon, filled: false },
  { name: 'DefaultDestination', Icon: DefaultDestinationIcon, filled: false },
  { name: 'Default', Icon: DefaultIcon, filled: false },
  { name: 'Delete', Icon: DeleteIcon, filled: false },
  { name: 'DestinationBroken', Icon: DestinationBrokenIcon, filled: false },
  { name: 'Device', Icon: DeviceIcon, filled: false },
  { name: 'DnsFailed', Icon: DnsFailedIcon, filled: false },
  { name: 'Domains', Icon: DomainsIcon, filled: true },
  { name: 'Download', Icon: DownloadIcon, filled: false },
  { name: 'Duplicate', Icon: DuplicateIcon, filled: false },
  { name: 'Edit', Icon: EditIcon, filled: false },
  { name: 'Edited', Icon: EditedIcon, filled: false },
  { name: 'Error', Icon: ErrorIcon, filled: false },
  { name: 'ExampleData', Icon: ExampleDataIcon, filled: false },
  { name: 'Expiring', Icon: ExpiringIcon, filled: false },
  { name: 'Expiry', Icon: ExpiryIcon, filled: false },
  { name: 'ExternalDns', Icon: ExternalDnsIcon, filled: false },
  { name: 'ExternalLink', Icon: ExternalLinkIcon, filled: false },
  { name: 'Fetched', Icon: FetchedIcon, filled: false },
  { name: 'Filter', Icon: FilterIcon, filled: false },
  { name: 'FitView', Icon: FitViewIcon, filled: false },
  { name: 'Globe', Icon: GlobeIcon, filled: false },
  { name: 'Home', Icon: HomeIcon, filled: true },
  { name: 'Image', Icon: ImageIcon, filled: false },
  { name: 'Import', Icon: ImportIcon, filled: false },
  { name: 'Inbox', Icon: InboxIcon, filled: false },
  { name: 'Info', Icon: InfoIcon, filled: false },
  { name: 'Invitation', Icon: InvitationIcon, filled: false },
  { name: 'Invite', Icon: InviteIcon, filled: false },
  { name: 'InviteLink', Icon: InviteLinkIcon, filled: false },
  { name: 'Ios', Icon: IosIcon, filled: false },
  { name: 'Linux', Icon: LinuxIcon, filled: false },
  { name: 'Json', Icon: JsonIcon, filled: false },
  { name: 'LightTheme', Icon: LightThemeIcon, filled: false },
  { name: 'LinkBroken', Icon: LinkBrokenIcon, filled: false },
  { name: 'Links', Icon: LinksIcon, filled: true },
  { name: 'Location', Icon: LocationIcon, filled: false },
  { name: 'More', Icon: MoreIcon, filled: false },
  { name: 'Minus', Icon: MinusIcon, filled: false },
  { name: 'Movers', Icon: MoversIcon, filled: false },
  { name: 'OperatingSystem', Icon: OperatingSystemIcon, filled: false },
  { name: 'Organization', Icon: OrganizationIcon, filled: false },
  { name: 'Ownership', Icon: OwnershipIcon, filled: false },
  { name: 'Password', Icon: PasswordIcon, filled: false },
  { name: 'PathRoute', Icon: PathRouteIcon, filled: false },
  { name: 'Pause', Icon: PauseIcon, filled: false },
  { name: 'Pending', Icon: PendingIcon, filled: false },
  { name: 'Person', Icon: PersonIcon, filled: false },
  { name: 'Recheck', Icon: RecheckIcon, filled: false },
  { name: 'RemoveMember', Icon: RemoveMemberIcon, filled: false },
  { name: 'Resend', Icon: ResendIcon, filled: false },
  { name: 'Restore', Icon: RestoreIcon, filled: false },
  { name: 'Resume', Icon: ResumeIcon, filled: false },
  { name: 'RollKey', Icon: RollKeyIcon, filled: false },
  { name: 'Route', Icon: RouteIcon, filled: false },
  { name: 'Search', Icon: SearchIcon, filled: false },
  { name: 'Selector', Icon: SelectorIcon, filled: false },
  { name: 'Settings', Icon: SettingsIcon, filled: true },
  { name: 'SignOut', Icon: SignOutIcon, filled: false },
  { name: 'SocialPreview', Icon: SocialPreviewIcon, filled: false },
  { name: 'Status', Icon: StatusIcon, filled: false },
  { name: 'Success', Icon: SuccessIcon, filled: true },
  { name: 'SuggestCode', Icon: SuggestCodeIcon, filled: false },
  { name: 'SystemTheme', Icon: SystemThemeIcon, filled: false },
  { name: 'Tag', Icon: TagIcon, filled: false },
  { name: 'Terminal', Icon: TerminalIcon, filled: false },
  { name: 'Untag', Icon: UntagIcon, filled: false },
  { name: 'UtmTemplate', Icon: UtmTemplateIcon, filled: false },
  { name: 'Visitors', Icon: VisitorsIcon, filled: false },
  { name: 'Warning', Icon: WarningIcon, filled: false },
  { name: 'Windows', Icon: WindowsIcon, filled: false },
]

// Every icon at its native 18px, with the fill style beside icons that have one.
export default function IconsPreview() {
  return (
    <ul {...stylex.props(styles.grid)}>
      {icons.map(({ name, Icon, filled }) => (
        <li key={name} {...stylex.props(styles.cell)}>
          <span {...stylex.props(styles.glyphs)}>
            <Icon />
            {filled && <Icon filled />}
          </span>
          <span {...stylex.props(styles.name)}>{name}</span>
        </li>
      ))}
    </ul>
  )
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))',
    gap: space.sm,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  cell: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space.xs,
    paddingBlock: space.sm,
  },
  glyphs: { display: 'flex', gap: space.sm, color: content.primary },
  name: { fontSize: text.sm, color: content.secondary },
})
