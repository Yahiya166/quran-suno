import mongoose from 'mongoose';
import { app } from './app.js';
import { MONGODB_URI, PORT } from './config.js';

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.warn(`MongoDB unavailable, using memory only: ${err.message}`));

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server running on http://localhost:${PORT}`);
});
