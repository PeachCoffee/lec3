require('dotenv').config();
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const passport = require('passport');

require('./app_api/models/db');
require('./app_api/config/passport');

const usersRouter = require('./app_server/routes/users');
const apiRouter = require('./app_api/routes/index');

const app = express();

const cors = require('cors');
const corsOptions = {
  origin: '*',
  optionsSuccessStatus: 200 // For legacy browser support
};
app.use(cors(corsOptions));

app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-with, Content-type, Accept, Authorization');
  next();
});

/* ============================
   ✔ CORS — 반드시 제일 위에!
   ============================ */
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});

// view setup
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'pug');

// middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(passport.initialize());

// 정적 파일 제공 (public)
app.use(express.static(path.join(__dirname, 'public')));

// Angular 빌드 파일 제공
app.use(express.static(path.join(__dirname, 'app_public', 'build/browser')));

/* ============================
   ✔ API 라우터 — 딱 한 번만
   ============================ */
app.use('/users', usersRouter);
app.use('/api', apiRouter);

/* ============================
   ✔ Angular SPA fallback
   ============================ */
app.get('*', (req, res) => {
  // API 경로는 여기서 처리하지 않음
  if (req.path.startsWith('/api') || req.path.startsWith('/users')) return;
  res.sendFile(path.join(__dirname, 'app_public', 'build', 'index.html'));
});

// error handlers
// Catch unauthorised errors
// JWT Unauthorized 에러 처리
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ message: `${err.name}: ${err.message}` });
  }
  next(err);
});

// 404 처리
app.use(function(req, res, next) {
  next(createError(404));
});

// 일반 에러 처리
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});


module.exports = app;