import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import './App.css';
import axios from 'axios';
import Register from './pages/register';
import Login from './pages/login';
import Home from './pages/home';
import Dashboard from './pages/dashboard';
import { useContext, useEffect, useState } from "react";
import backendConfig from '../backend.config.json';
import { AuthProvider, AuthContext } from "./context/authContext";
import Presentation from "./pages/presentation";


function App() {
  // const { getters, setters } = useContext(AuthContext);

  // console.log(`token: `, token);

  // const navigate = useNavigate();

  useEffect(() => {
  }, []);

  return (
    <AuthProvider path={useLocation().pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/presentation/:presentationId/:slideNumber" element={<Presentation />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
