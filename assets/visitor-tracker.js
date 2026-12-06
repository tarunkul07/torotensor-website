(() => {
  const productionHosts = new Set(['torotensor.com', 'www.torotensor.com']);
  if (!productionHosts.has(window.location.hostname.toLowerCase())) return;
  if (document.getElementById('visitor-tracker') || document.getElementById('mapmyvisitors')) return;

  const footer = document.querySelector('.site-footer .container') || document.querySelector('.site-footer') || document.querySelector('footer');
  const container = document.createElement('div');
  container.id = 'visitor-tracker';
  Object.assign(container.style, {
    display: 'flex',
    justifyContent: 'flex-end',
    padding: '16px 0',
    maxWidth: '100%'
  });

  const link = document.createElement('a');
  link.href = 'https://mapmyvisitors.com/web/1c7rw';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'View ToroTensor visitor dashboard (opens in a new tab)');
  link.title = 'View visitor dashboard';
  Object.assign(link.style, {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    maxWidth: '100%',
    color: 'inherit',
    fontSize: '0.8rem',
    textDecoration: 'none'
  });

  const image = document.createElement('img');
  image.id = 'mapmyvisitors';
  image.src = 'https://mapmyvisitors.com/map.png?d=j4bX_U1ChVDtaTwglQ__PJvYC2tY2tlrw3RCrtNvJhY&cl=ffffff&w=240';
  image.alt = 'Map of recent visitors';
  image.width = 240;
  image.height = 160;
  image.decoding = 'async';
  Object.assign(image.style, {
    display: 'block',
    maxWidth: '100%',
    height: 'auto',
    borderRadius: '8px'
  });
  image.addEventListener('error', () => { image.hidden = true; image.style.display = 'none'; }, { once: true });

  const label = document.createElement('span');
  label.textContent = 'Visitor map · View dashboard ↗';
  link.append(image, label);
  container.appendChild(link);
  (footer || document.body).appendChild(container);
})();
