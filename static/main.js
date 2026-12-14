document.addEventListener('DOMContentLoaded', () => {
    actualizarFechaHora();
    setInterval(actualizarFechaHora, 1000);
    const navButtons = document.querySelectorAll('.nav-btn');
    const tituloSeccion = document.getElementById('titulo-seccion');

    cargarModulo('inicio');

    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetBtn = e.currentTarget;
            const modulo = targetBtn.getAttribute('data-target');
            if (!modulo) return; 
            navButtons.forEach(b => b.classList.remove('active'));
            targetBtn.classList.add('active');
            if (tituloSeccion) tituloSeccion.textContent = targetBtn.textContent.trim();
            cargarModulo(modulo);
        });
    });

    // ========================================================
    // VALIDACIONES EN TIEMPO REAL (TECLADO / INPUTS)
    // ========================================================
    document.addEventListener('keydown', (e) => {
        const el = e.target;
        if (!el || el.tagName !== 'INPUT') return;

        // Bloquear signo negativo (-), '+' y 'e' en todos los campos numéricos
        if (el.type === 'number') {
            if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                e.preventDefault();
            }
        }
    });

    document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el || el.tagName !== 'INPUT') return;

        const id = el.id || '';

        // 1. Campos donde SOLO van letras (Nombres de personas: Cliente, Vendedor, Usuario)
        if (['cli-nombre', 'prov-vendedor', 'usr-nombre'].includes(id)) {
            el.value = el.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]/g, '');
        }

        // 2. Campos donde SOLO van números telefónicos (sin letras)
        if (['cli-telefono', 'prov-telefono', 'seg-telefono'].includes(id)) {
            el.value = el.value.replace(/[^\d\s\-+()]/g, '');
        }

        // 3. Campos de Placa (mayúsculas automáticas, solo alfanumérico, espacio y guion)
        if (['cli-placa', 'seg-placa'].includes(id)) {
            el.value = el.value.toUpperCase().replace(/[^A-Z0-9\s\-]/g, '');
        }

        // 4. Campos de Cédula (mayúsculas automáticas, sin símbolos extraños)
        if (['cli-identificacion', 'seg-cedula'].includes(id)) {
            el.value = el.value.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
        }

        // 5. Si pegan un número negativo con Ctrl+V en un input number, lo corrige a 0
        if (el.type === 'number' && el.value !== '' && parseFloat(el.value) < 0) {
            el.value = 0;
        }
    });
});

// ==========================================
// EXPRESIONES REGULARES DE VALIDACIÓN
// ==========================================
const REGEX_SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]+$/;
const REGEX_CONTIENE_LETRAS = /[A-Za-zÁÉÍÓÚáéíóúÑñÜü]/;
const REGEX_TELEFONO = /^[\d\s\-+()]+$/;
const REGEX_CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function esTelefonoValido(tel) {
    if (!tel || tel.trim() === '') return true;
    if (!REGEX_TELEFONO.test(tel.trim())) return false;
    const soloDigitos = tel.replace(/\D/g, '');
    return soloDigitos.length >= 8 && soloDigitos.length <= 15;
}

window.onclick = function(event) {
    if (!event.target.matches('.btn-dropdown') && !event.target.closest('.dropdown-custom')) {
        document.querySelectorAll('.dropdown-content').forEach(d => d.classList.remove('show'));
    }
    if (!event.target.matches('#buscar-producto')) {
        const box = document.getElementById('sugerencias-busqueda');
        if(box) box.style.display = 'none';
    }
    const modal = document.getElementById('modal-producto');
    if (event.target === modal) {
        cerrarModalProducto();
    }
}

function toggleDropdown(id) {
    document.querySelectorAll('.dropdown-content').forEach(d => { if(d.id !== id) d.classList.remove('show'); });
    document.getElementById(id).classList.toggle('show');
}

function actualizarFechaHora() {
    const elementoFecha = document.getElementById('fecha-actual');
    if (!elementoFecha) return;
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const fecha = new Date().toLocaleDateString('es-ES', opciones);
    elementoFecha.textContent = fecha.charAt(0).toUpperCase() + fecha.slice(1);
}

function cargarModulo(modulo) {
    const contenedor = document.getElementById('contenedor-principal');
    if (!contenedor) return;

    // Sincroniza automáticamente la pestaña iluminada en la barra superior
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-target') === modulo);
    });

    contenedor.innerHTML = '<p style="text-align:center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x"></i><br><br>Cargando módulo...</p>';
    
    fetch(`/modulo/${modulo}`)
        .then(response => {
            if (!response.ok) throw new Error('Modulo no encontrado');
            return response.text();
        })
        .then(html => {
            contenedor.innerHTML = html;
            if (modulo === 'catalogo') cargarDatosCatalogo();
            else if (modulo === 'carrito') { renderizarCarrito(); setTimeout(cargarClientesParaPOS, 300); }
            else if (modulo === 'clientes') cargarDatosClientes();
            else if (modulo === 'arqueo') cargarDatosArqueo();
            else if (modulo === 'inicio') cargarDatosInicio();
            else if (modulo === 'gastos') cargarDatosGastos();
            else if (modulo === 'config_producto') { cargarDatosAdminProductos(); setTimeout(inicializarDropzone, 300); }
            else if (modulo === 'proveedores') cargarDatosProveedores();
            else if (modulo === 'config_categ') cargarDatosCategorias();
            else if (modulo === 'servicios') { cargarDatosServicios(); setTimeout(inicializarDropzoneServicio, 300); }
            else if (modulo === 'configuracion') cargarDatosConfiguracion();
            else if (modulo === 'reportes') cargarDatosReportes();
            else if (modulo === 'usuarios') cargarUsuarios();
            else if (modulo === 'seguros') cargarDatosSeguros();
            else if (modulo === 'administrar') cargarUsuarios();
        })
        .catch(error => {
            contenedor.innerHTML = `<div style="background: white; padding: 20px; border-radius: 10px; color: #EF4444; border: 1px solid #FECACA;"><h3><i class="fas fa-exclamation-triangle"></i> Error</h3><p>El modulo "${modulo}" no pudo ser cargado.</p></div>`;
        });
}

// ==========================================
// SISTEMA DE ALERTAS VISUALES (TOASTS Y MODALS)
// ==========================================

function mostrarNotificacion(mensaje, tipo = 'success') {
    let iconColor = '#10B981';
    let iconClass = 'fa-check-circle';
    
    if (tipo === 'error') {
        iconColor = '#EF4444';
        iconClass = 'fa-times-circle';
    } else if (tipo === 'warning') {
        iconColor = '#F59E0B';
        iconClass = 'fa-exclamation-triangle';
    }

    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.backgroundColor = '#ffffff';
    toast.style.color = '#1E293B';
    toast.style.padding = '14px 24px';
    toast.style.borderRadius = '50px';
    toast.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '12px';
    toast.style.fontWeight = '600';
    toast.style.fontSize = '14px';
    toast.style.zIndex = '9999';
    toast.style.transition = 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';

    toast.innerHTML = `<i class="fas ${iconClass}" style="color: ${iconColor}; font-size: 20px;"></i> <span>${mensaje}</span>`;
    document.body.appendChild(toast);
    
    setTimeout(() => { 
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    }, 10);
    
    setTimeout(() => { 
        toast.style.transform = 'translateY(100px)';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300); 
    }, 3500);
}

function mostrarConfirmacion(mensaje, callbackAceptar) {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0'; overlay.style.left = '0';
    overlay.style.width = '100%'; overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(15, 23, 42, 0.6)';
    overlay.style.backdropFilter = 'blur(4px)';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.zIndex = '10000';
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.2s ease';

    const modal = document.createElement('div');
    modal.style.backgroundColor = '#fff';
    modal.style.padding = '30px';
    modal.style.borderRadius = '16px';
    modal.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
    modal.style.textAlign = 'center';
    modal.style.maxWidth = '400px';
    modal.style.width = '90%';
    modal.style.transform = 'scale(0.9)';
    modal.style.transition = 'transform 0.2s ease';

    modal.innerHTML = `
        <div style="color: #EF4444; font-size: 45px; margin-bottom: 15px;"><i class="fas fa-exclamation-triangle"></i></div>
        <h3 style="margin: 0 0 10px 0; color: #1E293B; font-size: 20px; font-weight: 700;">Confirmar Acción</h3>
        <p style="margin: 0 0 25px 0; color: #64748B; font-size: 15px;">${mensaje}</p>
        <div style="display: flex; gap: 15px; justify-content: center;">
            <button id="btn-cancelar-conf" style="flex: 1; padding: 12px; border: none; background: #F1F5F9; color: #475569; border-radius: 8px; cursor: pointer; font-weight: bold; transition: background 0.2s;">Cancelar</button>
            <button id="btn-aceptar-conf" style="flex: 1; padding: 12px; border: none; background: #EF4444; color: white; border-radius: 8px; cursor: pointer; font-weight: bold; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3); transition: background 0.2s;">Sí, confirmar</button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    setTimeout(() => {
        overlay.style.opacity = '1';
        modal.style.transform = 'scale(1)';
    }, 10);

    const closeModal = () => {
        overlay.style.opacity = '0';
        modal.style.transform = 'scale(0.9)';
        setTimeout(() => overlay.remove(), 200);
    };

    document.getElementById('btn-cancelar-conf').onclick = closeModal;
    document.getElementById('btn-aceptar-conf').onclick = () => {
        closeModal();
        callbackAceptar();
    };
}

// ==========================================
// VARIABLES GLOBALES
// ==========================================
let carritoGlobal = [];
let listaClientesVenta = [];
let clientesGlobal = [], editandoClienteId = null;
let productosGlobal = [], editandoProductoId = null;
let proveedoresGlobal = [], editandoProveedorId = null;
let categoriasGlobal = [], editandoCategoriaId = null;
let serviciosGlobal = [], editandoServicioId = null;
let gastosGlobal = [], editandoGastoId = null;
let catalogoGlobal = []; 
let imagenArchivo = null; 
let imagenServicioArchivo = null;
let slideIndex = 1;
let slideTimer;
let vistaActualCatalogo = 'grid';

// ==========================================
// INICIO Y CARRUSEL
// ==========================================
window.currentSlide = function(n) {
    showSlides(slideIndex = n);
}

window.cambiarSlide = function(n) {
    showSlides(slideIndex += n);
}

function showSlides(n) {
    let slides = document.getElementsByClassName("carousel-slide");
    let dots = document.getElementsByClassName("dot");
    if (!slides || slides.length === 0) return;
    
    if (n > slides.length) {slideIndex = 1}    
    if (n < 1) {slideIndex = slides.length}
    
    for (let i = 0; i < slides.length; i++) {
        slides[i].classList.remove("active");  
    }
    for (let i = 0; i < dots.length; i++) {
        dots[i].classList.remove("active");
    }
    
    slides[slideIndex-1].classList.add("active");  
    dots[slideIndex-1].classList.add("active");
    
    clearTimeout(slideTimer);
    slideTimer = setTimeout(() => { showSlides(slideIndex += 1); }, 6000); 
}

function cargarDatosInicio() {
    const nombreLocal = localStorage.getItem('usuarioNombre') || 'Equipo';
    const banner = document.getElementById('banner-nombre-usuario');
    if (banner) banner.textContent = nombreLocal;

    fetch('/api/dashboard').then(res => res.json()).then(datos => {
        if(document.getElementById('dash-ventas')) document.getElementById('dash-ventas').textContent = `C$ ${(datos.venta_dia || 0).toFixed(2)}`;
        if(document.getElementById('dash-clientes')) document.getElementById('dash-clientes').textContent = datos.clientes_activos || 0;
        if(document.getElementById('dash-servicios')) document.getElementById('dash-servicios').textContent = datos.servicios_hoy || 0;
        
        if(document.getElementById('car-prod-nombre')) document.getElementById('car-prod-nombre').textContent = datos.top_producto || 'Ninguno';
        if(document.getElementById('car-rendimiento')) document.getElementById('car-rendimiento').textContent = `C$ ${(datos.ventas_mes || 0).toFixed(2)}`;

        const imgEl = document.getElementById('car-prod-img');
        const iconEl = document.getElementById('car-prod-icon');
        if (imgEl && iconEl) {
            if (datos.top_imagen && datos.top_imagen.trim() !== '') {
                imgEl.src = datos.top_imagen; imgEl.style.display = 'block'; iconEl.style.display = 'none';
            } else {
                imgEl.style.display = 'none'; iconEl.style.display = 'block';
            }
        }

        const tbody = document.getElementById('tabla-alertas-body');
        if (tbody) {
            tbody.innerHTML = '';
            if (datos.alertas_stock && datos.alertas_stock.length === 0) tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding:20px;">Inventario saludable.</td></tr>';
            else if (datos.alertas_stock) datos.alertas_stock.forEach(a => { tbody.innerHTML += `<tr><td><strong>${a.nombre}</strong></td><td style="color: #EF4444; font-weight: bold; font-size:16px;">${a.stock}</td><td>${a.minimo}</td></tr>`; });
        }
        
        clearTimeout(slideTimer);
        slideIndex = 1;
        showSlides(slideIndex);
    });

    fetch('/api/mantenimientos_proximos').then(res => res.json()).then(datos => {
        const tbody = document.getElementById('tabla-mantenimientos-body');
        if (tbody) {
            tbody.innerHTML = '';
            if (!Array.isArray(datos) || datos.length === 0) tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 20px;">No hay mantenimientos próximos.</td></tr>';
            else datos.forEach(m => { 
                tbody.innerHTML += `<tr><td><strong>${m.cliente}</strong> <br><span style="font-size:12px; color:#475569; font-weight: bold;">${m.placa}</span></td><td>${m.telefono || 'N/D'}</td><td style="color:#F59E0B; font-weight:bold;">${m.fecha}</td></tr>`; 
            });
        }
    });
}

// ==========================================
// ARQUEO DE CAJA
// ==========================================
function cargarDatosArqueo() {
    fetch('/api/caja/estado').then(res => res.json()).then(estado => {
        if (estado.estado === 'Error') {
            document.getElementById('contenedor-principal').innerHTML = '<h3 style="text-align:center; color:#EF4444; margin-top:50px;"><i class="fas fa-database"></i> Error de Base de Datos</h3><p style="text-align:center;">' + estado.mensaje + '</p>';
            return;
        }

        if (estado.estado === 'Cerrada') {
            document.getElementById('panel-caja-cerrada').style.display = 'block';
            document.getElementById('panel-caja-abierta').style.display = 'none';
        } else if (estado.estado === 'Abierta') {
            document.getElementById('panel-caja-cerrada').style.display = 'none';
            document.getElementById('panel-caja-abierta').style.display = 'block';
            
            fetch('/api/arqueo').then(res => res.json()).then(datos => {
                if(datos.error) { mostrarNotificacion("Error al calcular el arqueo: " + datos.error, "error"); return; }
                if(document.getElementById('arq-fondo')) document.getElementById('arq-fondo').textContent = `C$ ${(datos.monto_inicial || 0).toFixed(2)}`;
                if(document.getElementById('arq-gastos')) document.getElementById('arq-gastos').textContent = `C$ ${(datos.gastos || 0).toFixed(2)}`;
                if(document.getElementById('arq-tarjeta')) document.getElementById('arq-tarjeta').textContent = `C$ ${(datos.tarjeta || 0).toFixed(2)}`;
            });
        }
    });
}

function abrirCaja() {
    const rawMonto = document.getElementById('monto-apertura').value;
    const monto = rawMonto === '' ? 0 : parseFloat(rawMonto);
    
    if(isNaN(monto) || monto < 0) {
        mostrarNotificacion("El monto de apertura debe ser un número válido y no puede ser negativo.", "warning");
        return;
    }

    const btn = document.querySelector('#panel-caja-cerrada button');
    if(btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Abriendo...'; }

    fetch('/api/caja/abrir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monto_inicial: monto })
    }).then(res => res.json()).then(data => {
        if(btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-lock-open"></i> Abrir Turno de Caja'; }
        mostrarNotificacion(data.mensaje, data.status);
        if(data.status === "success") cargarDatosArqueo();
    }).catch(err => {
        if(btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-lock-open"></i> Abrir Turno de Caja'; }
        mostrarNotificacion("Error de conexión al abrir caja.", "error");
    });
}

function cerrarCajaSegura() {
    ['conteo-efectivo-fisico', 'conteo-tarjeta-fisico', 'conteo-transf-fisico'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.value = '';
    });
    document.getElementById('modal-arqueo-ciego').style.display = 'flex';
}

function procesarCierreCiego() {
    const btnProcesar = document.querySelector('#modal-arqueo-ciego .btn-cobrar');
    const textoOriginal = btnProcesar ? btnProcesar.innerHTML : 'Cerrar';
    if(btnProcesar) { btnProcesar.disabled = true; btnProcesar.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validando...'; }

    const efRaw = document.getElementById('conteo-efectivo-fisico').value;
    const tjRaw = document.getElementById('conteo-tarjeta-fisico').value;
    const trRaw = document.getElementById('conteo-transf-fisico').value;

    const efectivoFisico = efRaw === '' ? 0 : parseFloat(efRaw);
    const tarjetaFisico = tjRaw === '' ? 0 : parseFloat(tjRaw);
    const transfFisico = trRaw === '' ? 0 : parseFloat(trRaw);

    if (isNaN(efectivoFisico) || isNaN(tarjetaFisico) || isNaN(transfFisico) || efectivoFisico < 0 || tarjetaFisico < 0 || transfFisico < 0) {
        mostrarNotificacion("Los montos ingresados deben ser números válidos y no pueden ser negativos.", "warning");
        if(btnProcesar) { btnProcesar.disabled = false; btnProcesar.innerHTML = textoOriginal; }
        return;
    }

    document.getElementById('modal-arqueo-ciego').style.display = 'none';

    fetch('/api/caja/cerrar', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            efectivo_ingresado: efectivoFisico,
            tarjeta_ingresada: tarjetaFisico,
            transferencia_ingresada: transfFisico
        })
    })
    .then(res => res.json())
    .then(data => {
        if(btnProcesar) { btnProcesar.disabled = false; btnProcesar.innerHTML = textoOriginal; }
        mostrarNotificacion(data.mensaje, data.status);
        cargarDatosArqueo();
    })
    .catch(err => {
        if(btnProcesar) { btnProcesar.disabled = false; btnProcesar.innerHTML = textoOriginal; }
        mostrarNotificacion("Error de conexión al cerrar la caja.", "error");
    });
}

// ==========================================
// CATÁLOGO Y POS (VENTA)
// ==========================================
function cargarDatosCatalogo() {
    fetch('/api/pos/catalogo').then(res => res.json()).then(catalogo => {
        if(!Array.isArray(catalogo)) return;
        catalogoGlobal = catalogo; 
        
        const catContainer = document.getElementById('lista-categorias-filtro');
        if (catContainer) {
            catContainer.innerHTML = '';
            const categoriasUnicas = [...new Set(catalogo.filter(i => i.tipo === 'producto').map(item => item.categoria))];
            categoriasUnicas.forEach(cat => {
                catContainer.innerHTML += `<label class="categoria-item"><input type="checkbox" value="${cat}" onchange="filtrarCatalogoAvanzado()"> ${cat}</label>`;
            });
        }
        filtrarCatalogoAvanzado(); 
    });
}

function cambiarVistaCatalogo(vista) {
    vistaActualCatalogo = vista;
    if (vista === 'grid') {
        document.getElementById('btn-vista-grid').classList.add('active');
        document.getElementById('btn-vista-list').classList.remove('active');
    } else {
        document.getElementById('btn-vista-list').classList.add('active');
        document.getElementById('btn-vista-grid').classList.remove('active');
    }
    filtrarCatalogoAvanzado(); 
}

function manejarAutocompletado() {
    const input = document.getElementById('buscar-producto').value.toLowerCase();
    const box = document.getElementById('sugerencias-busqueda');
    if(!box) return;

    if (input.length < 1) {
        box.style.display = 'none';
        filtrarCatalogoAvanzado(); 
        return;
    }

    const sugerencias = catalogoGlobal.filter(item => {
        const nom = item.nombre ? item.nombre.toLowerCase() : '';
        const cat = item.categoria ? item.categoria.toLowerCase() : '';
        return nom.includes(input) || cat.includes(input);
    }).slice(0, 6); 

    box.innerHTML = '';
    if (sugerencias.length > 0) {
        sugerencias.forEach(item => {
            const icon = item.tipo === 'servicio' ? '<i class="fas fa-wrench" style="color:#F59E0B;"></i>' : '<i class="fas fa-box" style="color:#2563EB;"></i>';
            const regex = new RegExp(`(${input})`, "gi");
            const nombreHighlight = item.nombre.replace(regex, "<strong style='color:#2563EB;'>$1</strong>");

            box.innerHTML += `
                <div class="sugerencia-item" onclick="seleccionarSugerencia('${item.nombre.replace(/'/g, "\\'")}')">
                    <span style="color:#1E3A8A;">${nombreHighlight}</span>
                    <span style="font-size:12px; color:#475569; font-weight:bold;">${icon} C$ ${item.precio.toFixed(2)}</span>
                </div>
            `;
        });
        box.style.display = 'block';
    } else {
        box.innerHTML = '<div style="padding:15px; color:#475569; text-align:center; font-size: 13px;">No hay coincidencias directas</div>';
        box.style.display = 'block';
    }
    filtrarCatalogoAvanzado(); 
}

function seleccionarSugerencia(nombre) {
    document.getElementById('buscar-producto').value = nombre;
    document.getElementById('sugerencias-busqueda').style.display = 'none';
    filtrarCatalogoAvanzado();
}

function filtrarCatalogoAvanzado() {
    const inputBuscador = document.getElementById('buscar-producto');
    if(!inputBuscador) return;

    const textoBuscado = inputBuscador.value.toLowerCase();
    const checkboxes = document.querySelectorAll('#drop-categorias input[type="checkbox"]:checked');
    const categoriasSeleccionadas = Array.from(checkboxes).map(chk => chk.value);
    const precioMin = Math.max(0, parseFloat(document.getElementById('precio-min').value) || 0);
    const precioMaxInput = document.getElementById('precio-max').value;
    const precioMax = precioMaxInput ? Math.max(0, parseFloat(precioMaxInput)) : Infinity;
    const ordRadio = document.querySelector('input[name="ord-filter"]:checked');
    const orden = ordRadio ? ordRadio.value : 'ULTIMAS_VENTAS';

    let resultados = catalogoGlobal.filter(item => {
        const nomStr = item.nombre ? item.nombre.toLowerCase() : '';
        const catStr = item.categoria ? item.categoria.toLowerCase() : '';
        const coincideTexto = nomStr.includes(textoBuscado) || catStr.includes(textoBuscado);
        
        let coincideCategoria = true;
        if (categoriasSeleccionadas.length > 0) {
            coincideCategoria = categoriasSeleccionadas.some(val => {
                if (val === 'TIPO_PRODUCTO') return item.tipo === 'producto';
                if (val === 'TIPO_SERVICIO') return item.tipo === 'servicio';
                return item.categoria === val;
            });
        }
        const coincidePrecio = item.precio >= precioMin && item.precio <= (precioMax === Infinity ? 9999999 : precioMax);
        return coincideTexto && coincideCategoria && coincidePrecio;
    });

    if (orden === 'ULTIMAS_VENTAS') resultados.sort((a, b) => b.orden_venta - a.orden_venta);
    else if (orden === 'AZ') resultados.sort((a, b) => a.nombre.localeCompare(b.nombre));
    else if (orden === 'PRECIO_ASC') resultados.sort((a, b) => a.precio - b.precio);
    else if (orden === 'PRECIO_DESC') resultados.sort((a, b) => b.precio - a.precio);

    renderizarGridCatalogo(resultados);
}

function renderizarGridCatalogo(datos) {
    const grid = document.getElementById('grid-productos');
    if (!grid) return;
    grid.innerHTML = '';
    
    if (datos.length === 0) {
        grid.className = 'productos-grid';
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: #475569; font-size: 16px;"><i class="fas fa-search" style="font-size: 24px; margin-bottom:10px; display:block;"></i> No se encontraron resultados.</p>';
        return;
    }

    if (vistaActualCatalogo === 'grid') {
        grid.className = 'productos-grid';
        datos.forEach(item => {
            const card = document.createElement('div');
            card.className = 'producto-card';
            card.onclick = () => abrirModalProducto(item);
            
            const esServicio = item.tipo === 'servicio';
            const textBadge = item.categoria ? item.categoria : (esServicio ? 'SERVICIO' : 'PRODUCTO');
            const disp = esServicio ? 'Ilimitada' : item.stock;

            let imgHTML = '';
            if (item.imagen && item.imagen.trim() !== '') {
                imgHTML = `<img src="${item.imagen}" class="producto-img-grid" alt="${item.nombre}">`;
            } else {
                imgHTML = `<div class="producto-img-grid"><i class="fas fa-image" style="opacity: 0.5;"></i></div>`;
            }

            card.innerHTML = `
                ${imgHTML}
                <div class="categoria">${textBadge}</div>
                <h4>${item.nombre}</h4>
                <div class="precio">C$ ${item.precio.toFixed(2)}</div>
                <div class="stock">Stock: ${disp}</div>
            `;
            grid.appendChild(card);
        });
    } else {
        grid.className = 'productos-list';
        datos.forEach(item => {
            const card = document.createElement('div');
            card.className = 'producto-list-item';
            card.onclick = () => abrirModalProducto(item);
            
            const esServicio = item.tipo === 'servicio';
            const textBadge = item.categoria ? item.categoria.toUpperCase() : (esServicio ? 'SERVICIO' : 'PRODUCTO');
            const disp = esServicio ? 'Ilimitada' : item.stock;

            let imgHTML = '';
            if (item.imagen && item.imagen.trim() !== '') {
                imgHTML = `<img src="${item.imagen}" class="producto-list-img" alt="${item.nombre}">`;
            } else {
                imgHTML = `<div class="producto-list-img"><i class="fas fa-image" style="opacity: 0.5;"></i></div>`;
            }

            card.innerHTML = `
                ${imgHTML}
                <div class="producto-list-info">
                    <span style="font-size: 11px; font-weight: bold; color: var(--color-primario);">${textBadge}</span>
                    <h4>${item.nombre}</h4>
                    <span style="font-size: 12px; color: var(--texto-normal);">Stock Disponible: ${disp}</span>
                </div>
                <div class="producto-list-precio">
                    C$ ${item.precio.toFixed(2)}
                </div>
            `;
            grid.appendChild(card);
        });
    }
}

function abrirModalProducto(item) {
    const modal = document.getElementById('modal-producto');
    if (!modal) return;
    
    document.getElementById('modal-cat').textContent = item.categoria ? item.categoria.toUpperCase() : (item.tipo === 'servicio' ? 'SERVICIO' : 'PRODUCTO');
    document.getElementById('modal-nombre').textContent = item.nombre;
    document.getElementById('modal-desc').textContent = item.descripcion && item.descripcion.trim() !== '' ? item.descripcion : 'Sin descripción detallada disponible para este artículo.';
    document.getElementById('modal-precio').textContent = `C$ ${item.precio.toFixed(2)}`;
    document.getElementById('modal-stock').innerHTML = item.tipo === 'servicio' ? '<i class="fas fa-check-circle"></i> Disponibilidad: Ilimitada' : `<i class="fas fa-box"></i> Stock Disponible: ${item.stock}`;
    
    const imagePlaceholder = document.querySelector('.modal-image-placeholder');
    if (item.imagen && item.imagen.trim() !== '') {
        imagePlaceholder.innerHTML = `<img src="${item.imagen}" style="width:100%; height:100%; object-fit:contain; border-radius:14px;" alt="${item.nombre}">`;
        imagePlaceholder.style.border = 'none';
        imagePlaceholder.style.background = 'transparent';
    } else {
        imagePlaceholder.innerHTML = `<i class="fas fa-image"></i><p style="margin:0; font-size:13px; font-weight:500;">Sin fotografía</p>`;
        imagePlaceholder.style.border = '2px dashed #CBD5E1';
        imagePlaceholder.style.background = '#F8FAFC';
    }
    
    const btnAdd = document.getElementById('btn-modal-add');
    btnAdd.onclick = () => {
        agregarAlCarrito(item);
        cerrarModalProducto();
    };
    
    modal.style.display = 'flex';
}

function cerrarModalProducto() {
    const modal = document.getElementById('modal-producto');
    if (modal) modal.style.display = 'none';
}

function agregarAlCarrito(producto) {
    if (producto.tipo === 'producto' && producto.stock <= 0) {
        mostrarNotificacion(`No hay stock disponible de "${producto.nombre}".`, "error");
        return;
    }
    const itemExistente = carritoGlobal.find(i => i.id === producto.id && i.tipo === producto.tipo);
    if (itemExistente) {
        if (producto.tipo === 'producto' && itemExistente.cantidad + 1 > producto.stock) {
            mostrarNotificacion(`Stock insuficiente. Solo quedan ${producto.stock} unidades.`, "warning");
            return;
        }
        itemExistente.cantidad++;
    } else {
        carritoGlobal.push({ ...producto, cantidad: 1 });
    }
    
    mostrarNotificacion(`Agregado a la orden: ${producto.nombre}`, "success");
}

function cargarClientesParaPOS() {
    fetch('/api/clientes').then(res => res.json()).then(clientes => {
        if(!Array.isArray(clientes)) return;
        listaClientesVenta = clientes;
        const combo = document.getElementById('cmb-cliente-venta');
        if (!combo) return;
        combo.innerHTML = '<option value="">-- Cliente General (Venta Rápida) --</option>';
        clientes.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = `${c.nombre} | Placa: ${c.placa}`;
            combo.appendChild(opt);
        });
    });
}

function actualizarInfoClienteVenta() {
    const id = document.getElementById('cmb-cliente-venta').value;
    const lblN = document.getElementById('lbl-nombre-cliente');
    const lblP = document.getElementById('lbl-placa-cliente');
    const btnTimeline = document.getElementById('btn-ver-timeline'); 
    
    if (!id) { 
        lblN.innerHTML = '<strong>Cliente General</strong>'; 
        lblP.textContent = 'Vehículo: No asignado'; 
        if(btnTimeline) btnTimeline.style.display = 'none'; 
        return; 
    }
    
    const c = listaClientesVenta.find(x => x.id == id);
    if (c) { 
        lblN.innerHTML = `<strong>${c.nombre}</strong>`; 
        lblP.textContent = `Vehículo: ${c.placa} (${c.marca} ${c.anio})`; 
        if(btnTimeline) btnTimeline.style.display = 'block'; 
    }
}

// ==========================================
// LÓGICA DEL TIMELINE VISUAL
// ==========================================
function abrirTimelineCliente() {
    const id = document.getElementById('cmb-cliente-venta').value;
    if(!id) return;
    
    const modal = document.getElementById('modal-timeline');
    const container = document.getElementById('timeline-content');
    
    container.innerHTML = '<div style="text-align:center; color:#94A3B8; padding:40px;"><i class="fas fa-circle-notch fa-spin fa-3x" style="color:var(--color-primario); margin-bottom:15px;"></i><p style="font-weight:600;">Buscando historial del vehículo...</p></div>';
    modal.style.display = 'flex';

    fetch(`/api/clientes/${id}/historial`)
    .then(res => res.json())
    .then(data => {
        container.innerHTML = '';
        
        if(data.length === 0) {
            container.innerHTML = '<div style="text-align:center; color:#94A3B8; padding:30px;"><i class="fas fa-clipboard" style="font-size: 40px; margin-bottom:15px; opacity:0.5;"></i><p style="font-weight:600;">Primer ingreso. No hay servicios previos registrados.</p></div>';
            return;
        }
        
        data.forEach((m, index) => {
            const delay = index * 0.1; 
            const icon = m.item.toLowerCase().includes('cambio') || m.item.toLowerCase().includes('servicio') ? '<i class="fas fa-tools" style="color:#F59E0B; background:#FEF3C7; padding:5px; border-radius:6px; margin-right:5px;"></i>' : '<i class="fas fa-box" style="color:#2563EB; background:#DBEAFE; padding:5px; border-radius:6px; margin-right:5px;"></i>';
            
            container.innerHTML += `
                <div class="timeline-item" style="animation-delay: ${delay}s">
                    <div class="timeline-dot"></div>
                    <span class="timeline-date"><i class="far fa-calendar-alt"></i> ${m.fecha}</span>
                    <div class="timeline-card">
                        <div class="timeline-service">${icon} ${m.item} <span style="font-size:12px; color:#64748B; font-weight:600;">(x${m.cantidad})</span></div>
                        <div class="timeline-details">
                            <span><i class="fas fa-check-circle" style="color:#10B981;"></i> Finalizado</span>
                            <span class="timeline-price">C$ ${m.subtotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            `;
        });
    });
}

function cerrarTimelineCliente() {
    const modal = document.getElementById('modal-timeline');
    if (modal) modal.style.display = 'none';
}

function renderizarCarrito() {
    const tbody = document.getElementById('tabla-carrito-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    let subtotal = 0;
    if (carritoGlobal.length === 0) { tbody.innerHTML = '<tr id="fila-vacia"><td colspan="6" style="text-align: center;">La orden está vacía</td></tr>'; } 
    else {
        carritoGlobal.forEach((item, idx) => {
            const t = item.precio * item.cantidad; subtotal += t;
            const bTipo = item.tipo === 'servicio' ? '<span style="background:#FEF3C7; color:#D97706; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:700;">Mano de Obra</span>' : '<span style="background:#DBEAFE; color:#1D4ED8; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:700;">Repuesto</span>';
            tbody.innerHTML += `<tr><td><strong>${item.nombre}</strong></td><td>${bTipo}</td><td>C$ ${item.precio.toFixed(2)}</td><td><button onclick="cambiarCantidad(${idx}, -1)" style="padding: 2px 8px; border:1px solid #E2E8F0; background:white; border-radius:4px; cursor:pointer;">-</button><span style="margin: 0 10px; font-weight:bold;">${item.cantidad}</span><button onclick="cambiarCantidad(${idx}, 1)" style="padding: 2px 8px; border:1px solid #E2E8F0; background:white; border-radius:4px; cursor:pointer;">+</button></td><td style="color:#10B981; font-weight:bold;">C$ ${t.toFixed(2)}</td><td><button onclick="eliminarDelCarrito(${idx})" style="color: #EF4444; border: none; background: none; cursor: pointer; font-size:16px;"><i class="fas fa-trash"></i></button></td></tr>`;
        });
    }
    const iva = subtotal * 0.15;
    document.getElementById('lbl-subtotal').textContent = `C$ ${subtotal.toFixed(2)}`;
    document.getElementById('lbl-iva').textContent = `C$ ${iva.toFixed(2)}`;
    document.getElementById('lbl-total').textContent = `C$ ${(subtotal + iva).toFixed(2)}`;
}

function cambiarCantidad(i, d) { 
    const item = carritoGlobal[i];
    const nuevaCant = item.cantidad + d;
    if(nuevaCant <= 0) {
        mostrarNotificacion("La cantidad mínima es 1.", "warning");
        return;
    }
    if(item.tipo === 'producto' && nuevaCant > item.stock) {
        mostrarNotificacion(`Stock insuficiente. Solo tienes ${item.stock} unidades disponibles.`, "warning");
        return;
    }
    carritoGlobal[i].cantidad = nuevaCant; 
    renderizarCarrito(); 
}

function eliminarDelCarrito(i) { carritoGlobal.splice(i, 1); renderizarCarrito(); }

function limpiarCarrito() { 
    mostrarConfirmacion("¿Estás seguro de cancelar la orden actual?", () => {
        carritoGlobal = []; 
        renderizarCarrito(); 
        mostrarNotificacion("Orden cancelada.", "success");
    });
}

function cobrarVenta() {
    if (carritoGlobal.length === 0) {
        mostrarNotificacion("El carrito está vacío. Agrega productos.", "warning");
        return;
    }
    
    fetch('/api/caja/estado').then(res => res.json()).then(estado => {
        if (estado.estado === 'Cerrada') {
            mostrarNotificacion("La caja está cerrada. Debes abrir turno primero.", "error");
            return;
        }
        
        const btn = document.querySelector('.btn-cobrar');
        const txtOrg = btn ? btn.innerHTML : 'Cobrar';
        if(btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Facturando...'; }

        const id = document.getElementById('cmb-cliente-venta').value;
        let nom = "Cliente General";
        if (id) { const c = listaClientesVenta.find(x => x.id == id); if(c) nom = c.nombre; }
        
        const vd = { 
            cliente_id: id || null, 
            cliente_nombre: nom, 
            metodoPago: document.getElementById('cmb-metodo-pago').value, 
            items: carritoGlobal, 
            total: parseFloat(document.getElementById('lbl-total').textContent.replace('C$ ', '')) 
        };
        
        fetch('/api/ventas/cobrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(vd) })
        .then(res => res.json()).then(data => {
            if(btn) { btn.disabled = false; btn.innerHTML = txtOrg; } 
            
            if(data.status === "success") {
                mostrarNotificacion("Venta registrada con éxito.", "success");
                localStorage.setItem('ultimoTicket', JSON.stringify({ cliente: nom, metodoPago: vd.metodoPago, items: carritoGlobal }));
                window.open('/modulo/ticket', 'TicketVenta', 'width=350,height=600');
                carritoGlobal = []; renderizarCarrito();
                if(document.getElementById('cmb-cliente-venta')) document.getElementById('cmb-cliente-venta').value = "";
                actualizarInfoClienteVenta();
            } else {
                mostrarNotificacion(data.mensaje, "error"); 
            }
        }).catch(err => {
            if(btn) { btn.disabled = false; btn.innerHTML = txtOrg; }
            mostrarNotificacion("Error de conexión al procesar la venta.", "error");
        });
    });
}

// ==========================================
// CLIENTES
// ==========================================
function cargarDatosClientes() {
    fetch('/api/clientes').then(res => res.json()).then(clientes => {
        if(!Array.isArray(clientes)) return;
        clientesGlobal = clientes;
        const tbody = document.getElementById('tabla-clientes-body');
        if (!tbody) return;
        tbody.innerHTML = '';
        if (clientes.length === 0) return tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">No hay clientes registrados.</td></tr>';
        clientes.forEach(c => {
            tbody.innerHTML += `<tr><td style="padding: 12px;"><strong>${c.nombre}</strong></td><td style="padding: 12px;"><span style="background:#EFF6FF; color:#2563EB; padding: 4px 8px; border-radius: 6px; font-weight: bold; margin-right: 5px; font-size:12px;">${c.placa}</span><span style="color: #475569; font-size: 13px;">${c.marca} ${c.anio}</span></td><td style="padding: 12px; text-align: center; font-family: monospace;">${c.km} km</td><td style="padding: 12px;">${c.telefono}</td><td style="padding: 12px;"><button onclick="verHistorial(${c.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right: 15px;" title="Ver Historial"><i class="fas fa-clipboard-list"></i></button><button onclick="editarCliente(${c.id})" style="color: #F59E0B; border: none; background: none; cursor: pointer; margin-right: 15px;" title="Editar"><i class="fas fa-edit"></i></button><button onclick="eliminarCliente(${c.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;" title="Eliminar"><i class="fas fa-trash"></i></button></td></tr>`;
        });
    });
}

function mostrarFormularioCliente(esEditar = false) {
    if (!esEditar) { editandoClienteId = null; document.getElementById('titulo-form-cliente').textContent = "Nuevo Registro"; ['cli-nombre', 'cli-telefono', 'cli-identificacion', 'cli-direccion', 'cli-placa', 'cli-marca', 'cli-anio', 'cli-km'].forEach(id => document.getElementById(id).value = ''); } 
    else { document.getElementById('titulo-form-cliente').textContent = "Editar Registro"; }
    document.getElementById('panel-historial-cliente').style.display = 'none';
    document.getElementById('panel-formulario-cliente').style.display = 'block';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr';
}
function ocultarFormularioCliente() { document.getElementById('panel-formulario-cliente').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }

function guardarCliente() {
    const nom = document.getElementById('cli-nombre').value.trim();
    const pla = document.getElementById('cli-placa').value.trim().toUpperCase();
    const tel = document.getElementById('cli-telefono').value.trim();
    const anioRaw = document.getElementById('cli-anio').value.trim();
    const kmRaw = document.getElementById('cli-km').value.trim();

    if (!nom || !pla) { mostrarNotificacion("Nombre y Placa son obligatorios.", "warning"); return; }
    if (!REGEX_SOLO_LETRAS.test(nom)) { mostrarNotificacion("El nombre del cliente solo debe contener letras (sin números).", "warning"); return; }
    if (tel && !esTelefonoValido(tel)) { mostrarNotificacion("El teléfono del cliente es inválido (solo números, mínimo 8 dígitos).", "warning"); return; }

    let anio = null;
    if (anioRaw !== '') {
        anio = parseInt(anioRaw, 10);
        const maxAnio = new Date().getFullYear() + 1;
        if (isNaN(anio) || anio < 1950 || anio > maxAnio) {
            mostrarNotificacion(`El año del vehículo debe ser un número válido entre 1950 y ${maxAnio}.`, "warning");
            return;
        }
    }

    const km = kmRaw === '' ? 0 : parseInt(kmRaw, 10);
    if(isNaN(km) || km < 0) { mostrarNotificacion("El kilometraje debe ser un número positivo o 0.", "warning"); return; }

    const dt = { id: editandoClienteId, nombre: nom, telefono: tel, identificacion: document.getElementById('cli-identificacion').value.trim().toUpperCase(), direccion: document.getElementById('cli-direccion').value.trim(), placa: pla, marca: document.getElementById('cli-marca').value.trim(), anio: anio, km: km };
    fetch('/api/clientes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dt) }).then(res => res.json()).then(data => { 
        mostrarNotificacion(data.mensaje, data.status); 
        if(data.status === "success"){ ocultarFormularioCliente(); cargarDatosClientes(); }
    });
}

function editarCliente(id) { const c = clientesGlobal.find(x => x.id === id); if(c) { editandoClienteId = id; document.getElementById('cli-nombre').value = c.nombre; document.getElementById('cli-placa').value = c.placa !== 'N/D' ? c.placa : ''; document.getElementById('cli-telefono').value = c.telefono !== 'N/D' ? c.telefono : ''; document.getElementById('cli-identificacion').value = c.identificacion; document.getElementById('cli-direccion').value = c.direccion; document.getElementById('cli-marca').value = c.marca; document.getElementById('cli-anio').value = c.anio; document.getElementById('cli-km').value = c.km; mostrarFormularioCliente(true); } }

function eliminarCliente(id) { 
    mostrarConfirmacion("¿Seguro que deseas eliminar a este cliente permanentemente?", () => {
        fetch(`/api/clientes/${id}`, {method:'DELETE'}).then(res=>res.json()).then(d=>{ 
            mostrarNotificacion(d.mensaje, d.status); 
            cargarDatosClientes(); 
        });
    });
}

function verHistorial(id) {
    document.getElementById('panel-formulario-cliente').style.display = 'none'; 
    document.getElementById('panel-historial-cliente').style.display = 'block';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr';
    const tbody = document.getElementById('tabla-historial-body'); tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 20px;">Cargando...</td></tr>';
    fetch(`/api/clientes/${id}/historial`).then(res => res.json()).then(data => {
        tbody.innerHTML = '';
        if(data.length === 0) return tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 20px;">Sin servicios registrados.</td></tr>';
        data.forEach(m => { tbody.innerHTML += `<tr style="border-bottom: 1px solid #eee;"><td style="font-size: 12px; color: #475569;">${m.fecha}</td><td><strong>${m.item}</strong> <span style="font-size: 11px; color: #94A3B8;">(x${m.cantidad})</span></td><td style="color: #10B981; font-weight: bold;">C$ ${m.subtotal.toFixed(2)}</td></tr>`; });
    });
}
function ocultarHistorialCliente() { document.getElementById('panel-historial-cliente').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }

// ==========================================
// GASTOS
// ==========================================
function cargarDatosGastos() {
    fetch('/api/admin/gastos').then(res => res.json()).then(gastos => {
        if(!Array.isArray(gastos)) return;
        gastosGlobal = gastos;
        const tbody = document.getElementById('tabla-admin-gastos-body');
        if (!tbody) return; tbody.innerHTML = '';
        if (gastos.length === 0) return tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay gastos registrados.</td></tr>';
        gastos.forEach(g => {
            const bStyle = g.tipo === 'Inventario' ? 'background:#EFF6FF; color:#2563EB;' : 'background:#FEF2F2; color:#EF4444;';
            tbody.innerHTML += `<tr><td>${g.fecha}</td><td><strong>${g.descripcion}</strong></td><td><span style="${bStyle} padding: 4px 8px; border-radius:6px; font-size:12px; font-weight:bold;">${g.tipo}</span></td><td style="color: #EF4444; font-weight: bold;">- C$ ${g.monto.toFixed(2)}</td><td><button onclick="editarGasto(${g.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right:10px;"><i class="fas fa-edit"></i></button><button onclick="eliminarGasto(${g.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
        });
    });
}
function mostrarFormularioGasto(esEdit = false) {
    if(!esEdit) { editandoGastoId = null; document.getElementById('titulo-form-gasto').textContent="Nuevo Gasto"; document.getElementById('gasto-descripcion').value = ''; document.getElementById('gasto-monto').value = ''; document.getElementById('gasto-tipo').value = 'Operativo'; }
    else { document.getElementById('titulo-form-gasto').textContent="Editar Gasto"; }
    document.getElementById('panel-formulario-gasto').style.display = 'block'; document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr';
}
function ocultarFormularioGasto() { document.getElementById('panel-formulario-gasto').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }
function editarGasto(id) { const g = gastosGlobal.find(x => x.id === id); if(g) { editandoGastoId = id; document.getElementById('gasto-descripcion').value = g.descripcion; document.getElementById('gasto-monto').value = g.monto; document.getElementById('gasto-tipo').value = g.tipo; mostrarFormularioGasto(true); } }
function guardarGasto() {
    const descripcion = document.getElementById('gasto-descripcion').value.trim();
    const monto = parseFloat(document.getElementById('gasto-monto').value);
    
    if (!descripcion || !REGEX_CONTIENE_LETRAS.test(descripcion)) { mostrarNotificacion("La descripción del gasto es obligatoria y debe contener letras.", "warning"); return; }
    if (isNaN(monto) || monto <= 0) { mostrarNotificacion("El monto del gasto debe ser un número mayor a 0.", "warning"); return; }

    const dt = { id: editandoGastoId, descripcion: descripcion, monto: monto, tipo: document.getElementById('gasto-tipo').value };
    fetch('/api/admin/gastos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dt) }).then(res => res.json()).then(data => { 
        mostrarNotificacion(data.mensaje, data.status); 
        if(data.status==="success"){ ocultarFormularioGasto(); cargarDatosGastos(); } 
    });
}
function eliminarGasto(id) { 
    mostrarConfirmacion("¿Deseas anular este gasto de los registros?", () => {
        fetch(`/api/admin/gastos/${id}`, {method:'DELETE'}).then(res=>res.json()).then(d=>{ 
            mostrarNotificacion(d.mensaje, d.status); 
            cargarDatosGastos(); 
        });
    });
}

// ==========================================
// CONFIGURACIÓN DE PRODUCTOS Y DROPZONE
// ==========================================
function cargarDatosAdminProductos() {
    fetch('/api/admin/categorias').then(res => res.json()).then(cats => {
        if(cats.status === 'error') return;
        const select = document.getElementById('prod-categoria');
        if (select) {
            select.innerHTML = '<option value="">Seleccione Categoría...</option>';
            cats.forEach(c => { select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`; });
        }
    });

    fetch('/api/admin/productos').then(res => res.json()).then(productos => {
        if(productos.status === 'error') return;
        productosGlobal = productos;
        const tbody = document.getElementById('tabla-admin-productos-body');
        if (!tbody) return;
        tbody.innerHTML = '';
        if (productos.length === 0) return tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay productos registrados.</td></tr>';

        productos.forEach(p => {
            const colorStock = p.stock <= p.stock_minimo ? '#EF4444' : 'inherit';
            const iconStock = p.stock <= p.stock_minimo ? '<i class="fas fa-exclamation-circle"></i> ' : '';
            tbody.innerHTML += `<tr><td>${p.id}</td><td><strong>${p.nombre}</strong></td><td>${p.categoria}</td><td>C$ ${p.costo.toFixed(2)}</td><td>C$ ${p.precio.toFixed(2)}</td><td style="color: ${colorStock}; font-weight: bold;">${iconStock}${p.stock}</td><td><button onclick="editarProducto(${p.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fas fa-edit"></i></button><button onclick="eliminarProducto(${p.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
        });
    });
}

function inicializarDropzone() {
    const dropzone = document.getElementById('dropzone-imagen');
    const fileInput = document.getElementById('prod-imagen-file');
    if(!dropzone) return;

    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', e => { e.preventDefault(); dropzone.classList.remove('dragover'); });
    dropzone.addEventListener('drop', e => {
        e.preventDefault(); dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length) { fileInput.files = e.dataTransfer.files; mostrarVistaPrevia(fileInput.files[0]); }
    });
    fileInput.addEventListener('change', function() { if (this.files.length) mostrarVistaPrevia(this.files[0]); });
}

function mostrarVistaPrevia(file) {
    const preview = document.getElementById('dropzone-preview');
    const text = document.getElementById('dropzone-text');
    imagenArchivo = file; 
    const reader = new FileReader();
    reader.onload = function(e) {
        preview.src = e.target.result; preview.style.display = 'block'; text.style.display = 'none'; document.getElementById('dropzone-imagen').style.padding = '0'; 
    }
    reader.readAsDataURL(file);
}

function mostrarFormularioProducto(esEdit=false) { 
    if(!esEdit){ 
        editandoProductoId=null; 
        document.getElementById('titulo-form-producto').textContent="Nuevo Producto"; 
        ['prod-nombre','prod-costo','prod-precio','prod-stock','prod-minimo','prod-descripcion','prod-categoria','prod-imagen-actual'].forEach(id=>{ const el = document.getElementById(id); if(el) el.value=''; }); 
        imagenArchivo = null;
        const fileIn = document.getElementById('prod-imagen-file'); if(fileIn) fileIn.value = '';
        const preview = document.getElementById('dropzone-preview'); if (preview) { preview.style.display = 'none'; preview.src = ''; }
        const text = document.getElementById('dropzone-text'); if (text) text.style.display = 'flex';
        const dz = document.getElementById('dropzone-imagen'); if(dz) dz.style.padding = '30px 20px';
    } else { document.getElementById('titulo-form-producto').textContent="Editar Producto"; } 
    document.getElementById('panel-formulario-producto').style.display = 'block'; 
    document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr'; 
}

function ocultarFormularioProducto() { document.getElementById('panel-formulario-producto').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }

function editarProducto(id) { 
    const p = productosGlobal.find(x => x.id === id); 
    if(p){ 
        editandoProductoId = id; 
        document.getElementById('prod-nombre').value = p.nombre; document.getElementById('prod-categoria').value = p.id_categoria || ''; document.getElementById('prod-costo').value = p.costo; document.getElementById('prod-precio').value = p.precio; document.getElementById('prod-stock').value = p.stock; document.getElementById('prod-minimo').value = p.stock_minimo; document.getElementById('prod-descripcion').value = p.descripcion; document.getElementById('prod-imagen-actual').value = p.imagen || ''; 
        imagenArchivo = null; document.getElementById('prod-imagen-file').value = '';
        const preview = document.getElementById('dropzone-preview'); const text = document.getElementById('dropzone-text'); const dz = document.getElementById('dropzone-imagen');
        if (p.imagen && p.imagen.trim() !== '') { preview.src = p.imagen; preview.style.display = 'block'; text.style.display = 'none'; dz.style.padding = '0'; } 
        else { preview.src = ''; preview.style.display = 'none'; text.style.display = 'flex'; dz.style.padding = '30px 20px'; }
        mostrarFormularioProducto(true); 
    } 
}

function guardarProducto() {
    const nombre = document.getElementById('prod-nombre').value.trim(); 
    const id_categoria = document.getElementById('prod-categoria').value;
    const costoRaw = document.getElementById('prod-costo').value;
    const precioRaw = document.getElementById('prod-precio').value;
    const stockRaw = document.getElementById('prod-stock').value;
    const minRaw = document.getElementById('prod-minimo').value;

    const costo = costoRaw === '' ? 0 : parseFloat(costoRaw);
    const precio = parseFloat(precioRaw);
    const stock = stockRaw === '' ? 0 : parseInt(stockRaw, 10);
    const min = minRaw === '' ? 0 : parseInt(minRaw, 10);

    if (!nombre || !id_categoria) { mostrarNotificacion("Nombre y Categoría son obligatorios.", "warning"); return; }
    if (!REGEX_CONTIENE_LETRAS.test(nombre)) { mostrarNotificacion("El nombre del producto debe contener letras (no puede ser solo números).", "warning"); return; }
    if (isNaN(precio) || precio <= 0) { mostrarNotificacion("El precio de venta debe ser mayor a 0.", "warning"); return; }
    if (isNaN(costo) || costo < 0 || isNaN(stock) || stock < 0 || isNaN(min) || min < 0) {
        mostrarNotificacion("No se permiten valores negativos en Costo, Precio ni Stock.", "warning");
        return;
    }

    const formData = new FormData();
    if (editandoProductoId) formData.append('id', editandoProductoId);
    formData.append('nombre', nombre); formData.append('id_categoria', id_categoria); formData.append('costo', costo); formData.append('precio', precio); formData.append('stock', stock); formData.append('stock_minimo', min); formData.append('descripcion', document.getElementById('prod-descripcion').value.trim()); formData.append('imagen_actual', document.getElementById('prod-imagen-actual').value);
    if (imagenArchivo) formData.append('imagen_file', imagenArchivo);

    fetch('/api/admin/productos', { method: 'POST', body: formData }).then(res => res.json()).then(data => { 
        mostrarNotificacion(data.mensaje, data.status); 
        if(data.status === "success") { ocultarFormularioProducto(); cargarDatosAdminProductos(); }
    });
}
function eliminarProducto(id) { 
    mostrarConfirmacion("¿Eliminar este producto del catálogo?", () => {
        fetch(`/api/admin/productos/${id}`, {method:'DELETE'}).then(res=>res.json()).then(d=>{ 
            mostrarNotificacion(d.mensaje, d.status); 
            cargarDatosAdminProductos();
        }); 
    });
}

// ==========================================
// PROVEEDORES, CATEGORIAS, SERVICIOS Y CONFIG
// ==========================================
function cargarDatosProveedores() { fetch('/api/admin/proveedores').then(res => res.json()).then(p => { proveedoresGlobal = p; const tbody = document.getElementById('tabla-admin-proveedores-body'); if(tbody){ tbody.innerHTML = ''; p.forEach(x => { tbody.innerHTML += `<tr><td>${x.id}</td><td><strong>${x.empresa}</strong></td><td><i class="fas fa-user" style="color:#94A3B8;"></i> ${x.vendedor}</td><td>${x.telefono}</td><td><button onclick="editarProveedor(${x.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fas fa-edit"></i></button><button onclick="eliminarProveedor(${x.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;"><i class="fas fa-trash"></i></button></td></tr>`; }); }}); }
function mostrarFormularioProveedor(e=false) { if(!e) { editandoProveedorId=null; document.getElementById('titulo-form-proveedor').textContent="Nuevo Proveedor"; ['prov-empresa','prov-vendedor','prov-telefono','prov-direccion'].forEach(id=>document.getElementById(id).value='');} else {document.getElementById('titulo-form-proveedor').textContent="Editar Proveedor";} document.getElementById('panel-formulario-proveedor').style.display = 'block'; document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr'; }
function ocultarFormularioProveedor() { document.getElementById('panel-formulario-proveedor').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }
function editarProveedor(id) { const p = proveedoresGlobal.find(x=>x.id===id); if(p){ editandoProveedorId=id; document.getElementById('prov-empresa').value=p.empresa; document.getElementById('prov-vendedor').value=p.vendedor; document.getElementById('prov-telefono').value=p.telefono; document.getElementById('prov-direccion').value=p.direccion; mostrarFormularioProveedor(true); } }
function guardarProveedor() { 
    const empresa = document.getElementById('prov-empresa').value.trim();
    const vendedor = document.getElementById('prov-vendedor').value.trim();
    const telefono = document.getElementById('prov-telefono').value.trim();
    const direccion = document.getElementById('prov-direccion').value.trim();

    if (!empresa || !REGEX_CONTIENE_LETRAS.test(empresa)) {
        mostrarNotificacion("El nombre de la empresa proveedora es obligatorio y debe contener letras.", "warning");
        return;
    }
    if (vendedor && !REGEX_SOLO_LETRAS.test(vendedor)) {
        mostrarNotificacion("El nombre del vendedor solo debe contener letras (sin números).", "warning");
        return;
    }
    if (telefono && !esTelefonoValido(telefono)) {
        mostrarNotificacion("El teléfono del proveedor es inválido (mínimo 8 dígitos numéricos).", "warning");
        return;
    }

    const dt = {id:editandoProveedorId, empresa, vendedor, telefono, direccion}; 
    fetch('/api/admin/proveedores', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(dt) }).then(res => res.json()).then(data => { 
        mostrarNotificacion(data.mensaje, data.status); 
        if(data.status === 'success') { ocultarFormularioProveedor(); cargarDatosProveedores(); }
    }); 
}
function eliminarProveedor(id) { 
    mostrarConfirmacion("¿Eliminar este proveedor permanentemente?", () => {
        fetch(`/api/admin/proveedores/${id}`,{method:'DELETE'}).then(r=>r.json()).then(d=>{
            mostrarNotificacion(d.mensaje, d.status);
            cargarDatosProveedores();
        });
    });
}

function cargarDatosCategorias() { fetch('/api/admin/categorias').then(res => res.json()).then(c => { categoriasGlobal = c; const tbody = document.getElementById('tabla-categorias-body'); if(tbody){ tbody.innerHTML = ''; c.forEach(x => { tbody.innerHTML += `<tr><td>${x.id}</td><td><strong>${x.nombre}</strong></td><td>${x.descripcion}</td><td><button onclick="editarCategoria(${x.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fas fa-edit"></i></button><button onclick="eliminarCategoria(${x.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;"><i class="fas fa-trash"></i></button></td></tr>`; }); }}); }
function mostrarFormularioCategoria(e=false) { if(!e){ editandoCategoriaId=null; document.getElementById('cat-nombre').value=''; document.getElementById('cat-descripcion').value=''; } document.getElementById('panel-formulario-categoria').style.display = 'block'; document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr'; }
function ocultarFormularioCategoria() { document.getElementById('panel-formulario-categoria').style.display = 'none'; document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr'; }
function editarCategoria(id){ const c=categoriasGlobal.find(x=>x.id===id); if(c){ editandoCategoriaId=id; document.getElementById('cat-nombre').value=c.nombre; document.getElementById('cat-descripcion').value=c.descripcion; mostrarFormularioCategoria(true); } }
function guardarCategoria() { 
    const nombre = document.getElementById('cat-nombre').value.trim();
    const descripcion = document.getElementById('cat-descripcion').value.trim();
    if (!nombre || !REGEX_CONTIENE_LETRAS.test(nombre)) {
        mostrarNotificacion("El nombre de la categoría es obligatorio y debe contener letras.", "warning");
        return;
    }
    fetch('/api/admin/categorias', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ id: editandoCategoriaId, nombre, descripcion }) }).then(res => res.json()).then(data => { 
        mostrarNotificacion(data.mensaje, data.status); 
        if(data.status === 'success') { ocultarFormularioCategoria(); cargarDatosCategorias(); }
    }); 
}
function eliminarCategoria(id) { 
    mostrarConfirmacion("¿Eliminar esta categoría?", () => {
        fetch(`/api/admin/categorias/${id}`,{method:'DELETE'}).then(r=>r.json()).then(d=>{mostrarNotificacion(d.mensaje, d.status);cargarDatosCategorias();});
    });
}

// SERVICIOS Y MANO DE OBRA CON IMAGEN
function inicializarDropzoneServicio() {
    const dropzone = document.getElementById('dropzone-servicio');
    const fileInput = document.getElementById('srv-imagen-file');
    if (!dropzone || !fileInput) return;

    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', e => { e.preventDefault(); dropzone.classList.remove('dragover'); });
    dropzone.addEventListener('drop', e => {
        e.preventDefault(); dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            mostrarVistaPreviaServicio(fileInput.files[0]);
        }
    });
    fileInput.addEventListener('change', function() {
        if (this.files.length) mostrarVistaPreviaServicio(this.files[0]);
    });
}

function mostrarVistaPreviaServicio(file) {
    const preview = document.getElementById('dropzone-srv-preview');
    const text = document.getElementById('dropzone-srv-text');
    imagenServicioArchivo = file;
    const reader = new FileReader();
    reader.onload = function(e) {
        preview.src = e.target.result;
        preview.style.display = 'block';
        text.style.display = 'none';
        document.getElementById('dropzone-servicio').style.padding = '0';
    };
    reader.readAsDataURL(file);
}

function cargarDatosServicios() {
    fetch('/api/admin/servicios').then(res => res.json()).then(s => {
        if (!Array.isArray(s)) return;
        serviciosGlobal = s;
        const tbody = document.getElementById('tabla-servicios-body');
        if (tbody) {
            tbody.innerHTML = '';
            if (s.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay servicios registrados.</td></tr>';
                return;
            }
            s.forEach(x => {
                tbody.innerHTML += `<tr><td>${x.id}</td><td><strong>${x.nombre}</strong></td><td><span style="color:#10B981; font-weight:bold;">C$ ${x.precio.toFixed(2)}</span></td><td>${x.descripcion}</td><td><button onclick="editarServicio(${x.id})" style="color: #2563EB; border: none; background: none; cursor: pointer; margin-right: 10px;"><i class="fas fa-edit"></i></button><button onclick="eliminarServicio(${x.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;"><i class="fas fa-trash"></i></button></td></tr>`;
            });
        }
    });
}

function mostrarFormularioServicio(esEdit = false) {
    if (!esEdit) {
        editandoServicioId = null;
        if (document.getElementById('titulo-form-servicio')) document.getElementById('titulo-form-servicio').textContent = "Nuevo Servicio";
        ['srv-nombre', 'srv-precio', 'srv-descripcion', 'srv-imagen-actual'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        imagenServicioArchivo = null;
        const fileIn = document.getElementById('srv-imagen-file'); if (fileIn) fileIn.value = '';
        const preview = document.getElementById('dropzone-srv-preview'); if (preview) { preview.style.display = 'none'; preview.src = ''; }
        const text = document.getElementById('dropzone-srv-text'); if (text) text.style.display = 'flex';
        const dz = document.getElementById('dropzone-servicio'); if (dz) dz.style.padding = '30px 20px';
    } else {
        if (document.getElementById('titulo-form-servicio')) document.getElementById('titulo-form-servicio').textContent = "Editar Servicio";
    }
    document.getElementById('panel-formulario-servicio').style.display = 'block';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr';
    setTimeout(inicializarDropzoneServicio, 100);
}

function ocultarFormularioServicio() {
    document.getElementById('panel-formulario-servicio').style.display = 'none';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr';
}

function editarServicio(id) {
    const s = serviciosGlobal.find(x => x.id === id);
    if (s) {
        editandoServicioId = id;
        document.getElementById('srv-nombre').value = s.nombre;
        document.getElementById('srv-precio').value = s.precio;
        document.getElementById('srv-descripcion').value = s.descripcion;
        if (document.getElementById('srv-imagen-actual')) document.getElementById('srv-imagen-actual').value = s.imagen || '';
        imagenServicioArchivo = null;
        if (document.getElementById('srv-imagen-file')) document.getElementById('srv-imagen-file').value = '';

        const preview = document.getElementById('dropzone-srv-preview');
        const text = document.getElementById('dropzone-srv-text');
        const dz = document.getElementById('dropzone-servicio');
        if (preview && text && dz) {
            if (s.imagen && s.imagen.trim() !== '') {
                preview.src = s.imagen;
                preview.style.display = 'block';
                text.style.display = 'none';
                dz.style.padding = '0';
            } else {
                preview.src = '';
                preview.style.display = 'none';
                text.style.display = 'flex';
                dz.style.padding = '30px 20px';
            }
        }
        mostrarFormularioServicio(true);
    }
}

function guardarServicio() {
    const nombre = document.getElementById('srv-nombre').value.trim();
    const precioSrv = parseFloat(document.getElementById('srv-precio').value);
    const descripcion = document.getElementById('srv-descripcion').value.trim();

    if (!nombre || !REGEX_CONTIENE_LETRAS.test(nombre)) {
        mostrarNotificacion("El nombre del servicio es obligatorio y debe contener letras.", "warning");
        return;
    }
    if (isNaN(precioSrv) || precioSrv <= 0) {
        mostrarNotificacion("El precio del servicio debe ser un número mayor a 0.", "warning");
        return;
    }

    const formData = new FormData();
    if (editandoServicioId) formData.append('id', editandoServicioId);
    formData.append('nombre', nombre);
    formData.append('precio', precioSrv);
    formData.append('descripcion', descripcion);
    if (document.getElementById('srv-imagen-actual')) {
        formData.append('imagen_actual', document.getElementById('srv-imagen-actual').value);
    }
    if (imagenServicioArchivo) {
        formData.append('imagen_file', imagenServicioArchivo);
    }

    fetch('/api/admin/servicios', {
        method: 'POST',
        body: formData
    }).then(res => res.json()).then(data => {
        mostrarNotificacion(data.mensaje, data.status);
        if (data.status === 'success') {
            ocultarFormularioServicio();
            cargarDatosServicios();
        }
    });
}

function eliminarServicio(id) { 
    mostrarConfirmacion("¿Eliminar este servicio del catálogo?", () => {
        fetch(`/api/admin/servicios/${id}`,{method:'DELETE'}).then(r=>r.json()).then(d=>{mostrarNotificacion(d.mensaje, d.status);cargarDatosServicios();});
    });
}

function cargarDatosConfiguracion() { fetch('/api/admin/configuracion').then(res => res.json()).then(config => { const btn = document.getElementById('conf-nombre'); if (!btn) return; document.getElementById('conf-nombre').value = config.nombre_negocio; document.getElementById('conf-iva').value = config.porcentaje_iva; document.getElementById('conf-moneda').value = config.moneda; document.getElementById('conf-alerta').value = config.stock_alerta; }); }
function guardarConfiguracion() { 
    const nombre = document.getElementById('conf-nombre').value.trim();
    const iva = parseFloat(document.getElementById('conf-iva').value);
    const moneda = document.getElementById('conf-moneda').value.trim();
    const alerta = parseInt(document.getElementById('conf-alerta').value, 10);

    if (!nombre || !REGEX_CONTIENE_LETRAS.test(nombre)) { mostrarNotificacion("El nombre del negocio es obligatorio y debe contener letras.", "warning"); return; }
    if (isNaN(iva) || iva < 0 || iva > 100) { mostrarNotificacion("El IVA debe ser un porcentaje válido entre 0 y 100.", "warning"); return; }
    if (isNaN(alerta) || alerta < 0) { mostrarNotificacion("El stock mínimo de alerta no puede ser negativo.", "warning"); return; }

    fetch('/api/admin/configuracion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre_negocio: nombre, porcentaje_iva: iva, moneda: moneda, stock_alerta: alerta }) }).then(res => res.json()).then(data => mostrarNotificacion(data.mensaje, data.status)); 
}

// ==========================================
// REPORTES
// ==========================================
function cargarDatosReportes() {
    fetch('/api/admin/reportes').then(response => response.json()).then(datos => {
        if(document.getElementById('rep-ingresos')) document.getElementById('rep-ingresos').textContent = `C$ ${(datos.total_ingresos || 0).toFixed(2)}`;
        if(document.getElementById('rep-egresos')) document.getElementById('rep-egresos').textContent = `C$ ${(datos.total_egresos || 0).toFixed(2)}`;
        if(document.getElementById('rep-ganancia')) document.getElementById('rep-ganancia').textContent = `C$ ${(datos.ganancia_neta || 0).toFixed(2)}`;
        
        const total = (datos.total_ingresos || 0) + (datos.total_egresos || 0);
        if(document.getElementById('barra-ingresos')) document.getElementById('barra-ingresos').style.width = total > 0 ? `${(datos.total_ingresos/total)*100}%` : '50%';
        if(document.getElementById('barra-egresos')) document.getElementById('barra-egresos').style.width = total > 0 ? `${(datos.total_egresos/total)*100}%` : '50%';
        
        const tbody = document.getElementById('tabla-reportes-body');
        if (!tbody) return; 
        tbody.innerHTML = '';
        if (!datos.transacciones || datos.transacciones.length === 0) return tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay movimientos registrados.</td></tr>';
        
        datos.transacciones.forEach(t => { 
            const esI = t.tipo === 'INGRESO'; 
            tbody.innerHTML += `<tr><td style="color: var(--texto-normal);">${t.fecha}</td><td><strong>${t.descripcion}</strong></td><td><span style="${esI ? 'background:#ECFDF5; color:#10B981;' : 'background:#FEF2F2; color:#EF4444;'} padding: 5px 10px; border-radius: 6px; font-weight:bold; font-size:12px;">${esI ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>'} ${t.tipo}</span></td><td style="color: ${esI ? '#10B981' : '#EF4444'}; font-weight: bold; font-size: 15px;">${esI ? '+' : '-'} C$ ${t.monto.toFixed(2)}</td></tr>`; 
        });
    });
}
function imprimirReporte() { window.print(); }

// ==========================================
// GAROZ AI (INTERFAZ DE CHAT)
// ==========================================
function togglePanelIA() {
    const panel = document.getElementById('panel-chat-ia');
    if (panel.style.display === 'none' || panel.style.display === '') {
        panel.style.display = 'flex'; document.getElementById('input-ia').focus();
    } else { panel.style.display = 'none'; }
}

function handleEnterIA(event) { if (event.key === 'Enter') enviarMensajeIA(); }

// Reemplaza la función enviarMensajeIA() existente en main.js
function enviarMensajeIA() {
    const input = document.getElementById('input-ia');
    const mensaje = input.value.trim();
    if (!mensaje) return;

    const chatBody = document.getElementById('chat-ia-mensajes');

    // 1. Renderizar el mensaje del usuario
    chatBody.innerHTML += `<div class="mensaje-user">${mensaje}</div>`;
    input.value = '';
    chatBody.scrollTop = chatBody.scrollHeight;

    // 2. Mostrar indicador de carga (typing)
    const divLoading = document.createElement('div');
    divLoading.className = 'mensaje-ia typing-indicator';
    divLoading.id = 'ia-loading';
    divLoading.innerHTML = '<span></span><span></span><span></span>';
    chatBody.appendChild(divLoading);
    chatBody.scrollTop = chatBody.scrollHeight;

    // 3. Consumir el endpoint real de la IA
    fetch('/api/chat-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: mensaje })
    })
    .then(res => res.json())
    .then(data => {
        const loadingEl = document.getElementById('ia-loading');
        if(loadingEl) loadingEl.remove();
        
        // 4. Renderizar la respuesta de GaroZ AI
        // Usamos una pequeña función para simular que escribe letra por letra
        const divIA = document.createElement('div');
        divIA.className = 'mensaje-ia';
        chatBody.appendChild(divIA);
        
        let i = 0;
        const texto = data.respuesta;
        function typeWriter() {
            if (i < texto.length) {
                // Convertir saltos de línea a <br> para HTML
                divIA.innerHTML = texto.substring(0, i + 1).replace(/\n/g, '<br>');
                i++;
                chatBody.scrollTop = chatBody.scrollHeight;
                setTimeout(typeWriter, 15); 
            }
        }
        typeWriter();
    })
    .catch(err => {
        const loadingEl = document.getElementById('ia-loading');
        if(loadingEl) loadingEl.remove();
        chatBody.innerHTML += `<div class="mensaje-ia" style="color: #EF4444;">Error de conexión con el motor IA.</div>`;
        chatBody.scrollTop = chatBody.scrollHeight;
    });
}
// ==========================================
// MÓDULO DE USUARIOS (ADMINISTRACIÓN)
// ==========================================
function cargarUsuarios() {
    fetch('/api/usuarios')
    .then(res => res.json())
    .then(usuarios => {
        const tbody = document.getElementById('tabla-admin-usuarios-body');
        if (!tbody) return;
        tbody.innerHTML = '';
        
        if (!Array.isArray(usuarios) || usuarios.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">No hay usuarios registrados.</td></tr>';
            return;
        }

        usuarios.forEach(u => {
            const esAdmin = u.rol === 'Administrador' || u.rol === 'Admin';
            const badgeStyle = esAdmin 
                ? 'background: #EDE9FE; color: #7C3AED; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;' 
                : 'background: #DBEAFE; color: #1D4ED8; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;';
            const rolIcon = esAdmin ? '<i class="fas fa-shield-alt"></i>' : '<i class="fas fa-user-tag"></i>';

            tbody.innerHTML += `
                <tr>
                    <td>${u.id}</td>
                    <td><strong>${u.nombre}</strong></td>
                    <td>${u.username}</td>
                    <td>${u.correo || '<span style="color:#94A3B8; font-style:italic;">Sin correo</span>'}</td>
                    <td><span style="${badgeStyle}">${rolIcon} ${u.rol}</span></td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn-accion" onclick="editarUsuario(${u.id}, '${u.nombre.replace(/'/g, "\\'")}', '${u.username.replace(/'/g, "\\'")}', '${(u.correo || '').replace(/'/g, "\\'")}', '${u.rol}')" title="Editar usuario" style="background: #EFF6FF; color: #2563EB; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.background='#DBEAFE'" onmouseout="this.style.background='#EFF6FF'">
                                <i class="fas fa-pen" style="font-size: 13px;"></i>
                            </button>
                            <button class="btn-accion" onclick="confirmarEliminarUsuario(${u.id})" title="Eliminar usuario" style="background: #FEF2F2; color: #EF4444; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.background='#FEE2E2'" onmouseout="this.style.background='#FEF2F2'">
                                <i class="fas fa-trash-alt" style="font-size: 13px;"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    })
    .catch(err => {
        const tbody = document.getElementById('tabla-admin-usuarios-body');
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color:#EF4444; padding: 20px;">Error al cargar usuarios.</td></tr>';
    });
}

function mostrarFormularioUsuario() {
    document.getElementById('titulo-form-usuario').textContent = 'Nuevo Usuario';
    document.getElementById('usr-id').value = '';
    document.getElementById('usr-nombre').value = '';
    document.getElementById('usr-username').value = '';
    document.getElementById('usr-correo').value = '';
    document.getElementById('usr-password').value = '';
    document.getElementById('nota-password').style.display = 'none';
    document.getElementById('usr-rol').value = 'Vendedor';
    document.getElementById('panel-formulario-usuario').style.display = 'block';
}

function ocultarFormularioUsuario() {
    document.getElementById('panel-formulario-usuario').style.display = 'none';
}

function editarUsuario(id, nombre, username, correo, rol) {
    document.getElementById('titulo-form-usuario').textContent = 'Editar Usuario';
    document.getElementById('usr-id').value = id;
    document.getElementById('usr-nombre').value = nombre;
    document.getElementById('usr-username').value = username;
    document.getElementById('usr-correo').value = correo;
    document.getElementById('usr-password').value = '';
    document.getElementById('nota-password').style.display = 'block';
    document.getElementById('usr-rol').value = rol;
    document.getElementById('panel-formulario-usuario').style.display = 'block';
}

function guardarUsuario() {
    const id = document.getElementById('usr-id').value;
    const nombre = document.getElementById('usr-nombre').value.trim();
    const username = document.getElementById('usr-username').value.trim();
    const correo = document.getElementById('usr-correo').value.trim();
    const password = document.getElementById('usr-password').value.trim();
    const rol = document.getElementById('usr-rol').value;

    if (!nombre || !username || (!id && !password)) {
        mostrarNotificacion("Por favor complete los campos obligatorios (*).", "warning");
        return;
    }
    if (!REGEX_SOLO_LETRAS.test(nombre)) {
        mostrarNotificacion("El nombre completo del usuario solo debe contener letras.", "warning");
        return;
    }
    if (correo && !REGEX_CORREO.test(correo)) {
        mostrarNotificacion("Ingrese un correo electrónico válido.", "warning");
        return;
    }

    const datos = { nombre, username, correo, password, rol };
    const url = id ? `/api/usuarios/${id}` : '/api/usuarios';
    const metodo = id ? 'PUT' : 'POST';

    fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    })
    .then(res => res.json())
    .then(data => {
        mostrarNotificacion(data.mensaje, data.status === 'success' ? 'success' : 'error');
        if (data.status === 'success') {
            ocultarFormularioUsuario();
            cargarUsuarios();
        }
    })
    .catch(err => {
        mostrarNotificacion("Error de conexión al guardar el usuario.", "error");
    });
}

function confirmarEliminarUsuario(id) {
    mostrarConfirmacion("¿Estás seguro de que deseas eliminar este usuario?", () => {
        fetch(`/api/usuarios/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
            mostrarNotificacion(data.mensaje, data.status === 'success' ? 'success' : 'error');
            cargarUsuarios();
        })
        .catch(err => {
            mostrarNotificacion("Error al eliminar el usuario.", "error");
        });
    });
}

// ==========================================
// FUNCIONES PARA EL LOGIN Y AUTENTICACIÓN
// ==========================================
function togglePassword() {
    const input = document.getElementById('login-pass');
    const icono = document.getElementById('icono-password');
    
    if (input.type === 'password') {
        input.type = 'text';
        icono.classList.remove('fa-eye');
        icono.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icono.classList.remove('fa-eye-slash');
        icono.classList.add('fa-eye');
    }
}

function handleLoginEnter(event) {
    if (event.key === 'Enter') {
        iniciarSesion();
    }
}

function verificarSesion() {
    const rol = localStorage.getItem('usuarioRol'), nombre = localStorage.getItem('usuarioNombre');
    if (rol) {
        document.getElementById('login-screen').style.display = 'none'; 
        document.getElementById('main-app').style.display = 'flex';
        document.getElementById('lbl-usuario-actual').textContent = `👤 ${nombre} (${rol})`;
        document.getElementById('btn-menu-admin').style.display = (rol === 'Administrador' || rol === 'Admin') ? 'block' : 'none';
    } else { 
        document.getElementById('login-screen').style.display = 'flex'; 
        document.getElementById('main-app').style.display = 'none'; 
    }
}

function iniciarSesion() {
    const btnLogin = document.querySelector('.btn-login');
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value;
    const errorDiv = document.getElementById('login-error');

    if (!user || !pass) {
        mostrarNotificacion("Por favor ingrese su usuario y contraseña.", "warning");
        return;
    }

    if (btnLogin) {
        btnLogin.disabled = true;
        btnLogin.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validando...';
    }

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: user, password: pass })
    })
    .then(res => res.json())
    .then(data => {
        if (btnLogin) {
            btnLogin.disabled = false;
            btnLogin.innerHTML = 'Ingresar';
        }

        if(data.status === 'success') {
            localStorage.setItem('usuarioNombre', data.nombre);
            localStorage.setItem('usuarioRol', data.rol);
            
            errorDiv.style.display = 'none';
            verificarSesion();
            cargarModulo('inicio');
        } else {
            errorDiv.style.display = 'block';
            errorDiv.classList.remove('shake-anim');
            void errorDiv.offsetWidth;
            errorDiv.classList.add('shake-anim');
        }
    }).catch(err => {
        if (btnLogin) {
            btnLogin.disabled = false;
            btnLogin.innerHTML = 'Ingresar';
        }
        mostrarNotificacion("Error de conexión al iniciar sesión.", "error");
    });
}

function cerrarSesion() { 
    localStorage.removeItem('usuarioRol'); 
    localStorage.removeItem('usuarioNombre'); 
    document.getElementById('login-user').value = ''; 
    document.getElementById('login-pass').value = ''; 
    verificarSesion(); 
}

// ==========================================
// RECUPERACIÓN DE CONTRASEÑA
// ==========================================
const btnOlvide = document.getElementById('btn-olvide-password');
if (btnOlvide) {
    btnOlvide.addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('modal-recuperacion').style.display = 'flex';
    });
}

const btnCerrarModal = document.getElementById('btn-cerrar-modal');
if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', function() {
        document.getElementById('modal-recuperacion').style.display = 'none';
        document.getElementById('mensaje-recuperacion').innerText = '';
    });
}

const btnEnviarRec = document.getElementById('btn-enviar-recuperacion');
if (btnEnviarRec) {
    btnEnviarRec.addEventListener('click', function() {
        const inputCorreo = document.getElementById('input-correo-recuperacion');
        const correo = inputCorreo.value.trim();
        const accion = document.getElementById('select-tipo-accion').value;
        const mensajeP = document.getElementById('mensaje-recuperacion');

        if (!correo || !REGEX_CORREO.test(correo)) {
            mensajeP.innerText = "Por favor, ingresa un correo electrónico válido.";
            mensajeP.style.color = "#EF4444"; 
            return;
        }

        mensajeP.innerText = "Procesando solicitud...";
        mensajeP.style.color = "#60a5fa"; 

        fetch('/api/recuperar_password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo: correo, accion: accion })
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                mensajeP.innerText = data.mensaje;
                mensajeP.style.color = "#10B981"; 
                
                if (accion === 'recuperar') {
                    setTimeout(() => {
                        document.getElementById('modal-recuperacion').style.display = 'none';
                        inputCorreo.value = '';
                        mensajeP.innerText = '';
                    }, 2000);
                } else if (accion === 'cambiar') {
                    setTimeout(() => {
                        document.getElementById('modal-recuperacion').style.display = 'none';
                        document.getElementById('login-screen').style.display = 'none';
                        document.body.innerHTML = `
                            <div style="height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #020617; color: white; text-align: center;">
                                <i class="fas fa-envelope-circle-check" style="font-size: 60px; color: #10B981; margin-bottom: 20px;"></i>
                                <h2 style="margin: 0 0 10px 0; font-size: 28px;">¡Enlace enviado!</h2>
                                <p style="color: #cbd5e1; font-size: 16px;">Revisa tu correo para cambiar la contraseña.<br>Ya puedes cerrar esta pestaña de forma segura.</p>
                            </div>
                        `;
                    }, 2000);
                }
            } else {
                mensajeP.innerText = data.mensaje;
                mensajeP.style.color = "#EF4444"; 
            }
        })
        .catch(error => {
            mensajeP.innerText = "Error de conexión con el servidor.";
            mensajeP.style.color = "#EF4444";
        });
    });
}

document.addEventListener('DOMContentLoaded', verificarSesion);

// ==========================================
// MÓDULO DE SEGUROS Y PÓLIZAS
// ==========================================
let segurosGlobal = [];
let clientesSegurosList = [];
let editandoSeguroId = null;

function cargarDatosSeguros() {
    // 1. Cargar lista de clientes para el select y autocompletado
    fetch('/api/clientes').then(res => res.json()).then(clientes => {
        if (!Array.isArray(clientes)) return;
        clientesSegurosList = clientes;
        const selectCli = document.getElementById('seg-cliente');
        if (selectCli) {
            selectCli.innerHTML = '<option value="">-- Seleccione un Cliente --</option>';
            clientes.forEach(c => {
                selectCli.innerHTML += `<option value="${c.id}">${c.nombre} ${c.placa ? '(' + c.placa + ')' : ''}</option>`;
            });
        }
    });

    // 2. Cargar pólizas registradas
    fetch('/api/seguros').then(res => res.json()).then(seguros => {
        if (!Array.isArray(seguros)) return;
        segurosGlobal = seguros;
        const tbody = document.getElementById('tabla-seguros-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        // Calcular métricas superiores (soporta ambos sets de IDs por si acaso)
        let activas = 0, porVencer = 0, vencidos = 0, totalRecaudado = 0, totalComision = 0;
        seguros.forEach(s => {
            totalRecaudado += (parseFloat(s.precio) || 0);
            totalComision += (parseFloat(s.comision) || 0);
            if (s.dias_restantes < 0) vencidos++;
            else if (s.dias_restantes <= 30) { activas++; porVencer++; }
            else activas++;
        });

        if (document.getElementById('seg-total-activas')) document.getElementById('seg-total-activas').textContent = activas;
        if (document.getElementById('seg-total-vencer')) document.getElementById('seg-total-vencer').textContent = porVencer;
        if (document.getElementById('seg-total-comisiones')) document.getElementById('seg-total-comisiones').textContent = `C$ ${totalComision.toFixed(2)}`;
        if (document.getElementById('seg-vigentes')) document.getElementById('seg-vigentes').textContent = activas;
        if (document.getElementById('seg-por-vencer')) document.getElementById('seg-por-vencer').textContent = porVencer;
        if (document.getElementById('seg-vencidos')) document.getElementById('seg-vencidos').textContent = vencidos;
        if (document.getElementById('seg-recaudado')) document.getElementById('seg-recaudado').textContent = `C$ ${totalRecaudado.toFixed(2)}`;
        if (document.getElementById('seg-comisiones')) document.getElementById('seg-comisiones').textContent = `C$ ${totalComision.toFixed(2)}`;

        if (seguros.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 25px; color: #64748B;">No hay pólizas registradas.</td></tr>';
            return;
        }

        seguros.forEach(s => {
            let badgeColor = 'background:#DCFCE7; color:#15803D;';
            if (s.dias_restantes < 0) badgeColor = 'background:#FEE2E2; color:#B91C1C;';
            else if (s.dias_restantes <= 30) badgeColor = 'background:#FEF3C7; color:#B45309;';

            tbody.innerHTML += `
                <tr style="border-bottom: 1px solid #F1F5F9;">
                    <td style="padding: 12px;">
                        <strong style="color: #1E3A8A;">${s.poliza}</strong><br>
                        <span style="font-size: 11px; color: #64748B;">${s.aseguradora} - ${s.cobertura}</span>
                    </td>
                    <td style="padding: 12px;">
                        <strong>${s.cliente}</strong><br>
                        <span style="font-size: 11px; color: #475569;">Céd: ${s.cedula || 'N/D'}</span>
                    </td>
                    <td style="padding: 12px;">${s.telefono || 'N/D'}</td>
                    <td style="padding: 12px;">
                        <span style="background:#EFF6FF; color:#2563EB; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 12px;">${s.placa || 'Sin Placa'}</span><br>
                        <span style="font-size: 11px; color: #64748B;">Tipo: <strong>${s.tipo_vehiculo || 'Sedán'}</strong></span>
                    </td>
                    <td style="padding: 12px; font-size: 12px;">
                        <div><strong>Inicio:</strong> ${s.fecha_inicio}</div>
                        <div><strong>Vence:</strong> ${s.fecha_vencimiento}</div>
                    </td>
                    <td style="padding: 12px;">
                        <div style="font-weight: bold; color: #1E293B;">C$ ${s.precio.toFixed(2)}</div>
                        <div style="font-size: 11px; color: #10B981; font-weight: bold;">Comisión: C$ ${(s.comision || 0).toFixed(2)}</div>
                    </td>
                    <td style="padding: 12px;">
                        <span style="${badgeColor} padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: bold;">${s.estado}</span>
                    </td>
                    <td style="padding: 12px;">
                        <button onclick="editarSeguro(${s.id})" style="color: #F59E0B; border: none; background: none; cursor: pointer; margin-right: 12px;" title="Editar"><i class="fas fa-edit"></i></button>
                        <button onclick="eliminarSeguro(${s.id})" style="color: #EF4444; border: none; background: none; cursor: pointer;" title="Eliminar"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    });
}

function autocompletarDatosClienteSeguro() {
    const idCli = document.getElementById('seg-cliente').value;
    if (!idCli) return;
    const c = clientesSegurosList.find(x => x.id == idCli);
    if (c) {
        if (document.getElementById('seg-cedula')) document.getElementById('seg-cedula').value = c.identificacion || '';
        if (document.getElementById('seg-telefono')) document.getElementById('seg-telefono').value = c.telefono || '';
        if (document.getElementById('seg-placa')) document.getElementById('seg-placa').value = c.placa || '';
    }
}
window.autocompletarClienteSeguro = autocompletarDatosClienteSeguro;

function calcularVencimientoSeguro() {
    const elIni = document.getElementById('seg-fecha-inicio') || document.getElementById('seg-inicio');
    const elVen = document.getElementById('seg-fecha-vencimiento') || document.getElementById('seg-vencimiento');
    if (!elIni || !elVen || !elIni.value) return;
    const fecha = new Date(elIni.value + 'T00:00:00');
    fecha.setFullYear(fecha.getFullYear() + 1); // +1 año por defecto
    const yyyy = fecha.getFullYear();
    const mm = String(fecha.getMonth() + 1).padStart(2, '0');
    const dd = String(fecha.getDate()).padStart(2, '0');
    elVen.value = `${yyyy}-${mm}-${dd}`;
}

function mostrarFormularioSeguro(esEditar = false) {
    const hoy = new Date().toISOString().split('T')[0];
    if (!esEditar) {
        editandoSeguroId = null;
        document.getElementById('titulo-form-seguro').textContent = "Emitir Nueva Póliza";
        ['seg-cliente', 'seg-cedula', 'seg-telefono', 'seg-placa', 'seg-poliza', 'seg-precio', 'seg-comision'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        if (document.getElementById('seg-tipo-vehiculo')) document.getElementById('seg-tipo-vehiculo').value = 'Sedán';
        const elIni = document.getElementById('seg-fecha-inicio') || document.getElementById('seg-inicio');
        if (elIni) {
            elIni.value = hoy;
            calcularVencimientoSeguro();
        }
    } else {
        document.getElementById('titulo-form-seguro').textContent = "Editar Póliza";
    }
    document.getElementById('panel-formulario-seguro').style.display = 'block';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '2fr 1fr';
}

function ocultarFormularioSeguro() {
    document.getElementById('panel-formulario-seguro').style.display = 'none';
    document.querySelector('.clientes-content').style.gridTemplateColumns = '1fr';
}

function guardarSeguro() {
    const elIni = document.getElementById('seg-fecha-inicio') || document.getElementById('seg-inicio');
    const elVen = document.getElementById('seg-fecha-vencimiento') || document.getElementById('seg-vencimiento');
    const elMet = document.getElementById('seg-metodo-pago') || document.getElementById('seg-metodo');

    const precioVal = parseFloat(document.getElementById('seg-precio').value);
    const comisionRaw = document.getElementById('seg-comision').value;
    const comisionVal = comisionRaw === '' ? 0 : parseFloat(comisionRaw);

    const payload = {
        id: editandoSeguroId,
        id_cliente: document.getElementById('seg-cliente').value,
        cedula: document.getElementById('seg-cedula').value.trim().toUpperCase(),
        telefono: document.getElementById('seg-telefono').value.trim(),
        placa: document.getElementById('seg-placa').value.trim().toUpperCase(),
        tipo_vehiculo: document.getElementById('seg-tipo-vehiculo').value,
        poliza: document.getElementById('seg-poliza').value.trim().toUpperCase(),
        aseguradora: document.getElementById('seg-aseguradora').value,
        cobertura: document.getElementById('seg-cobertura').value,
        fecha_inicio: elIni ? elIni.value : '',
        fecha_vencimiento: elVen ? elVen.value : '',
        precio: precioVal,
        comision: comisionVal,
        metodo_pago: elMet ? elMet.value : 'Efectivo'
    };

    if (!payload.id_cliente || !payload.poliza || !payload.placa || !payload.cedula || !payload.telefono || !payload.fecha_inicio || !payload.fecha_vencimiento) {
        mostrarNotificacion("Por favor complete Cliente, Cédula, Teléfono, Placa, N° Póliza y Fechas.", "warning");
        return;
    }
    if (!esTelefonoValido(payload.telefono)) {
        mostrarNotificacion("El teléfono del cliente solo debe contener números (mínimo 8 dígitos).", "warning");
        return;
    }
    if (isNaN(payload.precio) || payload.precio <= 0) {
        mostrarNotificacion("El precio de la póliza debe ser un número mayor a 0.", "warning");
        return;
    }
    if (isNaN(payload.comision) || payload.comision < 0) {
        mostrarNotificacion("La comisión por seguro no puede ser negativa.", "warning");
        return;
    }
    if (payload.comision > payload.precio) {
        mostrarNotificacion("La comisión no puede ser mayor que el precio de la póliza.", "warning");
        return;
    }
    if (new Date(payload.fecha_vencimiento) <= new Date(payload.fecha_inicio)) {
        mostrarNotificacion("La fecha de vencimiento debe ser posterior a la fecha de inicio.", "warning");
        return;
    }

    fetch('/api/seguros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        mostrarNotificacion(data.mensaje, data.status);
        if (data.status === 'success') {
            ocultarFormularioSeguro();
            cargarDatosSeguros();
        }
    })
    .catch(() => mostrarNotificacion("Error de conexión al guardar la póliza.", "error"));
}

function editarSeguro(id) {
    const s = segurosGlobal.find(x => x.id === id);
    if (!s) return;
    editandoSeguroId = s.id;
    document.getElementById('seg-cliente').value = s.id_cliente;
    document.getElementById('seg-cedula').value = s.cedula || '';
    document.getElementById('seg-telefono').value = s.telefono || '';
    document.getElementById('seg-placa').value = s.placa !== 'Sin Placa' ? s.placa : '';
    document.getElementById('seg-tipo-vehiculo').value = s.tipo_vehiculo || 'Sedán';
    document.getElementById('seg-poliza').value = s.poliza;
    document.getElementById('seg-aseguradora').value = s.aseguradora;
    document.getElementById('seg-cobertura').value = s.cobertura;
    
    const elIni = document.getElementById('seg-fecha-inicio') || document.getElementById('seg-inicio');
    const elVen = document.getElementById('seg-fecha-vencimiento') || document.getElementById('seg-vencimiento');
    const elMet = document.getElementById('seg-metodo-pago') || document.getElementById('seg-metodo');
    if (elIni) elIni.value = s.fecha_inicio;
    if (elVen) elVen.value = s.fecha_vencimiento;
    if (elMet) elMet.value = s.metodo_pago || 'Efectivo';

    document.getElementById('seg-precio').value = s.precio;
    document.getElementById('seg-comision').value = s.comision || 0;
    mostrarFormularioSeguro(true);
}

function eliminarSeguro(id) {
    mostrarConfirmacion("¿Estás seguro de eliminar esta póliza del registro?", () => {
        fetch(`/api/seguros/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(d => {
            mostrarNotificacion(d.mensaje, d.status);
            cargarDatosSeguros();
        });
    });
}

// ==========================================
// MODO OSCURO GLOBAL (SWITCH DINÁMICO)
// ==========================================
function toggleDarkMode() {
    const body = document.body;
    body.classList.toggle('dark-mode');
    
    const isDark = body.classList.contains('dark-mode');
    localStorage.setItem('garoz_dark_mode', isDark ? 'enabled' : 'disabled');
}

// Cargar preferencia guardada al iniciar la app y asegurar persistencia global
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('garoz_dark_mode') === 'enabled') {
        document.body.classList.add('dark-mode');
    }
});