import { createSlice } from '@reduxjs/toolkit';
import { makeThunk, get, post, put, patch, del } from './thunk';

/**
 * Generic keyed data cache used by storefront + admin pages.
 *   dispatch(fetchData({ key:'home', url:'/home', params }))  ->  state.data.home = { data, status, error }
 * Mutations: saveData / removeData / actionData (post / patch) return the server response.
 */
export const fetchData = makeThunk('data/fetch', async ({ url, params }) => get(url, params));
export const saveData = makeThunk('data/save', ({ url, body, method = 'post' }) => (method === 'put' ? put(url, body) : post(url, body)));
export const patchData = makeThunk('data/patch', ({ url, body }) => patch(url, body));
export const removeData = makeThunk('data/remove', ({ url }) => del(url));

const slice = createSlice({
  name: 'data',
  initialState: {},
  reducers: {
    invalidate(state, { payload }) { delete state[payload]; },
  },
  extraReducers: (b) => {
    b.addCase(fetchData.pending, (s, a) => {
      const k = a.meta.arg.key;
      s[k] = { ...(s[k] || {}), status: 'loading', error: null };
    })
      .addCase(fetchData.fulfilled, (s, a) => { s[a.meta.arg.key] = { data: a.payload, status: 'ok', error: null }; })
      .addCase(fetchData.rejected, (s, a) => { s[a.meta.arg.key] = { data: null, status: 'error', error: a.payload }; });
  },
});

export const { invalidate } = slice.actions;
export default slice.reducer;
