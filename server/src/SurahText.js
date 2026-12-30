import mongoose from 'mongoose';

// One document per surah per edition (Arabic text or a translation).
const schema = new mongoose.Schema({
  surah: { type: Number, required: true },
  edition: { type: String, required: true },
  ayahs: [{ _id: false, number: Number, text: String }],
});
schema.index({ surah: 1, edition: 1 }, { unique: true });

export const SurahText = mongoose.model('SurahText', schema);
