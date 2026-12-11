const mongoose = require('mongoose');
const env = require('./env');

async function connectDatabase() {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (error) {
    console.error('Could not connect to MongoDB.');
    console.error('Check: Is MongoDB running? Is MONGODB_URI in .env correct? (Did you whitelist your IP in Atlas?)');
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = connectDatabase;
