// ====================================
// FIREBASE CONFIG
// ====================================

import { initializeApp }
from "https://www.gstatic.com/firebasejs/11.9.0/firebase-app.js";

import {

    getFirestore,

    collection,

    addDoc,

    getDocs,

    deleteDoc,

    doc,

    updateDoc,

    onSnapshot,

    serverTimestamp

}
from "https://www.gstatic.com/firebasejs/11.9.0/firebase-firestore.js";

// ====================================
// TU PROYECTO FIREBASE
// ====================================

const firebaseConfig = {

    apiKey:
    "AIzaSyDWczQJXfCw450hEu48V-fVgCTQIYGXVX4",

    authDomain:
    "control-inventario-2f0e4.firebaseapp.com",

    projectId:
    "control-inventario-2f0e4",

    storageBucket:
    "control-inventario-2f0e4.appspot.com",

    messagingSenderId:
    "802883374411",

    appId:
    "1:802883374411:web:63d37c2bd899d9b160acce"

};

// ====================================
// INICIALIZAR FIREBASE
// ====================================

const app =
initializeApp(firebaseConfig);

const db =
getFirestore(app);

// ====================================
// EXPORTAR VARIABLES
// ====================================

window.db = db;

window.fbCollection = collection;

window.fbAddDoc = addDoc;

window.fbGetDocs = getDocs;

window.fbDeleteDoc = deleteDoc;

window.fbDoc = doc;

window.fbUpdateDoc = updateDoc;

window.fbOnSnapshot = onSnapshot;

window.fbServerTimestamp =
serverTimestamp;

// ====================================
// COLECCIONES
// ====================================

window.COL_INVENTARIO =
"inventario";

window.COL_HISTORIAL =
"historial";

window.COL_USUARIOS =
"usuarios";

// ====================================
// ELIMINAR INVENTARIO ACTUAL
// OPCION A
// ====================================

window.limpiarInventario =
async function(){

    const snapshot =
    await getDocs(

        collection(
            db,
            "inventario"
        )

    );

    const promesas = [];

    snapshot.forEach(registro=>{

        promesas.push(

            deleteDoc(

                doc(
                    db,
                    "inventario",
                    registro.id
                )

            )

        );

    });

    await Promise.all(promesas);

};

// ====================================
// IMPORTAR EXCEL
// REEMPLAZAR TODO
// ====================================

window.guardarInventario =
async function(datos){

    await limpiarInventario();

    const promesas = [];

    datos.forEach(item=>{

        promesas.push(

            addDoc(

                collection(
                    db,
                    "inventario"
                ),

                {

                    Material:
                    item["Material"] || "",

                    "Texto breve de material":
                    item["Texto breve de material"] || "",

                    Centro:
                    item["Centro"] || "",

                    "Almacén":
                    item["Almacén"] || "",

                    "Unidad medida base":
                    item["Unidad medida base"] || "",

                    "Libre utilización":
                    Number(
                        item["Libre utilización"]
                    ) || 0,

                    Moneda:
                    item["Moneda"] || "",

                    "Valor libre util":
                    Number(
                        item["Valor libre util"]
                    ) || 0,

                    fisico: 0,

                    diferencia: 0,

                    status: "OK",

                    fechaRegistro:
                    serverTimestamp()

                }

            )

        );

    });

    await Promise.all(promesas);

};

// ====================================
// ESCUCHAR CAMBIOS
// TIEMPO REAL
// ====================================

window.escucharInventario =
function(callback){

    return onSnapshot(

        collection(
            db,
            "inventario"
        ),

        snapshot=>{

            const datos = [];

            snapshot.forEach(docu=>{

                datos.push({

                    id: docu.id,

                    ...docu.data()

                });

            });

            callback(datos);

        }

    );

};

// ====================================
// ACTUALIZAR FISICO
// ====================================

window.actualizarFisico =
async function(

    id,

    fisico,

    diferencia,

    status,

    usuario

){

    await updateDoc(

        doc(
            db,
            "inventario",
            id
        ),

        {

            fisico,

            diferencia,

            status,

            usuarioModifica:
            usuario,

            fechaActualizacion:
            serverTimestamp()

        }

    );

};

// ====================================
// HISTORIAL
// ====================================

window.guardarHistorial =
async function(

    usuario,

    material,

    almacen,

    fisico,

    diferencia,

    status

){

    await addDoc(

        collection(
            db,
            "historial"
        ),

        {

            usuario,

            material,

            almacen,

            fisico,

            diferencia,

            status,

            fecha:
            serverTimestamp()

        }

    );

};

// ====================================
// CARGAR HISTORIAL
// ====================================

window.obtenerHistorial =
async function(){

    const snapshot =
    await getDocs(

        collection(
            db,
            "historial"
        )

    );

    const historial = [];

    snapshot.forEach(docu=>{

        historial.push({

            id: docu.id,

            ...docu.data()

        });

    });

    return historial;

};

// ====================================
// MENSAJE
// ====================================

console.log(
    "Firebase conectado correctamente"
);