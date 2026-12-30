async function get(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

const requests = new Map();

// Repeat requests share one download; a failed one can be tried again.
function getOnce(path) {
  if (!requests.has(path)) {
    const request = get(path);
    request.catch(() => requests.delete(path));
    requests.set(path, request);
  }
  return requests.get(path);
}

export const fetchLibrary = () => get('/api/library');
export const fetchSurah = (number) => getOnce(`/api/surahs/${number}`);
export const fetchTranslation = (number, code) => getOnce(`/api/surahs/${number}/translations/${code}`);
