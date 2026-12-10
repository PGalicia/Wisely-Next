import type { OptionType } from '@/types/OptionType';

export const DEFAULT_PRIORITY = 3;

export const PRIORITY_OPTIONS: OptionType[] = [
  { label: 'Low', value: 1 },
  { label: 'Moderately low', value: 2 },
  { label: 'Medium', value: 3 },
  { label: 'Moderately high', value: 4 },
  { label: 'High', value: 5 },
];

// Each level gets its own colour; green is kept for "fully funded".
export const PRIORITY_COLORS: Record<number, string> = {
  1: '#E2E8F0',
  2: '#BFE3FF',
  3: '#F6BB54',
  4: '#FFC2C2',
  5: '#FF8A8A',
};

export function priorityLabel(priority = DEFAULT_PRIORITY): string {
  return PRIORITY_OPTIONS.find(o => o.value === priority)?.label ?? 'Medium';
}
