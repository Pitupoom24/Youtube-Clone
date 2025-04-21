import './RegisterStyle.css'

function Register() {
  return (
    <section id='register-main-layout'>
      <div className='register-container'>
        <div className='-text'>
          <img src='../../../../public/images/Google_logo.png' alt='Google Logo' className='register-logo'/>
          <h1>Create your Google Account</h1>
          <h3>to continue to YouTube</h3>
          <form className='-form'>
            <div className='-name'>
              <input type='text' placeholder='First name'/>
              <input type='text' placeholder='Last name'/>
            </div>
            <input type='email' placeholder='Your email Address'className='-email'/>
            <p>You&apos;ll need to confirm that this email belongs to you</p>
            <div className='-password'>
              <input type='password' placeholder='Password'/>
              <input type='password' placeholder='Confirm'/>
            </div>
            <p>Use 8 or more characters with a mix of letter, numbers & symbols</p>

            <div className='-buttons'>
              <button type='button' className='-cancel'>Sign in instead</button>
              <button type='submit' className='-next'>Next</button>
            </div>
          </form>
        </div>

        <div className='-icon'>
          <img src='../../../../public/images/google-one-account.jpg' alt='Google Logo' className='register-logo'/>
          <p>One account. All of Google working for you.</p>
        </div>
      </div>
    </section>
  )
}

export default Register
