// Módulo para el formulario de préstamos
// Maneja la carga de usuarios del backend y la lógica del formulario

// Variables del módulo
let usuariosFormulario = []; // Lista de usuarios del backend
let herramientasFormulario = []; // Lista de herramientas del backend

// Inicialización del módulo
document.addEventListener('DOMContentLoaded', function() {
    // Solo ejecutar si estamos en la página principal
    if (document.getElementById('prestamoModal')) {
        configurarEventListeners();
        configurarCargaModal();
    }
});

// Configurar la carga de datos cuando se abra el modal
function configurarCargaModal() {
    const modal = document.getElementById('prestamoModal');
    if (modal) {
        // Cargar datos cuando se abra el modal
        modal.addEventListener('show.bs.modal', function() {
            cargarUsuarios();
            cargarHerramientas();
        });
        
        // Limpiar datos cuando se cierre el modal
        modal.addEventListener('hidden.bs.modal', function() {
            limpiarSelects();
        });
    }
}

// Función para limpiar los selects
function limpiarSelects() {
    const selectUsuario = document.getElementById('usuarioSelect');
    const selectHerramienta = document.getElementById('herramientaSelect');
    const documentoInput = document.getElementById('documentoIdentidad');
    
    if (selectUsuario) {
        selectUsuario.innerHTML = '<option value="">Cargando usuarios...</option>';
        selectUsuario.disabled = true;
    }
    
    if (selectHerramienta) {
        selectHerramienta.innerHTML = '<option value="">Cargando herramientas...</option>';
        selectHerramienta.disabled = true;
    }
    
    if (documentoInput) {
        documentoInput.value = '';
    }
}

// Configurar event listeners del formulario
function configurarEventListeners() {
    // Event listener para el formulario de préstamos
    const prestamoForm = document.getElementById('prestamoForm');
    if (prestamoForm) {
        prestamoForm.addEventListener('submit', handleNuevoPrestamo);
    }
    
    // Event listener para actualizar fecha mínima de fin
    const fechaInicio = document.getElementById('fechaInicio');
    if (fechaInicio) {
        fechaInicio.addEventListener('change', actualizarFechaMinimaFin);
    }
    
    // Event listener para poblar documento cuando se selecciona usuario
    const usuarioSelect = document.getElementById('usuarioSelect');
    if (usuarioSelect) {
        usuarioSelect.addEventListener('change', poblarDocumentoUsuario);
    }
}

// Función para cargar usuarios del backend
async function cargarUsuarios() {
    const selectUsuario = document.getElementById('usuarioSelect');
    
    if (!selectUsuario) {
        return;
    }
    
    // Mostrar indicador de carga
    selectUsuario.innerHTML = '<option value="">Cargando usuarios...</option>';
    selectUsuario.disabled = true;
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const usuariosBackend = await response.json();
        
        // Actualizar la lista global de usuarios
        usuariosFormulario = usuariosBackend;
        
        // Poblar el select de usuarios
        poblarSelectUsuarios(usuariosBackend);
        
    } catch (error) {
        // Determinar el tipo de error
        let mensajeError = 'Error desconocido al cargar usuarios';
        
        if (error.message.includes('Failed to fetch')) {
            mensajeError = 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
        } else if (error.message.includes('404')) {
            mensajeError = 'Endpoint de usuarios no encontrado. Verifica la ruta /usuarios en el backend';
        } else if (error.message.includes('500')) {
            mensajeError = 'Error interno del servidor. Revisa los logs del backend';
        } else if (error.message.includes('JSON')) {
            mensajeError = 'Error al procesar la respuesta del servidor. Verifica el formato de datos';
        } else {
            mensajeError = `Error al cargar usuarios: ${error.message}`;
        }
        
        // Mostrar error en el select
        if (selectUsuario) {
            selectUsuario.innerHTML = '<option value="">Error al cargar usuarios</option>';
            selectUsuario.disabled = true;
        }
        
        // Mostrar alerta de error
        mostrarAlerta('danger', mensajeError);
        
    } finally {
        // Asegurar que el select esté habilitado
        if (selectUsuario) {
            selectUsuario.disabled = false;
        }
    }
}

// Función para poblar el select de usuarios
function poblarSelectUsuarios(listaUsuarios) {
    const selectUsuario = document.getElementById('usuarioSelect');
    
    if (!selectUsuario) {
        return;
    }
    
    // Limpiar opciones existentes (excepto la primera)
    selectUsuario.innerHTML = '<option value="">Seleccionar usuario...</option>';
    
    // Filtrar usuarios excluyendo administradores
    const usuariosFiltrados = listaUsuarios.filter(usuario => {
        // Excluir usuarios con isAdmin = true (administradores)
        return usuario.isAdmin !== true;
    });
    
    // Agregar usuarios del backend (excluyendo administradores)
    usuariosFiltrados.forEach(usuario => {
        const option = document.createElement('option');
        option.value = usuario.idUsuario;
        option.textContent = `${usuario.nombre}`;
        selectUsuario.appendChild(option);
    });
    
    // Habilitar el select
    selectUsuario.disabled = false;
}

// Función para cargar herramientas del backend
async function cargarHerramientas() {
    const selectHerramienta = document.getElementById('herramientaSelect');
    
    if (!selectHerramienta) {
        return;
    }
    
    // Mostrar indicador de carga
    selectHerramienta.innerHTML = '<option value="">Cargando herramientas...</option>';
    selectHerramienta.disabled = true;
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/herramientas`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const herramientasBackend = await response.json();
        
        // Actualizar la lista global de herramientas
        herramientasFormulario = herramientasBackend;
        
        // Actualizar herramientas en el script principal
        if (typeof actualizarHerramientas === 'function') {
            actualizarHerramientas(herramientasBackend);
        }
        
        // Poblar el select de herramientas
        poblarSelectHerramientas(herramientasBackend);
        
    } catch (error) {
        // Determinar el tipo de error
        let mensajeError = 'Error desconocido al cargar herramientas';
        
        if (error.message.includes('Failed to fetch')) {
            mensajeError = 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
        } else if (error.message.includes('404')) {
            mensajeError = 'Endpoint de herramientas no encontrado. Verifica la ruta /herramientas en el backend';
        } else if (error.message.includes('500')) {
            mensajeError = 'Error interno del servidor. Revisa los logs del backend';
        } else if (error.message.includes('JSON')) {
            mensajeError = 'Error al procesar la respuesta del servidor. Verifica el formato de datos';
        } else {
            mensajeError = `Error al cargar herramientas: ${error.message}`;
        }
        
        // Mostrar error en el select
        if (selectHerramienta) {
            selectHerramienta.innerHTML = '<option value="">Error al cargar herramientas</option>';
            selectHerramienta.disabled = true;
        }
        
        // Mostrar alerta de error
        mostrarAlerta('danger', mensajeError);
        
    } finally {
        // Asegurar que el select esté habilitado
        if (selectHerramienta) {
            selectHerramienta.disabled = false;
        }
    }
}

// Función para poblar el select de herramientas
function poblarSelectHerramientas(listaHerramientas) {
    const selectHerramienta = document.getElementById('herramientaSelect');
    
    if (!selectHerramienta) {
        return;
    }
    
    // Limpiar opciones existentes (excepto la primera)
    selectHerramienta.innerHTML = '<option value="">Seleccionar herramienta...</option>';
    
    // Agregar herramientas del backend
    listaHerramientas.forEach(herramienta => {
        const option = document.createElement('option');
        option.value = herramienta.idHerramienta || herramienta.id;
        option.textContent = herramienta.nombre;
        selectHerramienta.appendChild(option);
    });
    
    // Habilitar el select
    selectHerramienta.disabled = false;
}

// Función para actualizar fecha mínima de fin cuando cambia la fecha de inicio
function actualizarFechaMinimaFin() {
    const fechaInicio = document.getElementById('fechaInicio');
    const fechaFinInput = document.getElementById('fechaFin');
    
    if (fechaInicio && fechaFinInput) {
        const fechaInicioValue = fechaInicio.value;
        if (fechaInicioValue) {
            fechaFinInput.min = fechaInicioValue;
            // Si la fecha fin es anterior a la nueva fecha inicio, limpiarla
            if (fechaFinInput.value && fechaFinInput.value <= fechaInicioValue) {
                fechaFinInput.value = '';
            }
        }
    }
}

// Función para poblar el campo documento cuando se selecciona un usuario
function poblarDocumentoUsuario() {
    const usuarioSelect = document.getElementById('usuarioSelect');
    const documentoInput = document.getElementById('documentoIdentidad');
    
    if (!usuarioSelect || !documentoInput) {
        return;
    }
    
    const usuarioId = usuarioSelect.value;
    
    if (usuarioId) {
        // Buscar el usuario seleccionado en la lista
        const usuario = usuariosFormulario.find(u => u.idUsuario == usuarioId);
        
        if (usuario) {
            // Poblar el campo documento con el documento del usuario
            documentoInput.value = usuario.documento;
        }
    } else {
        // Si no hay usuario seleccionado, limpiar el campo
        documentoInput.value = '';
    }
}

// Función para manejar el nuevo préstamo
async function handleNuevoPrestamo(e) {
    e.preventDefault();
    
    const usuarioId = document.getElementById('usuarioSelect').value;
    const herramientaId = document.getElementById('herramientaSelect').value;
    const documento = document.getElementById('documentoIdentidad').value;
    const fechaInicio = document.getElementById('fechaInicio').value;
    const fechaFin = document.getElementById('fechaFin').value;
    
    // Validar campos requeridos
    if (!usuarioId || !herramientaId || !documento || !fechaInicio || !fechaFin) {
        mostrarAlerta('danger', 'Por favor, complete todos los campos requeridos.');
        return;
    }
    
    // Validar fechas
    if (new Date(fechaFin) <= new Date(fechaInicio)) {
        mostrarAlerta('danger', 'La fecha de fin debe ser posterior a la fecha de inicio.');
        return;
    }
    
    // Obtener nombres de usuario y herramienta para validación
    const usuario = usuariosFormulario.find(u => u.idUsuario == usuarioId);
    const herramienta = herramientasFormulario.find(h => (h.idHerramienta || h.id) == herramientaId);
    
    // Validar que se encontraron los datos
    if (!usuario) {
        mostrarAlerta('danger', 'Usuario no encontrado. Por favor, recarga la página.');
        return;
    }
    
    if (!herramienta) {
        mostrarAlerta('danger', 'Herramienta no encontrada.');
        return;
    }
    
    // Deshabilitar el botón de envío para evitar doble envío
    const submitButton = document.querySelector('#prestamoForm button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Registrando...';
    submitButton.disabled = true;
    
    try {
        // Preparar datos para el backend
        const formData = new FormData();
        formData.append('idUsuario', usuarioId);
        formData.append('documento', documento);
        formData.append('idHerramienta', herramientaId);
        
        // Convertir fechas al formato esperado por el backend (yyyy-MM-dd'T'HH:mm)
        const fechaPrestamo = `${fechaInicio}T00:00`;
        const fechaDevolucion = `${fechaFin}T23:59`;
        
        formData.append('fechaPrestamo', fechaPrestamo);
        formData.append('fechaDevolucion', fechaDevolucion);
        formData.append('estado', 1);
        
        // Enviar datos al backend
        const response = await fetch(`${CONFIG.API_BASE_URL}/prestamos/crear`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const resultado = await response.text();
        
        // Verificar si el backend devolvió un error
        if (resultado.includes('no encontrado') || resultado.includes('Error')) {
            throw new Error(resultado);
        }
        
        // Crear objeto de préstamo para la vista local
        const nuevoPrestamo = {
            id: prestamos.length + 1,
            usuario: usuario.nombre,
            herramienta: herramienta.nombre,
            documento: documento,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            estado: 'Activo'
        };
        
        // Agregar a la lista local (usando la función global)
        if (typeof agregarPrestamo === 'function') {
            agregarPrestamo(nuevoPrestamo);
        } else {
            prestamos.push(nuevoPrestamo);
            cargarPrestamos();
        }
        
        // Cerrar modal y limpiar formulario
        const modal = bootstrap.Modal.getInstance(document.getElementById('prestamoModal'));
        if (modal) {
            modal.hide();
        }
        document.getElementById('prestamoForm').reset();
        
        // Mostrar mensaje de éxito
        mostrarAlerta('success', '¡Préstamo registrado exitosamente en el backend!');
        
    } catch (error) {
        console.error('Error al crear préstamo:', error);
        
        // Determinar el tipo de error
        let mensajeError = 'Error desconocido al crear préstamo';
        
        if (error.message.includes('Failed to fetch')) {
            mensajeError = 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
        } else if (error.message.includes('404')) {
            mensajeError = 'Endpoint de préstamos no encontrado. Verifica la ruta /prestamos/crear en el backend';
        } else if (error.message.includes('500')) {
            mensajeError = 'Error interno del servidor. Revisa los logs del backend';
        } else if (error.message.includes('no encontrado')) {
            mensajeError = error.message;
        } else {
            mensajeError = `Error al crear préstamo: ${error.message}`;
        }
        
        // Mostrar alerta de error
        mostrarAlerta('danger', mensajeError);
        
    } finally {
        // Restaurar el botón de envío
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Función para mostrar alertas (reutilizada del módulo principal)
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


