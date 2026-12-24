import {useState} from 'react';
import Landing from './Landing';
import LearningWorld from './LearningWorld';
import './landing.css';

type Band='explorers'|'innovators';
export default function App(){const [band,setBand]=useState<Band|null>(()=>{const v=localStorage.getItem('ukaegbu-age-band');return v==='explorers'||v==='innovators'?v:null});const enter=(v:Band)=>{localStorage.setItem('ukaegbu-age-band',v);setBand(v)};return band?<LearningWorld key={band} band={band}/>:<Landing onSelect={enter}/>}
