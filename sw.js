/* Página de entrada da EREFEM Eneide: instalação no celular e avisos da escola (Firebase Cloud Messaging, plano gratuito).
   Não guarda nada: as páginas vêm direto do servidor. */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: "AIzaSyBywtfqRU32bS62ZKEHISqh5FF4jCwpZsQ",
    authDomain: "escola-eneide.firebaseapp.com",
    projectId: "escola-eneide",
    storageBucket: "escola-eneide.firebasestorage.app",
    messagingSenderId: "266150205587",
    appId: "1:266150205587:web:0625c4483ec8c874891566"
  });
  firebase.messaging(); // com a página fechada, o próprio Firebase mostra o aviso e abre o link ao tocar
} catch (e) {}
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
/* avisos mostrados com a página aberta (ver index.html): ao tocar, abre a carteirinha */
self.addEventListener('notificationclick', e => {
  const d = (e.notification && e.notification.data) || {};
  if (!d.eneide) return;
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.indexOf('/eneide/') >= 0 && 'focus' in c) { try { c.navigate(d.link); } catch (x) {} return c.focus(); } }
    return self.clients.openWindow(d.link || './');
  }));
});
