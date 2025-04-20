const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
dotenv.config();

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


// **Register User**
app.post("/register", async (req, res) => {
    const { user_name, password, user_email, user_profile_picture, first_name, last_name } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const createdAt = new Date();
        const updatedAt = createdAt;

        db.query(
            `INSERT INTO users 
            (user_name, password, user_email, user_profile_picture, first_name, last_name, user_created_at, user_updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_name, hashedPassword, user_email, user_profile_picture, first_name, last_name, createdAt, updatedAt],
            (err, result) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ message: "User registration failed" });
                }
                res.status(201).json({ message: "User registered successfully" });
            }
        );
    } catch (error) {
        res.status(500).json({ message: "Error registering user" });
    }
});


// **Login User**
app.post("/login", (req, res) => {
    const { user_email, password } = req.body;

    db.query("SELECT * FROM users WHERE user_email = ?", [user_email], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ user_id: user.user_id }, "your_jwt_secret", { expiresIn: "1h" });

        res.json({
            token,
            user: {
                user_id: user.user_id,
                user_name: user.user_name,
                user_email: user.user_email,
                user_profile_picture: user.user_profile_picture,
                first_name: user.first_name,
                last_name: user.last_name,
                user_created_at: user.user_created_at,
            },
        });
    });
});

// **Get User Profile**
app.get("/profile", (req, res) => {
    const token = req.headers.authorization;

    if (!token) return res.status(403).json({ message: "No token provided" });

    jwt.verify(token, "your_jwt_secret", (err, decoded) => {
        if (err) return res.status(401).json({ message: "Invalid token" });

        db.query("SELECT user_id, user_name, user_email, user_profile_picture, first_name, last_name, user_created_at FROM users WHERE user_id = ?", 
        [decoded.user_id], 
        (err, results) => {
            if (err || results.length === 0) {
                return res.status(404).json({ message: "User not found" });
            }
            res.json(results[0]);
        });
    });
});

// **Update User Profile**
app.put("/update-profile", (req, res) => {
    const token = req.headers.authorization;
    const { user_name, user_email, user_profile_picture, first_name, last_name } = req.body;

    if (!token) return res.status(403).json({ message: "No token provided" });

    jwt.verify(token, "your_jwt_secret", (err, decoded) => {
        if (err) return res.status(401).json({ message: "Invalid token" });

        const updatedAt = new Date();

        db.query(
            `UPDATE users SET 
            user_name = ?, 
            user_email = ?, 
            user_profile_picture = ?, 
            first_name = ?, 
            last_name = ?, 
            user_updated_at = ? 
            WHERE user_id = ?`,
            [user_name, user_email, user_profile_picture, first_name, last_name, updatedAt, decoded.user_id],
            (err, result) => {
                if (err) {
                    return res.status(500).json({ message: "Profile update failed" });
                }
                res.json({ message: "Profile updated successfully" });
            }
        );
    });
});


app.listen(3000, (error) => {    
    if (error){
        console.log('Error running express');
    }
    else{
        console.log('Server is running on port', 3000, 'No error detected.');
    }
});