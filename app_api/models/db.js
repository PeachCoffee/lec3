// db.js (CommonJS 버전)
const mongoose = require('mongoose');
const readLine = require('readline');
mongoose.set("strictQuery", false);


const dbPassword = process.env.MONGODB_PASSWORD;
/*if (!dbPassword) {
  console.error('MONGODB_PASSWORD is not set in .env');
  process.exit(1);
}*/

//const dbURI = 'mongodb://localhost:27017/lec3';
const dbURI = `mongodb+srv://myatlasdbuser:${encodeURIComponent(dbPassword)}@cluster0.l6f6ts9.mongodb.net/Lec3`;

const connect = () => {
  mongoose.connect(dbURI)
    .catch(err => {
      console.error('Initial MongoDB connection error:', err.message);
      setTimeout(connect, 3001);
    });
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to ' + dbURI);
});

mongoose.connection.on('error', err => {
  console.log('error: ' + err);
  return connect();
});

mongoose.connection.on('disconnected', () => {
  console.log('disconnected');
});

if (process.platform === 'win32') {
  const rl = readLine.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  rl.on ('SIGINT', () => {
    process.emit("SIGINT");
  });
}

const gracefulShutdown = (msg, callback) => {
  mongoose.connection.close( () => {
    console.log(`Mongoose disconnected through ${msg}`);
    callback();
  });
};

process.once('SIGUSR2', () => {
  gracefulShutdown('nodemon restart', () => {
    process.kill(process.pid, 'SIGUSR2');
  });
});
process.on('SIGINT', () => {
  gracefulShutdown('app termination', () => {
    process.exit(0);
  });
});
process.on('SIGTERM', () => {
  gracefulShutdown('Heroku app shutdown', () => {
    process.exit(0);
  });
});

connect();

require('./locations');

require('./users');