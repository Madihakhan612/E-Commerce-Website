import React,{useContext} from 'react';import {Link} from 'react-router-dom';import {ArrowUpRight,Star,ArrowRight,PackageCheck,ShieldCheck,ShoppingBag,Search,UserRound,Menu} from 'lucide-react';import {money,date,useLoad,State} from '../shared.jsx';
export function OrderBody({order:o}){return <div className="split"><div className="panel stack"><h2>Delivery details</h2><span className="status">{o.status}</span><p>{o.name} · {o.email}</p><p>{o.phone}</p><p className="pre">{o.address}</p><p>Cash on delivery (demo)</p></div><Summary cart={o.items}/></div>}
export default OrderBody;
