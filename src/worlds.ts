/** The one colour that stands out. Everything else on screen is paper, stone, ink or a person. */
export const YELLOW = '#ffc21f'
export const INK = '#1f1d1a'

export type Hair = 'short' | 'bun' | 'curly' | 'long' | 'bob' | 'none' | 'hijab'
export type Wear = 'hardhat' | 'cap' | 'beret' | 'scarf'
export interface Look { skin: string; hair: Hair; tint: string; top: string; beard?: boolean; glasses?: boolean }

const skin = ['#f1cdb3', '#dfae88', '#bf8660', '#93603f', '#64402c']
const tint = { black: '#2a2422', brown: '#5d4335', auburn: '#80523a', sand: '#b79a72', grey: '#b5afa6', white: '#e9e5de' }
const top = { stone: '#a59c8f', slate: '#5d6167', moss: '#71776b', oat: '#d8cfc1', ink: '#3b3936', clay: '#8c7f73' }
const l = (s: number, hair: Hair, t: keyof typeof tint, c: keyof typeof top, more: Partial<Look> = {}): Look => ({ skin: skin[s], hair, tint: tint[t], top: top[c], ...more })

/** Everyone in the examples. Clothes stay neutral, so the yellow thing is always what you see first. */
export const looks: Record<string, Look> = {
  Priya: l(2, 'long', 'black', 'moss'), Marcus: l(4, 'short', 'black', 'slate', { beard: true }), Dina: l(1, 'bun', 'auburn', 'slate'),
  Rosa: l(2, 'curly', 'brown', 'oat'), Kofi: l(4, 'short', 'black', 'stone'), Marta: l(0, 'bob', 'sand', 'ink', { glasses: true }),
  Walt: l(0, 'none', 'grey', 'ink', { glasses: true }), Ines: l(1, 'bun', 'black', 'moss'), Theo: l(1, 'curly', 'brown', 'stone', { glasses: true }), Nell: l(3, 'curly', 'black', 'clay'),
  Tomás: l(2, 'short', 'brown', 'ink', { beard: true }), Dana: l(0, 'long', 'auburn', 'stone'), Lena: l(0, 'bun', 'sand', 'moss'), Sam: l(3, 'short', 'black', 'oat'),
  Imran: l(2, 'short', 'black', 'slate', { beard: true }), Grace: l(4, 'bob', 'black', 'oat'), Yusuf: l(2, 'short', 'black', 'clay', { beard: true }), Bea: l(0, 'bob', 'brown', 'slate'),
  Noor: l(2, 'hijab', 'black', 'stone'), Eli: l(1, 'curly', 'sand', 'moss'), Rosalind: l(3, 'curly', 'grey', 'slate'), Owen: l(0, 'short', 'auburn', 'stone', { beard: true }),
  Mina: l(0, 'bob', 'black', 'ink'), Jonas: l(0, 'long', 'sand', 'clay', { beard: true }), Amara: l(4, 'bun', 'black', 'oat', { glasses: true }), Viktor: l(0, 'short', 'grey', 'ink'),
  Teo: l(1, 'short', 'brown', 'moss'), Hana: l(1, 'long', 'black', 'slate'),
}

/** What people wear in a place, when the yellow thing is worn. */
export const wears: Record<string, Wear> = { labor: 'hardhat', field: 'hardhat', coach: 'cap', creative: 'beret', care: 'scarf' }
/** Who you meet when you try each job. */
export const workers: Record<string, string> = { automation: 'Yusuf', quality: 'Noor', coach: 'Rosalind', creative: 'Mina', risk: 'Amara', field: 'Teo' }
