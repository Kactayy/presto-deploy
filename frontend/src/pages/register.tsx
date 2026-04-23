import { useState } from 'react';
import { Link } from "react-router-dom";
import { useAuth } from '../context/authContext';


function Register() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { submitRegister } = useAuth();

  const registerBody = {
    email,
    password,
    name,
  }

  const doSubmitRegister = (e) => {
    e.preventDefault();
    if (email === "") {
      setErrorMessage("Cannot have empty email.");
      return;
    }
    if (name === "") {
      setErrorMessage("Cannot have empty name.");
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
    if (password !== confirmPassword) {
      setErrorMessage("Invalid email address format.");
      return;
    }
    submitRegister(registerBody);
  }

  // const register = async () => {
  //     const response = await axios.post(`${backendConfig.BACKEND_URL}/admin/auth/register`, {
  //         email,
  //         password,
  //         name
  //     });
  //     const token = response.data.token;
  //     if (token) {
  //         onRegisterSuccess(token);
  //     }
  // }

  return (
    <form id="login-form" onSubmit={doSubmitRegister}>
      <h1>Register</h1>
      {errorMessage !== "" && <p className="error-text">{errorMessage}</p>}
      <p>Email</p>
      <input type="text" id="register-email" placeholder="example@domain.com" onChange={e => setEmail(e.target.value)} ></input>

      <p>Name</p>
      <input type="text" id="register-name" placeholder="my name" onChange={e => setName(e.target.value)}></input>

      <p>Password</p>
      <input type="password" id="register-password" placeholder="password123" onChange={e => setPassword(e.target.value)}></input>

      <p>Confirm Password</p>
      <input type="password" id="register-password-confirm" placeholder="password123" onChange={e => setConfirmPassword(e.target.value)}></input>

      <p className="auth-switch-link">Or <Link to="/login">login</Link> instead</p>
      <button id="register-submit" className='form-submit'>Submit</button>
    </form>
  )
}

export default Register;