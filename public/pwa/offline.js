const sessionKey = 'rozcast:offline-session';
const audio = document.querySelector('#audio');
const status = document.querySelector('#status');
const emptyMessage = status.textContent;
let audioUrl;

window.addEventListener('storage', (event) => {
  if (event.key !== sessionKey && event.key !== null) return;
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audio.removeAttribute('src');
  audio.load();
  audio.hidden = true;
  status.textContent = emptyMessage;
});

async function loadBriefing() {
  const rawSession = localStorage.getItem(sessionKey);
  if (!rawSession) return;
  const { userId, cacheName } = JSON.parse(rawSession);
  const saved = await caches.match('/pwa/last-briefing', { cacheName });
  if (!saved) return;
  const blob = await saved.blob();
  if (localStorage.getItem(sessionKey) !== rawSession) return;

  const positionKey = `rozcast:playback:${userId}:${saved.headers.get('X-Rozcast-Briefing')}`;
  const position = Number(localStorage.getItem(positionKey));
  function savePosition() {
    if (!audio.src || audio.readyState < 1 || localStorage.getItem(sessionKey) !== rawSession) return;
    if (audio.ended || audio.currentTime >= audio.duration) localStorage.removeItem(positionKey);
    else localStorage.setItem(positionKey, String(Math.floor(audio.currentTime)));
  }

  audio.addEventListener('loadedmetadata', () => {
    if (position > 0 && position < audio.duration) audio.currentTime = position;
  }, { once: true });
  for (const name of ['timeupdate', 'pause', 'seeked', 'ended']) audio.addEventListener(name, savePosition);
  window.addEventListener('pagehide', savePosition);
  audio.addEventListener('error', () => {
    if (audio.src) status.textContent = 'This saved audio could not be played.';
  });

  status.textContent = decodeURIComponent(saved.headers.get('X-Rozcast-Title') ?? 'Saved briefing');
  audioUrl = URL.createObjectURL(blob);
  audio.src = audioUrl;
  audio.hidden = false;
}

loadBriefing().catch(() => {
  status.textContent = 'Offline storage is unavailable on this device.';
});
