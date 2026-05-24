const mongoose = require('mongoose');

let connectionPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI belum diisi di file .env');
    }

    connectionPromise = mongoose.connect(mongoUri).then(() => mongoose.connection);
  }

  return connectionPromise;
}

module.exports = {
  connectDatabase,
};
