import './CardCommentStyle.css';

function CardComment({user_profile_url, user_name, comment_updated_at, comment_text}) {
    const convertPublicDate = (date) => {
        const publish_date = new Date(date);
        const today = new Date();
        const difference_time = today.getTime() - publish_date.getTime();
        const difference_day = Math.round(difference_time / 86400000);
        return difference_day
    }

  return (
    <section id='card-comment-layout'>
        <div className='card-comment-container'>
            <div className='-profile'>
                <img src={user_profile_url} alt={user_name} className='-profile-image' />
            </div>
            <div className='-text'>
                <div className='-head'>
                    <div className='-username'>@{user_name}</div>
                    <div className='-days'>{convertPublicDate(comment_updated_at)} days ago</div>
                </div>
                <div className='-content'>{comment_text}</div>
            </div>
        </div>
    </section>
    
  )
};

export default CardComment
