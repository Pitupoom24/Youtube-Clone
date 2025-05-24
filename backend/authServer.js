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

app.listen(4000, (error) => {
    if (error) {
        console.log('Error running express');
    }
    else {
        console.log('Server is running on port', 4000, 'No error detected.');
    }
});


app.post('/register', (req, res) => {
	// Get user input
	const { first_name, last_name, user_email, password } = req.body;

	// Validate user input
	if (!(first_name && last_name && user_email && password)) {
		return res.status(400).send('All input is required');
	}

	// Check if user exists
	const selectQuery = `SELECT user_email FROM users WHERE user_email = ?`;
	db.query(selectQuery, [user_email.toLowerCase()], async (err, result) => {
		if (err) {
			console.error(err);
			return res.status(500).send('Server error');
		}

		if (result.length > 0) {
			return res.status(409).send('User already exists. Please login');
		}

		// Encrypt password and insert user
		try {
			const encryptedPassword = await bcrypt.hash(password, 10);
            const createdAt = new Date();
            const updatedAt = createdAt;
			const insertQuery = `INSERT INTO users (first_name, last_name, user_email, password, user_created_at, user_updated_at) VALUES (?, ?, ?, ?, ?, ?)`;
			
			// Create user in our database
			db.query(insertQuery, [first_name, last_name, user_email.toLowerCase(), encryptedPassword, createdAt, updatedAt], (err, result) => {
				if (err) {
					console.error(err);
					return res.status(500).send('Database error');
				}

				// Create token
				const token = jwt.sign({ user_email }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '2h' });
				
				// Return new user token
				res.status(201).json({
					first_name,
					last_name,
					user_email: user_email,
                    user_created_at: createdAt,
                    user_updated_at: updatedAt,
					token
				});
			});
		} catch (error) {
			console.error(error);
			return res.status(500).send('Error encrypting password');
		}
	});
});


app.post('/login', (req, res) => {
	// Get user input
	const { user_email, password } = req.body;

	// Validate user input
	if (!(user_email && password)){
		return res.status(400).send('All input is required');
	}

	// Query the database
	const selectQuery = `SELECT user_email, password FROM users WHERE user_email = ?`;
	db.query(selectQuery, [user_email.toLowerCase()], async (err, results) => {
		if (err) {
			console.error(err);
			return res.status(500).send('Server error');
		}

		if (results.length !== 1) {
			return res.status(409).send('No user_email exists in our database. Please register first');
		}

		try {
			const match = await bcrypt.compare(password, results[0].password);
			if (match) {
				const token = jwt.sign({ user_email }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '2h' });
				return res.status(200).json({ user_email, token });
			} else {
				return res.status(400).send('Incorrect password');
			}
		} catch (err) {
			console.error(err);
			return res.status(500).send('Server error');
		}
	});
});








































// //////////////////////// REGISTER //////////////////////
// app.post('/register', async (req, res) => {
//     const { password, user_email, first_name, last_name } = req.body;

//     if (!password || !user_email || !first_name || !last_name) {
//         return res.status(400).send('Missing required fields');
//     }

//     try {
//         const hashedPassword = await bcrypt.hash(password, 10)
//         const createdAt = new Date();
//         const updatedAt = createdAt;

//         await db.execute(
//             `INSERT INTO users (password, user_email, first_name, last_name, user_created_at, user_updated_at) 
//         VALUES (?, ?, ?, ?, ?, ?)`, [hashedPassword, user_email, first_name, last_name, createdAt, updatedAt]);

//         const user = { email: user_email }
//         const accessToken = generateAccessToken(user)
//         const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET)
//         res.cookie('accessToken', accessToken, {
//             httpOnly: true,
//             secure: true,            // Only send over HTTPS
//             sameSite: 'Strict',      // CSRF protection
//             maxAge: 24 * 60 * 60 * 1000 // 1 day
//         });
//         res.status(201).json({ message: 'Authenticated successfully' });

//         // res.status(201).json({ accessToken: accessToken, refreshToken: refreshToken});
//     } catch (error) {
//         console.error('Error in registration:', error);
//         res.status(500).send('Error in registration');
//     }
// });


// //////////////////////// LOGIN //////////////////////
// app.post('/login', (req, res) => {
//     console.log('Received login request:', req.body);
//     const { user_email, password } = req.body;

//     if (!user_email || !password) {
//         console.log('Missing email or password');
//         return res.status(400).send('Missing email or password');
//     }

//     console.log('Querying database for email:', user_email);

//     db.query("SELECT password FROM users WHERE user_email = ?", [user_email], async (err, results) => {
//         if (err) {
//             console.error('Error querying database:', err);
//             return res.status(500).send('Error in login');
//         }

//         console.log('Database returned:', results);

//         if (results.length === 0) {
//             console.log('No user found with email:', user_email);
//             return res.status(401).send('Invalid email or password');
//         }

//         const hashedPassword = results[0].password;
//         console.log('Comparing passwords...');
//         const match = await bcrypt.compare(password, hashedPassword);
//         console.log('Password match result:', match);

//         if (match) {
//             const user = { email: user_email }
//             const accessToken = generateAccessToken(user)
//             const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET)

//             res.cookie('accessToken', accessToken, {
//                 httpOnly: true,
//                 secure: true,            // Only send over HTTPS
//                 sameSite: 'Strict',      // CSRF protection
//                 maxAge: 24 * 60 * 60 * 1000 // 1 day
//             });
//             res.status(201).json({ message: 'Authenticated successfully' });
//             // res.json({ accessToken: accessToken, refreshToken: refreshToken});
//         } else {
//             console.log('Password mismatch for email:', user_email);
//             res.status(401).send('Invalid email or password');
//         }
//     });
// });

// //////////////////////// NExt //////////////////////
// function generateAccessToken(user) {
//     return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
// }



