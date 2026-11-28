import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchData } from './dataSlice';

/** Fetch + subscribe to a keyed resource. Re-fetches when url/params change. */
export const useData = (key, url, params, enabled = true) => {
  const dispatch = useDispatch();
  const slot = useSelector((s) => s.data[key]);
  const sig = JSON.stringify([url, params]);
  const reload = () => dispatch(fetchData({ key, url, params }));
  useEffect(() => {
    if (enabled && url) dispatch(fetchData({ key, url, params }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, sig, enabled]);
  return {
    data: slot?.data,
    loading: !slot || slot.status === 'loading',
    error: slot?.error,
    status: slot?.status,
    reload,
  };
};
