'use client'
/**
 * Imports
 */
// Components
import WishlistScreen from '@/components/WishlistScreen';

// Constants
import { WORST_BUDGET, WORST_WISHLIST } from '@/constants/worstCaseWishlist';

// React
import { useEffect, useState } from 'react';

// Redux
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { setWishlistAndAdjustCurrentAmount, setBudget, setIsOnDemo } from '@/redux/features/wishlistSlice';

// Types
import type { WishlistType } from '@/types/WishlistType';

// Utils
import { readUiState, type UiState } from '@/utils/uiState';

const DEFAULT_WISHLIST: WishlistType[] = [
  { id: 'demo-1', itemName: 'Multi purpose cake scraper', itemDescription: '', itemLink: 'https://www.target.com/p/oxo-stainless-steel-multi-purpose-scraper-and-chopper/-/A-76341863', priority: 5, targetAmount: 11.99, currentAmount: 0 },
  { id: 'demo-2', itemName: 'Macbook Air 13"', itemDescription: 'Color: Midnight | Size: 256GB', itemLink: 'https://www.apple.com/shop/buy-mac/macbook-air', priority: 4, targetAmount: 1099, currentAmount: 0 },
  { id: 'demo-3', itemName: 'Charizard 151 Pokemon card', itemDescription: '', itemLink: 'https://www.tcgplayer.com/product/517045', priority: 3, targetAmount: 99.99, currentAmount: 0 },
  { id: 'demo-4', itemName: 'Dune: Imperium board game', itemDescription: 'Buy at local board game shop', itemLink: '', priority: 3, targetAmount: 59.99, currentAmount: 0 },
  { id: 'demo-5', itemName: 'Black Myth Wukong', itemDescription: 'Need to wait for a sale', itemLink: 'https://store.steampowered.com/app/2358720/Black_Myth_Wukong/', priority: 1, targetAmount: 59.99, currentAmount: 0 },
];

export default function DemoPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [uiState, setUiState] = useState<UiState | 'init'>('init');

  useEffect(() => {
    const forced = readUiState();
    dispatch(setIsOnDemo(true));
    dispatch(setBudget(forced === 'worst' ? WORST_BUDGET : 100));
    dispatch(setWishlistAndAdjustCurrentAmount(forced === 'empty' ? [] : forced === 'worst' ? WORST_WISHLIST : DEFAULT_WISHLIST));
    setUiState(forced);
  }, [dispatch]);

  const status = uiState === 'init' || uiState === 'loading' ? 'loading' : uiState === 'error' ? 'error' : 'ready';
  return <WishlistScreen status={status} onRetry={() => setUiState(null)} />;
}
