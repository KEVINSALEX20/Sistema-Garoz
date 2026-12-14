CREATE DATABASE [GarozDB_V7];
GO
USE [GarozDB_V7];
GO

-- =======================================================
-- 1. TABLAS INDEPENDIENTES (Sin llaves foráneas)
-- =======================================================

-- Configuración general del negocio
CREATE TABLE Tbl_Configuracion (
    IdConfig INT IDENTITY(1,1) PRIMARY KEY,
    NombreNegocio NVARCHAR(100) DEFAULT 'Lubricentro Garoz',
    Eslogan NVARCHAR(200),
    RUC NVARCHAR(50),
    Direccion NVARCHAR(200),
    Telefono NVARCHAR(50),
    MensajeTicket NVARCHAR(200) DEFAULT '¡Gracias por su compra!',
    PorcentajeIVA DECIMAL(5, 2) DEFAULT 15.00,
    Moneda NVARCHAR(10) DEFAULT 'C$',
    StockMinimoAlerta INT DEFAULT 5
);
GO

-- Usuarios del sistema
CREATE TABLE Tbl_Usuarios (
    IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Usuario NVARCHAR(50) NOT NULL UNIQUE,
    [Password] NVARCHAR(255) NOT NULL,
    Rol NVARCHAR(50) NOT NULL,
    Correo NVARCHAR(100)
);
GO

-- Categorías de repuestos/productos
CREATE TABLE Tbl_Categorias (
    IdCategoria INT IDENTITY(1,1) PRIMARY KEY,
    NombreCategoria NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(255),
    Icono NVARCHAR(10) DEFAULT N'📂'
);
GO

-- Proveedores
CREATE TABLE Tbl_Proveedores (
    IdProveedor INT IDENTITY(1,1) PRIMARY KEY,
    NombreEmpresa NVARCHAR(100) NOT NULL,
    Vendedor NVARCHAR(100),
    Telefono NVARCHAR(20),
    Direccion NVARCHAR(200)
);
GO

-- Catálogo de servicios ofrecidos
CREATE TABLE Tbl_Servicios (
    IdServicio INT IDENTITY(1,1) PRIMARY KEY,
    NombreServicio NVARCHAR(100) NOT NULL,
    Precio DECIMAL(10, 2) NOT NULL,
    Descripcion NVARCHAR(255),
    Icono NVARCHAR(10) DEFAULT N'🛠️️'
);
GO

-- Clientes (Datos personales desacoplados de vehículos)
CREATE TABLE Tbl_Clientes (
    IdCliente INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Identificacion NVARCHAR(50),
    Telefono NVARCHAR(20),
    Direccion NVARCHAR(200)
);
GO


-- =======================================================
-- 2. TABLAS DEPENDIENTES (Con llaves foráneas)
-- =======================================================

-- Vehículos asociados a clientes (1 cliente -> N vehículos)
CREATE TABLE Tbl_Vehiculos (
    IdVehiculo INT IDENTITY(1,1) PRIMARY KEY,
    IdCliente INT NOT NULL FOREIGN KEY REFERENCES Tbl_Clientes(IdCliente),
    PlacaVehiculo NVARCHAR(20) NOT NULL UNIQUE,
    MarcaModelo NVARCHAR(100),
    Anio INT,
    Kilometraje INT,
    ProximoMantenimiento DATE
);
GO

-- Gastos y compras operativas
CREATE TABLE Tbl_Gastos (
    IdGasto INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NULL FOREIGN KEY REFERENCES Tbl_Usuarios(IdUsuario),
    Descripcion NVARCHAR(255) NOT NULL,
    CostoTotal DECIMAL(10, 2) NOT NULL,
    VentaEstimadaTotal DECIMAL(10, 2) DEFAULT 0,
    GananciaProyectada AS (CASE WHEN VentaEstimadaTotal > 0 THEN VentaEstimadaTotal - CostoTotal ELSE 0 END),
    FechaRegistro DATETIME DEFAULT GETDATE(),
    EsProducto BIT DEFAULT 0
);
GO

-- Inventario de productos / repuestos
CREATE TABLE Tbl_Productos (
    IdProducto INT IDENTITY(1,1) PRIMARY KEY,
    IdCategoria INT NULL FOREIGN KEY REFERENCES Tbl_Categorias(IdCategoria),
    IdProveedor INT NULL FOREIGN KEY REFERENCES Tbl_Proveedores(IdProveedor),
    NombreProducto NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(255),
    PrecioCosto DECIMAL(10, 2),
    PrecioVenta DECIMAL(10, 2),
    Stock INT DEFAULT 0,
    StockMinimo INT DEFAULT 0,
    Imagen NVARCHAR(MAX)
);
GO

-- Control de aperturas y cierres de caja
CREATE TABLE Tbl_ControlCaja (
    IdCaja INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NULL FOREIGN KEY REFERENCES Tbl_Usuarios(IdUsuario),
    FechaApertura DATETIME NOT NULL DEFAULT GETDATE(),
    MontoInicial DECIMAL(18, 2) NOT NULL,
    Estado NVARCHAR(20) NOT NULL,
    FechaCierre DATETIME NULL
);
GO

-- Registro de ventas / facturación
CREATE TABLE Tbl_Ventas (
    IdVenta INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NULL FOREIGN KEY REFERENCES Tbl_Usuarios(IdUsuario),
    IdCliente INT NULL FOREIGN KEY REFERENCES Tbl_Clientes(IdCliente),
    IdVehiculo INT NULL FOREIGN KEY REFERENCES Tbl_Vehiculos(IdVehiculo),
    NombreCliente NVARCHAR(100) NULL, -- Respaldo para clientes casuales o notas rápidas
    FechaVenta DATETIME DEFAULT GETDATE(),
    Total DECIMAL(10, 2),
    MetodoPago NVARCHAR(50)
);
GO

-- Detalle de los ítems vendidos (productos y/o servicios)
CREATE TABLE Tbl_DetalleVenta (
    IdDetalle INT IDENTITY(1,1) PRIMARY KEY,
    IdVenta INT NOT NULL FOREIGN KEY REFERENCES Tbl_Ventas(IdVenta),
    IdProducto INT NULL FOREIGN KEY REFERENCES Tbl_Productos(IdProducto),
    IdServicio INT NULL FOREIGN KEY REFERENCES Tbl_Servicios(IdServicio),
    Cantidad INT NOT NULL,
    PrecioUnitario DECIMAL(10, 2) NOT NULL,
    Subtotal DECIMAL(10, 2) NOT NULL
);
GO

-- Inserción de usuario administrador inicial
INSERT INTO Tbl_Usuarios (Nombre, Usuario, [Password], Rol)
VALUES ('Administrador General', 'admin', '123', 'Admin');
GO

