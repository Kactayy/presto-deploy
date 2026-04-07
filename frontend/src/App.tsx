import { Routes, Route, useNavigate } from "react-router-dom";
import './App.css';
import axios from 'axios';
import Register from './pages/register';
import Login from './pages/login';
import { useContext, useEffect, useState } from "react";
import backendConfig from '../backend.config.json';
import { AuthProvider, AuthContext } from "./context/authContext";


function App() {
  // const { getters, setters } = useContext(AuthContext);

  // console.log(`token: `, token);

  const navigate = useNavigate();

  useEffect(() => {
  }, []);

  // function onAuth(gotToken) {
  //   console.log(`we logged in to get token: `, gotToken);
  //   localStorage.setItem('token', gotToken);
  //   setToken(gotToken);
  //   navigate('/');
  // }

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<p>dsfsd1</p>} />
        <Route path="/register" element={<Register onRegisterSuccess={onAuth} />} />
        <Route path="/login" element={<Login onLoginSuccess={onAuth} />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
