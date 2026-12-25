import {Glass} from '@samasante/liquid-glass';
import type {ReactNode} from 'react';

type Item={id:'discover'|'encyclopedia'|'watch'|'games';label:string;short:string;icon:ReactNode};
const items:Item[]=[
 {id:'discover',label:'Discover',short:'Learn',icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12"/><circle cx="12" cy="12" r="4"/></svg>},
 {id:'encyclopedia',label:'Encyclopedia',short:'Explore',icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5zM5 5h12M9 7h7M9 11h7M5 17.5A2.5 2.5 0 0 1 7.5 15H20"/></svg>},
 {id:'watch',label:'Watch & listen',short:'Watch',icon:<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>},
 {id:'games',label:'Games arcade',short:'Games',icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a4 4 0 0 1 3.8 5l-1 3.2a2 2 0 0 1-3.2 1l-2.1-1.7h-5l-2.1 1.7a2 2 0 0 1-3.2-1L3.2 13A4 4 0 0 1 7 8Z"/><path d="M8 10v4m-2-2h4m6-1h.01M18 13h.01"/></svg>}
];
export default function ClubhouseDock({active,onChange,onHome,onAge}:{active:string;onChange:(id:Item['id'])=>void;onHome:()=>void;onAge:()=>void}){
 return <div className="clubhouse-dock-wrap"><span className="dock-cartoon dock-cartoon-left" aria-hidden="true"><i/><b/></span><span className="dock-cartoon dock-cartoon-right" aria-hidden="true"><i/><b/></span><Glass className="clubhouse-dock" optics={{strength:.16,depth:.9,curvature:.32,dispersion:.16,bend:.3,sheen:1.2,frost:1.5,glow:.08}}>
  <button className="dock-home" type="button" onClick={onHome} aria-label="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M5.5 9.5V21h13V9.5M9 21v-7h6v7"/></svg><span>Home</span></button>
  <nav className="dock-items" aria-label="Main learning navigation">{items.map(item=><button key={item.id} type="button" className={active===item.id?'is-active':''} aria-current={active===item.id?'page':undefined} onClick={()=>onChange(item.id)}><span className="dock-icon">{item.icon}</span><span>{item.label}</span></button>)}</nav>
  <button className="dock-age" type="button" onClick={onAge} aria-label="Change age group"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-8-8h16M7 7l10 10M17 7 7 17"/></svg><span>Age</span></button>
 </Glass></div>;
}