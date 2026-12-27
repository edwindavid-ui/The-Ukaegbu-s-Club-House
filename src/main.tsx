import React,{Component,type ErrorInfo,type ReactNode} from "react";
import{createRoot}from"react-dom/client";
import{MotionConfig}from"motion/react";
import App from "./App";
import "./living-clubhouse.css";
import "./immersive-entry-topics.css";
import "./clubhouse-mobile-refinements.css";
import "./clubhouse-atmosphere.css";
import "./entry-motion-3d.css";
class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return{failed:true}}
 componentDidCatch(error:Error,info:ErrorInfo){console.error("Club House render failure",error,info.componentStack)}
 render(){if(this.state.failed)return <main style={{minHeight:"100svh",display:"grid",placeItems:"center",padding:24,fontFamily:"system-ui,sans-serif",color:"#26382e"}}><section><h1>Let’s get your learning world back.</h1><p>Your saved progress has not been cleared.</p><button onClick={()=>window.location.reload()}>Reload the Club House</button></section></main>;return this.props.children}
}
const root=document.getElementById("root");if(!root)throw new Error("The Club House root element is missing.");
createRoot(root).render(<React.StrictMode><MotionConfig reducedMotion="user"><AppErrorBoundary><App/></AppErrorBoundary></MotionConfig></React.StrictMode>);
