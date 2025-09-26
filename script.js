

// Datos de herramientas (se cargarán desde el backend)
let herramientas = [];

// Función para actualizar herramientas (usada por el módulo de formulario)
function actualizarHerramientas(listaHerramientas) {
    herramientas = listaHerramientas;
}

// Variables globales
let currentUser = null;
let isAdmin = false;
let userDocumento = null;
let prestamosOriginales = []; // Almacenar los préstamos originales para el filtrado

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si hay un usuario logueado
    const userData = sessionStorage.getItem('currentUser');
    console.log('Datos de usuario en sessionStorage:', userData);
    
    if (!userData) {
        console.log('No hay datos de usuario, redirigiendo al login');
        // Si no hay usuario logueado, redirigir al login
        window.location.href = 'login.html';
        return;
    }
    
    try {
        // Parsear los datos del usuario
        const usuario = JSON.parse(userData);
        console.log('Usuario parseado:', usuario);
        currentUser = usuario.nombre || usuario.documento || 'Usuario';
        isAdmin = usuario.isAdmin || false;
        userDocumento = usuario.documento || null;
        console.log('Usuario actual:', currentUser, 'Es admin:', isAdmin, 'Documento:', userDocumento);
        
        // Mostrar el nombre del usuario con indicador de admin
        const adminBadge = isAdmin ? ' <span class="badge bg-warning text-dark">Admin</span>' : '';
        document.getElementById('welcomeUser').innerHTML = `Bienvenido, ${currentUser}${adminBadge}`;
    } catch (error) {
        console.log('Error al parsear usuario:', error);
        // Si hay error al parsear, usar el valor directo
        currentUser = userData;
        isAdmin = sessionStorage.getItem('isAdmin') === 'true';
        userDocumento = sessionStorage.getItem('userDocumento');
        const adminBadge = isAdmin ? ' <span class="badge bg-warning text-dark">Admin</span>' : '';
        document.getElementById('welcomeUser').innerHTML = `Bienvenido, ${currentUser}${adminBadge}`;
    }
    
    // Configurar fecha mínima para fecha de inicio (hoy)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaInicio').min = today;
    
    // Cargar datos iniciales
    cargarPrestamos();
    
    // Configurar permisos según el rol
    configurarPermisos();
});

// Función para cerrar sesión
function logout() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        // Limpiar sessionStorage
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('userDocumento');
        sessionStorage.removeItem('isAdmin');
        // Redirigir al login
        window.location.href = 'login.html';
    }
}

// Función para agregar préstamo (usada por el módulo de formulario)
function agregarPrestamo(nuevoPrestamo) {
    prestamos.push(nuevoPrestamo);
    cargarPrestamos();
}

// Función para cargar préstamos en la tabla
async function cargarPrestamos() {
    const tbody = document.querySelector('#prestamosTable tbody');
    tbody.innerHTML = '<tr><td colspan="8" class="text-center"><i class="bi bi-hourglass-split me-2"></i>Cargando préstamos...</td></tr>';
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/prestamos`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const prestamosBackend = await response.json();
        
        // Limpiar la tabla
        tbody.innerHTML = '';
        
        if (prestamosBackend.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay préstamos registrados</td></tr>';
            return;
        }
        
        // Contador para préstamos filtrados
        let prestamosFiltrados = 0;
        
        // Procesar los datos del backend
        prestamosBackend.forEach((prestamoData, index) => {
            // Los datos vienen como array de objetos: [idPrestamo, nombreUsuario, documentoUsuario, nombreHerramienta, fechaPrestamo, fechaDevolucion, estado]
            const estadoNumerico = prestamoData[6]; // estado numérico del backend
            const estadoTexto = estadoNumerico === 1 ? 'Activo' : 'Inactivo'; // Convertir 1->Activo, 0->Inactivo
            
            const prestamo = {
                id: prestamoData[0], // idPrestamo
                usuario: prestamoData[1], // nombreUsuario
                documento: prestamoData[2], // documentoUsuario
                herramienta: prestamoData[3], // nombreHerramienta
                fechaInicio: prestamoData[4], // fechaPrestamo
                fechaFin: prestamoData[5], // fechaDevolucion
                estado: estadoTexto // estado convertido a texto
            };
            
            // Si no es admin, filtrar solo los préstamos del usuario actual
            if (!isAdmin && userDocumento && prestamo.documento !== userDocumento) {
                return; // Saltar este préstamo
            }
            
            prestamosFiltrados++; // Incrementar contador de préstamos mostrados
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${prestamo.id}</td>
                <td>${prestamo.usuario}</td>
                <td>${prestamo.herramienta}</td>
                <td>${prestamo.documento}</td>
                <td>${formatearFecha(prestamo.fechaInicio)}</td>
                <td>${formatearFecha(prestamo.fechaFin)}</td>
                <td><span class="badge ${prestamo.estado === 'Activo' ? 'bg-success' : 'bg-danger'}">${prestamo.estado}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="verDetalles(${prestamo.id})" title="Ver detalles">
                        <i class="bi bi-eye"></i>
                    </button>
                    ${tienePermiso('cerrar_prestamo') ? `<button class="btn btn-sm btn-outline-success" onclick="cerrarPrestamo(${prestamo.id})" title="Cerrar préstamo">
                        <i class="bi bi-check-circle"></i>
                    </button>` : ''}
                </td>
            `;
            tbody.appendChild(row);
        });
        
        // Mostrar mensaje informativo si no hay préstamos después del filtro
        if (prestamosFiltrados === 0) {
            const mensaje = !isAdmin ? 
                '<tr><td colspan="8" class="text-center text-muted">No tienes préstamos registrados</td></tr>' :
                '<tr><td colspan="8" class="text-center text-muted">No hay préstamos registrados</td></tr>';
            tbody.innerHTML = mensaje;
        }
        
        // Actualizar la lista local para mantener compatibilidad
        prestamos = prestamosBackend
            .map(prestamoData => {
                const estadoNumerico = prestamoData[6];
                const estadoTexto = estadoNumerico === 1 ? 'Activo' : 'Inactivo';
                
                return {
                    id: prestamoData[0],
                    usuario: prestamoData[1],
                    documento: prestamoData[2],
                    herramienta: prestamoData[3],
                    fechaInicio: prestamoData[4],
                    fechaFin: prestamoData[5],
                    estado: estadoTexto
                };
            })
            .filter(prestamo => {
                // Si no es admin, filtrar solo los préstamos del usuario actual
                if (!isAdmin && userDocumento && prestamo.documento !== userDocumento) {
                    return false;
                }
                return true;
            });
        
        // Almacenar los préstamos originales para el filtrado
        prestamosOriginales = [...prestamos];
        
    } catch (error) {
        console.error('Error al cargar préstamos:', error);
        
        // Mostrar error en la tabla
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Error al cargar préstamos</td></tr>';
        
        // Determinar el tipo de error
        let mensajeError = 'Error desconocido al cargar préstamos';
        
        if (error.message.includes('Failed to fetch')) {
            mensajeError = 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
        } else if (error.message.includes('404')) {
            mensajeError = 'Endpoint de préstamos no encontrado. Verifica la ruta /prestamos en el backend';
        } else if (error.message.includes('500')) {
            mensajeError = 'Error interno del servidor. Revisa los logs del backend';
        } else {
            mensajeError = `Error al cargar préstamos: ${error.message}`;
        }
        
        // Mostrar alerta de error
        mostrarAlerta('danger', mensajeError);
    }
}

// Función para formatear fechas
function formatearFecha(fecha) {
    try {
        // Manejar fechas que vienen del backend con formato yyyy-MM-ddTHH:mm
        const fechaObj = new Date(fecha);
        if (isNaN(fechaObj.getTime())) {
            return fecha; // Si no se puede parsear, devolver la fecha original
        }
        return fechaObj.toLocaleDateString('es-ES');
    } catch (error) {
        console.error('Error al formatear fecha:', error, 'Fecha original:', fecha);
        return fecha; // Si hay error, devolver la fecha original
    }
}

// Función para mostrar alertas
function mostrarAlerta(tipo, mensaje) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${tipo} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alertDiv.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 5000);
}


// Funciones para acciones de la tabla
function verDetalles(id) {
    const prestamo = prestamos.find(p => p.id === id);
    if (prestamo) {
        alert(`Detalles del Préstamo:\n\n` +
              `ID: ${prestamo.id}\n` +
              `Usuario: ${prestamo.usuario}\n` +
              `Herramienta: ${prestamo.herramienta}\n` +
              `Documento: ${prestamo.documento}\n` +
              `Fecha Inicio: ${formatearFecha(prestamo.fechaInicio)}\n` +
              `Fecha Fin: ${formatearFecha(prestamo.fechaFin)}\n` +
              `Estado: ${prestamo.estado}\n`);
    }
}

function cerrarPrestamo(id) {
    if (!tienePermiso('cerrar_prestamo')) {
        mostrarAlerta('danger', 'No tienes permisos para cerrar préstamos.');
        return;
    }
    
    // Crear popup de confirmación personalizado
    const popup = document.createElement('div');
    popup.className = 'modal fade show';
    popup.style.cssText = 'display: block; background-color: rgba(0,0,0,0.5); z-index: 9999;';
    popup.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Confirmar Cierre de Préstamo</h5>
                </div>
                <div class="modal-body">
                    <p>¿Está seguro que desea cerrar este préstamo?</p>
                    <p class="text-muted">Esta acción no se puede deshacer.</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="cerrarPopup()">No</button>
                    <button type="button" class="btn btn-success" onclick="confirmarCerrarPrestamo(${id})">Sí</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(popup);
}

function cerrarPopup() {
    const popup = document.querySelector('.modal.show');
    if (popup) {
        popup.remove();
    }
}

async function confirmarCerrarPrestamo(id) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/prestamos/cerrar/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const resultado = await response.text();
        
        // Cerrar el popup
        cerrarPopup();
        
        // Mostrar mensaje de éxito o error
        if (resultado.includes('correctamente')) {
            mostrarAlerta('success', resultado);
        } else {
            mostrarAlerta('warning', resultado);
        }
        
        // Recargar la lista de préstamos
        cargarPrestamos();
        
    } catch (error) {
        console.error('Error al cerrar préstamo:', error);
        cerrarPopup();
        mostrarAlerta('danger', 'Error al cerrar el préstamo. Intente nuevamente.');
    }
}


// Funciones de permisos y roles
function configurarPermisos() {
    // Mostrar/ocultar elementos según el rol de administrador
    if (isAdmin) {
        // Los administradores pueden ver todo
        console.log('Usuario administrador logueado');
        // Mostrar filtros de fechas para administradores
        document.getElementById('filtrosAdmin').style.display = 'block';
    } else {
        // Los usuarios regulares tienen restricciones
        console.log('Usuario regular logueado');
        // Ocultar filtros de fechas para usuarios regulares
        document.getElementById('filtrosAdmin').style.display = 'none';
    }
}

function esAdmin() {
    return isAdmin;
}

function tienePermiso(accion) {
    // Función para verificar permisos específicos
    switch(accion) {
        case 'crear_prestamo':
        case 'ver_prestamos':
            return true; // Todos los usuarios pueden hacer esto
        case 'cerrar_prestamo':
        case 'gestionar_usuarios':
        case 'gestionar_herramientas':
            return isAdmin; // Solo administradores
        default:
            return false;
    }
}

function mostrarElementoAdmin(elementoId) {
    const elemento = document.getElementById(elementoId);
    if (elemento && isAdmin) {
        elemento.style.display = 'block';
    }
}

function ocultarElementoAdmin(elementoId) {
    const elemento = document.getElementById(elementoId);
    if (elemento && !isAdmin) {
        elemento.style.display = 'none';
    }
}

// Funciones de filtrado por fechas (solo para administradores)
function aplicarFiltros() {
    if (!isAdmin) {
        mostrarAlerta('warning', 'Solo los administradores pueden usar los filtros.');
        return;
    }
    
    const filtroFechaInicio = document.getElementById('filtroFechaInicio').value;
    const filtroFechaFin = document.getElementById('filtroFechaFin').value;
    
    // Verificar que al menos un filtro esté seleccionado
    if (!filtroFechaInicio && !filtroFechaFin) {
        mostrarAlerta('warning', 'Por favor selecciona al menos una fecha para filtrar.');
        return;
    }
    
    // Verificar que la fecha inicio no sea mayor que la fecha fin
    if (filtroFechaInicio && filtroFechaFin && filtroFechaInicio > filtroFechaFin) {
        mostrarAlerta('warning', 'La fecha de inicio no puede ser mayor que la fecha de fin.');
        return;
    }
    
    // Filtrar préstamos basado en las fechas seleccionadas (rango de fechas)
    let prestamosFiltrados = prestamosOriginales.filter(prestamo => {
        let cumpleFiltro = true;
        
        // Filtro por fecha de inicio (rango desde)
        if (filtroFechaInicio) {
            const fechaInicioPrestamoStr = prestamo.fechaInicio.split('T')[0];
            if (fechaInicioPrestamoStr < filtroFechaInicio) {
                cumpleFiltro = false;
            }
        }
        
        // Filtro por fecha de fin (rango hasta)
        if (filtroFechaFin && cumpleFiltro) {
            const fechaFinPrestamoStr = prestamo.fechaFin.split('T')[0];
            if (fechaFinPrestamoStr > filtroFechaFin) {
                cumpleFiltro = false;
            }
        }
        
        return cumpleFiltro;
    });
    
    // Actualizar la lista de préstamos con los filtrados
    prestamos = prestamosFiltrados;
    
    // Mostrar los préstamos filtrados en la tabla
    mostrarPrestamosEnTabla(prestamosFiltrados);
    
    // Mostrar mensaje informativo
    const mensaje = prestamosFiltrados.length === 0 ? 
        'No se encontraron préstamos que coincidan con los filtros aplicados.' :
        `Se encontraron ${prestamosFiltrados.length} préstamo(s) que coinciden con los filtros.`;
    
    mostrarAlerta('info', mensaje);
}

function limpiarFiltros() {
    if (!isAdmin) {
        mostrarAlerta('warning', 'Solo los administradores pueden usar los filtros.');
        return;
    }
    
    // Limpiar los campos de filtro
    document.getElementById('filtroFechaInicio').value = '';
    document.getElementById('filtroFechaFin').value = '';
    
    // Restaurar todos los préstamos originales
    prestamos = [...prestamosOriginales];
    
    // Mostrar todos los préstamos en la tabla
    mostrarPrestamosEnTabla(prestamos);
    
    mostrarAlerta('success', 'Filtros limpiados. Mostrando todos los préstamos.');
}

function mostrarPrestamosEnTabla(listaPrestamos) {
    const tbody = document.querySelector('#prestamosTable tbody');
    tbody.innerHTML = '';
    
    if (listaPrestamos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay préstamos que coincidan con los filtros</td></tr>';
        return;
    }
    
    listaPrestamos.forEach(prestamo => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${prestamo.id}</td>
            <td>${prestamo.usuario}</td>
            <td>${prestamo.herramienta}</td>
            <td>${prestamo.documento}</td>
            <td>${formatearFecha(prestamo.fechaInicio)}</td>
            <td>${formatearFecha(prestamo.fechaFin)}</td>
            <td><span class="badge ${prestamo.estado === 'Activo' ? 'bg-success' : 'bg-danger'}">${prestamo.estado}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="verDetalles(${prestamo.id})" title="Ver detalles">
                    <i class="bi bi-eye"></i>
                </button>
                ${tienePermiso('cerrar_prestamo') ? `<button class="btn btn-sm btn-outline-success" onclick="cerrarPrestamo(${prestamo.id})" title="Cerrar préstamo">
                    <i class="bi bi-check-circle"></i>
                </button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

