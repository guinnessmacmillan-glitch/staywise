/** Light and weather for each place Almo stands. `a` leads and colours the interface; `b` is the rim light. */
export interface World { a: string; b: string; top: string; horizon: string; rock: string; drift: 'dust' | 'snow' | 'embers' }

export const worlds: Record<string, World> = {
  home: { a: '#a9c4ff', b: '#ff9fd2', top: '#05060d', horizon: '#3a4478', rock: '#34384c', drift: 'dust' },
  automation: { a: '#6ea8ff', b: '#5ff0ff', top: '#030817', horizon: '#1b4fa8', rock: '#26344f', drift: 'dust' },
  quality: { a: '#ff7d72', b: '#ffc09a', top: '#120408', horizon: '#a62f35', rock: '#4a2a30', drift: 'embers' },
  coach: { a: '#ffc04d', b: '#ff7f50', top: '#140904', horizon: '#c86f1f', rock: '#4f3826', drift: 'embers' },
  creative: { a: '#c39bff', b: '#ff7ac6', top: '#0c0519', horizon: '#7a3bb8', rock: '#3a2b52', drift: 'dust' },
  risk: { a: '#5fe0a3', b: '#d6ff8a', top: '#03100c', horizon: '#1d7a58', rock: '#24403a', drift: 'dust' },
  field: { a: '#6fdfe6', b: '#ffffff', top: '#04121c', horizon: '#4f9fb5', rock: '#3c5562', drift: 'snow' },
}
