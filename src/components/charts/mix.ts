// The value `amount` of the way from `from` to `to`.
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
