export type Season = 'snow' | 'lanterns' | ''

/** What the table wears this month: snow in December, lanterns in October. */
export const seasonOf = (d = new Date()): Season => (d.getMonth() === 11 ? 'snow' : d.getMonth() === 9 ? 'lanterns' : '')
