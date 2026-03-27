# Bike Store Ecommerce

## Descripción
Este proyecto es una aplicación full-stack para una tienda de e-commerce de bicicletas. Incluye un backend desarrollado con Node.js y Express, y un frontend básico con HTML, CSS y JavaScript. La aplicación permite gestionar usuarios, productos, ventas y autenticación.

## Tecnologías Utilizadas
- **Backend**: Node.js, Express.js
- **Base de Datos**: MySQL
- **Autenticación**: JWT (JSON Web Tokens), bcrypt para hashing de contraseñas
- **Subida de Archivos**: Multer
- **Otros**: CORS, dotenv para variables de entorno
- **Frontend**: HTML, CSS, JavaScript

## Instalación
1. Clona el repositorio:
   ```
   git clone https://github.com/tu-usuario/bike-store-ecommerce.git
   cd bike-store-ecommerce
   ```

2. Instala las dependencias:
   ```
   npm install
   ```

3. Configura la base de datos:
   - Asegúrate de tener MySQL instalado.
   - Ejecuta el script `BaseDatos/bike.sql` para crear la base de datos y tablas.

4. Configura las variables de entorno:
   - Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:
     ```
     DB_HOST=localhost
     DB_USER=tu_usuario
     DB_PASSWORD=tu_contraseña
     DB_NAME=bike_store
     JWT_SECRET=tu_secreto_jwt
     PORT=3000
     ```

5. Inicia el servidor:
   - Para desarrollo: `npm run dev`
   - Para producción: `npm start`

## Uso
- Accede al frontend en `http://localhost:3000` (o el puerto configurado).
- La aplicación permite registrar usuarios, iniciar sesión, gestionar productos, subir imágenes y realizar ventas.

## Estructura del Proyecto
```
Bike_Store-Ecommerce/
├── BaseDatos/
│   └── bike.sql
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── crud.controller.js
│   │   └── imagenes.controller.js
│   ├── dependencias/
│   │   └── dependencias.txt
│   ├── frontend/
│   │   ├── index.html
│   │   ├── script.js
│   │   ├── styles.css
│   │   └── styles1.css
│   │   └── img/
│   ├── middlewares/
│   │   └── uploads.js
│   └── routes/
│       ├── auth.routes.js
│       ├── detalles_venta.routes.js
│       ├── imagenes.routes.js
│       ├── personas.routes.js
│       ├── productos.routes.js
│       ├── users.routes.js
│       └── ventas.routes.js
├── package.json
├── server.js
└── README.md
```

## Contribución
1. Haz un fork del proyecto.
2. Crea una rama para tu feature: `git checkout -b feature/nueva-funcionalidad`
3. Haz commit de tus cambios: `git commit -m 'Agrega nueva funcionalidad'`
4. Push a la rama: `git push origin feature/nueva-funcionalidad`
5. Abre un Pull Request.

## Licencia
Este proyecto está bajo la Licencia ISC.
Para mas información al WhatsApp 3128540710
