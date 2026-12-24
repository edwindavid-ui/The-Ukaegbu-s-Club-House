import React from 'react';
import{createRoot}from'react-dom/client';
import{MotionConfig}from'motion/react';
import App from './App';
import landingStyles from './landing.css?inline';
createRoot(document.getElementById('root')!).render(<React.StrictMode><MotionConfig reducedMotion="user"><><style>{landingStyles}</style><App/></></MotionConfig></React.StrictMode>);
