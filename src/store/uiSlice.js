import { createSlice } from '@reduxjs/toolkit';

let id = 0;
const slice = createSlice({
  name: 'ui',
  initialState: { toasts: [], pinModal: false, cartDrawer: false },
  reducers: {
    toast: {
      reducer(state, { payload }) { state.toasts.push(payload); },
      prepare(message, type = 'info') { return { payload: { id: ++id, message, type } }; },
    },
    dismissToast(state, { payload }) { state.toasts = state.toasts.filter((t) => t.id !== payload); },
    openPin(state, { payload }) { state.pinModal = payload !== false; },
  },
});

export const { toast, dismissToast, openPin } = slice.actions;
export default slice.reducer;
