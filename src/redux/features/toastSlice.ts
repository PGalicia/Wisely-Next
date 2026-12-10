import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { WishlistType } from '@/types/WishlistType';

interface ToastState {
  message: string;
  /** Item to put back when the user presses Undo (after "mark as bought"). */
  restoreItem: WishlistType | null;
  key: number;
}

const initialState: ToastState = { message: '', restoreItem: null, key: 0 };

const toast = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    showToast: (state, action: PayloadAction<{ message: string; restoreItem?: WishlistType | null }>) => {
      state.message = action.payload.message;
      state.restoreItem = action.payload.restoreItem ?? null;
      state.key += 1;
    },
    hideToast: (state) => {
      state.message = '';
      state.restoreItem = null;
    },
  },
});

export const { showToast, hideToast } = toast.actions;
export default toast.reducer;
