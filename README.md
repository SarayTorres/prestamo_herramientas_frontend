# Sistema de Préstamos de Herramientas

Sistema web para la gestión de préstamos de herramientas con autenticación de usuarios y roles de administrador.

## Tecnologías Utilizadas

- **HTML5** - Estructura de la aplicación
- **CSS3** - Estilos personalizados
- **JavaScript (ES6+)** - Lógica del frontend
- **Bootstrap 5.3.0** - Framework CSS para diseño responsivo
- **Bootstrap Icons 1.10.0** - Iconografía
- **Python 3.x** - Servidor de desarrollo local

## Características

- Autenticación de usuarios con roles (Admin/Usuario regular)
- Gestión de préstamos de herramientas
- Interfaz responsiva con Bootstrap 5
- Integración con backend REST API
- Filtrado de datos por usuario (usuarios regulares solo ven sus préstamos)
- Validación de formularios
- Alertas y notificaciones en tiempo real

## Instalación

### Prerrequisitos

- Python 3.x instalado en tu sistema
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Backend REST API ejecutándose en `http://localhost:8080`

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/SarayTorres/prestamo_herramientas_frontend.git
   cd front_prestamos
   ```

2. **Verificar archivos del proyecto**
   ```
   front_prestamos/
   ├── index.html              # Página principal
   ├── login.html              # Página de login
   ├── script.js               # Lógica principal
   ├── formulario-prestamos.js # Módulo de formularios
   ├── login-script.js         # Lógica de autenticación
   ├── config.js               # Configuración de la API
   ├── styles.css              # Estilos personalizados
   ├── login-styles.css        # Estilos del login
   └── README.md               # Este archivo
   ```

3. **Iniciar el servidor de desarrollo**
   ```bash
   python -m http.server 3000
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## Configuración

### Configuración de la API

Edita el archivo `config.js` para configurar la URL del backend:

```javascript
const CONFIG = {
    API_BASE_URL: 'http://localhost:8080'  // Cambiar según tu backend
};
```

### Estructura de la API Backend

El frontend espera que el backend tenga los siguientes endpoints:

- `GET /usuarios` - Obtener lista de usuarios
- `GET /herramientas` - Obtener lista de herramientas
- `GET /prestamos` - Obtener lista de préstamos
- `POST /prestamos/crear` - Crear nuevo préstamo
- `PUT /prestamos/cerrar/{id}` - Cerrar préstamo

## Roles de Usuario

### Usuario Administrador
- **Lista completa de préstamos**: Ve todos los préstamos del sistema (de todos los usuarios)
- **Filtro de préstamos**: Acceso a filtros avanzados por fechas de inicio y fin
- **Devolver préstamos**: Puede cerrar/devolver préstamos de cualquier usuario
- **Acceso completo**: Todas las funcionalidades del sistema disponibles

### Usuario Regular
- **Lista limitada**: Ve solo sus propios préstamos
- **Sin filtros**: No tiene acceso a los filtros de fechas
- **Crear préstamos**: Puede crear nuevos préstamos
- **Acceso limitado**: Funcionalidades restringidas según su rol

## Uso del Sistema

### 1. Iniciar Sesión
- Accede a `http://localhost:3000/login.html`
- Ingresa tus credenciales
- El sistema redirigirá automáticamente según tu rol

### 2. Gestionar Préstamos

#### Para Usuarios Regulares:
- **Ver préstamos**: La tabla muestra solo tus propios préstamos
- **Crear préstamo**: Haz clic en "Nuevo Préstamo" y completa el formulario

#### Para Usuarios Administradores:
- **Ver todos los préstamos**: La tabla muestra préstamos de todos los usuarios del sistema
- **Filtrar por fechas**: Usa los filtros de "Fecha Inicio Desde" y "Fecha Fin Hasta" para buscar préstamos en rangos específicos
- **Crear préstamo**: Haz clic en "Nuevo Préstamo" y completa el formulario
- **Devolver préstamos**: Puede cerrar/devolver préstamos de cualquier usuario usando el botón de acción

### 3. Filtros de Préstamos (Solo Administradores)

Los administradores tienen acceso a filtros avanzados para buscar préstamos por fechas:

- **Fecha Inicio Desde**: Muestra préstamos que comenzaron desde esa fecha en adelante
- **Fecha Fin Hasta**: Muestra préstamos que terminaron hasta esa fecha o antes
- **Filtro combinado**: Selecciona ambas fechas para buscar préstamos dentro de un rango específico
- **Limpiar filtros**: Botón para restaurar la vista completa de todos los préstamos

**Ejemplos de uso del filtro:**
- Solo "Fecha Inicio 1 oct": Muestra préstamos que comenzaron el 1 de octubre o después
- Solo "Fecha Fin 30 sep": Muestra préstamos que terminaron el 30 de septiembre o antes
- Ambas fechas "1 oct - 15 oct": Muestra préstamos dentro de ese rango de fechas

### 4. Navegación
- **Cerrar Sesión**: Botón en la esquina superior derecha
- **Responsive**: La interfaz se adapta a dispositivos móviles y tablets


## Estructura del Proyecto

```
front_prestamos/
├── index.html              # Página principal con tabla de préstamos
├── login.html              # Página de autenticación
├── script.js               # Lógica principal de la aplicación
├── formulario-prestamos.js # Módulo para gestión de formularios
├── login-script.js         # Lógica de autenticación y login
├── config.js               # Configuración de URLs y constantes
├── styles.css              # Estilos personalizados
├── login-styles.css        # Estilos específicos del login
└── README.md               # Documentación del proyecto
```

## Flujo de Datos

1. **Autenticación**: Usuario se loguea y se almacena en `sessionStorage`
2. **Carga de Datos**: Se obtienen usuarios, herramientas y préstamos del backend
3. **Filtrado**: Los usuarios regulares solo ven sus préstamos
4. **Interacciones**: Crear/cerrar préstamos se sincroniza con el backend

## Despliegue

Para desplegar en producción:

1. Configura un servidor web (Apache, Nginx, etc.)
2. Actualiza `config.js` con la URL del backend de producción
3. Sube todos los archivos al servidor web
4. Asegúrate de que el backend esté accesible desde el dominio de producción

## Notas de Desarrollo

- El proyecto usa módulos JavaScript para organizar el código
- Bootstrap 5 se carga desde CDN para facilitar el desarrollo
- Los datos se almacenan temporalmente en `sessionStorage`
- El sistema es completamente frontend, requiere un backend REST API

**Nota**: Este es un proyecto de frontend que requiere un backend REST API para funcionar completamente. Asegúrate de tener el backend ejecutándose antes de usar la aplicación.
