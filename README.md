# API de Tareas (To-Do List)

Este proyecto es una API RESTful desarrollada con Node.js y Express.js que permite gestionar una lista de tareas (to-do list). La API implementa operaciones CRUD (Crear, Leer, Actualizar y Eliminar), manejo de archivos con fs.promises y un sistema de autenticación con JWT, protegiendo las rutas para que solo usuarios autenticados puedan acceder.

## Tecnologías utilizadas

- Node.js  
- Express.js  
- fs.promises  
- bcryptjs  
- jsonwebtoken (JWT)  
- Thunder Client / Postman  

## Estructura del proyecto

api-tareas/  
├── server.js  
├── package.json  
├── package-lock.json  
├── tareas.json  
├── users.json  
└── .gitignore  

## Instalación y ejecución

Clonar el repositorio:
```bash
git clone https://github.com/TU_USUARIO/api-tareas.git
cd api-tareas
```

Instalar dependencias:
```bash
npm install
```

Ejecutar el servidor:
```bash
npm start
```

El servidor se ejecuta en:
http://localhost:3000

## Autenticación

La API utiliza JWT (JSON Web Tokens) para proteger las rutas.

Registro de usuario  
POST /register
```json
{
  "username": "axel",
  "password": "1234"
}
```

Inicio de sesión  
POST /login
```json
{
  "username": "axel",
  "password": "1234"
}
```

Respuesta:
```json
{
  "message": "Login exitoso",
  "token": "TOKEN_JWT"
}
```

Para acceder a las rutas protegidas, se debe enviar el token en el encabezado:
Authorization: Bearer TOKEN_JWT

## Rutas de la API

GET /tareas  
Obtiene todas las tareas (requiere token).

POST /tareas  
Crea una nueva tarea (requiere token).
```json
{
  "titulo": "Tarea 1",
  "descripcion": "Mi primera tarea"
}
```

PUT /tareas/:id  
Actualiza una tarea existente por su id (requiere token).
```json
{
  "titulo": "Tarea actualizada",
  "descripcion": "Nueva descripción"
}
```

DELETE /tareas/:id  
Elimina una tarea por su id (requiere token).

## Manejo de errores

La API maneja errores de forma controlada y responde en formato JSON:
- 400: Error de validación de datos
- 401: Token requerido o token inválido
- 404: Ruta no encontrada
- 500: Error interno del servidor

## Pruebas

Las pruebas de la API se realizaron utilizando Thunder Client (extensión de Visual Studio Code) para enviar peticiones HTTP y verificar el funcionamiento del CRUD y la autenticación.

## Conclusión

Este proyecto permitió reforzar conocimientos sobre el desarrollo de APIs REST, el uso de Express.js, la asincronía en Node.js, el manejo de archivos con fs.promises, la autenticación con JWT, el uso de middleware y el manejo adecuado de errores. La API cumple con los requisitos establecidos y demuestra el funcionamiento de un backend seguro y funcional.

Autor: Axel Aguilar Martínez  
Actividad: Desarrollo de API RESTful con Node.js
