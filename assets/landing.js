(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function selectTab(tab) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  });
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) { closeMenu(); toggle.focus(); }
  });
  fetch('/download/latest.json', { cache: 'no-cache' })
    .then(response => { if (!response.ok) throw new Error('Release unavailable'); return response.json(); })
    .then(release => {
      if (!/^[0-9A-Za-z.-]+$/.test(release.version)) throw new Error('Invalid version');
      const expected = 'https://github.com/dext01/voicemind-site/releases/download/v' +
        release.version + '/VoiceMind-' + release.version + '.apk';
      if (release.file !== expected || !Number.isSafeInteger(release.size) || release.size <= 0 ||
          !/^[a-f0-9]{64}$/.test(release.sha256)) throw new Error('Invalid APK metadata');
      const button = document.getElementById('apkBtn');
      button.href = release.file;
      button.setAttribute('download', '');
      document.getElementById('apkLabel').textContent = 'Скачать APK · ' + release.version;
      document.getElementById('apkMeta').textContent = Math.round(release.size / 1e6) + ' МБ · ' + release.date;
      document.getElementById('apkSha').textContent = release.sha256;
    }).catch(() => {
      // The HTML already contains the verified release link and checksum.
    });
})();
