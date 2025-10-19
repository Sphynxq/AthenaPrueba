# Prueba Técnica Backend

## Descripción

Este proyecto es el backend de una aplicación de gestión de contratos y servicios de telecomunicaciones. Proporciona una API RESTful para la autenticación de usuarios, la creación y gestión de contratos, y la administración de servicios y planes de servicio. Está construido con Node.js, Express, TypeScript y MongoDB.

## Requisitos

Para ejecutar este proyecto, necesitarás tener instalado lo siguiente:

*   **Node.js** (versión 14 o superior recomendada)
*   **npm** o **Yarn** (gestor de paquetes)
*   **MongoDB** (base de datos)

## Instalación y Ejecución

### 1. Clonar el Repositorio

Primero, clona el repositorio a tu máquina local:

```bash
git clone https://github.com/tu-usuario/PruebaTecnica-Backend.git
cd PruebaTecnica-Backend
```

### 2. Instalación de Dependencias

Instala todas las dependencias del proyecto usando npm:

```bash
npm install
```

### 3. Configuración de Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto. Este archivo contendrá las variables de entorno necesarias para la configuración de la base de datos, el puerto del servidor y el secreto para los tokens JWT.

Ejemplo de `.env`:

```
PORT=8000
MONGO_URI=mongodb://localhost:27017/telecomplus_db
JWT_SECRET=un_secreto_muy_seguro_para_jwt_telecomplus_2025
```

*   **`PORT`**: El puerto en el que se ejecutará el servidor Express (por defecto 8000).
*   **`MONGO_URI`**: La cadena de conexión a tu instancia de MongoDB. Asegúrate de que tu servidor MongoDB esté en ejecución.
*   **`JWT_SECRET`**: Una cadena secreta fuerte y única utilizada para firmar y verificar los JSON Web Tokens (JWT) para la autenticación.

### 4. Ejecución del Servidor

Una vez configurado el archivo `.env` y las dependencias instaladas, puedes iniciar el servidor.

#### Modo Desarrollo

Para ejecutar el servidor en modo desarrollo (con `nodemon` para recarga automática):

```bash
npm run dev
```

## Estructura del Proyecto

```
src/
├── config/
│   └── database.ts          # Configuración de conexión a MongoDB
├── controllers/
│   ├── authController.ts    # Controladores de autenticación
│   ├── contractController.ts # Controladores de contratos
│   └── serviceController.ts # Controladores de servicios
├── middleware/
│   ├── authMiddleware.ts    # Middleware de autenticación JWT
│   └── validationMiddleware.ts # Middleware de validación
├── models/
│   ├── User.ts              # Modelo de Usuario
│   ├── Contract.ts           # Modelo de Contrato
│   ├── Service.ts            # Modelo de Servicio
│   └── ServicePlan.ts       # Modelo de Plan de Servicio
├── routes/
│   ├── authRoutes.ts         # Rutas de autenticación
│   ├── contractRoutes.ts     # Rutas de contratos
│   ├── serviceRoutes.ts      # Rutas de servicios
│   └── servicePlanRoutes.ts  # Rutas de planes de servicio
└── index.ts                  # Punto de entrada de la aplicación
```

## Endpoints Principales
Aqui encontre un problema de logica que por desgracia no supe resolver, ya que la prueba pide que se puedan crear servicios
Sin embargo y a su vez el servicio debe pertenecer al contrato, no supe llevar la conexion y termine haciendolas independientes, se crean servicios y se pueden agregar al contrato pero no dependen del contrato para existir, por eso hay "dos" modelos para los servicios, uno que es "Service.ts" y "ServicePlan.ts".
### Autenticación (`/api/auth`)

*   **`POST /api/auth/register`**: Registra un nuevo usuario en el sistema.
    *   **Body**: 
        ```json
        {
          "name": "string",
          "email": "string",
          "password": "string"
        }
        ```
    *   **Respuesta**: 
        ```json
        {
          "message": "Usuario registrado exitosamente",
          "user": {
            "id": "ObjectId",
            "name": "string",
            "email": "string"
          }
        }
        ```

*   **`POST /api/auth/login`**: Autentica a un usuario existente y devuelve un token JWT.
    *   **Body**: 
        ```json
        {
          "email": "string",
          "password": "string"
        }
        ```
    *   **Respuesta**: 
        ```json
        {
          "message": "Inicio de sesión exitoso",
          "token": "string",
          "user": {
            "id": "ObjectId",
            "name": "string"
          }
        }
        ```

*   **`GET /api/auth/me`**: Obtiene la información del usuario autenticado.
    *   **Requiere autenticación**.
    *   **Respuesta**: 
        ```json
        {
          "id": "ObjectId",
          "name": "string",
          "email": "string",
          "role": "string"
        }
        ```

### Contratos (`/api/contracts`)

*   **`GET /api/contracts`**: Obtiene una lista de todos los contratos del usuario autenticado.
    *   **Requiere autenticación**.
    *   **Respuesta**: `Array<Contract>` (con servicios populados)

*   **`POST /api/contracts`**: Crea un nuevo contrato.
    *   **Requiere autenticación**.
    *   **Body**: 
        ```json
        {
          "contract_number": "string",
          "start_date": "ISO8601 Date String",
          "status": "string",
          "servicePlanIds": ["ObjectId", ...]
        }
        ```
    *   **Respuesta**: `Contract` (el contrato recién creado con servicios populados)

### Servicios (`/api/services`)

*   **`POST /api/services`**: Crea un nuevo servicio asociado a un contrato.
    *   **Requiere autenticación**.
    *   **Body**: 
        ```json
        {
          "contract_id": "ObjectId",
          "servicePlanId": "ObjectId"
        }
        ```
    *   **Respuesta**: `Contract` (el contrato actualizado con servicios populados)

### Planes de Servicio (`/api/plans`)

*   **`GET /api/plans`**: Obtiene una lista de todos los planes de servicio disponibles.
    *   **Requiere autenticación**.
    *   **Respuesta**: `Array<ServicePlan>`

*   **`POST /api/plans`**: Crea un nuevo plan de servicio.
    *   **Requiere autenticación**.
    *   **Body**: 
        ```json
        {
          "plan_name": "string",
          "price": "number",
          "type": "string"
        }
        ```
    *   **Respuesta**: `ServicePlan` (el plan de servicio recién creado)

## Modelos de Datos

### User
```typescript
{
  _id: ObjectId,
  name: string,
  email: string (único),
  password: string (hasheado),
  role: string (default: 'customer'),
  createdAt: Date,
  updatedAt: Date
}
```

### Contract
```typescript
{
  _id: ObjectId,
  user_id: ObjectId (ref: User),
  contract_number: string (único),
  start_date: Date,
  status: string (default: 'active'),
  services: [ObjectId] (ref: Service),
  createdAt: Date,
  updatedAt: Date
}
```

### Service
```typescript
{
  _id: ObjectId,
  contract_id: ObjectId (ref: Contract),
  type: string (enum: ['internet', 'tv']),
  plan_name: string,
  price: number,
  createdAt: Date,
  updatedAt: Date
}
```

### ServicePlan
```typescript
{
  _id: ObjectId,
  plan_name: string (único),
  price: number,
  type: string (enum: ['internet', 'tv']),
  createdAt: Date,
  updatedAt: Date
}
```

## Flujo General de la Aplicación

1.  **Autenticación de Usuarios**: Los usuarios interactúan con los endpoints de `/api/auth` para registrarse (`/register`) o iniciar sesión (`/login`). Al iniciar sesión exitosamente, reciben un token JWT que deben incluir en las cabeceras de las solicitudes subsiguientes para acceder a los recursos protegidos.

2.  **Gestión de Planes de Servicio**: Los administradores pueden crear planes de servicio a través de `POST /api/plans`. Estos planes actúan como un catálogo de ofertas disponibles.

3.  **Gestión de Contratos**: Una vez autenticados, los usuarios pueden crear nuevos contratos a través de `POST /api/contracts`. Durante la creación, pueden asociar planes de servicio existentes (mediante `servicePlanIds`). El sistema automáticamente crea los servicios correspondientes.

4.  **Gestión de Servicios**: Los servicios se crean automáticamente al asociar planes de servicio a un contrato. Estos representan los ítems facturables dentro de un contrato. Los usuarios pueden consultar sus contratos con todos los servicios asociados.

## Tecnologías Utilizadas

- **Node.js**: Runtime de JavaScript
- **Express.js**: Framework web para Node.js
- **TypeScript**: Superset tipado de JavaScript
- **MongoDB**: Base de datos NoSQL
- **Mongoose**: ODM para MongoDB
- **JWT**: Autenticación basada en tokens
- **bcryptjs**: Hashing de contraseñas
- **express-validator**: Validación de datos
- **CORS**: Configuración de políticas de origen cruzado

## Configuración de CORS

El servidor está configurado para aceptar peticiones desde `http://localhost:3000` (frontend de Next.js). Si necesitas cambiar esta configuración, modifica el archivo `src/index.ts`:

```typescript
const corsOptions = {
  origin: 'http://localhost:3000' // Cambia esta URL según tu frontend
};
```

## Manejo de Errores

La API incluye manejo de errores robusto con:

- **Validación de datos**: Uso de `express-validator` para validar todos los inputs
- **Autenticación**: Middleware JWT para proteger rutas
- **Logs de errores**: Console.error para debugging
- **Respuestas consistentes**: Formato estándar para errores y respuestas exitosas









# Prueba Técnica Frontend

## Descripción

Este proyecto es el frontend de una aplicación de gestión de contratos y servicios de telecomunicaciones. Proporciona una interfaz de usuario moderna e intuitiva para la autenticación de usuarios, la creación y gestión de contratos, y la administración de servicios y planes de servicio. Está construido con Next.js, React, TypeScript y Tailwind CSS.

## Requisitos

Para ejecutar este proyecto, necesitarás tener instalado lo siguiente:

*   **Node.js** (versión 18 o superior recomendada)
*   **npm** o **Yarn** (gestor de paquetes)
*   **ShadCN** (trabaja "bajo" tailwinds para usar componentes)
*   **Backend API** ejecutándose en `http://localhost:8000`

## Instalación y Ejecución

### 1. Clonar el Repositorio

Primero, clona el repositorio a tu máquina local:

```bash
git clone https://github.com/tu-usuario/PruebaTecnica-Frontend.git
cd PruebaTecnica-Frontend
```

### 2. Instalación de Dependencias

Instala todas las dependencias del proyecto usando npm:

```bash
npm install
```

### 3. Configuración del Backend

Asegúrate de que el backend esté ejecutándose en `http://localhost:8000`. Si el backend está en un puerto diferente, modifica las URLs en el archivo `src/app/dashboard/page.tsx`.

### 4. Ejecución del Servidor de Desarrollo

Para ejecutar el frontend en modo desarrollo:

```bash
npm run dev
```

El servidor de desarrollo se ejecutará en `http://localhost:3000`.

## Estructura del Proyecto

```
src/
├── app/
│   ├── dashboard/
│   │   └── page.tsx          # Página principal del dashboard
│   ├── login/
│   │   └── page.tsx          # Página de inicio de sesión
│   ├── register/
│   │   └── page.tsx          # Página de registro
│   ├── layout.tsx            # Layout principal de la aplicación
│   ├── page.tsx              # Página de inicio
│   └── globals.css           # Estilos globales
├── components/
│   └── ui/
│       ├── button.tsx        # Componente Button (ShadCN)
│       ├── card.tsx          # Componente Card (ShadCN)
│       ├── checkbox.tsx      # Componente Checkbox (ShadCN)
│       ├── dialog.tsx        # Componente Dialog (ShadCN)
│       ├── input.tsx         # Componente Input (ShadCN)
│       ├── label.tsx         # Componente Label (ShadCN)
│       └── select.tsx        # Componente Select (ShadCN)
└── lib/
    └── utils.ts              # Utilidades de Tailwind CSS
```

## Funcionalidades Principales

### Autenticación

*   **Registro de Usuarios**: Formulario para crear nuevas cuentas con validación de campos
*   **Inicio de Sesión**: Autenticación con email y contraseña
*   **Cierre de Sesión**: Botón para cerrar sesión y limpiar el token
*   **Manejo de Sesiones**: Expiración automática al recargar la página

### Dashboard Principal

*   **Panel de Bienvenida**: Muestra información del usuario autenticado
*   **Gestión de Contratos**: Visualización de contratos existentes con servicios incluidos
*   **Cálculo de Costos**: Total mensual automático de servicios por contrato
*   **Interfaz Responsive**: Diseño adaptativo para diferentes tamaños de pantalla

### Gestión de Contratos

*   **Crear Nuevo Contrato**: Modal con formulario completo
    *   Número de contrato (obligatorio)
    *   Estado del contrato (Activo, Inactivo, Suspendido)
    *   Fecha de inicio con selector de fecha
    *   Selección múltiple de planes de servicio
*   **Validaciones**: Notificaciones amigables para errores
*   **Actualización Automática**: Refresca la lista después de crear contratos

### Gestión de Servicios

*   **Crear Planes de Servicio**: Modal independiente para crear planes
    *   Nombre del plan
    *   Precio mensual con validación numérica
    *   Tipo de servicio (Internet, TV)
*   **Añadir Servicios a Contratos**: Modal para asociar planes existentes a contratos
*   **Visualización de Servicios**: Lista detallada con precios individuales y total

## Componentes UI Utilizados

### ShadCN/UI Components

*   **Button**: Botones con diferentes variantes (default, secondary, destructive)
*   **Card**: Tarjetas para mostrar contratos y servicios
*   **Dialog**: Modales para formularios
*   **Input**: Campos de entrada con validación
*   **Label**: Etiquetas para formularios
*   **Select**: Dropdowns para selección
*   **Checkbox**: Casillas de verificación para selección múltiple

### Características de Diseño

*   **Tailwind CSS**: Framework de utilidades para estilos
*   **Diseño Moderno**: Interfaz limpia y profesional
*   **Colores Consistentes**: Paleta de colores coherente
*   **Responsive Design**: Adaptación a diferentes dispositivos
*   **Iconos y Espaciado**: Uso de iconos y espaciado apropiado

## Flujo de la Aplicación

1.  **Página de Inicio**: Redirige automáticamente al login si no hay sesión activa
2.  **Autenticación**: Usuario se registra o inicia sesión
3.  **Dashboard**: Panel principal con contratos existentes y opciones de gestión
4.  **Crear Planes**: Primero se crean los planes de servicio disponibles
5.  **Crear Contratos**: Se crean contratos asociando planes de servicio
6.  **Añadir Servicios**: Se pueden añadir más servicios a contratos existentes
7.  **Visualización**: Los contratos muestran servicios incluidos y costo total

## Tecnologías Utilizadas

- **Next.js**: Framework de React para aplicaciones web
- **React**: Biblioteca de JavaScript para interfaces de usuario
- **TypeScript**: Superset tipado de JavaScript
- **Tailwind CSS**: Framework de utilidades CSS
- **ShadCN/UI**: Componentes de UI modernos y accesibles
- **React Hooks**: useState, useEffect, useCallback para manejo de estado
- **Fetch API**: Para comunicación con el backend

## Configuración de la API

El frontend se conecta al backend en `http://localhost:8000`. Las principales rutas utilizadas son:

- **Autenticación**: `/api/auth/login`, `/api/auth/register`, `/api/auth/me`
- **Contratos**: `/api/contracts` (GET, POST, PUT)
- **Planes**: `/api/plans` (GET, POST)
- **Servicios**: `/api/contracts/{id}/services` (POST)

## Manejo de Estado

*   **Estados Locales**: useState para formularios y modales
*   **Autenticación**: Token JWT almacenado en localStorage
*   **Datos de Usuario**: Estado global para información del usuario
*   **Lista de Contratos**: Estado para contratos y servicios
*   **Manejo de Errores**: Estados para notificaciones de error

## Validaciones y UX

*   **Validación de Formularios**: Campos obligatorios y formatos correctos
*   **Notificaciones de Error**: Mensajes claros y amigables
*   **Confirmaciones**: Diálogos de confirmación para acciones importantes
*   **Carga de Estados**: Indicadores de carga durante peticiones
*   **Limpieza de Formularios**: Reset automático después de envíos exitosos

## Características de Seguridad

*   **Autenticación JWT**: Tokens seguros para autenticación
*   **Validación de Entrada**: Sanitización de datos del usuario
*   **Expiración de Sesión**: Limpieza automática de tokens
*   **Redirección Automática**: Protección de rutas no autenticadas

## Configuración de Desarrollo

*   **TypeScript**: Verificación de tipos en tiempo real
*   **ESLint**: Linting automático para código limpio
*   **Tailwind CSS**: Estilos con utilidades de Tailwind