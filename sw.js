/* Service worker mínimo: deixa o navegador oferecer "Instalar app".
   Não guarda nada em cache: o jogo continua precisando de internet e sempre carrega a versão mais nova. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});   // sem respondWith: a rede responde normalmente
