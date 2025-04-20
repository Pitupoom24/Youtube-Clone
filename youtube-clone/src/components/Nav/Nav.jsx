import './NavStyle.css'
import Search from '../Search/SearchBox'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faYoutube } from '@fortawesome/free-brands-svg-icons'
import { faBars } from '@fortawesome/free-solid-svg-icons'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { faBell } from '@fortawesome/free-regular-svg-icons'

function Nav() {
  return (
    <section id='nav'>
      <div className='-brand'>
        <div className='-ham'>
          {/* <img src='https://dummyimage.com/24x24' alt='ham'></img> */}
          <FontAwesomeIcon icon={faBars} style={{height: '85%', fontWeight: '200'}}/>
        </div>
        <div className='-logo'>
        {/* <img src='https://dummyimage.com/97x20' alt='ham'></img> */}
          <FontAwesomeIcon icon={faYoutube} style={{color: "#ff0000", height: '100%'}} />
          <div className='-text'>YouTube</div>
        </div>
      </div>
        
      {<Search/>}

      <div className='-end'>
        <div className='-create'>
          <FontAwesomeIcon icon={faPlus} style={{height: "20px"}}/>
          <div className='-text'>Create</div>
        </div>
        <div className='-end-item'>
          <FontAwesomeIcon icon={faBell} style={{height: "20px"}}/>
        </div>
        <div className='-end-item'>x</div>
      </div>

    </section>
  )
}

export default Nav