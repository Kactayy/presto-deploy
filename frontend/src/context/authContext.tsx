import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { createContext, useState, useEffect, useContext } from 'react';
import backendConfig from '../../backend.config.json';


export function AuthProvider({ children }) {
  const [token, setToken] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const maybeToken = localStorage.getItem('token');
    if (maybeToken !== '') {
      setToken(maybeToken);
    } else {
      navigate('/login');
    }
  }, []);

  function onAuth(gotToken) {
    console.log(`we logged in to get token: `, gotToken);
    localStorage.setItem('token', gotToken);
    setToken(gotToken);
    navigate('/dashboard');
  }

  const submitRegister = async (body) => {
    const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/register`, body);
    const token = response.data.token;
    if (token) {
      onAuth(token);
    } else {
      alert("Issue registering.");
    }
  }

  const submitLogin = async (body) => {
    const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/login`, body);
    const token = response.data.token;
    if (token) {
      onAuth(token);
    } else {
      alert("Issue logging in.");
    }
  }

  async function logout() {
    const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/logout`, 
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    if (response.status == 200) {
      setToken('');
      localStorage.removeItem('token');
      navigate('/login');
    } else {
      alert("Error logging out");
    }
  }

  const value = {
    token,
    onAuth,
    submitRegister,
    submitLogin,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      { children }
    </AuthContext.Provider>
  );
}

type AuthContextType = {
  token : string;
  onAuth: (token: string) => void;
  submitRegister: (body: any) => Promise<void>;
  submitLogin: (body: any) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};