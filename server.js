const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory user store
const users = {
  'user@example.com': { password: 'Password123', name: 'Demo User' }
};

// API: check if account exists (simulate)
app.post('/api/check-account', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  if (users[email]) {
    return res.json({ exists: true });
  } else {
    return res.status(404).json({ exists: false, message: "Couldn't find your Google Account" });
  }
});

// API: login
app.post('/api/login', (req, res) => {
  const { email, password, remember } = req.body;
  // simulate processing delay for realism
  setTimeout(() => {
    const user = users[email];
    if (!user) {
      return res.status(404).json({ success: false, message: "Couldn't find your Google Account" });
    }
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Wrong password. Try again.' });
    }
    // success
    return res.json({ success: true, email, name: user.name, remember: !!remember });
  }, 300); // 300ms delay
});

// Simple inbox to redirect after login success
app.get('/inbox', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'inbox.html'));
});

app.listen(port, () => {
  console.log(`Mock Gmail login server running at http://localhost:${port}`);
});
