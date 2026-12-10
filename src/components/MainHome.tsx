'use client'
/**
 * Imports
 */
// Apollo
import { useQuery } from '@apollo/client';

// Components
import WishlistScreen from '@/components/WishlistScreen';

// Constants
import { GET_WISHLIST_AND_BUDGET, QUERY_NAME_GET_BUDGET, QUERY_NAME_GET_ALL_WISHLIST } from '@/constants/GraphQLQueries';

// React
import { useEffect, useState } from 'react';

// Redux
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { setWishlist, setBudget, setIsOnDemo } from '@/redux/features/wishlistSlice';

// Utils
import { readUiState, type UiState } from '@/utils/uiState';

export default function MainHome() {
  const dispatch = useDispatch<AppDispatch>();
  const [forced, setForced] = useState<UiState>(null);
  const { loading, error, data, refetch } = useQuery(GET_WISHLIST_AND_BUDGET, { notifyOnNetworkStatusChange: true });

  useEffect(() => { setForced(readUiState()); dispatch(setIsOnDemo(false)); }, [dispatch]);

  useEffect(() => {
    if (data && !loading && !error) {
      dispatch(setWishlist(data[QUERY_NAME_GET_ALL_WISHLIST]));
      dispatch(setBudget(Math.max(data[QUERY_NAME_GET_BUDGET] ?? 0, 0)));
    }
  }, [data, loading, error, dispatch]);

  const status = forced === 'loading' || loading ? 'loading' : forced === 'error' || error ? 'error' : 'ready';
  return <WishlistScreen status={status} onRetry={() => { setForced(null); refetch(); }} />;
}
