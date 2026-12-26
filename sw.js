/* Necessário só para o celular oferecer "Instalar". Não guarda nada: tudo vem direto do portal. */
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
