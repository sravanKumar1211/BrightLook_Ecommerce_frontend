import { createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../api/client';

/** createAsyncThunk wrapper that rejects with a readable message. */
export const makeThunk = (type, fn) =>
  createAsyncThunk(type, async (arg, { rejectWithValue, getState, dispatch }) => {
    try {
      return await fn(arg, { getState, dispatch });
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  });

export const get = async (url, params) => (await api.get(url, { params })).data;
export const post = async (url, body) => (await api.post(url, body)).data;
export const put = async (url, body) => (await api.put(url, body)).data;
export const patch = async (url, body) => (await api.patch(url, body)).data;
export const del = async (url) => (await api.delete(url)).data;
