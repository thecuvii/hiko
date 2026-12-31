import { utmFields } from './utm-fields'

const standard = utmFields.map(({ name, label }) => ({ name: `utm_${name}`, label }))

// The rows a destination's UTM parameters list as: the five standard ones first, in their usual order under
// their labels, then any other utm_ parameter in URL order under its own name. A repeated name gives a row for
// each occurrence.
export function utmRows(
  entries: readonly { name: string; value: string }[],
): { name: string; label: string; value: string }[] {
  return [
    ...standard.flatMap(({ name, label }) =>
      entries.filter((entry) => entry.name === name).map(({ value }) => ({ name, label, value })),
    ),
    ...entries
      .filter((entry) => !standard.some(({ name }) => name === entry.name))
      .map(({ name, value }) => ({ name, label: name, value })),
  ]
}
