// The projected [x, y], shared by every call to spare the hot path an array per point.
const projected = new Float64Array(2)

// The Miller cylindrical projection of a longitude from the map's middle and a latitude, both in radians: x to
// the right and y up, in units of the sphere's radius. Meridians stay straight and upright, so a map with no
// edge of its own reads flat; high latitudes grow less than on Mercator. Returns one shared array, which the
// next call overwrites.
export function miller(lambda: number, phi: number) {
  projected[0] = lambda
  projected[1] = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))
  return projected
}
