const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ message: 'Root works' });
});

app.get('/api/expenses', (req, res) => {
  res.json({ message: 'Direct route works!' });
});

app.listen(5001, () => {
  console.log('Test server on port 5001');
});