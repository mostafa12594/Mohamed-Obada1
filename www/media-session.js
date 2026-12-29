/* إشعار التشغيل وأزرار السماعات باستخدام Media Session القياسي فقط.
   لا يتم استدعاء أي إضافة Android أصلية عند بدء الصوت؛ لتجنب إغلاق التطبيق
   على الأجهزة القديمة أو إصدارات Android الحديثة. */
(function () {
  'use strict';
  const audio = document.getElementById('audio');
  const titleEl = document.getElementById('fName');
  if (!audio) return;
  const supported = 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined';
  const iconUrl = new URL('./icon.webp', location.href).href;
  function setMetadata() {
    if (!supported) return;
    const title = (titleEl && titleEl.textContent.trim()) || 'القرآن الكريم';
    try { navigator.mediaSession.metadata = new MediaMetadata({
      title, artist: 'القارئ محمد عبادة', album: 'تلاوات القرآن الكريم',
      artwork: [{ src: iconUrl, sizes: '512x512', type: 'image/webp' }]
    }); } catch (_) {}
  }
  function setState(state) {
    if (!supported) return;
    try { navigator.mediaSession.playbackState = state; } catch (_) {}
  }
  function onAction(action, handler) {
    if (!supported) return;
    try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
  }
  audio.addEventListener('play', () => { document.body.classList.add('started'); setMetadata(); setState('playing'); });
  audio.addEventListener('loadedmetadata', setMetadata);
  audio.addEventListener('pause', () => setState('paused'));
  audio.addEventListener('ended', () => setState('none'));
  onAction('play', () => { const result = audio.play(); if (result && typeof result.catch === 'function') result.catch(() => {}); });
  onAction('pause', () => audio.pause());
  onAction('seekbackward', detail => { const offset = detail && Number.isFinite(detail.seekOffset) ? detail.seekOffset : 10; audio.currentTime = Math.max(0, audio.currentTime - offset); });
  onAction('seekforward', detail => { const offset = detail && Number.isFinite(detail.seekOffset) ? detail.seekOffset : 10; const end = Number.isFinite(audio.duration) ? audio.duration : audio.currentTime + offset; audio.currentTime = Math.min(end, audio.currentTime + offset); });
  onAction('previoustrack', () => document.getElementById('prev')?.click());
  onAction('nexttrack', () => document.getElementById('next')?.click());
})();
