const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const app = express();
dotenv.config();

app.use(express.json())
app.use(bodyParser.json());
app.use(cors());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
});

db.connect((error) => {
    if (error){
        console.log('Error connecting to MySQL database');
    }
    else{
        console.log('Connected to MySQL database');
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
        if (error){
            console.error('Error fetching videos:', error);
            res.status(500).send('Error fetching videos');
        }
        else{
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
        if (error){
            console.error('Error fetching videos:', error);
            res.status(500).send('Error fetching videos');
        }
        else{
            res.json(result);
        }
    });
});

//////////////////////// SUBSCRIBE //////////////////////
app.get('/subscribe', (req, res) => {
    const query = `
    SELECT u.user_id, u.user_name, u.user_profile_picture,
        c.channel_id, c.channel_name, c.channel_profile_picture
    FROM users u
        JOIN channel_subscribe cs ON u.user_id = cs.user_id
        JOIN channels c ON cs.channel_id = c.channel_id
    `;

    db.query(query, (err, result) => {
        if (err){
            console.error('Error fetching subscriptions:', err);
            res.status(500).send('Error fetching subscriptions');
        } else {
            res.json(result);
        }
    });
});

//////////////////////// SEARCH RESULT //////////////////////
app.get('/result', (req, res) => {
    const {search_query} = req.query;

    const query = `
    SELECT vl.video_id, vl.video_title, vl.video_created_at, vl.video_thumbnail,
        c.channel_name, c.channel_profile_picture,
        p.view_count
    FROM videos_long vl
        JOIN channels c ON vl.channel_id = c.channel_id
        JOIN popular p ON vl.video_id = p.video_id
    WHERE vl.video_title LIKE ? OR c.channel_name LIKE ?;
    `;

    db.query(query, [`%${search_query}%`, `%${search_query}%`], (error, result) => {
        if (error){
            console.log('Error in searching:', error);
            res.status(500).send('Error in searching');
        } else {
            res.json(result);
        }
    });
});

//////////////////////// VDO DISPLAY PAGE //////////////////////
app.get('/watch', (req, res) => {
    const {v} = req.query;
    if (!v) {
        res.status(400).send('Invalid video parameter');
        return;
    }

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
    c.channel_profile_picture,
    p.view_count,
    p.like_count,
    (SELECT COUNT(*) FROM channel_subscribe WHERE channel_id = vl.channel_id AND user_id = ?) AS is_subscribed,
    (
        SELECT GROUP_CONCAT(CONCAT(u.user_name, ': ', cm.comment_text) ORDER BY cm.comment_created_at SEPARATOR '\n') 
        FROM comments cm
        JOIN users u ON cm.user_id = u.user_id
        WHERE cm.video_id = vl.video_id
    ) AS comments

    FROM videos_long vl
    JOIN channels c ON vl.channel_id = c.channel_id
    JOIN popular p ON vl.video_id = p.video_id
    WHERE vl.video_id = ?;
    `;

    db.query(query, [v, v], (error, result) => {
        if (error) {
            console.error('Error in searching:', error);
            result.status(500).send('Error in searching');
        } else {
            const video = result[0];
            const comments = video.comments.split('\n').map(comment => {
                const [username, content] = comment.split(': ');
                return {[username]: {content}};
            });
            video.comments = comments;
            res.json([video]);
        }
    });
});

//////////////////////// REGISTER //////////////////////
app.post('/register', async (req, res) => {
    const { password, user_email, first_name, last_name } = req.body;

    if (!password || !user_email || !first_name || !last_name) {
        return res.status(400).send('Missing required fields');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10)
      const createdAt = new Date();
      const updatedAt = createdAt;
      
      await db.execute(
        `INSERT INTO users (password, user_email, first_name, last_name, user_created_at, user_updated_at) 
        VALUES (?, ?, ?, ?, ?, ?)`, [hashedPassword, user_email, first_name, last_name, createdAt, updatedAt]);

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Error in registration:', error);
        res.status(500).send('Error in registration');
}});

//////////////////////// LOGIN //////////////////////
app.post('/login', (req, res) => {
    console.log('Received login request:', req.body);
    const { user_email, password } = req.body;
    
    if (!user_email || !password) {
        console.log('Missing email or password');
        return res.status(400).send('Missing email or password');
    }

    console.log('Querying database for email:', user_email);

    db.query("SELECT password FROM users WHERE user_email = ?", [user_email], async (err, results) => {
        if (err) {
            console.error('Error querying database:', err);
            return res.status(500).send('Error in login');
        }

        console.log('Database returned:', results);

        if (results.length === 0) {
            console.log('No user found with email:', user_email);
            return res.status(401).send('Invalid email or password');
        }

        const hashedPassword = results[0].password;
        console.log('Comparing passwords...');
        const match = await bcrypt.compare(password, hashedPassword);
        console.log('Password match result:', match);

        if (match) {
            const user = { email: user_email}
            const accessToken = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET);
            res.json({ accessToken: accessToken});
        } else {
            console.log('Password mismatch for email:', user_email);
            res.status(401).send('Invalid email or password');
        }
    });
});

//////////////////////// USER INFOMATION //////////////////////
app.get('/user', authenticateToken, (req, res) => {
    res.json({info: req.user}); 
})

// Middleware to authenticate token
function authenticateToken(req, res, next){
    const authHeader = req.headers['authorization'];        // Bearer + token
    const token = authHeader &&  authHeader.split(' ')[1]; // remove Bearer -> get token
    if (token == null) return res.sendStatus(401); // if there is no token

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        console.log('Token verified:', user);
        req.user = user;
        next();
    })
}


app.listen(3000, (error) => {    
    if (error){
        console.log('Error running express');
    }
    else{
        console.log('Server is running on port', 3000, 'No error detected.');
    }
});