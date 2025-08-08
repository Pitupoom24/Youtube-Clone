import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../../components/Nav/Nav';
import './WatchStyle.css';
import CardComment from '../../components/Card/CardComment';
import axios from 'axios';

function Watch() {
    const navigate = useNavigate();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const videoId = searchParams.get('v');
    const [video, setVideo] = useState(null);
    const [error, setError] = useState(null);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([]);
    const [user, setUser] = useState(null);
    const [isSubscribed, setIsSubscribed] = useState(null);

    const fetchIsSubscribed = async () => {
        try {
            if (!video?.channel_id) return;

            const token = localStorage.getItem('token');
            const resp = await axios.get('http://localhost:3000/is-subscribed', {
                headers: {
                    'x-access-token': token
                },
                params: {
                    channel_id: video.channel_id
                }
            });
            setIsSubscribed(resp.data);
        } catch (error) {
            console.log("Fail to fetch subscription info", error);
            setIsSubscribed(null);
        }
    };

    const handleSubscribeButton = async () => {
        // Not signed in? → redirect to login
        if (!isSubscribed?.signed_in) {
            navigate('/login');
            return;
        }

        const token = localStorage.getItem('token');
        const headers = { 'x-access-token': token };

        if (isSubscribed.is_subscribed) {
            // Unsubscribe (DELETE)
            try {
                await axios.delete('http://localhost:3000/unsubscribe', {
                    headers,
                    data: { channel_id: video.channel_id },
                });
                await fetchIsSubscribed();  // re-check status
            } catch (err) {
                console.error('Unable to unsubscribe:', err);
            }
        } else {
            // Subscribe (POST)
            try {
                await axios.post(
                    'http://localhost:3000/subscribe',
                    { channel_id: video.channel_id },
                    { headers }
                );
                await fetchIsSubscribed();  // re-check status
            } catch (err) {
                console.error('Unable to subscribe:', err);
            }
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (comment.trim() === '') return;

        const token = localStorage.getItem('token');
        const headers = { 'x-access-token': token };

        try {
            const resp = await axios.post(
                'http://localhost:3000/comment',
                { video_id: video.video_id, comment_text: comment },
                { headers }
            );
            setComment('');
            const commentsResp = await axios.get(`http://localhost:3000/comments?v=${videoId}`);
            setComments(commentsResp.data || []);
            console.log("Add comment successfully, here is resp:", resp);
        } catch (error) {
            console.error('Unable to add a comment:', err);
        }
    };

    useEffect(() => {
        const fetchVideoDetails = async () => {
            try {
                const resp = await axios.get(`http://localhost:3000/watch?v=${videoId}`);
                setVideo(resp.data);
                console.log(resp.data);
            } catch (error) {
                console.error('Error fetching video details:', error);
                setError('Failed to load video');
            }
        };

        if (videoId) {
            fetchVideoDetails();
        } else {
            setError('No video ID provided');
        }
    }, [videoId]);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                const resp = await axios.get(`http://localhost:3000/comments?v=${videoId}`);
                setComments(resp.data || []);
            } catch (error) {
                console.error('Failed to load comments:', error);
                setComments([]);
            }
        };

        if (videoId) {
            fetchComments();
        }
    }, [videoId]);

    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const token = localStorage.getItem('token');
                const resp = await axios.get('http://localhost:3000/user', {
                    headers: {
                        'x-access-token': token
                    }
                });
                setUser(resp.data);
            } catch (error) {
                console.log("No signed-in user or fail to fetch user info");
                setUser(null);
            }
        };

        fetchUserInfo();
    }, []);

    useEffect(() => {
        fetchIsSubscribed();
    }, [video?.channel_id]);

    if (error) {
        return <div>Error: {error}</div>;
    }

    if (!video) {
        return <div>Loading...</div>;
    }

    return (
        <section id='watch-main-layout'>
            <Nav />
            <div className='watch-container'>
                <div className='-video'>
                    <iframe
                        className='-video-player'
                        width="100%"
                        height="500"
                        src={`https://www.youtube.com/embed/${new URLSearchParams(new URL(video.video_url).search).get("v")}?autoplay=1`}
                        title={video.video_title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>

                <div className='-title'>{video.video_title}</div>

                <div className='-head'>
                    <div className='-channel-logo'>
                        <img src={video.channel_profile_picture} alt='channel profile' />
                    </div>
                    <div className='-channel-detail'>
                        <div className='-name'>{video.channel_name}</div>
                        <div className='-subscribers'>
                            {video.subscriber_count ? `${video.subscriber_count} subscribers` : 'No subscriber'}
                        </div>
                    </div>
                    <button onClick={handleSubscribeButton} className={`-subscribe-button-${isSubscribed?.signed_in && isSubscribed?.is_subscribed ? 'subscribed' : 'notSubscribed'}`}>
                        {isSubscribed?.signed_in && isSubscribed?.is_subscribed
                            ? 'Subscribed'
                            : 'Subscribe'}
                    </button>

                    <div className='-reaction'>
                        <button className='-like'>Like ({video.like_count})</button>
                        <button className='-dislike'>Dislike</button>
                    </div>
                </div>

                <div className='-detail'>{video.video_description}</div>

                <div className='-comments'>
                    <div className='-count'>{comments.length} Comments</div>

                    {user?.user_name && (
                        <form className='-myself' onSubmit={handleCommentSubmit}>
                            <div className='-self-profile'>
                                <img src={user.user_profile_picture} alt={user.user_name} />
                            </div>
                            <input
                                type='text'
                                className='-comment-input'
                                placeholder='Add a comment...'
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                            <button type='submit'>Comment</button>
                        </form>
                    )}

                    {comments.map((commentObj, idx) => (
                        <CardComment
                            key={idx}
                            user_profile_url={commentObj.profile}
                            user_name={commentObj.username}
                            comment_updated_at={commentObj.updatedAt}
                            comment_text={commentObj.content}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Watch;
