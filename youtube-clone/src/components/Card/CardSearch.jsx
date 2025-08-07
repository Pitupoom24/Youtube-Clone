import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisV } from '@fortawesome/free-solid-svg-icons';


function CardSearch({result}) {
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
            <img src={result.video_thumbnail} alt={result.channel_name}></img>
        </div>
        <div className='-about'>
            <div className='-detail'>
                <div className='-title'>{result.video_title}</div>
                <div className='-view'>{convertView(result.view_count)} views • {convertPublicDate(result.video_created_at)} days ago</div>
                <div className='-channel'>
                    <div className='-channel-image'>
                        <img src={result.channel_profile_picture} alt={result.channel_name}></img>
                    </div>
                    <div className='-channel-name'>{result.channel_name}</div>
                </div>
                <div className='-caption'>{result.video_description}</div>
                <div className='-option'>
                    <FontAwesomeIcon icon={faEllipsisV} />
                </div>
            </div>
        </div>
    </div>
  )
};

CardSearch.propTypes = {
    result: PropTypes.shape({
        video_thumbnail: PropTypes.string.isRequired,
        channel_name: PropTypes.string.isRequired,
        video_title: PropTypes.string.isRequired,
        view_count: PropTypes.number.isRequired,
        video_created_at: PropTypes.string.isRequired,
        channel_profile_picture: PropTypes.string.isRequired,
    }).isRequired,
};

export default CardSearch
