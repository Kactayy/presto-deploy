import axios from 'axios';
import { useState } from 'react';
import { Link } from "react-router-dom";
import backendConfig from '../../backend.config.json';
import { useAuth } from '../context/authContext';


function Register({ onRegisterSuccess }) {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');

    const { submitRegister } = useAuth();

    const registerBody = {
        email,
        password,
        name,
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
        <>
            <h1>Register</h1>
            <p>Email</p>
            <input type="text" id="register-email" placeholder="example@domain.com" onChange={e => setEmail(e.target.value)} ></input>

            <p>Name</p>
            <input type="text" id="register-name" placeholder="my name" onChange={e => setName(e.target.value)}></input>

            <p>Password</p>
            <input type="password" id="register-password" placeholder="password123" onChange={e => setPassword(e.target.value)}></input>

            <p>Confirm Password</p>
            <input type="password" id="register-password-confirm" placeholder="password123"></input>

            <p className="auth-switch-link">Or <Link to="/login">login</Link> instead</p>
            <button id="register-submit" onClick={submitRegister(registerBody)}>Submit</button>
        </>
    )
}

export default Register;