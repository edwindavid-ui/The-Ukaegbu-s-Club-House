import React,{Component,type ErrorInfo,type ReactNode} from 'react';
import{createRoot}from'react-dom/client';
import{MotionConfig}from'motion/react';
import App from './App';
import landingStyles from './landing.css?inline';
import overhaulStyles from './clubhouse-overhaul.css?inline';

class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:Error,info:ErrorInfo){console.error('Club House render failure',error,info.componentStack);}
  render(){
    if(this.state.failed)return <main style={{minHeight:'100svh',display:'grid',placeItems:'center',padding:24,background:'#f6f3e9',color:'#25291f',fontFamily:'system-ui,sans-serif'}}><section style={{maxWidth:440,textAlign:'center'}}><span className="loading-mark" aria-hidden="true"/><h1>Let’s get your learning world back.</h1><p>Something interrupted this page. Your saved progress has not been cleared.</p><button onClick={()=>window.location.reload()} style={{padding:'13px 20px',border:0,borderRadius:8,background:'#25291f',color:'#fff',fontWeight:700}}>Reload the Club House</button></section></main>;
    return this.props.children;
  }
}
const root=document.getElementById('root');
if(!root)throw new Error('The Club House root element is missing.');
createRoot(root).render(<React.StrictMode><MotionConfig reducedMotion="user"><AppErrorBoundary><><style>{landingStyles}</style><style>{overhaulStyles}</style><App/></></AppErrorBoundary></MotionConfig></React.StrictMode>);
