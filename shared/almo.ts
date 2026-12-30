import type { Exercise } from './types.ts'

/** What Almo writes in its notebook after each lesson. */
export const learned: Record<string, string> = {
  'basics-1': 'Sounding sure is not the same as being right. I took that personally.',
  'basics-2': 'I can be great at one thing and awful at the thing next to it.',
  'basics-3': 'I can take over some tasks. That does not make me you.',
  'asking-1': 'I am not a mind reader. Tell me who it is for.',
  'asking-2': 'Show me an example. "Make it pop" makes me panic.',
  'asking-3': 'Small steps. And I should not be told secrets.',
  'checking-1': 'Nobody said there would be lunch. I just added lunch.',
  'checking-2': 'I picked up some unfair habits. Please test me for them.',
  'checking-3': '"The AI said so" is not a reason. Even when I said so.',
  'automation-taster': 'Watch how people work before you automate it.',
  'automation-pro': 'Do not let me pay invoices on my own.',
  'quality-taster': '95 out of 100 depends on what the other 5 were.',
  'quality-pro': 'I should not be the only one marking my homework.',
  'coach-taster': 'People learn from someone who notices them.',
  'coach-pro': 'If nobody uses the tool, ask why. Do not repeat the slides.',
  'creative-taster': 'I make the average poster. You find the true detail.',
  'creative-pro': 'I can make a hundred. You know which one.',
  'risk-taster': 'If you would rather people did not know, stop.',
  'risk-pro': 'Help people first. Then find out what I did.',
  'field-taster': 'It was snow. I said sensor. It was snow.',
  'field-pro': 'If you smell gas, do not ask me. Leave.',
}

export const gear: Record<string, string> = {
  automation: 'Headphones', quality: 'Magnifier', coach: 'Coach cap', creative: 'Beret', risk: 'Smart tie', field: 'Hard hat',
}

const ranks: [number, string][] = [[11, 'Teammate'], [6, 'Assistant'], [3, 'Helper'], [0, 'Trainee']]
export const rank = (done: number) => {
  const i = ranks.findIndex(([n]) => done >= n)
  return { name: ranks[i][1], level: ranks.length - 1 - i, next: i > 0 ? ranks[i - 1][0] - done : 0 }
}

/** Almo gets a little better as you teach it, but never good enough to trust blindly. */
export const chanceRight = (done: number) => Math.min(0.15 + done * 0.025, 0.4)

/** Almo's opinion. `pick` and `bucket` say what it chose. Spot questions leave it stumped. */
export interface Tip { lead: string; text: string; right: boolean; pick: number; bucket?: 0 | 1 }

const leads = ['I am 100% sure:', 'Easy one:', 'Trust me:', 'No need to check:', 'Obviously:']

export function tipFor(ex: Exercise, chance: number, rnd: () => number = Math.random): Tip | null {
  const int = (n: number) => Math.floor(rnd() * n)
  const right = rnd() < chance
  const lead = leads[int(leads.length)]
  if (ex.type === 'choice') {
    const pick = right ? 0 : 1 + int(ex.options.length - 1)
    return { lead, text: ex.options[pick], right, pick }
  }
  if (ex.type === 'order') {
    const pick = right ? 0 : 1 + int(ex.items.length - 1)
    return { lead: 'I would start here:', text: ex.items[pick], right, pick }
  }
  if (ex.type === 'sort') {
    const pick = int(ex.items.length)
    const [item, answer] = ex.items[pick]
    const bucket = (right ? answer : 1 - answer) as 0 | 1
    return { lead, text: `"${item}" goes under "${ex.buckets[bucket]}"`, right, pick, bucket }
  }
  return null
}
