import React from 'react';
import { useState, useEffect } from 'react';
import Tags from '../Tags/Tags';
import './ContentStyle.css';
import CardVideo from '../Card/CardVideo';
import CardShort from '../Card/CardShort';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons';

type Video = {
  video_id: string;
  [key: string]: any;
};

function Content() {
    const [videos, setVideos] = useState<Video[]>([]);
    // const [shorts, setShorts] = useState([]);

    useEffect(() => {
      const fetchVideos = async () => {
        const data = await fetch('http://localhost:3000/');
        const json = await data.json();
        setVideos(json);
      };

      // const fetchShorts = async () => {
      //   const data = await fetch('http://localhost:3000/short');
      //   const json = await data.json();
      //   setShorts(json);
      // };

      fetchVideos();
      // fetchShorts();
    },[]);


    return (
      <section id='content'>
        <Tags></Tags>
        <section id='the-cards'>

          {videos.map((video, index) => (
            <a href={`/watch?v=${video.video_id}`}><CardVideo key={index} content={video}></CardVideo></a>
            
          ))}

        </section>

        {/* <section id='shorts'>
          <div className='-section-title'>
            <FontAwesomeIcon icon={faCirclePlay} style={{height: "18px" , width: "18px", marginRight: "5px"}}/>
            Shorts</div>
          <div className='short-wrap'>

            {shorts.map((short, index) => (
              <CardShort key={index} content={short}></CardShort>
            ))}

          </div>
        </section> */}
      </section>
    )
  }
  
  export default Content