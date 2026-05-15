require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const session = require('express-session'); 
const flash = require('connect-flash');

const app = express();
const port = process.env.PORT || 3000;


// 1. CẤU HÌNH VIEW ENGINE 

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views')); 

// 2. MIDDLEWARES & SESSION

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'static')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'jwtcookie@tanvyqazplm',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use(flash());
app.use((req, res, next) => {
    res.locals.username = req.session.username || null;
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    next();
});

app.get('/', (req, res) => {
    res.render('welcome'); 
});

const flashcardRoutes = require('./src/routes/flashcardRoutes');
const authRoutes = require('./src/routes/authRoutes');
const { notFound, errorHandler } = require('./src/middlewares/errorMiddleware');

app.use('/auth', authRoutes);
app.use('/flashcard', flashcardRoutes);
app.use('/', flashcardRoutes);

// Error handling middleware (last in the stack)
app.use(notFound);
app.use(errorHandler);


const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flashcard_db';
mongoose.connect(mongoURI)
    .then(() => console.log(' Đã kết nối thành công với MongoDB!'))
    .catch((err) => console.error(' Lỗi kết nối MongoDB:', err));


app.listen(port, () => {
    console.log(` Server đang chạy tại http://localhost:${port}`);
});