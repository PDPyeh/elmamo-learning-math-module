require('dotenv').config();

const app = require('./app');
const { ensureDatabase } = require('./data/store');

const port = process.env.PORT || 3000;

async function bootstrap() {
  await ensureDatabase();

  app.listen(port, () => {
    console.log(`ELMAMO backend running on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start backend:', error);
  process.exit(1);
});
