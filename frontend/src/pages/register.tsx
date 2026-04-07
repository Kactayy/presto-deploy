import axios from 'axios';
import { useState } from 'react';
import { Link } from "react-router-dom";

// async function SubmitRegistration() {
//     const register = async () => {
//         const response = await axios.post('http://localhost:5005/admin/auth/register', {
//             email,
//             password,
//             name
//         });
//     }
// }


function Register({ onRegisterSuccess }) {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');


    const register = async () => {
        const response = await axios.post('http://localhost:5005/admin/auth/register', {
            email,
            password,
            name
        });
        const token = response.data.token;
        if (token) {
            onRegisterSuccess(token);
        }
    }

    return (
        <>
            <form id="register-form">
                <label htmlFor="register-email">Email</label>
                <input type="text" id="register-email" placeholder="example@domain.com" onChange={e => setEmail(e.target.value)} ></input>

                <label htmlFor="register-name">Name</label>
                <input type="text" id="register-name" placeholder="my name" onChange={e => setName(e.target.value)}></input>

                <label htmlFor="register-password">Password</label>
                <input type="password" id="register-password" placeholder="password123" onChange={e => setPassword(e.target.value)}></input>

                <label htmlFor="register-password-confirm">Confirm Password</label>
                <input type="password" id="register-password-confirm" placeholder="password123"></input>

                <p className="auth-switch-link">Or <Link to="/">login</Link> instead</p>
                <button id="register-submit" onClick={register}>Submit</button>
            </form>
        </>
    )
}

export default Register;