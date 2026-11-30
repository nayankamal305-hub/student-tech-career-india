/* Native layer: only runs inside the Android app (Capacitor). Uses native plugins:
   local notifications, native share sheet, network status, hardware back button, haptics, splash, status bar. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var CFG = {"title": "Student Tech & Career India", "color": "#1d4ed8", "home": "/index.html", "hour": 9, "url": "https://studenttechcareerindia.blogspot.com", "privacy": "/privacy.html", "about": "A free guide for Indian students on tech skills, internships and career options. Informational only.", "l": {"home": "Home", "share": "Share", "rem": "Remind me", "remOn": "Reminder on", "about": "About", "privacy": "Privacy policy", "close": "Close", "offline": "You are offline. Saved content is still available.", "exit": "Press back again to exit", "noNotif": "Notifications are not available", "denied": "Notification permission was not allowed", "chan": "Daily reminder", "setOn": "Daily reminder is on", "setOff": "Daily reminder is off", "body": "New tech and career tips are waiting for you.", "shareText": "Student Tech & Career India: free tech and career guide for students."}};
  var P = {};
  ['LocalNotifications', 'Share', 'Network', 'App', 'Haptics', 'StatusBar', 'SplashScreen'].forEach(function (n) {
    P[n] = new Proxy({}, { get: function (_, m) {
      if (m === 'then') return undefined;
      if (m === 'addListener') return function (ev, cb) { if (C.nativeCallback) C.nativeCallback(n, 'addListener', { eventName: ev }, cb); return { remove: function () {} }; };
      return function (o) { return C.nativePromise ? C.nativePromise(n, m, o || {}) : ((C.Plugins && C.Plugins[n]) ? C.Plugins[n][m](o) : Promise.reject(new Error('no bridge'))); };
    } });
  });
  var KEY = 'nv_reminder_on';
  function $(t, a, h) { var e = document.createElement(t); for (var k in (a || {})) e.setAttribute(k, a[k]); if (h) e.innerHTML = h; return e; }
  function buzz() { try { P.Haptics && P.Haptics.impact({ style: 'LIGHT' }); } catch (e) {} }
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = $('div', { class: 'nv-toast' }); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.className = 'nv-toast show';
    clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.className = 'nv-toast'; }, 2200);
  }
  var css = '.nv-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;background:#fff;border-top:1px solid #d9dde5;padding-bottom:env(safe-area-inset-bottom,0);box-shadow:0 -2px 10px rgba(0,0,0,.08);font-family:system-ui,-apple-system,Roboto,sans-serif}' +
    '.nv-bar button{flex:1;border:0;background:none;padding:8px 2px 7px;font-size:11px;color:#4a5568;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:54px}' +
    '.nv-bar button .i{font-size:20px;line-height:22px}.nv-bar button.on{color:' + CFG.color + ';font-weight:600}' +
    '.nv-off{position:fixed;left:0;right:0;top:0;z-index:2147483001;background:#b45309;color:#fff;text-align:center;font:13px system-ui,Roboto,sans-serif;padding:calc(env(safe-area-inset-top,0) + 6px) 8px 6px;display:none}' +
    '.nv-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#222;color:#fff;padding:9px 16px;border-radius:20px;font:13px system-ui,Roboto,sans-serif;z-index:2147483002;opacity:0;pointer-events:none;transition:opacity .2s;max-width:85%;text-align:center}.nv-toast.show{opacity:1}' +
    '.nv-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:2147483003;display:flex;align-items:flex-end;justify-content:center}' +
    '.nv-sheet{background:#fff;color:#1a202c;width:100%;max-width:520px;border-radius:16px 16px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom,0) + 18px);font:14px/1.5 system-ui,Roboto,sans-serif}' +
    '.nv-sheet h3{margin:0 0 8px;font-size:17px}.nv-sheet a{color:' + CFG.color + '}.nv-sheet .x{margin-top:12px;width:100%;border:0;border-radius:10px;background:' + CFG.color + ';color:#fff;padding:11px;font-size:15px}';
  document.head.appendChild($('style', {}, css));
  document.body.style.paddingBottom = 'calc(60px + env(safe-area-inset-bottom,0))';

  // ---- Reminder (native local notifications) ----
  function reminderOn() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setReminderUI() { var b = document.getElementById('nv-rem'); if (b) { b.className = reminderOn() ? 'on' : ''; b.querySelector('.l').textContent = reminderOn() ? CFG.l.remOn : CFG.l.rem; } }
  async function enableReminder() {
    var LN = P.LocalNotifications;
    if (!LN) { toast(CFG.l.noNotif); return; }
    var perm = await LN.requestPermissions();
    if (perm.display !== 'granted') { toast(CFG.l.denied); return; }
    try { await LN.createChannel({ id: 'daily', name: CFG.l.chan, importance: 3 }); } catch (e) {}
    await LN.cancel({ notifications: [{ id: 1001 }] }).catch(function () {});
    await LN.schedule({ notifications: [{ id: 1001, title: CFG.title, body: CFG.l.body, channelId: 'daily', schedule: { on: { hour: CFG.hour, minute: 0 }, allowWhileIdle: false } }] });
    localStorage.setItem(KEY, '1'); setReminderUI(); toast(CFG.l.setOn);
  }
  async function disableReminder() {
    try { await P.LocalNotifications.cancel({ notifications: [{ id: 1001 }] }); } catch (e) {}
    localStorage.setItem(KEY, '0'); setReminderUI(); toast(CFG.l.setOff);
  }
  async function toggleReminder() { buzz(); try { reminderOn() ? await disableReminder() : await enableReminder(); } catch (e) { toast(CFG.l.noNotif); } }

  // ---- Share (native share sheet) ----
  async function share() {
    buzz();
    try { await P.Share.share({ title: CFG.title, text: CFG.l.shareText, url: CFG.url, dialogTitle: CFG.l.share }); } catch (e) {}
  }

  // ---- About sheet ----
  function about() {
    buzz();
    var m = $('div', { class: 'nv-modal' }), s = $('div', { class: 'nv-sheet' });
    s.innerHTML = '<h3>' + CFG.title + '</h3><div>' + CFG.about + '</div><p><a href="' + CFG.privacy + '" target="_blank" rel="noopener">' + CFG.l.privacy + '</a></p>';
    var x = $('button', { class: 'x' }, CFG.l.close); x.onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    s.appendChild(x); m.appendChild(s); document.body.appendChild(m);
  }

  // ---- Bottom navigation ----
  var bar = $('div', { class: 'nv-bar', role: 'navigation' });
  function btn(id, icon, label, fn) { var b = $('button', { id: id, type: 'button', 'aria-label': label }, '<span class="i">' + icon + '</span><span class="l">' + label + '</span>'); b.onclick = fn; bar.appendChild(b); return b; }
  btn('nv-home', '\u2302', CFG.l.home, function () { buzz(); if (location.pathname !== CFG.home && location.pathname !== '/') location.href = CFG.home; else window.scrollTo({ top: 0, behavior: 'smooth' }); });
  btn('nv-share', '\u2934', CFG.l.share, share);
  btn('nv-rem', '\u266A', CFG.l.rem, toggleReminder);
  btn('nv-about', 'i', CFG.l.about, about);
  document.body.appendChild(bar); setReminderUI();

  // ---- Offline banner (native network status) ----
  var off = $('div', { class: 'nv-off' }, CFG.l.offline); document.body.appendChild(off);
  function net(s) { off.style.display = s && s.connected === false ? 'block' : 'none'; }
  try { P.Network.getStatus().then(net); P.Network.addListener('networkStatusChange', net); } catch (e) {}

  // ---- Hardware back button ----
  var last = 0;
  try {
    P.App.addListener('backButton', function (ev) {
      var m = document.querySelector('.nv-modal'); if (m) { m.remove(); return; }
      if (ev && ev.canGoBack) { history.back(); return; }
      var now = Date.now(); if (now - last < 2000) { P.App.exitApp(); } else { last = now; toast(CFG.l.exit); }
    });
  } catch (e) {}

  // ---- Tapping the reminder opens the app home ----
  try { P.LocalNotifications.addListener('localNotificationActionPerformed', function () { if (location.pathname !== CFG.home) location.href = CFG.home; }); } catch (e) {}

  // ---- Status bar + splash ----
  try { P.StatusBar.setStyle({ style: 'DARK' }); } catch (e) {}
  try { P.SplashScreen.hide(); } catch (e) {}
})();
