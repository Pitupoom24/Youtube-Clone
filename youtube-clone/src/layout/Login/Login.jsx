import './LoginStyle.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CustomAlert from '../../components/CustomAlert/CustomAlert';

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [alert, setAlert] = useState({ message: '', type: '', visible: false });

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:4000/login', {
                user_email: email,
                password: password,
            });


            localStorage.setItem('token', response.data.token);

            setEmail('');
            setPassword('');

            navigate('/');

        } catch (err) {
            if (err.response) {
                setAlert({ message: err.response.data.message || 'An error occurred during login.', type: 'error', visible: true });
                setTimeout(() => {
                    setAlert({ ...alert, visible: false });
                }, 3000);
                console.error('Error response:', err.response.data);
            } else {
                setAlert({ message: 'Error connecting to the server.', type: 'error', visible: true });
                setTimeout(() => {
                    setAlert({ ...alert, visible: false });
                }, 3000);
            }
        }
    }

    return (
        <section id='login-main-layout'>
            <div className='login-container'>
                <a href='/'>
                    <div className='-logo'>
                        <img src='../../../../public/images/G_logo.png' alt='Google Logo' className='-login-logo' />
                    </div>
                </a>

                <div className='-login-subcontainer'>
                    <div className='-header'>
                        <h1>Sign in</h1>
                        <h3>Use you Google Account</h3>
                    </div>
                    <form className='-form' onSubmit={handleSubmit}>
                        <input type='email' placeholder='Your email' className='-email' onChange={(e) => { setEmail(e.target.value) }} />
                        <input type='password' placeholder='Your password' className='-password' onChange={(e) => { setPassword(e.target.value) }} />
                        <div className='-buttons'>
                            <a href='/register' className='-create-account'>Create account</a>
                            <button type='submit' className='-sign-in'>Sign in</button>
                        </div>
                    </form>
                </div>
            </div>
            {alert.visible && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ ...alert, visible: false })} />}
        </section>
    )
}

export default Login
