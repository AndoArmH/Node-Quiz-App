const express = require('express');
const app = express();
const session = require('express-session');
const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  port: '3306',
  user: 'root123',
  password: 'Password123',
  database: 'quiz'
});

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'your_secret',
  resave: false,
  saveUninitialized: false
}));

let questions = [];
let userScore = 0;

// Create a function to query the database and log
async function queryAndLog(query, variables) {
  try {
    const result = await db.query(query, variables);
    console.log(result);
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

app.get('/', async (req, res) => {
  if (!req.session.username) {
    res.redirect('/login');
  } else {
    const response = await fetch('https://opentdb.com/api.php?amount=5&category=9&type=multiple');
    const data = await response.json();
    questions = data.results;
    res.render('index', { questions });
  }
});

app.post('/submit', async (req, res) => {
  let score = 0;

  questions.forEach((question, index) => {
    const userAnswer = req.body[`question-${index}`];
    if (userAnswer === question.correct_answer) {
      score++;
    }
  });

  userScore = score;

  // Update the user's score in the database
  await queryAndLog(`
    INSERT INTO highscore (username, score)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE score = score + ?;
  `, [req.session.username, score, score]);

  res.redirect('/result');
});

app.get('/login', (req, res) => {
  res.render('login', { error: '' });
});

app.post('/login', async (req, res) => {
  const username = req.body.username;
  if (username.includes(' ')) {
    res.render('login', { error: 'Username cannot contain spaces' });
  } else {
    req.session.username = username;

    // Check if the user exists in the database, if not, create a new user
    const [result] = await queryAndLog(`
      SELECT * FROM highscore WHERE username = ?;
    `, [username]);

    if (result.length === 0) {
      await queryAndLog(`
        INSERT INTO highscore (username, score)
        VALUES (?, 0);
      `, [username]);
    }

    res.redirect('/');
  }
});

app.get('/result', async (req, res) => {
  // Get the top 5 high scores from the database
  const [highScores] = await queryAndLog(`
    SELECT * FROM highscore ORDER BY score DESC LIMIT 5;
  `);

  // Get the user's record from the database
  const [userRecord] = await queryAndLog(`
    SELECT * FROM highscore WHERE username = ?;
  `, [req.session.username]);

  res.render('result', { userScore, highScores, userRecord: userRecord[0] });
});

app.listen(3000, () => {
  console.log('Server started on port 3000');
});

// Create the highscore table
db.query(`
  CREATE TABLE IF NOT EXISTS highscore (
    username VARCHAR(255),
    score INT
  );
`);