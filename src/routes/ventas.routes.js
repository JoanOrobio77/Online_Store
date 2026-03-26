const express = require('express');
const router = express.Router();
const CrudController = require('../controllers/crud.controller');

// Instanciamos el controlador
const crud = new CrudController();

// Tabla y campo que usaremos para este CRUD
const tabla = 'ventas';
const idCampo = 'id_venta';

// Obtener todas los datos venta
router.get('/', async (req, res) => {
    try {
        const venta = await crud.obtenerTodos(tabla);
        res.json(venta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener una venta por su ID
router.get('/:id', async (req, res) => {
    try {
        const venta = await crud.obtenerUno(tabla, idCampo, req.params.id);
        res.json(venta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear una nueva venta
router.post('/', async (req, res) => {
    try {
        const nuevaVenta = await crud.crear(tabla, req.body);
        res.status(201).json(nuevaVenta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Actualizar una venta
router.put('/:id', async (req, res) => {
    try {
        const ventaActualizada = await crud.actualizar(tabla, idCampo, req.params.id, req.body);
        res.json(ventaActualizada);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Eliminar un detalle_venta
router.delete('/:id', async (req, res) => {
    try {
        const resultado = await crud.eliminar(tabla, idCampo, req.params.id);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener detalles de ventas
router.get('/ventas-detalles', async (req, res) => {
    try {
        const detallesVenta = await crud.obtenerVentasConDetalles();
        res.json(detallesVenta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
