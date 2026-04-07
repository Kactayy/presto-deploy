import { Routes, Route, useNavigate } from "react-router-dom";
import './App.css';
import axios from 'axios';
import Register from './pages/register';
import Login from './pages/login';
import { useEffect, useState } from "react";
import backendConfig from '../backend.config.json';


function App() {
  const [token, setToken] = useState('');

  console.log(`token: `, token);

  const navigate = useNavigate();

  useEffect(() => {
    const maybeToken = localStorage.getItem('token');
    if (maybeToken) {
      setToken(maybeToken);
    } else {
      navigate('/login');
    }
  }, []);

  function onAuth(gotToken) {
    console.log(`we logged in to get token: `, gotToken);
    localStorage.setItem('token', gotToken);
    setToken(gotToken);
    navigate('/');
  }

  async function onLogout() {
    const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/register`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (response.status == 200) {
      setToken(null);
      localStorage.removeItem('token');
      navigate('/login');
    } else {
      alert("Error logging out");
    }
  }

  return (
    <>
      <p> hello </p>
      <Routes>
        <Route path="/" element={<p>dsfsd1</p>} />
        <Route path="/register" element={<Register onRegisterSuccess={onAuth} />} />
        <Route path="/login" element={<Login onLoginSuccess={onAuth} />} />
      </Routes>
    </>
  )
}

export default App
