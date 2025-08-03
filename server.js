const express = require('express');
const cors = require('cors');
const session = require('express-session');

const db = require('./db');
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const cartRoutes = require('./routes/cart');

const app = express();
app.use(cors({
    origin: 'http://localhost:5500',
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: 'mysecret',
    resave: false,
    saveUninitialized: false
}));

// Routes
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/cart', cartRoutes);

app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));
