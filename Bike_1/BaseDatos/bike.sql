-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS bike;
USE bike;

-- Crear tabla usuarios
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    apellido VARCHAR(100),
    telefono VARCHAR(20),
    email VARCHAR(100) unique,
    clave VARCHAR(500),
    rol ENUM('cliente', 'admin', 'super_usuario') DEFAULT 'cliente',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

Select * From usuarios;

-- Crear tabla productos con campo stock calculado
CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,            -- Identificador único autoincremental
    nombre VARCHAR(100) NOT NULL,                          -- Nombre del producto
    descripcion TEXT,                                      -- Descripción del producto
    categoria VARCHAR(100),                                -- Categoría a la que pertenece el producto
    entradas INT DEFAULT 0,                                -- La cantidad de productos que entran
    salidas INT DEFAULT 0,                                 -- La cantidad de productos que se venden
    stock INT AS (entradas - salidas) VIRTUAL,             -- Stock calculado automáticamente
    precio DECIMAL(10,2) NOT NULL CHECK (precio >=0),       -- Precio con dos decimales
    imagen LONGBLOB,                                       -- Imagen del producto en binario
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP      -- Fecha de creación del registro
);

-- Tabla: ventas
CREATE TABLE ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
	cantidad_productos INT NOT NULL CHECK (cantidad_productos > 0),
    precio_productos DECIMAL(10,2) NOT NULL CHECK (precio_productos >= 0),
    metodo_pago ENUM('visa', 'mastercard', 'maestro', 'paypal') NOT NULL,
    numero_tarjeta VARCHAR(50),
    fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
    id_usuario INT,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

-- Tabla: detalles_venta (relación N:M entre productos y ventas)
CREATE TABLE detalles_venta (
    id_detalle_venta INT AUTO_INCREMENT PRIMARY KEY,
    cantidad_producto INT NOT NULL CHECK (cantidad_producto > 0),
    precio_unitario DECIMAL(10,2) NOT NULL CHECK (precio_unitario >= 0),
    id_producto INT,
    id_venta INT,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
    FOREIGN KEY (id_venta) REFERENCES ventas(id_venta)
);



