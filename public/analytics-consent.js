(() => {
  const panel = document.getElementById('analytics');
  if (!panel) return;
  const id = 'G-HXM22WWPKP';
  const key = 'buracona.analytics.v1';
  const disable = 'ga-disable-' + id;
  const status = panel.querySelector('[role=status]');
  const allow = panel.querySelector('[data-allow]');
  const deny = panel.querySelector('[data-deny-choice]');
  const text = panel.dataset;
  window[disable] = true;
  if (!['https://buracona.com', 'https://www.buracona.com'].includes(location.origin)) {
    status.textContent = text.preview;
    return;
  }

  const ads = {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'};
  let loaded = false;
  let failed = false;
  function read(area) {
    try { return window[area].getItem(key); } catch { return undefined; }
  }
  function write(area, value) {
    try {
      window[area].setItem(key, value);
      return read(area) === value;
    } catch { return false; }
  }
  function clearAnalytics() {
    for (const name of ['_ga', '_ga_HXM22WWPKP']) {
      for (const domain of ['', '; Domain=' + location.hostname, '; Domain=buracona.com']) {
        try { document.cookie = name + '=; Max-Age=0; Path=/' + domain; } catch {}
      }
    }
  }
  function sync() {
    const saved = read('localStorage');
    const veto = read('sessionStorage');
    const enabled = !failed && saved === 'yes' && veto !== 'no' && veto !== undefined;
    window[disable] = !enabled;
    allow.hidden = enabled;
    deny.hidden = false;
    deny.textContent = enabled ? text.withdraw : text.deny;
    status.textContent = enabled ? text.on :
      failed || saved === undefined || veto === undefined || veto === 'no' ? text.failed : text.off;

    if (!enabled) {
      clearAnalytics();
      if (loaded) {
        window.gtag('consent', 'update', {...ads, analytics_storage: 'denied'});
        clearAnalytics();
        // Unload the SDK and its listeners after a persisted withdrawal.
        if (saved !== 'yes' || veto === 'no') location.reload();
      }
      return;
    }
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {...ads, analytics_storage: 'denied'});
    window.gtag('consent', 'update', {...ads, analytics_storage: 'granted'});
    window.gtag('js', new Date());
    window.gtag('config', id, {allow_google_signals: false, allow_ad_personalization_signals: false});
    const sdk = document.createElement('script');
    sdk.async = true;
    sdk.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(sdk);
  }
  allow.onclick = () => {
    failed = !(write('sessionStorage', 'yes') && write('localStorage', 'yes'));
    sync();
    if (!failed) deny.focus();
  };
  deny.onclick = () => {
    window[disable] = true;
    failed = !write('localStorage', 'no');
    if (failed) write('sessionStorage', 'no');
    else try { sessionStorage.removeItem(key); } catch {}
    sync();
  };
  addEventListener('storage', event => { if (!event.key || event.key === key) sync(); });
  addEventListener('pageshow', sync);
  sync();
})();
