// Archivo: index.js (o server.js)

require('dotenv').config();
const express = require('express');
const db = require('./db'); // Importa el pool de conexiones de la base de datos
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;




app.use(cors({
  origin: '*', // puedes restringirlo más adelante
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// Middleware para parsear JSON en las solicitudes POST y PUT
app.use(express.json());











app.get('/', (req, res) => {
    // Si acceden a la URL base, dales un mensaje de bienvenida y las instrucciones.
    res.send({
        status: 'API en vivo',
        message: 'Accede a la ruta /api/products para ver los recursos.',
        docs_url: 'https://mi-api-express-mysql.onrender.com/api/products'
    });
});


// ----------------------------------------------------
// 1. GET /api/products - Ver todos los productos
// ----------------------------------------------------
app.get('/api/products', async (req, res) => {
    try {
        const query = 'SELECT * FROM products';
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ error: 'Error al obtener productos.' });
    }
});

// ----------------------------------------------------
// 2. GET /api/products/:id - Ver un producto específico
// ----------------------------------------------------
app.get('/api/products/:id', async (req, res) => {
    try {
        const productId = req.params.id;
        const query = 'SELECT * FROM products WHERE id = ?';
        const [rows] = await db.query(query, [productId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado.' });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error('Error al obtener producto por ID:', error);
        res.status(500).json({ error: 'Error al obtener el producto.' });
    }
});

// ----------------------------------------------------
// 3. POST /api/products - Crear un nuevo producto
// ----------------------------------------------------
app.post('/api/products', async (req, res) => {
  try {
    let { name, description, price, stock, image_url } = req.body;

    if (!name || price === undefined || price === '') {
      return res.status(400).json({ error: 'El nombre y el precio son obligatorios.' });
    }

    // Asegurar tipos
    price = parseFloat(price) || 0;
    stock = parseInt(stock) || 0;

    const query = 'INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.query(query, [name, description || '', price, stock, image_url || '']);

    res.status(201).json({
      message: '✅ Producto creado exitosamente',
      id: result.insertId,
      product: { name, description, price, stock, image_url }
    });
  } catch (error) {
    console.error('❌ Error al crear producto:', error);
    res.status(500).json({ error: 'Error al crear el producto en el servidor.' });
  }
});


// ----------------------------------------------------
// 4. PUT /api/products/:id - Actualizar un producto
// ----------------------------------------------------
app.put('/api/products/:id', async (req, res) => {
    try {
        const productId = req.params.id;
        const { name, description, price, stock, image_url } = req.body;
        
        const query = 'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE id = ?';
        const [result] = await db.query(query, [name, description, price, stock, image_url, productId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para actualizar.' });
        }

        res.status(200).json({ 
            message: 'Producto actualizado exitosamente.',
            updatedId: productId
        });
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({ error: 'Error al actualizar el producto.' });
    }
});

// ----------------------------------------------------
// 5. DELETE /api/products/:id - Eliminar un producto
// ----------------------------------------------------
app.delete('/api/products/:id', async (req, res) => {
    try {
        const productId = req.params.id;
        const query = 'DELETE FROM products WHERE id = ?';
        const [result] = await db.query(query, [productId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para eliminar.' });
        }

        res.status(200).json({ 
            message: 'Producto eliminado exitosamente.',
            deletedId: productId
        });
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ error: 'Error al eliminar el producto.' });
    }
});
// ----------------------------------------------------

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor Express escuchando en http://localhost:${PORT}`);
});