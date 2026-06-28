const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/friends', require('./routes/friends'));
app.use('/api/places', require('./routes/places'));
app.use('/api/items', require('./routes/items'));
app.use('/api/spinhistory', require('./routes/spinhistory'));

const { errorHandler } = require('./middlewares/errorHandler');

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
