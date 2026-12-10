import type { WishlistType } from '@/types/WishlistType';

// Hostile data for ?uiState=worst (development only).
export const WORST_BUDGET = 1234567.89;
export const WORST_WISHLIST: WishlistType[] = [
  { id: 'w1', itemName: 'Christopher Alexander Montgomery-Wellington III limited edition signed collector box set with every expansion ever released', itemDescription: 'Supercalifragilisticexpialidociousandthensomemorewordswithnospacesatallanywhere', itemLink: 'https://example.com/a/very/long/path/that/keeps/going/and/going/without/stopping/anywhere/at/all', priority: 5, targetAmount: 999999.99, currentAmount: 0 },
  { id: 'w2', itemName: 'X', itemDescription: '', itemLink: '', priority: 1, targetAmount: 0.01, currentAmount: 0 },
  { id: 'w3', itemName: '王秀英的生日礼物 🎁', itemDescription: 'عائشة — هدية عيد ميلاد', itemLink: '', priority: 3, targetAmount: 1234567, currentAmount: 0 },
  { id: 'w4', itemName: 'Concert tickets 🎶🎶🎶', priority: 4, targetAmount: 245.5, currentAmount: 0 },
];
