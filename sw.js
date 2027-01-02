/* Página de entrada da EREFEM Eneide: app no celular, funcionamento sem internet e avisos da escola.
   - Guarda no celular só as páginas e figuras do site (nada de dados de aluno: a última consulta fica no próprio navegador).
   - Páginas: abre na hora a cópia guardada e busca a versão nova por trás (vale a partir da próxima abertura).
   - Avisos: Firebase Cloud Messaging (plano gratuito), com as bibliotecas guardadas no próprio site (pasta lib/). */
const VERSAO = 'eneide-2027-01-m';
const BASICO = ['./', 'pais.html', 'contato.html', 'matricula.html', 'solicitar.html', 'acompanhar.html', 'noticias.html', 'regimento.html', 'escola.html', 'gestora.jpg', 'assistente-gestao.jpg', 'leuda.jpg', 'badu.jpg', 'katianne.jpg', 'rosiana.jpg', 'manifest.json', 'icon-192.png', 'icon-512.png', 'favicon-32.png', 'favicon-48.png', 'apple-touch-icon.png', 'ig.png', 'wa.png', 'gov.css', 'gov-see.png', 'lib/fontes/FiraSans-Light.woff', 'lib/fontes/FiraSans-Regular.woff', 'lib/fontes/FiraSans-SemiBold.woff', 'lib/fontes/FiraSans-Bold.woff',
  'lib/jsQR.min.js', 'lib/firebase-app-compat.js', 'lib/firebase-messaging-compat.js'];

try {
  try { importScripts('lib/firebase-app-compat.js', 'lib/firebase-messaging-compat.js'); }
  catch (e) { importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js'); }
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

self.addEventListener('install', e => {
  self.skipWaiting();
  // um arquivo que falhe não impede o resto
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(BASICO.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eneide-') && k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* chave da cópia guardada: as páginas sem os parâmetros (?r=, ?portal…), o resto pelo endereço */
const BASE = new URL('./', self.registration.scope).pathname;
const chave = url => {
  const p = url.pathname;
  if (p === BASE || p === BASE + 'index.html') return new URL('./', self.registration.scope).href;
  if (p === BASE + 'pais.html') return new URL('pais.html', self.registration.scope).href;
  return url.origin + p;
};
const ehPagina = (req, url) => req.mode === 'navigate' || url.pathname === BASE || /\.html$/.test(url.pathname);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return; // portal e dados do Google: sempre pela internet
  if (/\/sw\.js$|LEIA-ME/.test(url.pathname)) return;
  const k = chave(url);
  if (ehPagina(req, url)) {
    // abre na hora a cópia guardada; atualiza por trás
    e.respondWith(caches.open(VERSAO).then(c => c.match(k).then(guardada => {
      const rede = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r && r.ok) c.put(k, r.clone()); return r; });
      if (guardada) { e.waitUntil(rede.catch(() => null)); return guardada; }
      return rede.catch(() => c.match(new URL('./', self.registration.scope).href).then(x => x || Response.error()));
    })));
    return;
  }
  // figuras, ícones e bibliotecas: a cópia guardada primeiro
  e.respondWith(caches.open(VERSAO).then(c => c.match(k).then(guardada => guardada || fetch(req).then(r => {
    if (r && r.ok && /\.(png|jpg|svg|json|js|woff2?)$/.test(url.pathname)) c.put(k, r.clone());
    return r;
  }))));
});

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
