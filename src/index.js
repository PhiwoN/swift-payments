import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import "./styles/stylesheet.css";



//default theme on load
if(!document.documentElement.getAttribute('data-theme')){
    document.documentElement.setAttribute('data-theme', 'light')
}

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


reportWebVitals();
