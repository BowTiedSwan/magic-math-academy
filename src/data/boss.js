export const BOSS_PROBLEMS = [
  {
    id: 'b1',
    fields: [
      { key: 'boss.b1.field1', answer: 1325 },
      { key: 'boss.b1.field2', answer: 325 },
      { key: 'boss.b1.field3', answer: 263 },
      { key: 'boss.b1.field4', answer: 412 }
    ],
    model: { type: 'text' }
  },
  {
    id: 'b2',
    fields: [
      { key: 'boss.b2.field1', answer: 54 },
      { key: 'boss.b2.field2', answer: 694 }
    ],
    model: { type: 'text' }
  },
  {
    id: 'b3',
    fields: [
      { key: 'boss.b3.field1', answer: 116 }
    ],
    model: {
      type: 'chain',
      mode: 'backward',
      startLabelKey: 'games.potion.mysteryStart',
      endLabelKey: 'games.potion.knownEnd',
      steps: [
        { forwardKey: 'games.potion.chip.minus20', inverseKey: 'games.potion.chip.plus20' },
        { forwardKey: 'games.potion.chip.divide2', inverseKey: 'games.potion.chip.times2' },
        { forwardKey: 'games.potion.chip.plus3', inverseKey: 'games.potion.chip.minus3' }
      ]
    }
  },
  {
    id: 'b4',
    fields: [
      { key: 'boss.b4.field1', answer: 6 },
      { key: 'boss.b4.field2', answer: 126 },
      { key: 'boss.b4.field3', answer: 252 },
      { key: 'boss.b4.field4', answer: 378 }
    ],
    model: { type: 'bar' }
  },
  {
    id: 'b5',
    fields: [
      { key: 'boss.b5.field1', aliases: ['cat', 'cats', 'котарак', 'котараци', '🐈', '🐈‍⬛'] },
      { key: 'boss.b5.field2', aliases: ['cat', 'cats', 'котарак', 'котараци', '🐈', '🐈‍⬛'] },
      { key: 'boss.b5.field3', aliases: ['cat', 'cats', 'котарак', 'котараци', '🐈', '🐈‍⬛'] }
    ],
    model: { type: 'pattern', pattern: ['bat', 'cat', 'bat', 'cat', 'bat', 'cat'] }
  },
  {
    id: 'b6',
    fields: [
      { key: 'boss.b6.field1', answer: 50 },
      { key: 'boss.b6.field2', answer: 145 }
    ],
    model: { type: 'text' }
  },
  {
    id: 'b7',
    fields: [
      { key: 'boss.b7.field1', answer: 180 },
      { key: 'boss.b7.field2', answer: 240 }
    ],
    model: { type: 'text' }
  },
  {
    id: 'b8',
    fields: [
      { key: 'boss.b8.field1', answer: 48 },
      { key: 'boss.b8.field2', answer: 6 }
    ],
    model: { type: 'text' }
  },
  {
    id: 'b9',
    fields: [
      { key: 'boss.b9.field1', answer: 12 },
      { key: 'boss.b9.field2', answer: 12 },
      { key: 'boss.b9.field3', answer: 24 },
      { key: 'boss.b9.field4', answer: 36 }
    ],
    model: { type: 'bar' }
  },
  {
    id: 'b10',
    fields: [
      { key: 'boss.b10.field1', answer: 185 },
      { key: 'boss.b10.field2', answer: 370 },
      { key: 'boss.b10.field3', answer: 630 }
    ],
    model: { type: 'text' }
  }
];
