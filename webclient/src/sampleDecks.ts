export interface SampleDeck {
  name: string
  text: string
}

export const SAMPLE_DECKS: SampleDeck[] = [
  {
    name: 'Mono red burn (60)',
    text: [
      '24 Mountain',
      '4 Lightning Bolt',
      '4 Goblin Guide',
      '4 Monastery Swiftspear',
      '4 Burst Lightning',
      '4 Lava Spike',
      '4 Rift Bolt',
      '4 Chain Lightning',
      '4 Searing Spear',
      '4 Skewer the Critics',
    ].join('\n'),
  },
]
