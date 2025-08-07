import './NavStyle.css'
import Search from '../Search/SearchBox'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faYoutube } from '@fortawesome/free-brands-svg-icons'
import { faBars } from '@fortawesome/free-solid-svg-icons'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { faBell } from '@fortawesome/free-regular-svg-icons'
import { useEffect, useState } from 'react'
import axios from 'axios'

function Nav() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/user-nav', {
          headers: {
            'x-access-token': token
          }
        });
        setUser(res.data);
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    };
    fetchUser();
  }, []);

  return (
    <section id='nav'>
      <div className='-brand'>
        <div className='-ham'>
          <FontAwesomeIcon icon={faBars} style={{ height: '85%', fontWeight: '200' }} />
        </div>
        <a className='-logo' href='/'>
          <FontAwesomeIcon icon={faYoutube} style={{ color: "#ff0000", height: '100%' }} />
          <div className='-text'>YouTube</div>
        </a>
      </div>

      {<Search />}

      <div className='-end'>
        <div className='-create'>
          <FontAwesomeIcon icon={faPlus} style={{ height: "20px" }} />
          <div className='-text'>Create</div>
        </div>
        <div className='-end-item'>
          <FontAwesomeIcon icon={faBell} style={{ height: "20px" }} />
        </div>
        { user ? <a className='-end-item' href='/user'>
          <img src={user?.user_profile_picture} alt='profile' className='-profile' />
        </a> : <a className='-end-item-text' href='/login'>Sign In</a>}
        
      </div>

    </section>
  )
}

export default Nav