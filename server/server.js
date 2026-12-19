import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT) || 5000;

try {
  await connectDatabase();
  const server = app.listen(port, () => console.log(`FindIt API listening on port ${port}`));

  const shutdown = async (signal) => {
    console.log(`${signal} received; closing FindIt API`);
    server.close(async () => {
      const mongoose = await import('mongoose');
      await mongoose.default.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
} catch (error) {
  console.error(`Unable to start FindIt API: ${error.message}`);
  process.exit(1);
}
