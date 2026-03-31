import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import "./index.css";
import Navbar from "./Navbar";
import { CookiesProvider } from 'react-cookie';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <CookiesProvider>
    <React.StrictMode>
         
          
         
       
            
        
        <App /> 
          
        
      
    </React.StrictMode>
  </CookiesProvider>
);
