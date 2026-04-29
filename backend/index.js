const express = require('express');
const cors = require('cors');
const flowRouter = require('./routes/flow');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/flow', flowRouter);

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});
