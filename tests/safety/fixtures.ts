import type { SafetyData } from '../../lib/chat/safety'

/** Made-up words only. Real phrases belong to the reviewer and never go in tests. */
export const lists: SafetyData = {
  language: 'en',
  approvedBy: null,
  approvedOn: null,
  softerSentence: null,
  level2: ['test-level-2', 'zz-fixture-phrase', "zz can't fixture", 'wanna zz-fixture-wish', 'test-level-2-gamma delta'],
  level2AboutSomeoneElse: ['test-someone-else'],
  level1: ['test-level-1-alpha'],
  expansions: { wanna: 'want to', im: 'i am' },
  spellingVariants: { fixture: ['fixtur', 'fixshure'] },
}
