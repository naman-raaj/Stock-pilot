require('dotenv').config();

const app = require('./src/app');
const env = require('./src/config/env');
const connectDatabase = require('./src/config/db');
const { seedProductsIfEmpty } = require('./src/services/seedService');

async function startServer() {
  await connectDatabase();

  // On the first run the products collection is empty, so seed it with data from DummyJSON
  await seedProductsIfEmpty();

  app.listen(env.port, () => {
    console.log(`API server is running at: http://localhost:${env.port}/api/health`);
  });
}

startServer();
