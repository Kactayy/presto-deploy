import { Routes, Route, useNavigate } from "react-router-dom";
import './App.css'
import Register from './pages/register'
import Login from './pages/login'
import { useEffect, useState } from "react";


function App() {
  const [token, setToken] = useState('');

  console.log(`token: `, token);

  const navigate = useNavigate();

  useEffect(() => {
    const maybeToken = localStorage.getItem('token');
    if (maybeToken) {
      setToken(maybeToken);
    }
  }, []);

  function onRegistered(gotToken) {
    console.log(`we logged in to get token: `, gotToken);
    localStorage.setItem('token', gotToken);
    setToken(gotToken);
    navigate('/');
  }

  return (
    <>
      <p> hello </p>
      <Routes>
        <Route path="/" element={<p>dsfsd1</p>} />
        <Route path="/register" element={<Register onRegisterSuccess={onRegistered} />} />
        <Route path="/login" element={<p>fdsd3</p>} />
      </Routes>
    </>
  )
}

export default App
