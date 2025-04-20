function CardShort({content}) {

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
        <div className='short'>
            <div className='-thumb'>
            <img src={content.video_thumbnail} alt='thumbnail'/>
            </div>
            <div className='-about'>
            <div className='-detail'>
                <a href='#' className='-title'>{content.video_title}</a>
                <div className='-view'>{convertView(content.view_count)} views</div>
            </div>
            </div>
        </div>
    )
}

export default CardShort
