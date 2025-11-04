const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Simple test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is working!' });
});

app.get('/api/movies/search', (req, res) => {
  res.json({ 
    message: 'Search endpoint ready',
    query: req.query.query 
  });
});

app.listen(PORT, () => {
  console.log(`✅ Simple server running on port ${PORT}`);
});