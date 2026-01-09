// ================= FECHA =================
function fechaHoy() {
    const f = new Date();
    return f.getFullYear() + "-" +
        String(f.getMonth() + 1).padStart(2, "0") + "-" +
        String(f.getDate()).padStart(2, "0");
}
const hoy = fechaHoy();

// ================= STORAGE =================
let ventasPorDia = JSON.parse(localStorage.getItem("ventasPorDia")) || {};
if (!ventasPorDia[hoy]) ventasPorDia[hoy] = [];

// ================= VENTAS =================
let ventas = {
    Efectivo: {},
    Transferencia: {},
    Fiado: {}
};

let totales = {
    Efectivo: 0,
    Transferencia: 0,
    Fiado: 0
};

// ================= FORMA DE PAGO =================
function pagoActual() {
    return document.querySelector('input[name="pago"]:checked').value;
}

// ================= AGREGAR =================
function agregar(nombre, precio) {
    const pago = pagoActual();

    if (!ventas[pago][nombre]) {
        ventas[pago][nombre] = {
            cantidad: 0,
            precio: precio,
            subtotal: 0
        };
    }

    ventas[pago][nombre].cantidad++;
    ventas[pago][nombre].subtotal += precio;
    totales[pago] += precio;

    actualizarTabla();
}

// ================= ELIMINAR 1 UNIDAD =================
function quitarUnidad(pago, nombre) {
    const prod = ventas[pago][nombre];

    if (!prod) return;

    prod.cantidad--;
    prod.subtotal -= prod.precio;
    totales[pago] -= prod.precio;

    if (prod.cantidad <= 0) {
        delete ventas[pago][nombre];
    }

    actualizarTabla();
}

// ================= TABLA =================
function actualizarTabla() {
    const tabla = document.getElementById("tabla");
    tabla.innerHTML = "";
    let totalGeneral = 0;

    for (let pago in ventas) {
        let tieneProductos = Object.keys(ventas[pago]).length > 0;
        if (!tieneProductos) continue;

        tabla.innerHTML += `
            <tr class="separador">
                <td colspan="4"><strong>${pago}</strong></td>
            </tr>
        `;

        for (let p in ventas[pago]) {
            tabla.innerHTML += `
                <tr>
                    <td>${p}</td>
                    <td>${ventas[pago][p].cantidad}</td>
                    <td>Gs ${ventas[pago][p].subtotal.toLocaleString()}</td>
                    <td>
                        <button onclick="quitarUnidad('${pago}','${p}')">➖</button>
                    </td>
                </tr>
            `;
        }

        totalGeneral += totales[pago];
    }

    document.getElementById("total").innerText =
        `Total: Gs ${totalGeneral.toLocaleString()}`;
}

// ================= CIERRE DE CAJA =================
function cierreCaja() {
    const totalDia = totales.Efectivo + totales.Transferencia + totales.Fiado;

    if (totalDia === 0) {
        alert("No hay ventas para cerrar");
        return;
    }

    ventasPorDia[hoy].push({
        fecha: hoy,
        hora: new Date().toLocaleTimeString(),
        ventas: ventas,
        totales: totales
    });

    localStorage.setItem("ventasPorDia", JSON.stringify(ventasPorDia));

    alert(
        `CIERRE DE CAJA
Efectivo: Gs ${totales.Efectivo.toLocaleString()}
Transferencia: Gs ${totales.Transferencia.toLocaleString()}
Fiado: Gs ${totales.Fiado.toLocaleString()}
TOTAL: Gs ${totalDia.toLocaleString()}`
    );

    // Reset
    ventas = { Efectivo: {}, Transferencia: {}, Fiado: {} };
    totales = { Efectivo: 0, Transferencia: 0, Fiado: 0 };
    actualizarTabla();
}

// ================= EXPORTAR =================
function exportarExcel() {
    if (!ventasPorDia[hoy] || ventasPorDia[hoy].length === 0) {
        alert("No hay ventas hoy");
        return;
    }

    let csv = "Fecha,Hora,Pago,Producto,Cantidad,Subtotal\n";

    ventasPorDia[hoy].forEach(v => {
        for (let pago in v.ventas) {
            for (let p in v.ventas[pago]) {
                let prod = v.ventas[pago][p];
                csv += `${v.fecha},${v.hora},${pago},${p},${prod.cantidad},${prod.subtotal}\n`;
            }
        }
    });

    descargar(csv, `ventas_${hoy}.csv`);
}

function descargar(texto, nombre) {
    const blob = new Blob([texto], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = nombre;
    link.click();
}

function imprimir() {
    window.print();
}
