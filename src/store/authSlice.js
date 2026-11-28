import { createSlice } from '@reduxjs/toolkit';
import { makeThunk, get, post } from './thunk';

const load = () => {
  try { return JSON.parse(localStorage.getItem('br_user')); } catch { return null; }
};

export const sendOtp = makeThunk('auth/sendOtp', (phone) => post('/auth/otp', { phone }));
export const verifyOtp = makeThunk('auth/verifyOtp', (body) => post('/auth/verify', body));
export const adminLogin = makeThunk('auth/adminLogin', (body) => post('/auth/admin-login', body));
export const fetchMe = makeThunk('auth/me', () => get('/auth/me'));

const persist = (state, { token, user }) => {
  state.token = token;
  state.user = user;
  localStorage.setItem('br_token', token);
  localStorage.setItem('br_user', JSON.stringify(user));
};

const slice = createSlice({
  name: 'auth',
  initialState: { user: load(), token: localStorage.getItem('br_token'), loading: false, error: null, devOtp: null, otpSent: false },
  reducers: {
    logout(state) {
      state.user = null; state.token = null; state.otpSent = false;
      localStorage.removeItem('br_token'); localStorage.removeItem('br_user');
    },
    clearAuthError(state) { state.error = null; },
    resetOtp(state) { state.otpSent = false; state.devOtp = null; },
  },
  extraReducers: (b) => {
    b.addCase(sendOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(sendOtp.fulfilled, (s, a) => { s.loading = false; s.otpSent = true; s.devOtp = a.payload.devOtp || null; })
      .addCase(sendOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(verifyOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(verifyOtp.fulfilled, (s, a) => { s.loading = false; s.otpSent = false; persist(s, a.payload); })
      .addCase(verifyOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(adminLogin.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(adminLogin.fulfilled, (s, a) => { s.loading = false; persist(s, a.payload); })
      .addCase(adminLogin.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload.user; localStorage.setItem('br_user', JSON.stringify(a.payload.user)); })
      .addCase(fetchMe.rejected, (s) => {
        s.user = null; s.token = null;
        localStorage.removeItem('br_token'); localStorage.removeItem('br_user');
      });
  },
});

export const { logout, clearAuthError, resetOtp } = slice.actions;
export default slice.reducer;
