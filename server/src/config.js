import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  // .env is optional; the defaults below work for local development.
}

export const PORT = process.env.PORT || 5000;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/suno-quran';

export const TEXT_API = 'https://api.alquran.cloud/v1';

export const ARABIC_TEXT = 'quran-uthmani';

// Audio file: {audioBase}/{bitrate}/{id}/{global ayah number}.mp3
export const LISTEN_OPTIONS = {
  audioBase: 'https://cdn.islamic.network/quran/audio',
  reciters: [
    { id: 'ar.alafasy', bitrate: 128, name: 'Mishary Alafasy', nameUr: 'مشاری العفاسی' },
    { id: 'ar.abdurrahmaansudais', bitrate: 192, name: 'Abdurrahman As-Sudais', nameUr: 'عبدالرحمٰن السدیس' },
    { id: 'ar.abdulbasitmurattal', bitrate: 192, name: 'Abdul Basit', nameUr: 'عبدالباسط عبدالصمد' },
    { id: 'ar.husary', bitrate: 128, name: 'Mahmoud Al-Husary', nameUr: 'محمود خلیل الحصری' },
    { id: 'ar.minshawi', bitrate: 128, name: 'Mohamed Al-Minshawi', nameUr: 'محمد صدیق المنشاوی' },
  ],
  // Only languages with both a verse-by-verse recording (id) and its written text.
  translations: {
    ur: { label: 'اردو', id: 'ur.khan', bitrate: 64, text: 'ur.jalandhry', by: 'فتح محمد جالندھری', voice: 'شمشاد علی خان' },
    en: { label: 'English', id: 'en.walk', bitrate: 192, text: 'en.sahih', by: 'Saheeh International', voice: 'Ibrahim Walk' },
    fr: { label: 'Français', id: 'fr.leclerc', bitrate: 128, text: 'fr.hamidullah', by: 'Muhammad Hamidullah', voice: 'Youssouf Leclerc' },
    tr: { label: 'Türkçe', id: 'tr.vakfi-audio', bitrate: 128, text: 'tr.vakfi', by: 'Diyanet Vakfı' },
    fa: { label: 'فارسی', id: 'fa.hedayatfarfooladvand', bitrate: 40, text: 'fa.fooladvand', by: 'فولادوند', voice: 'هدایت‌فر' },
    ru: { label: 'Русский', id: 'ru.kuliev-audio', bitrate: 128, text: 'ru.kuliev', by: 'Эльмир Кулиев' },
    zh: { label: '中文', id: 'zh.chinese', bitrate: 128, text: 'zh.jian', by: '马坚' },
    uz: { label: 'Ўзбекча', id: 'uz.sodik-audio', bitrate: 128, text: 'uz.sodik', by: 'Муҳаммад Содиқ' },
  },
};
