// voice: a reciter or a translation from the library.
export const audioUrl = (library, voice, ayahNumber) =>
  `${library.audioBase}/${voice.bitrate}/${voice.id}/${ayahNumber}.mp3`;
