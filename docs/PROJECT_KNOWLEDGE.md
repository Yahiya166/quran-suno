# Project Knowledge

Suno Quran lets people listen to the Quran in Arabic, with or without a spoken translation. It is meant for people who may not be able to read Arabic, so listening comes first and the wording stays simple.

## Terms

- **Surah**: a chapter of the Quran. There are 114.
- **Ayah**: a verse. There are 6,236, numbered through the whole Quran for audio files.
- **Bismillah**: the opening line said before every surah except At-Tawba.
- **Siparah** (juz): one of 30 parts of roughly equal length. Copies printed in Pakistan and India start seven of them at a different verse from Saudi copies: 4 (3:92, not 3:93), 7 (5:83, not 5:82), 11 (9:94, not 9:93), 14 (15:2, not 15:1), 20 (27:60, not 27:56), 21 (29:45, not 29:46) and 23 (36:22, not 36:28). See [Greentech Apps](https://gtaf.org/support/why-do-the-starting-ayahs-of-some-juz-differ/). The Saudi division is the one Al Quran Cloud gives.
- **Hidayat**: guidance. Here, a single verse played at random from `server/data/hidayat.json`. The list was chosen by an AI agent from verses that make sense on their own, and still needs review by someone knowledgeable.
- **Edition**: one version of the text at Al Quran Cloud, such as `en.sahih`.

## What listeners can choose

- **App language**: English or Urdu
- **Mode**: Arabic and translation, Arabic only, or translation only
- **Reciter**: Mishary Alafasy, Abdurrahman As-Sudais, Abdul Basit, Mahmoud Al-Husary or Mohamed Al-Minshawi
- **List**: by surah or by siparah
- **Siparah division**: Pakistan and India (default) or Saudi Arabia
- **Translation language**: Urdu by default; see below

## My Quran Journey

Shows listeners how well they can read the Quran, and so how much learning would help, without making anyone feel judged. It follows the order of a Qaida, so that someone who knows all three levels can begin reading from the Quran itself. It is not about memorising or meaning.

| Level | Skills |
| :--- | :--- |
| Basic | Letters, marks (zabar, zer, pesh), spelling (hijje), joining, matching recitation to text |
| Advanced | Long sounds, tanween, tashdeed, silent laam, short verses |
| Hard | Noon saakin and tanween rules, qalqalah, longer madd, stopping, longer verses |

- All levels are open. The next one is suggested after 8 right out of 10.
- The rules, letter names and explanations were written by an AI agent and still need review by a qualified teacher.

- Words come from Al-Fatiha and siparah 30 exactly as written there (`server/data/practice.json`). Wrong options are other real words, never altered ones.
- It cannot judge pronunciation, and says so.

Keep the tone kind:

- Never use the words test, fail, wrong or score, and never mark a choice in red.
- "I don't know yet" is always offered, and answered kindly.
- Every stage says something true and encouraging, and leads to a next step.
- Say that it does not measure faith.

The stages are seed (0 to 3 right of 10 in a level), sapling (4 to 7), tree (8 or 9) and fruit (10).

## Translations

| Language | Text | Recording |
| :--- | :--- | :--- |
| Urdu | `ur.jalandhry` | `ur.khan` |
| English | `en.sahih` | `en.walk` |
| French | `fr.hamidullah` | `fr.leclerc` |
| Turkish | `tr.vakfi` | `tr.vakfi-audio` |
| Persian | `fa.fooladvand` | `fa.hedayatfarfooladvand` |
| Russian | `ru.kuliev` | `ru.kuliev-audio` |
| Chinese | `zh.jian` | `zh.chinese` |
| Uzbek | `uz.sodik` | `uz.sodik-audio` |

Kazakh has a recording but no matching text at the source, so it is not offered. Audio files were checked by sampling, not one by one. For the languages added after Urdu and English, nobody has yet confirmed by listening that the recording matches the text word for word.

## Sources

Text comes from [Al Quran Cloud](https://alquran.cloud/api), and audio from its CDN. Listening needs internet.
