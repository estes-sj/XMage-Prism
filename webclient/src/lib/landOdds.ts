/** The chance, in whole percent, of at least `want` lands among the first `seen` cards of a shuffled deck. */
export function landOdds(deck: number, lands: number, seen: number, want: number): number {
  let miss = 0
  for (let k = 0; k < want; k++) {
    // drawing exactly k lands: the cards one after another, times the orders they can come in
    let p = 1
    for (let i = 0; i < seen; i++) p *= Math.max(0, i < k ? lands - i : deck - lands - (i - k)) / (deck - i)
    for (let i = 0; i < k; i++) p *= (seen - i) / (i + 1)
    miss += p
  }
  return Math.round(100 * (1 - miss))
}
