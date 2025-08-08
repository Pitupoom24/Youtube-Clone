const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const app = express();
dotenv.config();


const cookieParser = require('cookie-parser');
app.use(cookieParser());
app.use(express.json())
app.use(bodyParser.json());
// app.use(cors());

app.use(cors({
    origin: 'http://localhost:5173', // Your React app origin
    credentials: true,               // Allow credentials (cookies)
}));

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
});

db.connect((error) => {
    if (error) {
        console.log('Error connecting to MySQL database');
    }
    else {
        console.log('Connected to MySQL database');
    }
});

app.listen(3000, (error) => {
    if (error) {
        console.log('Error running express');
    }
    else {
        console.log('Server is running on port', 3000, 'No error detected.');
    }
});


//////////////////////// MAIN //////////////////////
app.get('/', (req, res) => {
    const query = `
    SELECT vl.video_id, vl.video_title, vl.video_url, vl.video_thumbnail, vl.video_updated_at,
        c.channel_id, c.channel_name, c.channel_profile_picture, p.view_count
    FROM videos_long vl
        JOIN channels c ON vl.channel_id = c.channel_id
        JOIN popular p ON vl.video_id = p.video_id
    `;

    db.query(query, (error, result) => {
        if (error) {
            console.error('Error fetching videos:', error);
            res.status(500).send('Error fetching videos');
        }
        else {
            res.json(result);
        }
    });
});


//////////////////////// SHORT //////////////////////
app.get('/short', (req, res) => {
    const query = `
    SELECT vs.video_id, vs.video_title, vs.video_url, vs.video_thumbnail, vs.video_updated_at,
        c.channel_id, c.channel_name, c.channel_profile_picture, p.view_count
    FROM videos_short vs
        JOIN channels c ON vs.channel_id = c.channel_id
        JOIN popular p ON vs.video_id = p.video_id
    `;

    db.query(query, (error, result) => {
        if (error) {
            console.error('Error fetching videos:', error);
            res.status(500).send('Error fetching videos');
        }
        else {
            res.json(result);
        }
    });
});


//////////////////////// SUBSCRIBE //////////////////////
app.get('/subscribe', verifyToken, (req, res) => {
    const query = `
    SELECT u.user_id, u.user_name, u.user_profile_picture,
        c.channel_id, c.channel_name, c.channel_profile_picture
    FROM users u
        JOIN channel_subscribe cs ON u.user_id = cs.user_id
        JOIN channels c ON cs.channel_id = c.channel_id
    WHERE u.user_email = ?
    `;

    db.query(query, [req.user.user_email], (err, result) => {
        if (err) {
            console.error('Error fetching subscriptions:', err);
            res.status(500).send('Error fetching subscriptions');
        } else {
            res.json(result);
        }
    });
});


//////////////////////// SEARCH RESULT //////////////////////
app.get('/result', (req, res) => {
    const { search_query } = req.query;

    const query = `
    SELECT vl.video_id, vl.video_title, vl.video_created_at, vl.video_thumbnail, vl.video_description,
        c.channel_name, c.channel_profile_picture,
        p.view_count
    FROM videos_long vl
        JOIN channels c ON vl.channel_id = c.channel_id
        JOIN popular p ON vl.video_id = p.video_id
    WHERE vl.video_title LIKE ? OR c.channel_name LIKE ?;
    `;

    db.query(query, [`%${search_query}%`, `%${search_query}%`], (error, result) => {
        if (error) {
            console.log('Error in searching:', error);
            res.status(500).send('Error in searching');
        } else {
            res.json(result);
        }
    });
});


//////////////////////// VDO DISPLAY PAGE //////////////////////
app.get('/watch', (req, res) => {
    const { v } = req.query;
    if (!v) {
        res.status(400).send('Invalid video parameter');
        return;
    }

    const user_email = getUserEmail(req);

    const query = `
    SELECT 
    vl.video_id,
    vl.video_title,
    vl.video_description,
    vl.video_duration,
    vl.video_thumbnail,
    vl.video_url,
    vl.video_created_at,
    c.channel_name,
    c.channel_id,
    c.channel_profile_picture,
    (SELECT COUNT(*) FROM channel_subscribe cs WHERE cs.channel_id = vl.channel_id) AS subscriber_count,
    p.view_count,
    p.like_count,
    (SELECT COUNT(*) FROM channel_subscribe cs WHERE cs.channel_id = vl.channel_id AND cs.user_id = (SELECT u.user_id FROM users u WHERE u.user_email=?)) AS is_subscribed,
    (
        SELECT GROUP_CONCAT(CONCAT(u.user_name, ': ', u.user_profile_picture, ': ', cm.comment_text, ': ', cm.comment_updated_at) ORDER BY cm.comment_created_at SEPARATOR '\n') 
        FROM comments cm
        JOIN users u ON cm.user_id = u.user_id
        WHERE cm.video_id = vl.video_id
    ) AS comments

    FROM videos_long vl
        JOIN channels c ON vl.channel_id = c.channel_id
        JOIN popular p ON vl.video_id = p.video_id

    WHERE vl.video_id = ?;
    `;

    db.query(query, [user_email, v], (error, result) => {
        if (error) {
            console.error('Error in searching:', error);
            result.status(500).send('Error in searching');
            return;
        }

        if (result.length === 0) {
            res.status(404).send('Video not found');
            return;
        }

        const video = result[0];
        let comments = [];

        if (video.comments !== null) {
            comments = video.comments.split('\n').map(comment => {
                const [username, profile, content, updatedAt] = comment.split(': ');
                return { [username]: { profile, content, updatedAt } };
            });
        }

        video.comments = comments;
        res.json(video);

    });
});

//////////////////////// COMMENTS //////////////////////
app.get('/comments', (req, res) => {
    const { v } = req.query;
    if (!v) {
        res.status(400).send('Invalid video parameter');
        return;
    }

    const query = `
     SELECT GROUP_CONCAT(CONCAT(u.user_name, ': ', u.user_profile_picture, ': ', cm.comment_text, ': ', cm.comment_updated_at) ORDER BY cm.comment_created_at SEPARATOR '\n') AS comments
        FROM comments cm
        JOIN users u ON cm.user_id = u.user_id
        WHERE cm.video_id = ?
    `;

    db.query(query, [v], (error, result) => {
        if (error) {
            console.error('Error in searching:', error);
            res.status(500).send('Error in searching');
            return;
        }

        const rawComments = result[0]?.comments;

        if (!rawComments) {
            res.json([]); // Return empty list if no comments found
            return;
        }

        const comments = rawComments.split('\n').map(comment => {
            const [username, profile, content, updatedAt] = comment.split(': ');
            return {
                username,
                profile,
                content,
                updatedAt
            };
        });

        res.json(comments);
    });
});


// //////////////////////// VDO DISPLAY PAGE //////////////////////
// app.get('/watch', (req, res) => {
//     const { v } = req.query;
//     if (!v) {
//         res.status(400).send('Invalid video parameter');
//         return;
//     }

//     const user_email = getUserEmail(req);

//     const query = `
//     SELECT 
//     vl.video_id,
//     vl.video_title,
//     vl.video_description,
//     vl.video_duration,
//     vl.video_thumbnail,
//     vl.video_url,
//     vl.video_created_at,
//     c.channel_name,
//     c.channel_profile_picture,
//     p.view_count,
//     p.like_count,
//     (SELECT COUNT(*) FROM channel_subscribe cs WHERE cs.channel_id = vl.channel_id AND cs.user_id = (SELECT u.user_id FROM users u WHERE u.user_email=?)) AS is_subscribed,
//     (
//         SELECT GROUP_CONCAT(CONCAT(u.user_name, ': ', u.user_profile_picture, ': ', cm.comment_text, ': ', cm.comment_updated_at) ORDER BY cm.comment_created_at SEPARATOR '\n') 
//         FROM comments cm
//         JOIN users u ON cm.user_id = u.user_id
//         WHERE cm.video_id = vl.video_id
//     ) AS comments

//     FROM videos_long vl
//         JOIN channels c ON vl.channel_id = c.channel_id
//         JOIN popular p ON vl.video_id = p.video_id

//     WHERE vl.video_id = ?;
//     `;

//     db.query(query, [user_email, v], (error, result) => {
//         if (error) {
//             console.error('Error in searching:', error);
//             result.status(500).send('Error in searching');
//             return;
//         }

//         if (result.length === 0) {
//             res.status(404).send('Video not found');
//             return;
//         }

//         const video = result[0];
//         let comments = [];

//         if (video.comments !== null) {
//             comments = video.comments.split('\n').map(comment => {
//                 const [username, profile, content, updatedAt] = comment.split(': ');
//                 return { [username]: { profile, content, updatedAt } };
//             });
//         }

//         video.comments = comments;
//         res.json(video);

//     });
// });


//////////////////////// SUBSCRIBE //////////////////////
app.post('/subscribe', verifyToken, (req, res) => {
    const { channel_id } = req.body;
    const user_email = req.user.user_email;

    const query = `
    INSERT INTO channel_subscribe (user_id, channel_id)
    VALUES (
        (SELECT user_id FROM users WHERE user_email = ?),
        ?
    )
    `;

    db.query(query, [user_email, channel_id], (err, result) => {
        if (err) {
            console.error('Error subscribing to channel:', err);
            res.status(500).send('Error subscribing to channel');
        } else {
            res.json({ message: 'Subscribed successfully', user_email: user_email, channel_id: channel_id });
        }
    });
});

//////////////////////// UNSUBSCRIBE //////////////////////
app.delete('/unsubscribe', verifyToken, (req, res) => {
    const { channel_id } = req.body;
    const user_email = req.user.user_email;

    const query = `
    DELETE FROM channel_subscribe
    WHERE user_id = (SELECT user_id FROM users WHERE user_email = ?)
    AND channel_id = ?
    `;

    db.query(query, [user_email, channel_id], (err, result) => {
        if (err) {
            console.error('Error unsubscribing to channel:', err);
            res.status(500).send('Error unsubscribing to channel');
        } else {
            res.json({ message: 'Unsubscribed successfully', user_email: user_email, channel_id: channel_id });
        }
    });
});

//////////////////////// IS SUBSCRIBED //////////////////////
app.get('/is-subscribed', (req, res) => {
    const { channel_id } = req.query;
    const user_email = getUserEmail(req);

    if (!channel_id) {
        return res.status(400).json({ error: 'channel_id is required' });
    }

    if (!user_email) {
        return res.status(200).json({ signed_in: false, is_subscribed: 0 });
    }

    const query = `
        SELECT COUNT(*) AS is_subscribed
        FROM channel_subscribe
        WHERE user_id = (SELECT user_id FROM users WHERE user_email = ?)
        AND channel_id = ?
    `;

    db.query(query, [user_email, channel_id], (err, result) => {
        if (err) {
            console.error('Error checking subscription status:', err);
            return res.status(500).send('Error checking subscription status');
        }

        res.json({
            signed_in: true,
            is_subscribed: result[0].is_subscribed > 0 ? 1 : 0
        });
    });
});


//////////////////////// USER INFOMATION //////////////////////
app.get('/user', verifyToken, (req, res) => {
    const query = `
    SELECT user_id, user_name, user_email, user_profile_picture, first_name, last_name, user_created_at, user_updated_at
    FROM users
    WHERE user_email = ?
    `;

    db.query(query, [req.user.user_email], (err, result) => {
        if (err) {
            console.error('Error fetching user information:', err);
            res.status(500).send('Error fetching user information');
        } else {
            res.json(result[0]);
        }
    });
})

app.get('/user-nav', verifyToken, (req, res) => {
    const query = `
    SELECT user_id, user_name, user_email, user_profile_picture, first_name, last_name
    FROM users
    WHERE user_email = ?
    `;

    db.query(query, [req.user.user_email], (err, result) => {
        if (err) {
            console.error('Error fetching user information:', err);
            res.status(500).send('Error fetching user information');
        } else {
            res.json(result[0]);
        }
    });
})

app.patch('/user-update', verifyToken, (req, res) => {
    const { user_name, user_profile_picture, first_name, last_name } = req.body;
    const user_email = req.user.user_email;

    const fields = [];
    const values = [];

    if (user_name !== undefined) {
        fields.push('user_name = ?');
        values.push(user_name);
    }
    if (user_profile_picture !== undefined) {
        fields.push('user_profile_picture = ?');
        values.push(user_profile_picture);
    }
    if (first_name !== undefined) {
        fields.push('first_name = ?');
        values.push(first_name);
    }
    if (last_name !== undefined) {
        fields.push('last_name = ?');
        values.push(last_name);
    }

    if (fields.length === 0) {
        return res.status(400).send('No valid fields provided to update');
    }

    fields.push('user_updated_at = NOW()');

    const query = `
        UPDATE users
        SET ${fields.join(', ')}
        WHERE user_email = ?
    `;
    values.push(user_email);
    console.log('Query:', query);
    console.log('Values:', values);

    db.query(query, values, (err, result) => {
        if (err) {
            console.error('Error updating user information:', err);
            res.status(500).send('Error updating user information');
        } else {
            res.json({
                message: 'User information updated successfully',
                user_email: user_email,
                user_name: user_name || req.user.user_name,
                user_profile_picture: user_profile_picture || req.user.user_profile_picture,
                first_name: first_name || req.user.first_name,
                last_name: last_name || req.user.last_name
            });
        }
    });
});



// Middleware to authenticate token
function verifyToken(req, res, next) {
    const token = req.body.token || req.query.token || req.headers['x-access-token'];

    if (!token) {
        return res.status(403).send('A token is required for authentication');
    }

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded;
        console.log('Decoded token:', decoded);
        console.log('User:', req.user);
    } catch (err) {
        return res.status(401).send('Invalid token');
    }

    return next();
};

function getUserEmail(req) {
    const token = req.headers['x-access-token'];
    if (!token) {
        return null
    }
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        return decoded.user_email;
    } catch (err) {
        return null;
    }
};







// // Middleware to authenticate token
// function authenticateToken(req, res, next) {
//     // const authHeader = req.headers['authorization'];        // Bearer + token
//     // const token = authHeader &&  authHeader.split(' ')[1]; // remove Bearer -> get token
//     // if (token == null) return res.sendStatus(401); // if there is no token

//     const token = req.cookies.accessToken;

//     if (!token) return res.sendStatus(401);

//     jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
//         if (err) return res.sendStatus(403);
//         console.log('Token verified:', user);
//         req.user = user;
//         next();
//     })
// }