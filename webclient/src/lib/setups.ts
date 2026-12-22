import type { PresetData } from './presets'

/** The last few table settings used, newest first, for the chips above Play. */
export interface Setup {
  data: PresetData
  humans: number
}

const KEY = 'xmage.setups.v1'
const MAX = 3

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/** "Commander, three computers, skill 4" */
export function setupLabel({ data, humans }: Setup): string {
  const game = data.gameType.replace('Two Player Duel', 'Duel').trim()
  const n = data.computers
  return [
    game,
    n > 0 && `${NUMBER[n] ?? n} computer${n === 1 ? '' : 's'}`,
    n > 0 && !data.each && `skill ${data.skill}`,
    humans > 0 && `${NUMBER[humans] ?? humans} open seat${humans === 1 ? '' : 's'}`,
  ]
    .filter(Boolean)
    .join(', ')
}

/** Newest first, a setting that reads the same only once. */
export const withSetup = (list: Setup[], now: Setup): Setup[] => [now, ...list.filter((s) => setupLabel(s) !== setupLabel(now))].slice(0, MAX)

export function readSetups(): Setup[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Setup[]
  } catch {
    return []
  }
}

export function keepSetup(now: Setup): Setup[] {
  const list = withSetup(readSetups(), now)
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // not remembered, fine
  }
  return list
}
