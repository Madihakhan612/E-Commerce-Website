import React,{useContext} from 'react';import {Link} from 'react-router-dom';import {ArrowUpRight,Star,ArrowRight,PackageCheck,ShieldCheck,ShoppingBag,Search,UserRound,Menu} from 'lucide-react';import {money,date,useLoad,State} from '../shared.jsx';
function CategoryGrid({items}){return <div className="catgrid">{items.length?items.map((c,i)=><Link key={c.id} to={'/products?category='+c.id}><span className="eyebrow">COLLECTION {String(i+1).padStart(2,'0')}</span><strong>{c.name}</strong><ArrowUpRight size={20}/></Link>):<p>No categories yet.</p>}</div>}
export default CategoryGrid;
