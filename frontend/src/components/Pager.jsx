import React,{useContext} from 'react';import {Link} from 'react-router-dom';import {ArrowUpRight,Star,ArrowRight,PackageCheck,ShieldCheck,ShoppingBag,Search,UserRound,Menu} from 'lucide-react';import {money,date,useLoad,State} from '../shared.jsx';
export function Pager({page,more,onChange}){return <div className="actions pager"><button className="secondary" disabled={page<=1} onClick={()=>onChange(page-1)}>Previous</button><span>Page {page}</span><button className="secondary" disabled={!more} onClick={()=>onChange(page+1)}>Next</button></div>}
export default Pager;
