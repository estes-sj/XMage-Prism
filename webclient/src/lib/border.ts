import type { Card } from '../protocol/messages'

/** The sets printed with a white border, by their codes here. Gold and silver borders are left as they are. */
const WHITE = new Set(['2ED', '3ED', '4ED', '5ED', '6ED', '7ED', '8ED', '9ED', 'CHR', 'REN', 'RIN', 'S99', 'S00', 'PTK', 'ATH', 'BRB', 'BTD', 'DKM', 'FBB', 'SUM', '4BB'])

export const whiteBorder = (card: Pick<Card, 'setCode' | 'token' | 'faceDown'>) => !card.token && !card.faceDown && WHITE.has(card.setCode)
