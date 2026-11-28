import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useData } from '../store/hooks';
import { saveData, removeData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { Modal, Pager, Spinner, ErrorBox } from '../components/common';

const toLocal = (v) => (v ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

function Form({ entity, cfg, initial, lookups, onDone, onClose }) {
  const dispatch = useDispatch();
  const pk = cfg.pk || 'id';
  const editing = initial && initial[pk] !== undefined;
  const [f, setF] = useState(() => {
    const base = { ...cfg.defaults, ...(initial || {}) };
    cfg.fields.forEach(([k, , t]) => { if (t === 'datetime') base[k] = toLocal(base[k]); });
    return base;
  });
  const [err, setErr] = useState(null);
  const opts = (src) => (typeof src === 'string' ? (lookups?.[src] || []).map((o) => [o.id, o.name]) : src || []);

  const submit = async (e) => {
    e.preventDefault();
    const body = {};
    cfg.fields.forEach(([k, , t]) => {
      let v = f[k];
      if (t === 'number') v = v === '' || v === null || v === undefined ? null : Number(v);
      if (t === 'datetime') v = v ? new Date(v).toISOString() : null;
      if (k === 'parent_id' || k === 'warehouse_id') v = v === '' ? null : v === null ? null : Number(v);
      body[k] = v;
    });
    const url = editing ? `/admin/crud/${entity}/${initial[pk]}` : `/admin/crud/${entity}`;
    const r = await dispatch(saveData({ url, body, method: editing ? 'put' : 'post' }));
    if (r.error) setErr(r.payload);
    else { dispatch(toast('Saved', 'success')); onDone(); }
  };

  return (
    <Modal title={`${editing ? 'Edit' : 'New'} ${cfg.singular}`} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        {cfg.fields.map(([k, label, type, req, src]) => (
          <label key={k} className={type === 'checkbox' ? 'radio' : ''}>
            {type === 'checkbox' ? null : <span className="lbl">{label}{req && ' *'}</span>}
            {type === 'textarea' ? (
              <textarea className="input" rows="4" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} required={req} />
            ) : type === 'checkbox' ? (
              <><input type="checkbox" checked={!!f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} /> {label}</>
            ) : type === 'select' ? (
              <select className="input" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} required={req}>
                <option value="">— none —</option>
                {opts(src).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) : (
              <input className="input" type={type === 'datetime' ? 'datetime-local' : type} step={type === 'number' ? 'any' : undefined} value={f[k] ?? ''}
                onChange={(e) => setF({ ...f, [k]: e.target.value })} required={req} disabled={editing && k === pk} />
            )}
          </label>
        ))}
        <ErrorBox message={err} />
        <div className="row"><button className="btn primary">Save</button><button type="button" className="btn" onClick={onClose}>Cancel</button></div>
      </form>
    </Modal>
  );
}

export default function CrudPage({ entity, cfg }) {
  const dispatch = useDispatch();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const { data, loading, error, reload } = useData(`crud-${entity}`, `/admin/crud/${entity}`, { q, page, limit: 50 });
  const { data: lookups } = useData('lookups', '/admin/lookups');
  const pk = cfg.pk || 'id';

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${cfg.singular}?`)) return;
    const r = await dispatch(removeData({ url: `/admin/crud/${entity}/${row[pk]}` }));
    dispatch(toast(r.error ? r.payload : 'Deleted', r.error ? 'error' : 'success'));
    if (!r.error) reload();
  };
  const show = (row, [key, , lookup]) => {
    const v = row[key];
    if (typeof v === 'boolean') return v ? '✅' : '—';
    if (lookup) return (lookups?.[lookup] || []).find((o) => o.id === v)?.name || (v ?? '—');
    return v ?? '—';
  };

  return (
    <div>
      <div className="between pagehead">
        <h1>{cfg.title}</h1>
        <div className="row">
          <input className="input" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <button className="btn primary" onClick={() => setForm({})}>+ New</button>
        </div>
      </div>
      <ErrorBox message={error} />
      <div className="card tablewrap">
        {loading && !data ? <Spinner /> : (
          <table className="tbl">
            <thead><tr>{cfg.columns.map(([k, l]) => <th key={k}>{l}</th>)}<th /></tr></thead>
            <tbody>
              {data?.rows.map((r) => (
                <tr key={r[pk]}>
                  {cfg.columns.map((c) => <td key={c[0]}>{show(r, c)}</td>)}
                  <td className="actions"><button className="btn sm" onClick={() => setForm(r)}>Edit</button><button className="btn sm danger" onClick={() => remove(r)}>Delete</button></td>
                </tr>
              ))}
              {data?.rows.length === 0 && <tr><td colSpan={cfg.columns.length + 1} className="center muted">No records</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={setPage} />}
      {form && <Form entity={entity} cfg={cfg} initial={form} lookups={lookups} onClose={() => setForm(null)} onDone={() => { setForm(null); reload(); }} />}
    </div>
  );
}
