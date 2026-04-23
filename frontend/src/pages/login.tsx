import axios from 'axios';
import { useState } from 'react';
import { Link } from "react-router-dom";
import backendConfig from '../../backend.config.json';
import { useAuth } from '../context/authContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { submitLogin } = useAuth();

  const loginBody = {
    email,
    password,
  }

  const doSubmitLogin = (e) => {
    e.preventDefault();
    if (email === "") {
      setErrorMessage("Cannot have empty email.");
      return;
    }
    if (password === "") {
      setErrorMessage("Cannot have empty password.");
      return;
    }
    if (!email.match(/.+\@.+\..+/)) {
      setErrorMessage("Invalid email address format.");
      return;
    }
    submitLogin(loginBody);
  }

  // const login = async () => {
  //     // console.log(`calling ${backendConfig.BACKEND_URL}/admin/auth/login with ${email}`);
  //     const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/login`, {
  //         email,
  //         password
  //     });
  //     const token = response.data.token;
  //     if (token) {
  //         onLoginSuccess(token);
  //     } else {
  //         alert("Issue logging in.");
  //     }
  // }

  return (
    <form id="login-form" onSubmit={doSubmitLogin}>
      <h1>Login</h1>
      {errorMessage !== "" && <p className="error-text">{errorMessage}</p>}
      <p>Email</p>
      <input type="text" id="login-email" placeholder="example@domain.com" onChange={e => setEmail(e.target.value)} ></input>

      <p>Password</p>
      <input type="password" id="login-password" placeholder="password123" onChange={e => setPassword(e.target.value)}></input>

      <p className="auth-switch-link">Or <Link to="/register">register</Link> instead</p>
      <button id="login-submit" className='form-submit'>Submit</button>
    </form>
  )
}

export default Login;