import React, { useState } from 'react';
import { LayoutDashboard, Package, Tags, ClipboardList, Users, Mail, Trash2 } from 'lucide-react';
import { api, money, date, useLoad, State, Heading, Field, formData, useAction, ErrorLine } from './shared.jsx';
import Pager from './components/Pager.jsx';
import OrderRows from './components/OrderRows.jsx';
import OrderBody from './components/OrderBody.jsx';

const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const Admin = () => {
  const [tab, set] = useState('dashboard');
  return
  <>
    <Heading tag="STORE OPERATIONS" title="Admin dashboard" sub="Manage your catalog, customers, and orders." />
    <nav className="adminnav" aria-label="Administration">{[['dashboard', LayoutDashboard], ['products', Package], ['categories', Tags], ['orders', ClipboardList], ['users', Users], ['messages', Mail]].map(([v, Icon]) => <button key={v} className={v === tab ? 'button' : 'secondary'} aria-pressed={v === tab} onClick={() => set(v)}><Icon size={17} />{v}</button>)}</nav>{tab === 'dashboard' ? <Dashboard selectOrders={() => set('orders')} /> : tab === 'messages' ? <Messages /> : <Manage key={tab} tab={tab} />}</>
}
const Dashboard = ({ selectOrders }) => {
  const out = useLoad('/admin/dashboard'); return <State {...out}>{d => <div className="stack"><div className="grid">{[['Active products', d.stats.products], ['Registered users', d.stats.users], ['All orders', d.stats.orders], ['Delivered order value', money(d.stats.revenue)]].map(([k, v]) => <div className="panel stat" key={k}><span className="eyebrow">{k}</span><strong>{v}</strong></div>)}</div><section><div className="sectionhead"><h2>Recent orders</h2><button className="secondary" onClick={selectOrders}>Manage orders</button></div><OrderRows items={d.recent} /></section><section className="panel stack"><h2>Recent activity</h2>{d.activity.length ? d.activity.map((x, i) => <div className="line" key={i}><span>{x.kind}: {x.label}</span><span>{date(x.at)}</span></div>) : <p>No recent activity.</p>}</section></div>}</State>
}
const Manage = ({ tab }) => {
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [page, setPage] = useState(1), [tick, refresh] = useState(0), [edit, setEdit] = useState(null), [detail, setDetail] = useState(null);
  const a = useAction();
  const editable = ['categories', 'products'].includes(tab);
  const out = useLoad('/admin/' + tab + '?' + new URLSearchParams({ q, page, ...(status ? { status } : {}) }), tick);
  const update = () => { setEdit(null); refresh(x => x + 1) };
  const detailOut = useLoad(detail ? (tab === 'orders' ? '/orders/' : '/admin/users/') + detail : null, tick); 
  return 
  <div className="stack">
    <div className="sectionhead">
    <h2 className="capitalize">{tab}</h2>{editable && <button className="button" onClick={() => setEdit({})}>Add {tab === 'categories' ? 'category' : 'product'}</button>}</div>
    <form className="actions" onSubmit={e => { e.preventDefault(); const d = formData(e); setQ(d.q); setStatus(d.status || ''); setPage(1); setDetail(null) }}><Field name="q" label="Search" optional maxLength={120} />{tab === 'orders' && <label>Status<select name="status"><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>}<button className="secondary">Filter</button></form>
    <ErrorLine error={a.error} />{edit && <Editor key={edit.id || 'new'} item={edit} tab={tab} close={() => setEdit(null)} saved={update} />}<State {...out}>{d => <>{tab === 'orders' ? <OrderRows items={d.items} onSelect={setDetail} /> : d.items.length ? <div className="stack">{d.items.map(x => <div className="panel line" key={x.id}><b>{x.name}</b>{tab === 'products' && <span>{money(x.price_cents)} · {x.stock} in stock</span>}{tab === 'users' && <span>{x.email} · {x.role}</span>}{editable ? <div className="actions"><button className="secondary" onClick={() => setEdit(x)}>Edit</button><button className="secondary" disabled={a.busy} onClick={() => { if (window.confirm(`Delete ${x.name}?`)) a.run(async () => { await api.delete('/admin/' + tab + '/' + x.id); update() }) }}>Delete</button></div> : <button className="secondary" onClick={() => setDetail(x.id)}>Details</button>}</div>)}</div> : <p>No matches.</p>}{(page > 1 || d.more) && <Pager page={page} more={d.more} onChange={setPage} />}</>}</State>{detail && <section className="panel stack"><div className="sectionhead"><h2>{tab === 'orders' ? 'Order #' : 'User #'}{detail}</h2><button className="secondary" onClick={() => setDetail(null)}>Close details</button></div><State {...detailOut}>{x => tab === 'orders' ? <><OrderBody order={x} /><form className="actions" key={x.status} onSubmit={e => { e.preventDefault(); const d = formData(e); a.run(async () => { await api.patch('/admin/orders/' + x.id, d); refresh(t => t + 1) }) }}><label>Order status<select name="status" defaultValue={x.status}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label><button className="button" disabled={a.busy}>Update status</button></form></> : <><p>{x.name} · {x.email}</p><p>{x.role} · Joined {date(x.created_at)} · {x.order_count} orders</p></>}</State></section>}</div>
}
const Editor=({ item, tab, close, saved })=> { 
  const product = tab === 'products', cats = useLoad(product ? '/categories' : null), a = useAction(); return <form className="panel stack" onSubmit={e => { e.preventDefault(); 
    const d = formData(e); a.run(async () => { let data = { name: d.name }; if (product) { let image = item.image; if (d.file?.size) { const fd = new FormData(); fd.append('image', d.file); image = (await api.post('/admin/uploads', fd)).data.image } data = { ...data, description: d.description, category_id: d.category_id, price_cents: Math.round(Number(d.price) * 100), stock: d.stock, rating: d.rating, image, featured: d.featured === 'on', offer: d.offer === 'on' } } 
    const url = '/admin/' + tab + (item.id ? '/' + item.id : ''); await api[item.id ? 'put' : 'post'](url, data); saved() }) }}>
      <h2>{item.id ? 'Edit' : 'Add'} {product ? 'product' : 'category'}</h2>
      <Field name="name" label="Name" maxLength={product ? 160 : 100} value={item.name} />{product && <><Field name="description" label="Description" type="textarea" maxLength={4000} value={item.description} /><State {...cats}>{d => <label>Category<select name="category_id" defaultValue={item.category_id || ''} required>
        <option value="">Choose category</option>{d.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}</State>
        <div className="actions">
          <Field name="price" label="Price ($)" type="number" min="0.01" step="0.01" max="1000000" value={item.price_cents ? item.price_cents / 100 : ''} />
          <Field name="stock" label="Stock" type="number" min="0" max="10000000" value={item.stock ?? 0} />
          <Field name="rating" label="Rating" type="number" min="0" max="5" step="0.1" value={item.rating ?? 0} /></div><label>Product image (JPEG, PNG, or WebP)<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required={!item.id} /></label>{item.image && <img className="thumb" src={item.image} alt={item.name} />}<label className="check"><input name="featured" type="checkbox" defaultChecked={item.featured} /> Trending product</label><label className="check"><input name="offer" type="checkbox" defaultChecked={item.offer} /> Special offer</label></>}<ErrorLine error={a.error} />
          <div className="actions"><button className="button" disabled={a.busy || (product && !cats.data?.length)}>Save</button><button type="button" className="secondary" disabled={a.busy} onClick={close}>Cancel</button></div>
          </form> }

function Messages() {
  const [q, setQ] = useState(''), [tick, refresh] = useState(0);
  const out = useLoad('/admin/contact-messages?' + new URLSearchParams({ q }), tick);
  const action = useAction();
  return <section className="stack">
    <form className="actions" onSubmit={e => { e.preventDefault(); setQ(formData(e).q || ''); refresh(x => x + 1) }}>
      <Field name="q" label="Search messages" optional maxLength={120} /><button className="secondary">Search</button>
    </form>
    <ErrorLine error={action.error} />
    <State {...out}>{d => d.items.length ? <div className="stack">{d.items.map(m => <article className="panel stack" key={m.id}>
      <div className="sectionhead"><div><h3>{m.name}</h3><a href={'mailto:' + m.email}>{m.email}</a></div><small>{date(m.created_at)}</small></div>
      <p>{m.message}</p>
      <button className="secondary" disabled={action.busy} onClick={() => action.run(async () => { await api.delete('/admin/contact-messages/' + m.id); refresh(x => x + 1) })}><Trash2 size={16} /> Delete message</button>
    </article>)}</div> : <p className="muted">No contact messages found.</p>}</State>
  </section>
}
export default Admin;
