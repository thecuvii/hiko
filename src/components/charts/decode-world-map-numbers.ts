// The digits of the encoded numbers, five bits each: the lower half ends a number, the upper half marks that
// more digits follow.
const digits = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
// Each digit's value by its character code.
const values = new Int8Array(128)
for (let index = 0; index < digits.length; index++) values[digits.charCodeAt(index)] = index

// Whole numbers from text that writes each as its step from the number `stride` places before, the first
// `stride` from zero. A step is zigzagged to be positive, odd for negative, and written lowest digit first.
export const decodeWorldMapNumbers = (text: string, stride: number) => {
  const numbers: number[] = []
  let value = 0
  let shift = 0
  for (let index = 0; index < text.length; index++) {
    const bits = values[text.charCodeAt(index)]
    value |= (bits & 31) << shift
    shift += 5
    if (bits >= 32) continue
    const step = value & 1 ? -(value + 1) / 2 : value / 2
    numbers.push((numbers[numbers.length - stride] ?? 0) + step)
    value = 0
    shift = 0
  }
  return numbers
}
