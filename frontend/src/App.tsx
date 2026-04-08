import { Routes, Route, useNavigate } from "react-router-dom";
import './App.css';
import axios from 'axios';
import Register from './pages/register';
import Login from './pages/login';
import Home from './pages/home';
import { useContext, useEffect, useState } from "react";
import backendConfig from '../backend.config.json';
import { AuthProvider, AuthContext } from "./context/authContext";


function App() {
  // const { getters, setters } = useContext(AuthContext);

  // console.log(`token: `, token);

  // const navigate = useNavigate();

  useEffect(() => {
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
