const db = require('../config/db');

class CrudController {
    async obtenerTodos(tabla) {
        try {
            const [resultados] = await db.query(`SELECT * FROM ${tabla}`);
            return resultados;
        } catch (error) {
            throw error;
        }
    }

    async obtenerUno(tabla, idCampo, id) {
        try {
            const [resultado] = await db.query(`SELECT * FROM ?? WHERE ?? = ?`, [tabla, idCampo, id]);
            return resultado[0];
        } catch (error) {
            throw error;
        }
    }

    async crear(tabla, data) {
        try {
            const [resultado] = await db.query(`INSERT INTO ?? SET ?`, [tabla, data]);
            return { ...data, id: resultado.insertId };
        } catch (error) {
            throw error;
        }
    }

    async actualizar(tabla, idCampo, id, data) {
        try {
            console.log('CRUD actualizar - tabla:', tabla);
            console.log('CRUD actualizar - idCampo:', idCampo);
            console.log('CRUD actualizar - id:', id);
            console.log('CRUD actualizar - data:', data);
            
            const [resultado] = await db.query(`UPDATE ?? SET ? WHERE ?? = ?`, [tabla, data, idCampo, id]);
            console.log('CRUD actualizar - resultado:', resultado);
            
            if (resultado.affectedRows === 0) {
                throw new Error('Registro no encontrado');
            }
            return await this.obtenerUno(tabla, idCampo, id);
        } catch (error) {
            console.error('CRUD actualizar - error:', error);
            throw error;
        }
    }

    async eliminar(tabla, idCampo, id) {
        try {
            const [resultado] = await db.query(`DELETE FROM ?? WHERE ?? = ?`, [tabla, idCampo, id]);
            if (resultado.affectedRows === 0) {
                throw new Error('Registro no encontrado');
            }
            return { mensaje: 'Registro eliminado correctamente' };
        } catch (error) {
            throw error;
        }
    }

    async obtenerVentasConDetalles() {
        try {
            const [resultados] = await db.query(`
                SELECT 
                    v.id_venta,
                    v.precio_productos,
                    v.cantidad_productos,
                    v.metodo_pago,
                    v.fecha_venta,
                    v.id_usuario,
                    dv.id_detalle_venta,
                    dv.precio_unitario,
                    p.id_producto,
                    p.nombre AS nombre_producto
                FROM ventas v
                INNER JOIN detalles_venta dv ON v.id_venta = dv.id_venta
                INNER JOIN productos p ON dv.id_producto = p.id_producto
            `);
            return resultados;
        } catch (error) {
            throw error;
        }
    }

    async obtenerDetallesVenta() {
        try {
            const [resultados] = await db.query(`SELECT * FROM detalles_venta`);
            return resultados;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = CrudController;
