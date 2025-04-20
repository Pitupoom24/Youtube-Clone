function CardVideo({content}) {

    const convertPublicDate = (date) => {
        const publish_date = new Date(date);
        const today = new Date();
        const difference_time = today.getTime() - publish_date.getTime();
        const difference_day = Math.round(difference_time / 86400000);
        return difference_day
    }

    const convertView = (viewCount) => {
        let text_view_count = '';
        if (viewCount >= 1000 && viewCount < 1000000){
            viewCount /= 1000;
            text_view_count = viewCount + 'K';
        }
        else if (viewCount >= 1000000 && viewCount < 1000000000){
            viewCount /= 1000000;
            text_view_count = viewCount + 'M';
        }
        else if (viewCount >= 1000000000){
            viewCount /= 1000000000;
            text_view_count = viewCount + 'B';
        }
        else{
            text_view_count = viewCount;
        }
        return text_view_count;
    }

  return (
    <div className='card'>
            <div className='-thumb'>
              <img src={content.video_thumbnail} alt='thumbnail'/>
            </div>
            <div className='-about'>
              <div className='-channel-img'>
                <img src={content.channel_profile_picture} alt='channel'/>
              </div>
              <div className='-detail'>
                <div className='-title'>{content.video_title}</div>
                <div className='-channel'>{content.channel_name}</div>
                <div className='-view'>{convertView(content.view_count)} views • {convertPublicDate(content.video_updated_at)} days ago</div>
              </div>
            </div>
          </div>
  )
}

export default CardVideo
