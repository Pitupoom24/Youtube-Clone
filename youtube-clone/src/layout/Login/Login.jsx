import './LoginStyle.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:4000/login', {
                user_email: email,
                password: password,
            });

            // Store the token
            localStorage.setItem('token', response.data.token);

            alert('Login successful!');
            setEmail('');
            setPassword('');

            navigate('/user');
        } catch (err) {
            if (err.response) {
                alert(err.response.data.message || 'An error occurred during login.');
                console.error('Error response:', err.response.data);
            } else {
                alert('Error connecting to the server. ')
            }
        }
    }

    return (
        <section id='login-main-layout'>
            <div className='login-container'>
                <div className='-logo'>
                    <img src='../../../../public/images/G_logo.png' alt='Google Logo' className='-login-logo' />
                </div>
                <div className='-login-subcontainer'>
                    <div className='-header'>
                        <h1>Sign in</h1>
                        <h3>Use you Google Account</h3>
                    </div>
                    <form className='-form' onSubmit={handleSubmit}>
                        <input type='email' placeholder='Your email' className='-email' onChange={(e) => { setEmail(e.target.value) }}/>
                        <input type='password' placeholder='Your password' className='-password' onChange={(e) => { setPassword(e.target.value) }}/>
                        <div className='-buttons'>
                            <button type='button' className='-create-account'>Create account</button>
                            <button type='submit' className='-sign-in'>Sign in</button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Login
