import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { createContext, useState, useEffect, useContext } from 'react';
import backendConfig from '../../backend.config.json';


export function AuthProvider({ children, path }: { children: React.ReactNode; path: string }) {
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || '';
  }); 

  const navigate = useNavigate();

  useEffect(() => {
    // const maybeToken = localStorage.getItem('token');
    if (token === '') {
    //   console.log(`there is a token :) ${maybeToken}`);
    //   setToken(maybeToken);
    // } else {
      console.log(`there is NO token >:(`);
      if (path !== '/' && path !== '/login' && path !== '/register') {
        navigate('/');
      }
    }
  }, []);

  function onAuth(gotToken: string) {
    console.log(`we logged in to get token: `, gotToken);
    localStorage.setItem('token', gotToken);
    setToken(gotToken);
    navigate('/dashboard');
  }

  const submitRegister = async (body: any) => {
    try {
      const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/register`, body);
      const token = response.data.token;
      if (token) {
        onAuth(token);
      }
    } catch (error) {
      console.log(`Issue registering, ${error}`);
      if (error) {
        alert(`Issue registering: ${error}`);
      }
    }
  }

  const submitLogin = async (body: any) => {
    console.log(`The what login try`);
    try {
      const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/login`, body);
      const token = response.data.token;
      if (token) {
        onAuth(token);
      }
    } catch (error) {
      console.log(`Issue logging in, ${error}`);
      if (error) {
        alert(`Issue logging in: ${error}`);
      }
    }
  }

  async function logout() {
    try {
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
      }
    } catch (error) {
      console.log(`Issue logging out: ${error}`);
      if (error) {
        alert(`Issue logging out: ${error}`);
      }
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