import {Suspense,useState} from 'react';
import Landing from './Landing';
import LearningWorld from './LearningWorld';
import './landing.css';

type Band='explorers'|'innovators';
function readSavedBand():Band|null{
  try{
    const value=window.localStorage.getItem('ukaegbu-age-band');
    return value==='explorers'||value==='innovators'?value:null;
  }catch{return null;}
}
function saveBand(value:Band){
  try{window.localStorage.setItem('ukaegbu-age-band',value);}catch{/* Continue for this visit when storage is blocked. */}
}
function AppLoading(){return <main role="status" aria-live="polite" style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:24,background:'#f6f3e9',color:'#25291f',fontFamily:'system-ui,sans-serif'}}><div style={{textAlign:'center'}}><div aria-hidden="true" style={{fontSize:32}}>✳</div><p>Opening your learning world…</p></div></main>}
export default function App(){
  const [band,setBand]=useState<Band|null>(readSavedBand);
  const enter=(value:Band)=>{saveBand(value);setBand(value);};
  return <Suspense fallback={<AppLoading/>}>{band?<LearningWorld key={band} band={band}/>:<Landing onSelect={enter}/>}</Suspense>;
}
