// src/App.js
import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Login from './Pages/Login';

import Notfound from './Notfound';

import { UserProvider, useUser } from './ContextProvider';
import { useCookies } from 'react-cookie';
import axios from 'axios';
import Register from './Pages/Register.jsx';
import Home from './Home.jsx';
import Navbar from './Navbar.jsx';
import Upload from './Upload.jsx';
import GetUploaded from './GetUploaded.jsx';
function AppRoutes() {  
  
  const user = useUser();
  useEffect(()=>{
    const ref=localStorage.getItem("refreshed");
    if(!ref){
      localStorage.setItem("refreshed",true);
      window.location.reload();
    }
  },[]);

  const [cookies]=useCookies([]);
  const navigate=useNavigate();
  useEffect(() => {
    const verifyUser = async () => {
      try {
        if (cookies.jwt) {
          const { data } = await axios.post('http://localhost:4000', {}, { withCredentials: true });
          if (data.status) {
            
          }
          else{
            
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    verifyUser();
  }, [cookies.jwt]);
  

  return (
    <Routes>
      <Route path='/upload' element={<Upload/>}/>
      <Route path='/getuploaded' element={<GetUploaded/>}/>
       <Route path="/register" element={<Register/>}/>
      
      <Route path="/login" element={<Login />} />
      
      
      <Route path="/" element={<Home/>}/>
      <Route path="*" element={<Notfound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </UserProvider>
  );
}
