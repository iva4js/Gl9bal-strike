export function createHud() {
  const $ = id => document.getElementById(id);
  let frames = 0, time = 0, note = '';
  $('full').addEventListener('click', async () => {
    try {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');
    } catch {}
  });
  return {
    progress(v, url) { $('bar').value = v; $('status').textContent = url ? `Завантаження: ${url.split('/').pop()}` : 'Завантаження…'; },
    ready(errors) {
      $('loading').hidden = true;
      $('hud').hidden = false;
      if (errors.length) note = ` · не завантажено файлів: ${errors.length}`;
    },
    fail(err) { $('status').textContent = `Помилка запуску: ${err.message}`; },
    update(dt) {
      frames++; time += dt;
      if (time < 0.5) return;
      $('info').textContent = `FPS ${Math.round(frames / time)}${note}`;
      frames = 0; time = 0;
    }
  };
}
