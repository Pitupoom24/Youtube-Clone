import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RegisterStyle.css'



function Register() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      console.log({ firstName, lastName, email, password, confirmPassword });
      const response = await axios.post('http://localhost:4000/register', {
        first_name: firstName,
        last_name: lastName,
        user_email: email,
        password: password,
      });

      // Store the token
      localStorage.setItem('token', response.data.token);

      alert('Registration successful!');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

      navigate('/user');

    } catch (err) {
      if (err.response) {
        alert(err.response.data.message || 'An error occurred during registration.');
        console.error('Error response:', err.response.data);
      } else {
        alert('Error connecting to the server. ')
      }
    }
  }

  return (
    <section id='register-main-layout'>
      <div className='register-container'>
        <div className='-text'>
          <img src='../../../../public/images/Google_logo.png' alt='Google Logo' className='register-logo' />
          <h1>Create your Google Account</h1>
          <h3>to continue to YouTube</h3>
          <form className='-form' onSubmit={handleSubmit}>
            <div className='-name'>
              <input type='text' placeholder='First name' value={firstName} onChange={(e) => { setFirstName(e.target.value) }} />
              <input type='text' placeholder='Last name' value={lastName} onChange={(e) => { setLastName(e.target.value) }} />
            </div>
            <input type='email' placeholder='Your email Address' className='-email' value={email} onChange={(e) => { setEmail(e.target.value) }} />
            <p>You&apos;ll need to confirm that this email belongs to you</p>
            <div className='-password'>
              <input type='password' placeholder='Password' value={password} onChange={(e) => { setPassword(e.target.value) }} />
              <input type='password' placeholder='Confirm' value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value) }} />
            </div>
            <p>Use 8 or more characters with a mix of letter, numbers & symbols</p>

            <div className='-buttons'>
              <button type='button' className='-cancel'>Sign in instead</button>
              <button type='submit' className='-next'>Next</button>
            </div>
          </form>
        </div>

        <div className='-icon'>
          <img src='../../../../public/images/google-one-account.jpg' alt='Google Logo' className='register-logo' />
          <p>One account. All of Google working for you.</p>
        </div>
      </div>
    </section>
  )
}

export default Register
