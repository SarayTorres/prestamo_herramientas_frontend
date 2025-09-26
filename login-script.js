// JavaScript para la página de login
document.addEventListener('DOMContentLoaded', function() {
    // Event listener para el formulario de login
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
});

// Configuración del backend
const API_BASE_URL = CONFIG.API_BASE_URL;

// Función para manejar el login
async function handleLogin(e) {
    e.preventDefault();
    
    const documento = document.getElementById('documento').value;
    const contrasena = document.getElementById('contrasena').value;
    
    // Validación básica
    if (!documento || !contrasena) {
        mostrarAlerta('danger', 'Por favor, complete todos los campos.');
        return;
    }
    
    // Mostrar indicador de carga
    const submitButton = document.querySelector('#loginForm button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Iniciando sesión...';
    submitButton.disabled = true;
    
    try {
        // Crear FormData para enviar los parámetros
        const formData = new FormData();
        formData.append('documento', documento);
        formData.append('contrasena', contrasena);
        
        // Realizar petición al backend
        const response = await fetch(`${API_BASE_URL}/usuarios/login`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Respuesta del backend:', data);
        
        if (data.success) {
            // Login exitoso
            sessionStorage.setItem('currentUser', JSON.stringify(data.usuario));
            sessionStorage.setItem('userDocumento', documento);
            sessionStorage.setItem('isAdmin', data.usuario.isAdmin || false);
            
            mostrarAlerta('success', data.message || '¡Inicio de sesión exitoso! Redirigiendo...');
            
            // Redirigir a la página principal
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            // Error en el login
            mostrarAlerta('danger', data.message || 'Error al iniciar sesión');
        }
        
    } catch (error) {
        console.error('Error en el login:', error);
        
        // Fallback: Si no hay backend, simular login exitoso para pruebas
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            console.log('Backend no disponible, usando modo de prueba');
            simularLoginExitoso(documento);
        } else {
            mostrarAlerta('danger', 'Error de conexión. Verifica que el servidor esté ejecutándose.');
        }
    } finally {
        // Restaurar el botón
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Función para simular login exitoso cuando no hay backend
function simularLoginExitoso(documento) {
    // Crear un objeto usuario simulado
    const usuarioSimulado = {
        idUsuario: 1,
        nombre: 'Usuario de Prueba',
        documento: documento,
        isAdmin: true, // Para pruebas, siempre admin
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Guardar en sessionStorage
    sessionStorage.setItem('currentUser', JSON.stringify(usuarioSimulado));
    sessionStorage.setItem('userDocumento', documento);
    sessionStorage.setItem('isAdmin', 'true');
    
    console.log('Login simulado exitoso:', usuarioSimulado);
    
    mostrarAlerta('success', '¡Modo de prueba activado! Redirigiendo...');
    
    // Redirigir a la página principal
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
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
