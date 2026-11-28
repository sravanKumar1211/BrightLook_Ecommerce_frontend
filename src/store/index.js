import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import cart, { persistCart } from './cartSlice';
import data from './dataSlice';
import ui from './uiSlice';

export const store = configureStore({ reducer: { auth, cart, data, ui } });

store.subscribe(() => persistCart(store.getState().cart));
