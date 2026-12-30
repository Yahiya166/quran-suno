// Downloads the whole Quran text and every translation into MongoDB.
import mongoose from 'mongoose';
import { ARABIC_TEXT, LISTEN_OPTIONS, MONGODB_URI } from './config.js';
import { fetchUpstream, saveText } from './quran.js';

await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
const editions = [ARABIC_TEXT, ...Object.values(LISTEN_OPTIONS.translations).map((t) => t.text)];
for (const edition of editions) {
  const { surahs } = await fetchUpstream(`/quran/${edition}`);
  for (const s of surahs) await saveText(s.number, edition, s.ayahs);
  console.log(`${edition}: ${surahs.length} surahs saved`);
}
await mongoose.disconnect();
