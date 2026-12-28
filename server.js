const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo-service:27017/devopsdb';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Simple schema to store messages/notes
const Note = mongoose.model('Note', new mongoose.Schema({
  text: String,
  createdAt: { type: Date, default: Date.now }
}));

// Home page: reads RESPONSE_DELAY and sleeps for that many seconds
app.get('/', async (req, res) => {
  let delay = 0;
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'RESPONSE_DELAY'), 'utf8').trim();
    delay = parseFloat(raw) || 0;
  } catch (e) {
    delay = 0;
  }

  if (delay > 0) {
    await new Promise(resolve => setTimeout(resolve, delay * 1000));
  }

  let notes = [];
  try {
    notes = await Note.find().sort({ createdAt: -1 }).limit(10);
  } catch (err) {
    return res.status(500).send(`<h1>Database Error</h1><p>${err.message}</p>`);
  }

  const listItems = notes.map(n => `<li>${n.text}</li>`).join('');
  res.send(`
    <html>
      <head><title>DevOps Assignment 4</title></head>
      <body style="font-family: Arial; max-width: 600px; margin: 40px auto;">
        <h1>SP22-BAI-057 - DevOps A4 App</h1>
        <p><strong>Current RESPONSE_DELAY:</strong> ${delay} seconds</p>
        <form method="POST" action="/add">
          <input type="text" name="text" placeholder="Write a note..." required style="padding:8px; width:70%;" />
          <button type="submit" style="padding:8px 16px;">Add Note</button>
        </form>
        <h3>Saved Notes (from MongoDB):</h3>
        <ul>${listItems || '<li>No notes yet.</li>'}</ul>
      </body>
    </html>
  `);
});

app.post('/add', async (req, res) => {
  if (req.body.text) {
    await Note.create({ text: req.body.text });
  }
  res.redirect('/');
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));