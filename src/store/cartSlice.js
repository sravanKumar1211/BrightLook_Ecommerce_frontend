import { createSlice } from '@reduxjs/toolkit';
import { makeThunk, post, get } from './thunk';

const KEY = 'br_cart';
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const saved = read();

export const priceCart = makeThunk('cart/price', (_, { getState }) => {
  const { cart } = getState();
  return post('/cart/price', {
    items: cart.items.map((i) => ({ variant_id: i.variant_id, qty: i.qty })),
    pincode: cart.pincode || undefined,
    coupon_code: cart.coupon || undefined,
    use_wallet: cart.useWallet,
  });
});

export const checkPincode = makeThunk('cart/pincode', (pin) => get(`/serviceability/${pin}`));

const slice = createSlice({
  name: 'cart',
  initialState: {
    items: saved.items || [], // {variant_id, qty, title, variant_title, price, mrp, image_url, handle}
    pincode: saved.pincode || '',
    service: saved.service || null,
    coupon: saved.coupon || '',
    useWallet: false,
    priced: null,
    pricing: false,
    pinError: null,
  },
  reducers: {
    addItem(state, { payload }) {
      const ex = state.items.find((i) => i.variant_id === payload.variant_id);
      if (ex) ex.qty += payload.qty || 1;
      else state.items.push({ ...payload, qty: payload.qty || 1 });
    },
    setQty(state, { payload: { variant_id, qty } }) {
      const ex = state.items.find((i) => i.variant_id === variant_id);
      if (!ex) return;
      if (qty <= 0) state.items = state.items.filter((i) => i.variant_id !== variant_id);
      else ex.qty = qty;
    },
    removeItem(state, { payload }) { state.items = state.items.filter((i) => i.variant_id !== payload); },
    clearCart(state) { state.items = []; state.coupon = ''; state.priced = null; state.useWallet = false; },
    setCoupon(state, { payload }) { state.coupon = payload; },
    setUseWallet(state, { payload }) { state.useWallet = payload; },
    setPincode(state, { payload }) { state.pincode = payload; },
  },
  extraReducers: (b) => {
    b.addCase(priceCart.pending, (s) => { s.pricing = true; })
      .addCase(priceCart.fulfilled, (s, a) => { s.pricing = false; s.priced = a.payload; })
      .addCase(priceCart.rejected, (s) => { s.pricing = false; })
      .addCase(checkPincode.pending, (s) => { s.pinError = null; })
      .addCase(checkPincode.fulfilled, (s, a) => {
        if (a.payload.serviceable) { s.service = a.payload; s.pincode = a.payload.pincode; s.pinError = null; }
        else { s.service = null; s.pinError = `Sorry, we don't deliver to ${a.payload.pincode} yet`; }
      })
      .addCase(checkPincode.rejected, (s, a) => { s.pinError = a.payload; });
  },
});

export const { addItem, setQty, removeItem, clearCart, setCoupon, setUseWallet, setPincode } = slice.actions;

export const persistCart = (state) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items: state.items, pincode: state.pincode, service: state.service, coupon: state.coupon }));
  } catch { /* ignore */ }
};

export default slice.reducer;
