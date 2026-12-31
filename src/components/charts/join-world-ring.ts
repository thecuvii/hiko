// A ring of [lng, lat] degree pairs from its arcs' paths, each turned to run on from the last one's end;
// ~index is an arc walked backward. A ring around a pole, as Antarctica's, ends a turn from where it
// starts; it closes along the pole.
export const joinWorldRing = (
  indices: readonly number[],
  paths: ReadonlyArray<ReadonlyArray<readonly [number, number]>>,
) => {
  const ring: Array<[number, number]> = []
  for (const index of indices) {
    const path = paths[index < 0 ? ~index : index]
    const walked = index < 0 ? [...path].reverse() : path
    const end = ring.at(-1)
    const shift = end ? 360 * Math.round((end[0] - walked[0][0]) / 360) : 0
    for (const [lng, lat] of end ? walked.slice(1) : walked) ring.push([lng + shift, lat])
  }
  const [start] = ring[0]
  const [end] = ring[ring.length - 1]
  if (Math.abs(end - start) > 180) {
    const pole = Math.sign(ring.reduce((sum, [, lat]) => sum + lat, 0)) * 90
    ring.push([end, pole], [start, pole])
  }
  return ring
}
