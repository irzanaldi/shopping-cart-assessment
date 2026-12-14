// Currency formatting in one place (New Taiwan Dollar), so every price on
// the page renders identically — e.g. 2999 -> "NT$ 2,999".
const nt = new Intl.NumberFormat('zh-TW')

export function formatNT(amount) {
  return `NT$ ${nt.format(amount)}`
}
