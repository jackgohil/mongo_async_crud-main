require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/dbConn');
const { logger } = require('./middleware/logEvents');
const errorHandler = require('./middleware/errorHandler');
const verifyJWT = require('./middleware/verifyJWT');
const { schedulePromotion } = require('./utils/featuredPromotion');

const app = express();
const PORT = process.env.PORT || 3500;

connectDB();

app.use(logger);
app.use(cors({
    origin: '*',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    credentials: false
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

// Public routes
app.use('/register', require('./routes/register'));
app.use('/auth', require('./routes/auth'));
app.use('/refresh', require('./routes/refresh'));
app.use('/logout', require('./routes/logout'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Protected routes
app.use(verifyJWT);
app.use('/stories', require('./routes/api/stories'));
app.use('/stories/:storyId/comments', require('./routes/api/comments'));
app.use('/wings', require('./routes/api/wings'));
app.use('/reports', require('./routes/api/reports'));
app.use('/profile', require('./routes/api/profile'));

app.all('*', (req, res) => res.status(404).json({ message: '404 Not Found' }));
app.use(errorHandler);

mongoose.connection.once('open', () => {
    console.log('Connected to MongoDB');
    schedulePromotion();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

mongoose.connection.on('error', (err) => {
    console.error(err);
});
