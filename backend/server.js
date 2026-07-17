// ============================================================
// FILE: server.js
// WHAT IT DOES: This is the backend server.
//   - It runs on port 5000
//   - It receives a URL from the frontend
//   - It checks the URL for signs of phishing
//   - It sends back a result (safe / suspicious / phishing)
// HOW TO RUN: node server.js
// ============================================================

const express = require('express');  // Web framework for Node.js
const cors = require('cors');        // Allows frontend to talk to backend

const app = express();
const PORT = process.env.PORT || 5000;

// --- Setup ---
app.use(cors({ origin: '*' })); // Allow requests from our React frontend (Render-compatible)
app.use(express.json());        // Read JSON data from request body

const path = require('path');
// Serve static files from the React app dist directory
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// ============================================================
// AI DETECTION FUNCTION
// This checks the URL and returns a risk score (0-99)
// The higher the score, the more likely it is phishing
// ============================================================
function checkIfPhishing(url) {
  let score = 0;
  let reasons = [];

  // Rule 1: No HTTPS means it's not secure
  if (!url.startsWith('https://')) {
    score += 20;
    reasons.push('No HTTPS - the connection is not secure');
  }

  // Rule 2: These words appear in fake login pages
  const badWords = ['login', 'secure', 'account', 'update', 'verify', 'banking', 'password'];
  badWords.forEach(word => {
    if (url.toLowerCase().includes(word)) {
      score += 15;
      reasons.push(`Contains suspicious word: "${word}"`);
    }
  });

  // Rule 3: The @ symbol is used in phishing URLs to hide real destination
  // Example: http://google.com@evil.com  → goes to evil.com
  if (url.includes('@')) {
    score += 40;
    reasons.push('Has "@" in URL — classic phishing trick!');
  }

  // Rule 4: Very long URLs are often used to confuse people
  if (url.length > 75) {
    score += 10;
    reasons.push(`URL is very long (${url.length} characters)`);
  }

  // Rule 5: Suspicious domain endings used by scammers
  const badDomains = ['.xyz', '.top', '.click', '.info', '.biz', '.online'];
  if (badDomains.some(d => url.includes(d))) {
    score += 20;
    reasons.push('Suspicious domain type (.xyz, .top, etc.)');
  }

  // Cap the score at 99
  score = Math.min(score, 99);

  // Decide the result based on score
  if (score >= 40) {
    return {
      isPhishing: true,
      score: score,
      label: 'PHISHING',
      message: 'HIGH RISK: This URL looks like a phishing attack!',
      reasons: reasons
    };
  } else if (score >= 20) {
    return {
      isPhishing: false,
      score: score,
      label: 'SUSPICIOUS',
      message: 'MEDIUM RISK: This URL looks suspicious. Be careful!',
      reasons: reasons
    };
  } else {
    return {
      isPhishing: false,
      score: score,
      label: 'SAFE',
      message: 'LOW RISK: This URL appears to be safe.',
      reasons: reasons
    };
  }
}

// ============================================================
// API ROUTES (Endpoints the frontend can call)
// ============================================================

// Route 1: Check the server is running
app.get('/', (req, res) => {
  res.json({ message: 'Backend server is running!' });
});

// Route 2: Login endpoint
// Validates username + password and returns success/failure
const VALID_CREDENTIALS = {
  username: 'dhruv',
  password: 'dhrparg@37',
};

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  if (username === VALID_CREDENTIALS.username && password === VALID_CREDENTIALS.password) {
    console.log('Login successful for user:', username);
    return res.json({ success: true, message: 'Login successful' });
  }

  console.log('Failed login attempt for user:', username);
  return res.status(401).json({ error: 'Invalid username or password.' });
});

// Route 3: Main phishing detection endpoint
// The frontend sends a URL here, we check it and send back results
app.post('/api/check', (req, res) => {
  const { url } = req.body;

  // If no URL was sent, return an error
  if (!url) {
    return res.status(400).json({ error: 'Please provide a URL to check.' });
  }

  console.log('Checking URL:', url);

  // Run the AI check
  const result = checkIfPhishing(url);

  console.log('Result:', result.label, '| Score:', result.score);

  // Send the result back to frontend
  res.json(result);
});

// Always return the main index.html for any other requests to let React Router (if any) or frontend handle it
app.get('/*path', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// ============================================================
// START THE SERVER
// ============================================================
app.listen(PORT, () => {
  console.log('----------------------------------------------');
  console.log(`  Backend server running at: http://localhost:${PORT}`);
  console.log('  Endpoints:');
  console.log('    POST /api/login');
  console.log('    POST /api/check');
  console.log('----------------------------------------------');
});
