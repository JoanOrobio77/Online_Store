const express = require('express');
const router = express.Router();
const CrudController = require('../controllers/crud.controller');
const upload = require('../middlewares/uploads');

// Instanciamos el controlador
const crud = new CrudController();

// Tabla y campo que usaremos para este CRUD
const tabla = 'productos';
const idCampo = 'id_producto';

// Obtener todas las personas
router.get('/', async (req, res) => {
    try {
        const productos = await crud.obtenerTodos(tabla);
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener una persona por su ID
router.get('/:id', async (req, res) => {
    try {
        const producto = await crud.obtenerUno(tabla, idCampo, req.params.id);
        res.json(producto);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear una nueva persona
router.post('/', upload.single('imagen'), async (req, res) => {
    try {
        const productData = {
            nombre: req.body.nombre,
            descripcion: req.body.descripcion,
            categoria: req.body.categoria,
            precio: req.body.precio,
            entradas: req.body.entradas || 0,
            salidas: req.body.salidas || 0
        };
        
        // Si hay imagen, convertirla a buffer
        if (req.file) {
            productData.imagen = req.file.buffer;
        }
        
        const nuevaProducto = await crud.crear(tabla, productData);
        res.status(201).json(nuevaProducto);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Actualizar una persona (con imagen - multipart form data)
router.put('/:id', upload.single('imagen'), async (req, res) => {
    try {
        console.log('PUT request body:', req.body);
        console.log('PUT request file:', req.file);
        
        const productData = {};
        
        // Only include fields that are provided
        if (req.body.nombre !== undefined) productData.nombre = req.body.nombre;
        if (req.body.descripcion !== undefined) productData.descripcion = req.body.descripcion;
        if (req.body.categoria !== undefined) productData.categoria = req.body.categoria;
        if (req.body.precio !== undefined) productData.precio = req.body.precio;
        if (req.body.entradas !== undefined) productData.entradas = req.body.entradas;
        if (req.body.salidas !== undefined) productData.salidas = req.body.salidas;
        
        // Si hay imagen, convertirla a buffer
        if (req.file) {
            productData.imagen = req.file.buffer;
        }
        
        console.log('Product data to update:', productData);
        
        const productoActualizada = await crud.actualizar(tabla, idCampo, req.params.id, productData);
        res.json(productoActualizada);
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Actualizar una persona (JSON data - sin imagen)
router.put('/:id/json', async (req, res) => {
    try {
        console.log('PUT JSON request body:', req.body);
        
        const productData = {};
        
        // Only include fields that are provided
        if (req.body.nombre !== undefined) productData.nombre = req.body.nombre;
        if (req.body.descripcion !== undefined) productData.descripcion = req.body.descripcion;
        if (req.body.categoria !== undefined) productData.categoria = req.body.categoria;
        if (req.body.precio !== undefined) productData.precio = req.body.precio;
        if (req.body.entradas !== undefined) productData.entradas = req.body.entradas;
        if (req.body.salidas !== undefined) productData.salidas = req.body.salidas;
        
        console.log('Product data to update (JSON):', productData);
        
        const productoActualizada = await crud.actualizar(tabla, idCampo, req.params.id, productData);
        res.json(productoActualizada);
    } catch (error) {
        console.error('Error updating product (JSON):', error);
        res.status(500).json({ error: error.message });
    }
});

// Actualizar stock (para checkout)
router.patch('/:id/stock', async (req, res) => {
    try {
        const { salidas } = req.body;
        const productData = { salidas: parseInt(salidas) || 0 };
        
        const productoActualizada = await crud.actualizar(tabla, idCampo, req.params.id, productData);
        res.json(productoActualizada);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Eliminar una persona
router.delete('/:id', async (req, res) => {
    try {
        const resultado = await crud.eliminar(tabla, idCampo, req.params.id);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
