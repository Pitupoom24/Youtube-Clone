import './SidebarStyle.css'
import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons'
import { faHouse } from '@fortawesome/free-solid-svg-icons'
import { faHeart } from '@fortawesome/free-regular-svg-icons'
import { faPlay } from '@fortawesome/free-solid-svg-icons'

function Sidebar() {

    const [subscribe, setSubscribe] = useState([])

    useEffect(() => {
      const fetchSubscribe = async () => {
        const data = await fetch('http://localhost:3000/short')
        const json = await data.json()
        setSubscribe(json)
      }

      fetchSubscribe();

    }, [])

    return (
      <section id='side'>
        <div className='-side-pmr'>
          <a href='#' className='-item'>
            <div className='-icon'>
              <FontAwesomeIcon icon={faHouse} style={{height: "24px", width: "24px"}}/>
            </div>
            <div className='-text'>Home</div>
          </a>
          <a href='#' className='-item'>
            <div className='-icon'>
              <FontAwesomeIcon icon={faCirclePlay} style={{height: "24px" , width: "24px"}}/>
            </div>
            <div className='-text'>Shorts</div>
          </a>
          <a href='#' className='-item'>
            <div className='-icon'>
              <FontAwesomeIcon icon={faHeart} style={{height: "24px" , width: "24px"}}/>
            </div>
            <div className='-text'>Subscriptions</div>
          </a>
          <a href='#' className='-item'>
            <div className='-icon'>
              <FontAwesomeIcon icon={faPlay} style={{height: "24px" , width: "24px"}}/>
            </div>
            <div className='-text'>YouTube Music</div>
          </a>
        </div>

        <div className='-side-sec'>
          <div className='-text' style={{fontWeight: "900"}}>Subscriptions</div>

          {subscribe.map((sub, index) => {
            return (
              <a href='#' className='-item' key={index}>
                <div className='-icon'>
                  <img src={sub.channel_profile_picture} alt='ham'></img>
                </div>
                <div className='-text'>{sub.channel_name}</div>
                <div className='-status'></div>
              </a>
            )
          })}

        </div>
      </section>
    )
  }
  
  export default Sidebar