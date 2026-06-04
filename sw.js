// =====================================
// CONTROL DE INVENTARIO
// SERVICE WORKER
// =====================================

const CACHE_NAME =
"inventario-v1";

// =====================================
// ARCHIVOS A CACHEAR
// =====================================

const urlsToCache = [

    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./firebase.js",
    "./manifest.json",

    "https://cdn.jsdelivr.net/npm/chart.js",

    "https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js",

    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"

];

// =====================================
// INSTALACION
// =====================================

self.addEventListener(

    "install",

    event=>{

        console.log(
        "Service Worker Instalado"
        );

        event.waitUntil(

            caches.open(
            CACHE_NAME
            )

            .then(cache=>{

                return cache.addAll(
                urlsToCache
                );

            })

        );

        self.skipWaiting();

    }

);

// =====================================
// ACTIVACION
// =====================================

self.addEventListener(

    "activate",

    event=>{

        console.log(
        "Service Worker Activado"
        );

        event.waitUntil(

            caches.keys()

            .then(keys=>{

                return Promise.all(

                    keys.map(key=>{

                        if(

                            key !==
                            CACHE_NAME

                        ){

                            return caches.delete(
                            key
                            );

                        }

                    })

                );

            })

        );

        return self.clients.claim();

    }

);

// =====================================
// FETCH
// =====================================

self.addEventListener(

    "fetch",

    event=>{

        event.respondWith(

            caches.match(
            event.request
            )

            .then(response=>{

                if(response){

                    return response;

                }

                return fetch(

                    event.request

                )

                .then(networkResponse=>{

                    return caches.open(

                        CACHE_NAME

                    )

                    .then(cache=>{

                        cache.put(

                            event.request,

                            networkResponse.clone()

                        );

                        return networkResponse;

                    });

                });

            })

        );

    }

);

// =====================================
// MENSAJE
// =====================================

console.log(
"SW listo"
);