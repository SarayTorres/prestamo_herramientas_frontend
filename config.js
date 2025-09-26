// Configuración del sistema
const CONFIG = {
    // URL base del backend - Cambia esta URL por la de tu servidor
    API_BASE_URL: 'http://localhost:8080',
    
    // Configuraciones adicionales
    TIMEOUT: 10000, // 10 segundos de timeout para las peticiones
    RETRY_ATTEMPTS: 3, // Número de intentos en caso de error
};

// Exportar configuración para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
