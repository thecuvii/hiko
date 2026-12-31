import * as stylex from '@stylexjs/stylex'
import { DomainImpact } from './domain-impact'
import { DomainImpactFigure } from './domain-impact-figure'
import { DomainImpactRow } from './domain-impact-row'
import { DomainImpactTitle } from './domain-impact-title'

// What deleting a busy domain breaks, at the width it has in the delete dialog.
export default function DomainImpactPreview() {
  return (
    <div {...stylex.props(styles.dialogWidth)}>
      <DomainImpact>
        <DomainImpactTitle>Impact, last 7 days</DomainImpactTitle>
        <DomainImpactRow>
          <span>48 links stop redirecting</span>
          <DomainImpactFigure>1.1K clicks/day go here</DomainImpactFigure>
        </DomainImpactRow>
        <DomainImpactRow quiet>
          Top: go.example.com/launch 320 clicks/day · go.example.com/docs 120 clicks/day · go.example.com/jobs
          40 clicks/day
        </DomainImpactRow>
        <DomainImpactRow quiet>Printed QR codes that point to these links will break.</DomainImpactRow>
        <DomainImpactRow quiet>
          Its 48 links are deleted with it. To keep them, move them to another domain first.
        </DomainImpactRow>
      </DomainImpact>
    </div>
  )
}

const styles = stylex.create({
  // The delete dialog's content width.
  dialogWidth: { maxWidth: 412 },
})
