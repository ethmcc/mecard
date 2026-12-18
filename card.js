// The manifest omits start_url so installation uses the current URL, including its query.
const params = new URLSearchParams(location.search);
const fields = ['MECARD:N:McCarthy,Ethan'];
const website = document.querySelector('section a');
for (const key of ['TEL', 'EMAIL']) {
  const value = (params.get(key) ?? params.get(key.toLowerCase()) ?? '').replace(/[\r\n]/g, '').trim();
  if (!value) continue;
  fields.push(key + ':' + value.replace(/[\\;:,"]/g, '\\$&'));

  const link = document.createElement('a');
  link.className = 'contact';
  link.textContent = value;
  if (key === 'TEL') {
    link.href = 'tel:' + value.replace(/[\s().-]/g, '');
    link.textContent = value.replace(/^\+?1(\d{3})(\d{3})(\d{4})$/, '+1 ($1) $2-$3');
  } else {
    link.href = 'mailto:' + encodeURIComponent(value).replace(/%40/g, '@');
  }
  link.prepend(document.getElementById(key).content.cloneNode(true));
  website.before(link);
}
fields.push('URL:https://ethmcc.github.io', 'NOTE:Software Engineer');

const canvas = document.querySelector('canvas');
try {
  qrcode.stringToBytes = s => Array.from(new TextEncoder().encode(s));
  const qr = qrcode(0, 'M');
  qr.addData(fields.join(';') + ';;');
  qr.make();
  const size = qr.getModuleCount();
  const scale = 12;
  canvas.width = canvas.height = (size + 8) * scale;
  const ctx = canvas.getContext('2d');
  const toggle = canvas.parentElement;
  function drawCode(monochrome) {
    toggle.setAttribute('aria-pressed', String(monochrome));
    ctx.fillStyle = monochrome ? '#fff' : '#fff0d6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = monochrome ? '#000' : '#103c3d';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (qr.isDark(y, x)) ctx.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
      }
    }
  }
  drawCode(false);
  toggle.addEventListener('click', () => drawCode(toggle.getAttribute('aria-pressed') !== 'true'));
} catch {
  canvas.closest('figure').textContent = 'Unable to encode contact details.';
}

// Keep Vite previews live and free of offline caches.
if (!document.querySelector('script[src="/@vite/client"]')) {
  function showOfflineError(message) {
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.className = 'offline-status';
    status.textContent = message;
    document.body.append(status);
  }

  async function prepareOffline() {
    if (!window.isSecureContext || !('serviceWorker' in navigator)) {
      showOfflineError('Offline setup requires HTTPS in Safari');
      return;
    }
    const registration = await navigator.serviceWorker.register('./sw.js');
    const worker = registration.installing;
    if (worker) {
      await new Promise((resolve, reject) => {
        function check() {
          if (worker.state === 'activated') resolve();
          if (worker.state === 'redundant') reject(new Error('Installation failed'));
        }
        worker.addEventListener('statechange', check);
        check();
      });
    }
    const { active } = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    channel.port1.onmessage = ({data}) => {
      channel.port1.close();
      if (!data) showOfflineError('Offline files missing. Reconnect and reload.');
    };
    active.postMessage('verify', [channel.port2]);
  }
  prepareOffline().catch(() => {
    showOfflineError('Offline setup failed. Reconnect and reload.');
  });
}
