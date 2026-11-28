import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useData } from '../store/hooks';
import { patchData, saveData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { inr, dt } from '../utils/format';
import { Spinner, ErrorBox, Badge, Pager } from '../components/common';

const Stat = ({ label, value, sub, tone }) => (
  <div className={`card stat ${tone || ''}`}><small>{label}</small><h2>{value}</h2>{sub && <span className="muted small">{sub}</span>}</div>
);

export function Dashboard() {
  const { data: d, loading, error } = useData('a-dash', '/admin/dashboard');
  if (error) return <ErrorBox message={error} />;
  if (loading && !d) return <Spinner />;
  const max = Math.max(1, ...d.last7.map((x) => x.revenue));
  return (
    <div className="stack">
      <h1>Dashboard</h1>
      <div className="statgrid">
        <Stat label="Orders today" value={d.today.orders} sub={`${d.today.pending} awaiting confirmation`} />
        <Stat label="Revenue today" value={inr(d.today.revenue)} />
        <Stat label="Avg. order value" value={inr(d.aov)} />
        <Stat label="Total revenue" value={inr(d.total_revenue)} />
        <Stat label="Customers" value={d.customers} />
        <Stat label="Active products" value={d.products} />
        <Stat label="Low-stock SKUs" value={d.low_stock} tone={d.low_stock > 0 ? 'warnbg' : ''} />
        <Stat label="Pending returns / tickets" value={`${d.pending_returns} / ${d.open_tickets}`} />
      </div>
      <div className="two">
        <div className="card pad">
          <h3>Revenue — last 7 days</h3>
          <div className="bars">
            {d.last7.map((x) => (
              <div key={x.day} className="bar"><span className="barval">{inr(x.revenue)}</span><i style={{ height: `${(x.revenue / max) * 100}%` }} /><small>{x.day}</small><small className="muted">{x.orders} ord</small></div>
            ))}
          </div>
        </div>
        <div className="card pad">
          <h3>Orders by status</h3>
          {d.status.map((s) => <div key={s.status} className="between srow"><Badge status={s.status} /><b>{s.count}</b></div>)}
          <h3>Sales by warehouse</h3>
          {d.by_warehouse.map((w) => <div key={w.name} className="between srow"><span>{w.name}</span><span>{w.orders} · <b>{inr(w.revenue)}</b></span></div>)}
        </div>
      </div>
      <div className="two">
        <div className="card pad">
          <h3>Top products (30 days)</h3>
          <table className="tbl"><tbody>{d.top_products.map((p) => <tr key={p.title}><td>{p.title}</td><td>{p.qty} units</td><td><b>{inr(p.revenue)}</b></td></tr>)}</tbody></table>
          {d.top_products.length === 0 && <p className="muted">No sales yet.</p>}
        </div>
        <div className="card pad">
          <h3>Recent orders</h3>
          <table className="tbl"><tbody>{d.recent_orders.map((o) => <tr key={o.id}><td><Link to={`/admin/orders/${o.id}`}>#{o.order_no}</Link></td><td>{o.name || o.phone}</td><td>{inr(o.total)}</td><td><Badge status={o.status} /></td></tr>)}</tbody></table>
        </div>
      </div>
    </div>
  );
}

const STATUSES = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];

export function Orders() {
  const [f, setF] = useState({ q: '', status: '', payment: '', warehouse: '', page: 1 });
  const { data, loading, error } = useData('a-orders', '/admin/orders', f);
  const { data: lk } = useData('lookups', '/admin/lookups');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value, page: 1 });
  return (
    <div className="stack">
      <h1>Orders</h1>
      <div className="row wrap">
        <input className="input" placeholder="Search order no / phone / name" value={f.q} onChange={set('q')} />
        <select className="input" value={f.status} onChange={set('status')}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</select>
        <select className="input" value={f.payment} onChange={set('payment')}><option value="">All payments</option><option value="cod">COD</option><option value="online">Online</option></select>
        <select className="input" value={f.warehouse} onChange={set('warehouse')}><option value="">All warehouses</option>{(lk?.warehouses || []).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
      </div>
      <ErrorBox message={error} />
      <div className="card tablewrap">
        {loading && !data ? <Spinner /> : (
          <table className="tbl">
            <thead><tr><th>Order</th><th>Customer</th><th>Pincode</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Placed</th></tr></thead>
            <tbody>{data.rows.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/orders/${o.id}`}>#{o.order_no}</Link></td><td>{o.customer || '-'}<div className="muted small">{o.phone}</div></td><td>{o.pincode}</td><td>{o.items}</td>
                <td>{inr(o.total)}</td><td>{o.payment_method} · {o.payment_status}</td><td><Badge status={o.status} /></td><td>{dt(o.placed_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={(p) => setF({ ...f, page: p })} />}
    </div>
  );
}

const NEXT = { placed: 'confirmed', confirmed: 'packed', packed: 'out_for_delivery', out_for_delivery: 'delivered' };

export function OrderDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { data: o, loading, error, reload } = useData('a-order', `/admin/orders/${id}`);
  const { data: lk } = useData('lookups', '/admin/lookups');
  const [rider, setRider] = useState('');
  if (error) return <ErrorBox message={error} />;
  if (loading || !o) return <Spinner />;
  const next = NEXT[o.status];
  const move = async (status) => {
    const r = await dispatch(patchData({ url: `/admin/orders/${o.id}/status`, body: { status, rider_id: rider ? Number(rider) : undefined } }));
    dispatch(toast(r.error ? r.payload : `Order ${status.replace(/_/g, ' ')}`, r.error ? 'error' : 'success'));
    if (!r.error) reload();
  };
  const riders = (lk?.riders || []).filter((r) => !o.warehouse_id || r.warehouse_id === o.warehouse_id);
  return (
    <div className="stack">
      <div className="between"><h1>Order #{o.order_no}</h1><Badge status={o.status} /></div>
      <div className="two">
        <div className="card pad">
          <h3>Customer</h3>
          <p><Link to={`/admin/customers/${o.user_id}`}>{o.customer_name || o.customer_phone}</Link><br />{o.customer_phone}</p>
          <h3>Delivery address</h3>
          <p>{o.address.contact_name} {o.address.contact_phone}<br />{o.address.line1}{o.address.line2 ? ', ' + o.address.line2 : ''}<br />{o.address.city} - {o.address.pincode}</p>
          <p className="muted small">Warehouse: {o.warehouse} · {o.delivery_type} · ETA {o.eta_minutes} min {o.notes && `· Note: ${o.notes}`}</p>
        </div>
        <div className="card pad">
          <h3>Actions</h3>
          {next && (
            <div className="stack">
              {next === 'out_for_delivery' && (
                <select className="input" value={rider} onChange={(e) => setRider(e.target.value)}><option value="">Assign rider…</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.status})</option>)}</select>
              )}
              <button className="btn primary" onClick={() => move(next)}>Mark as {next.replace(/_/g, ' ')}</button>
            </div>
          )}
          {!['delivered', 'cancelled', 'returned', 'out_for_delivery'].includes(o.status) && <button className="btn danger" style={{ marginTop: 8 }} onClick={() => window.confirm('Cancel this order and restock?') && move('cancelled')}>Cancel order</button>}
          {['delivered', 'cancelled'].includes(o.status) && <p className="muted">No further actions.</p>}
          {o.delivery?.rider_name && <p>🛵 {o.delivery.rider_name} · {o.delivery.rider_phone} · OTP {o.delivery.delivery_otp}</p>}
          <h3>Payment</h3>
          <p>{o.payment_method.toUpperCase()} · {o.payment_status}</p>
          {o.payments.map((p) => <div key={p.id} className="muted small">{p.gateway} · {inr(p.amount)} · {p.status} · {dt(p.created_at)}</div>)}
        </div>
      </div>
      <div className="card pad">
        <h3>Items</h3>
        <table className="tbl"><thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead>
          <tbody>{o.items.map((i) => <tr key={i.id}><td>{i.title}<div className="muted small">{i.variant_title}</div></td><td>{i.qty}</td><td>{inr(i.unit_price)}</td><td>{inr(i.line_total)}</td></tr>)}</tbody></table>
        <div className="srow"><span>Subtotal</span><b>{inr(o.subtotal)}</b></div>
        {o.discount > 0 && <div className="srow"><span>Discount ({o.coupon_code})</span><b>−{inr(o.discount)}</b></div>}
        <div className="srow"><span>Delivery</span><b>{inr(o.delivery_fee)}</b></div>
        {o.wallet_used > 0 && <div className="srow"><span>Wallet</span><b>−{inr(o.wallet_used)}</b></div>}
        <div className="srow total"><span>Total</span><b>{inr(o.total)}</b></div>
        <div className="muted small">GST included {inr(o.tax)} · Cashback {inr(o.cashback)}</div>
      </div>
      <div className="card pad"><h3>Timeline</h3>{o.events.map((e) => <div key={e.id} className="small">{dt(e.created_at)} — <b>{e.status.replace(/_/g, ' ')}</b> <span className="muted">{e.note} {e.actor && `(${e.actor})`}</span></div>)}</div>
    </div>
  );
}

export function Inventory() {
  const dispatch = useDispatch();
  const [f, setF] = useState({ q: '', warehouse: '', low: '', page: 1 });
  const { data, loading, error, reload } = useData('a-inv', '/admin/inventory', f);
  const { data: lk } = useData('lookups', '/admin/lookups');
  const [edit, setEdit] = useState({});
  const adjust = async (r, delta) => {
    const d = Number(delta);
    if (!d) return;
    const res = await dispatch(saveData({ url: '/admin/inventory/adjust', body: { warehouse_id: r.warehouse_id, variant_id: r.variant_id, delta: d, reason: d > 0 ? 'purchase' : 'adjustment' } }));
    dispatch(toast(res.error ? res.payload : 'Stock updated', res.error ? 'error' : 'success'));
    setEdit({});
    if (!res.error) reload();
  };
  return (
    <div className="stack">
      <h1>Inventory</h1>
      <div className="row wrap">
        <input className="input" placeholder="Search product / SKU" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} />
        <select className="input" value={f.warehouse} onChange={(e) => setF({ ...f, warehouse: e.target.value, page: 1 })}><option value="">All warehouses</option>{(lk?.warehouses || []).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
        <label className="radio"><input type="checkbox" checked={f.low === 'true'} onChange={(e) => setF({ ...f, low: e.target.checked ? 'true' : '', page: 1 })} /> Low stock only</label>
      </div>
      <ErrorBox message={error} />
      <div className="card tablewrap">
        {loading && !data ? <Spinner /> : (
          <table className="tbl">
            <thead><tr><th>Product</th><th>SKU</th><th>Warehouse</th><th>On hand</th><th>Reorder at</th><th>Adjust (+/−)</th></tr></thead>
            <tbody>{data.rows.map((r) => {
              const key = `${r.warehouse_id}-${r.variant_id}`;
              const low = r.qty_on_hand - r.qty_reserved <= r.reorder_level;
              return (
                <tr key={key}>
                  <td>{r.title}<div className="muted small">{r.variant_title}</div></td><td>{r.sku}</td><td>{r.warehouse}</td>
                  <td><b className={low ? 'red' : ''}>{r.qty_on_hand}</b></td><td>{r.reorder_level}</td>
                  <td className="actions"><input className="input xs" type="number" value={edit[key] ?? ''} onChange={(e) => setEdit({ ...edit, [key]: e.target.value })} placeholder="±qty" /><button className="btn sm primary" onClick={() => adjust(r, edit[key])}>Apply</button></td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={(p) => setF({ ...f, page: p })} />}
    </div>
  );
}

export function Customers() {
  const [f, setF] = useState({ q: '', page: 1 });
  const { data, loading, error } = useData('a-cust', '/admin/customers', f);
  return (
    <div className="stack">
      <h1>Customers</h1>
      <input className="input" placeholder="Search name / phone / email" value={f.q} onChange={(e) => setF({ q: e.target.value, page: 1 })} />
      <ErrorBox message={error} />
      <div className="card tablewrap">
        {loading && !data ? <Spinner /> : (
          <table className="tbl"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Wallet</th><th>Joined</th><th>Status</th></tr></thead>
            <tbody>{data.rows.map((c) => (
              <tr key={c.id}><td><Link to={`/admin/customers/${c.id}`}>{c.name || '(no name)'}</Link></td><td>{c.phone}</td><td>{c.orders}</td><td>{inr(c.spent)}</td><td>{inr(c.wallet)}</td><td>{dt(c.created_at)}</td><td>{c.is_blocked ? <span className="badge b-cancelled">blocked</span> : 'active'}</td></tr>
            ))}</tbody></table>
        )}
      </div>
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={(p) => setF({ ...f, page: p })} />}
    </div>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { data: c, loading, error, reload } = useData('a-cust1', `/admin/customers/${id}`);
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  if (error) return <ErrorBox message={error} />;
  if (loading || !c) return <Spinner />;
  const done = (r, msg) => { dispatch(toast(r.error ? r.payload : msg, r.error ? 'error' : 'success')); if (!r.error) reload(); };
  return (
    <div className="stack">
      <div className="between"><h1>{c.name || c.phone}</h1>
        <button className={`btn ${c.is_blocked ? '' : 'danger'}`} onClick={async () => done(await dispatch(patchData({ url: `/admin/customers/${c.id}/block`, body: { blocked: !c.is_blocked } })), c.is_blocked ? 'Unblocked' : 'Blocked')}>{c.is_blocked ? 'Unblock' : 'Block customer'}</button></div>
      <div className="two">
        <div className="card pad"><h3>Details</h3><p>{c.phone}<br />{c.email || 'No email'}<br />Joined {dt(c.created_at)}</p>
          <h3>Addresses</h3>{c.addresses.map((a) => <div key={a.id} className="small">{a.label}: {a.line1}, {a.city} - {a.pincode}</div>)}</div>
        <div className="card pad"><h3>Wallet: {inr(c.wallet_balance)}</h3>
          <div className="row"><input className="input" type="number" placeholder="Amount (+/−)" value={amt} onChange={(e) => setAmt(e.target.value)} /><input className="input" placeholder="Note" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn primary" onClick={async () => { done(await dispatch(saveData({ url: `/admin/customers/${c.id}/wallet`, body: { amount: amt, note } })), 'Wallet updated'); setAmt(''); setNote(''); }}>Adjust</button></div>
          {c.wallet_transactions.map((t) => <div key={t.id} className="between small srow"><span>{t.type} {t.note}</span><b>{inr(t.amount)}</b></div>)}</div>
      </div>
      <div className="card pad"><h3>Orders</h3>
        <table className="tbl"><tbody>{c.orders.map((o) => <tr key={o.id}><td><Link to={`/admin/orders/${o.id}`}>#{o.order_no}</Link></td><td>{inr(o.total)}</td><td><Badge status={o.status} /></td><td>{dt(o.placed_at)}</td></tr>)}</tbody></table></div>
    </div>
  );
}

export function Returns() {
  const dispatch = useDispatch();
  const { data, loading, error, reload } = useData('a-ret', '/admin/returns');
  const set = async (id, status) => {
    const r = await dispatch(patchData({ url: `/admin/returns/${id}`, body: { status } }));
    dispatch(toast(r.error ? r.payload : `Return ${status}`, r.error ? 'error' : 'success'));
    if (!r.error) reload();
  };
  return (
    <div className="stack"><h1>Returns & Refunds</h1><ErrorBox message={error} />
      <div className="card tablewrap">{loading && !data ? <Spinner /> : (
        <table className="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>Reason</th><th>Amount</th><th>Status</th><th /></tr></thead>
          <tbody>{data.map((r) => (
            <tr key={r.id}><td><Link to={`/admin/orders/${r.order_id}`}>#{r.order_no}</Link></td><td>{r.customer} <div className="muted small">{r.phone}</div></td><td>{r.item_title}</td><td>{r.reason}</td><td>{inr(r.line_total)}</td><td><Badge status={r.status} /></td>
              <td className="actions">{r.status === 'requested' && <><button className="btn sm primary" onClick={() => set(r.id, 'approved')}>Approve</button><button className="btn sm danger" onClick={() => set(r.id, 'rejected')}>Reject</button></>}
                {r.status === 'approved' && <button className="btn sm primary" onClick={() => set(r.id, 'refunded')}>Refund to wallet</button>}</td></tr>
          ))}{data.length === 0 && <tr><td colSpan="7" className="center muted">No returns</td></tr>}</tbody></table>)}</div></div>
  );
}

export function Tickets() {
  const dispatch = useDispatch();
  const { data, loading, error, reload } = useData('a-tix', '/admin/tickets');
  const set = async (id, status) => { await dispatch(patchData({ url: `/admin/tickets/${id}`, body: { status } })); reload(); };
  return (
    <div className="stack"><h1>Support Tickets</h1><ErrorBox message={error} />
      <div className="card tablewrap">{loading && !data ? <Spinner /> : (
        <table className="tbl"><thead><tr><th>#</th><th>From</th><th>Subject</th><th>Message</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>{data.map((t) => (
            <tr key={t.id}><td>{t.id}</td><td>{t.name}<div className="muted small">{t.contact || t.user_phone}</div></td><td>{t.subject}</td><td style={{ maxWidth: 300 }}>{t.message}</td>
              <td><select className="input" value={t.status} onChange={(e) => set(t.id, e.target.value)}><option value="open">open</option><option value="in_progress">in progress</option><option value="closed">closed</option></select></td><td>{dt(t.created_at)}</td></tr>
          ))}{data.length === 0 && <tr><td colSpan="6" className="center muted">No tickets</td></tr>}</tbody></table>)}</div></div>
  );
}

export function Settings() {
  const dispatch = useDispatch();
  const { data, loading, error, reload } = useData('a-set', '/admin/settings');
  const [draft, setDraft] = useState({});
  if (error) return <ErrorBox message={error} />;
  if (loading && !data) return <Spinner />;
  const val = (k) => (draft[k] !== undefined ? draft[k] : JSON.stringify(data[k], null, 2));
  const save = async (k) => {
    let v;
    try { v = JSON.parse(val(k)); } catch { return dispatch(toast('Invalid JSON', 'error')); }
    const r = await dispatch(saveData({ url: `/admin/settings/${k}`, body: { value: v }, method: 'put' }));
    dispatch(toast(r.error ? r.payload : 'Saved', r.error ? 'error' : 'success'));
    if (!r.error) { setDraft({ ...draft, [k]: undefined }); reload(); }
  };
  const help = { delivery_fee_tiers: 'Tiers by order value: [{"upto":5000,"fee":199},{"upto":10000,"fee":149},{"fee":0}]', cashback_percent: 'Cashback % credited after delivery', operating_hours: 'Delivery hours (24h)', cancel_window_minutes: 'Customer cancellation window', store: 'Store info' };
  return (
    <div className="stack"><h1>Settings</h1>
      {Object.keys(data).map((k) => (
        <div key={k} className="card pad stack"><h3>{k}</h3><small className="muted">{help[k]}</small>
          <textarea className="input mono" rows={k === 'delivery_fee_tiers' ? 8 : 3} value={val(k)} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
          <div><button className="btn primary" onClick={() => save(k)}>Save</button></div></div>
      ))}</div>
  );
}

export function AuditLogs() {
  const { data, loading } = useData('a-audit', '/admin/audit-logs');
  return (
    <div className="stack"><h1>Audit Logs</h1>
      <div className="card tablewrap">{loading && !data ? <Spinner /> : (
        <table className="tbl"><thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Entity</th><th>Ref</th></tr></thead>
          <tbody>{data.map((a) => <tr key={a.id}><td>{dt(a.created_at)}</td><td>{a.email}</td><td>{a.action}</td><td>{a.entity}</td><td>{a.entity_id}</td></tr>)}</tbody></table>)}</div></div>
  );
}
