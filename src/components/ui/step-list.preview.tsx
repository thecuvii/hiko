import { Card } from './card'
import { Code } from './code'
import { Step } from './step'
import { StepContent } from './step-content'
import { StepDescription } from './step-description'
import { StepList } from './step-list'
import { StepTitle } from './step-title'

export default function StepListPreview() {
  return (
    <Card>
      <StepList aria-label="Setup steps">
        <Step index={1} status="done">
          <StepTitle>Connect a domain</StepTitle>
        </Step>
        <Step index={2} status="current">
          <StepTitle>Verify it</StepTitle>
          <StepDescription>Add the DNS record at your provider.</StepDescription>
          <StepContent>
            <Code>CNAME go.example.com → links.example.net</Code>
          </StepContent>
        </Step>
        <Step index={3} status="pending">
          <StepTitle>Create your first link</StepTitle>
          <StepDescription>Use New link to shorten a URL on your domain.</StepDescription>
        </Step>
      </StepList>
    </Card>
  )
}
