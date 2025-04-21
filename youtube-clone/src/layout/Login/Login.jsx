import './LoginStyle.css'

function Login() {
  return (
    <section id='login-main-layout'>
        <div className='login-container'>
            <div className='-logo'>
                <img src='../../../../public/images/G_logo.png' alt='Google Logo' className='-login-logo'/>
            </div>
            <div className='-login-subcontainer'>
                <div className='-header'>
                    <h1>Sign in</h1>
                    <h3>Use you Google Account</h3>
                </div>
                <div className='-form'>
                    <input type='email' placeholder='Your email'className='-email'/>
                    <input type='password' placeholder='Your password'className='-password'/>
                    <div className='-buttons'>
                        <button type='button' className='-create-account'>Create account</button>
                        <button type='submit' className='-sign-in'>Sign in</button>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default Login
