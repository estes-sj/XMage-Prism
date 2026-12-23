import { asteriskCensorStrategy, englishDataset, englishRecommendedTransformers, RegExpMatcher, TextCensor } from 'obscenity'

const english = englishDataset.build()
/** words of card names the list takes for swearing, from all 33,000 names (December 2026) */
const CARD_WORDS = ['bestial', 'booby trap', 'kannushi', 'obsianus', 'oceanus', 'rappelling', 'silvanus', 'trafficker', 'tyranus']
const matcher = new RegExpMatcher({ ...english, ...englishRecommendedTransformers, whitelistedTerms: [...(english.whitelistedTerms ?? []), ...CARD_WORDS] })
const censor = new TextCensor().setStrategy(asteriskCensorStrategy())

/** English swear words and slurs as asterisks, also when written like sh1t or fuuuck. */
export const cleanText = (text: string) => censor.applyTo(text, matcher.getAllMatches(text))
