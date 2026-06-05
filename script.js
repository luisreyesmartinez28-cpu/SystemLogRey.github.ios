// =====================================
// USUARIOS
// =====================================

const usuarios = {

    jreyes: "75825171",

    walayo: "2026",

    klorona: "2025"

};

// =====================================
// VARIABLES
// =====================================

let datosGlobales = [];

let estadoChart = null;

let almacenChart = null;

let usuarioActivo = null;

// =====================================
// FECHA ACTUAL
// =====================================

const fechaActual =
new Date().toISOString().split("T")[0];

document.addEventListener(
"DOMContentLoaded",
()=>{

    const fechaInput =
    document.getElementById(
    "fechaActual"
    );

    if(fechaInput){

        fechaInput.value =
        fechaActual;

    }

});

// =====================================
// SESION
// =====================================

window.addEventListener(
"load",
()=>{

    validarSesion();

    document
.getElementById(
"usuarioActivo"
)
.innerHTML =

"Usuario: " +
usuarioActivo;

});

// =====================================
// VALIDAR SESION
// =====================================

function validarSesion(){

    const sesion =
    localStorage.getItem(
    "sesionActiva"
    );

    if(!sesion){

        document
        .getElementById(
        "loginPage"
        )
        .style.display =
        "flex";

        document
        .getElementById(
        "appPrincipal"
        )
        .style.display =
        "none";

        return;
    }

    usuarioActivo = sesion;

    console.log(
    "Sesion recuperada:",
    usuarioActivo
    );

    document
    .getElementById(
    "loginPage"
    )
    .style.display =
    "none";

    document
    .getElementById(
    "appPrincipal"
    )
    .style.display =
    "block";

    iniciarSistema();

}

// =====================================
// LOGIN
// =====================================

window.iniciarSesion =
function(){

    const usuario =
    document
    .getElementById(
    "usuario"
    )
    .value
    .trim();

    const password =
    document
    .getElementById(
    "password"
    )
    .value
    .trim();

    if(

        usuarios[usuario] &&

        usuarios[usuario]
        === password

    ){

        localStorage.setItem(

            "sesionActiva",

            usuario

        );

        usuarioActivo =
        usuario;

        console.log(
        "Usuario logueado:",
        usuarioActivo
    );

        validarSesion();

    }
    else{

        document
        .getElementById(
        "mensajeLogin"
        )
        .textContent =
        "Usuario o contraseña incorrectos";

    }

};

// =====================================
// LOGOUT
// =====================================

window.cerrarSesion =
function(){

    localStorage.removeItem(
    "sesionActiva"
    );

    location.reload();

};

// =====================================
// INICIAR SISTEMA
// =====================================

function iniciarSistema(){

    escucharFirebase();

    activarBusqueda();

    activarBotonLimpiar();

}

// =====================================
// FIREBASE
// =====================================

function escucharFirebase(){

    escucharInventario(

        datos=>{

            datosGlobales =
            datos;

            renderizarTabla();

            actualizarResumen();

        }

    );

    if(

document
.getElementById(
"dashboardPage"
)
.classList.contains(
"active"
)

){

cargarDashboard();

}

}

// =====================================
// RESUMEN
// =====================================

function actualizarResumen(){

    let totalItems =
    datosGlobales.length;

    let totalValor = 0;

    datosGlobales.forEach(item=>{

        totalValor +=

        Number(

            item[
            "Valor libre util"
            ]

        ) || 0;

    });

    document
    .getElementById(
    "cantidadItems"
    )
    .textContent =
    totalItems;

    document
    .getElementById(
    "precioTotal"
    )
    .textContent =

    totalValor.toLocaleString(

        "es-PE",

        {

            minimumFractionDigits:2

        }

    );

}

// =====================================
// RENDER TABLA
// =====================================

function renderizarTabla(){

    const tbody =
    document.querySelector(
    "#tablaInventario tbody"
    );

    tbody.innerHTML = "";

    datosGlobales.forEach(

    (item,index)=>{

        const fila =
        document.createElement(
        "tr"
        );

        fila.innerHTML = `

        <td>
        ${item.Material || ""}
        </td>

        <td>
        ${item["Texto breve de material"] || ""}
        </td>

        <td>
        ${item.Centro || ""}
        </td>

        <td>
        ${item["Almacén"] || ""}
        </td>

        <td>
        ${item["Unidad medida base"] || ""}
        </td>

        <td class="cantidadActual">
        ${Number(
        item["Libre utilización"]
        || 0).toFixed(2)}
        </td>

        <td>
        ${item.Moneda || ""}
        </td>

        <td>
        ${Number(
        item["Valor libre util"]
        || 0).toLocaleString(
        "es-PE",
        {
            minimumFractionDigits:2
        })}
        </td>

        <td>

            <input

                type="number"

                class="inputFisico"

                data-id="${item.id}"

                value="${item.fisico || ""}"

            >

        </td>

        <td class="faltante">

        ${Number(
        item.diferencia || 0
        ).toFixed(2)}

        </td>

        <td class="${
        item.status ===
        'DIFERENCIA'
        ?
        'diferencia'
        :
        'ok'
        }">

        ${item.status || "OK"}

        </td>

        `;

        tbody.appendChild(
        fila
        );

    });

    activarCalculos();

}

// =====================================
// IMPORTAR EXCEL
// =====================================

document
.getElementById("excelFile")
.addEventListener(

"change",

async function(event){

    const archivo =
    event.target.files[0];

    if(!archivo){

        alert(
        "Seleccione un archivo"
        );

        return;
    }

    try{

        const reader =
        new FileReader();

        reader.onload =
        async function(e){

            const data =
            new Uint8Array(
            e.target.result
            );

            const workbook =
            XLSX.read(
            data,
            {
                type:"array"
            }
            );

            const hoja =
            workbook.Sheets[
            workbook.SheetNames[0]
            ];

            const datos =
            XLSX.utils.sheet_to_json(
            hoja,
            {
                defval:""
            }
            );

            console.log(
            datos
            );

            if(datos.length===0){

                alert(
                "El Excel no contiene datos"
                );

                return;
            }

            await window.guardarInventario(
            datos
            );

            mostrarToast(
            "Excel importado correctamente"
            );

        };

        reader.readAsArrayBuffer(
        archivo
        );

    }
    catch(error){

        console.error(
        error
        );

        alert(
        "Error al leer Excel"
        );

    }

});

// =====================================
// CALCULOS
// =====================================

function activarCalculos(){

    const inputs =
    document.querySelectorAll(
    ".inputFisico"
    );

    inputs.forEach(input=>{

        input.addEventListener(

        "Change",

        async function(){

            const id =
            this.dataset.id;

            const fila =
            this.closest("tr");

            const actual =
            Number(

            fila.querySelector(
            ".cantidadActual"
            ).textContent

            ) || 0;

            const fisico =
            Number(
            this.value
            ) || 0;

            const diferencia =
            fisico - actual;

            const status =

            diferencia === 0

            ? "OK"

            : "DIFERENCIA";

            await actualizarFisico(

                id,

                fisico,

                diferencia,

                status,

                usuarioActivo

            );

            const item =
            datosGlobales.find(

            x=>x.id===id

            );

            if(item){

                await guardarHistorial(

                    usuarioActivo,

                    item.Material,

                    item["Almacén"],

                    fisico,

                    diferencia,

                    status

                );

            }

        });

    });

}

// =====================================
// FILTRO
// =====================================

function activarBusqueda(){

    const input =
    document.getElementById(
    "busqueda"
    );

    if(!input) return;

    input.addEventListener(

    "input",

    function(){

        const texto =
        this.value
        .toLowerCase();

        const filas =
        document.querySelectorAll(
        "#tablaInventario tbody tr"
        );

        filas.forEach(fila=>{

            const contenido =
            fila.textContent
            .toLowerCase();

            fila.style.display =

            contenido.includes(
            texto
            )

            ? ""

            : "none";

        });

    });

}

// =====================================
// LIMPIAR FILTRO
// =====================================

function activarBotonLimpiar(){

    const boton =
    document.getElementById(
    "btnLimpiar"
    );

    if(!boton) return;

    boton.addEventListener(

    "click",

    ()=>{

        const input =
        document.getElementById(
        "busqueda"
        );

        input.value = "";

        document
        .querySelectorAll(
        "#tablaInventario tbody tr"
        )
        .forEach(fila=>{

            fila.style.display =
            "";

        });

    });

}

// =====================================
// DASHBOARD
// =====================================

window.mostrarDashboard =
function(){

    document
    .getElementById(
    "dashboardPage"
    )
    .classList.add(
    "active"
    );

    cargarDashboard();

};

window.cerrarDashboard =
function(){

    document
    .getElementById(
    "dashboardPage"
    )
    .classList.remove(
    "active"
    );

};

// =====================================
// DASHBOARD DATOS
// =====================================

function cargarDashboard(){

    let ok = 0;

    let diferencia = 0;

    let totalValor = 0;

    const almacenes = {};

    datosGlobales.forEach(item=>{

        const valor =

        Number(
        item["Valor libre util"]
        ) || 0;

        totalValor += valor;

        if(
        item.status ===
        "DIFERENCIA"
        ){

            diferencia++;

        }else{

            ok++;

        }

        const almacen =

        item["Almacén"]

        || "Sin almacén";

        if(
        !almacenes[almacen]
        ){

            almacenes[
            almacen
            ] = 0;

        }

        almacenes[
        almacen
        ] += valor;

    });

    document.getElementById(
    "dashItems"
    ).textContent =
    datosGlobales.length;

    document.getElementById(
    "dashPrecio"
    ).textContent =

    totalValor.toLocaleString(
    "es-PE",
    {
        minimumFractionDigits:2
    });

    document.getElementById(
    "dashOk"
    ).textContent = ok;

    document.getElementById(
    "dashDif"
    ).textContent =
    diferencia;

    generarGraficos(
    ok,
    diferencia,
    almacenes
    );

    llenarTablaDashboard();

}

// =====================================
// GRAFICOS
// =====================================

function generarGraficos(

    ok,

    diferencia,

    almacenes

){

    if(estadoChart){

        estadoChart.destroy();

    }

    if(almacenChart){

        almacenChart.destroy();

    }

    estadoChart =
    new Chart(

    document.getElementById(
    "estadoChart"
    ),

    {

        type:"doughnut",

        data:{

            labels:[
            "OK",
            "DIFERENCIA"
            ],

            datasets:[{

                data:[
                ok,
                diferencia
                ],

                backgroundColor:[
                "#22c55e",
                "#ef4444"
                ]

            }]

        }

    });

    almacenChart =
    new Chart(

    document.getElementById(
    "almacenChart"
    ),

    {

        type:"bar",

        data:{

            labels:
            Object.keys(
            almacenes
            ),

            datasets:[{

                label:"Valor",

                data:
                Object.values(
                almacenes
                )

            }]

        }

    });

}

// =====================================
// TABLA DASHBOARD
// =====================================

function llenarTablaDashboard(){

    const tabla =
    document.getElementById(
    "tablaDashboard"
    );

    tabla.innerHTML = "";

    datosGlobales

    .filter(

    item=>

    item.status ===

    "DIFERENCIA"

    )

    .forEach(item=>{

        tabla.innerHTML += `

        <tr>

            <td>
            ${item.Material || ""}
            </td>

            <td>
            ${item["Texto breve de material"] || ""}
            </td>

            <td>
            ${item["Almacén"] || ""}
            </td>

            <td>
            ${item.diferencia || 0}
            </td>

            <td class="diferencia">
            DIFERENCIA
            </td>

        </tr>

        `;

    });

}
// =====================================
// EXPORTAR EXCEL
// =====================================

window.exportarExcel =
function(){

    const datosExcel =

    datosGlobales.map(item=>({

        Material:
        item.Material || "",

        Descripcion:
        item["Texto breve de material"] || "",

        Centro:
        item.Centro || "",

        Almacen:
        item["Almacén"] || "",

        Unidad:
        item["Unidad medida base"] || "",

        Libre_Utilizacion:
        item["Libre utilización"] || 0,

        Moneda:
        item.Moneda || "",

        Valor_Libre_Util:
        item["Valor libre util"] || 0,

        Fisico:
        item.fisico || 0,

        Diferencia:
        item.diferencia || 0,

        Status:
        item.status || "OK"

    }));

    const hoja =
    XLSX.utils
    .json_to_sheet(
    datosExcel
    );

    const libro =
    XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(

        libro,

        hoja,

        "Inventario"

    );

    XLSX.writeFile(

        libro,

        "Inventario.xlsx"

    );

};

/* exportar historial */

window.exportarHistorial =
async function(){

const historial =
await obtenerHistorial();

const hoja =
XLSX.utils.json_to_sheet(
historial
);

const libro =
XLSX.utils.book_new();

XLSX.utils.book_append_sheet(
libro,
hoja,
"Historial"
);

XLSX.writeFile(
libro,
"Historial.xlsx"
);

}

function mostrarToast(texto){

const toast =
document.createElement("div");

toast.className =
"toast";

toast.textContent =
texto;

document.body.appendChild(
toast
);

setTimeout(()=>{

toast.remove();

},3000);

}

/* temporal */

excelInput.addEventListener(
"change",
function(e){

    console.log(
    "Archivo seleccionado"
    );

});
