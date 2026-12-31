import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { ApiKeyList } from './api-key-list'
import { ApiUsage } from './api-usage'
import { CreateApiKeyButton } from './create-api-key-button'
import { DomainIdList } from './domain-id-list'

export function ApiKeysPanel() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>API keys</PageHeaderTitle>
        </PageHeaderHeading>
        <PageHeaderActions>
          <CreateApiKeyButton />
        </PageHeaderActions>
      </PageHeader>
      <ApiKeyList />
      <ApiUsage />
      <DomainIdList />
    </>
  )
}
