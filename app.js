
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const PORT = 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use(express.static('public'));

// Config MySQL (XAMPP)
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'aqui_va_el_nombre_de_tu_base_de_datos',
};

// READ
app.get('/api/usuarios', async (req, res) => {
  try {
    const conn = await mysql.createConnection(dbConfig);
    const [rows] = await conn.execute(
      'SELECT id, nombre, correo, celular FROM usuarios ORDER BY id DESC'
    );
    await conn.end();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// CREATE
app.post('/api/usuarios', async (req, res) => {
  try {
    const { nombre, correo, celular } = req.body;

    if (!nombre || !correo || !celular) {
      return res.status(400).json({ error: 'Faltan datos' });
    }

    const conn = await mysql.createConnection(dbConfig);
    const [result] = await conn.execute(
      'INSERT INTO usuarios (nombre, correo, celular) VALUES (?, ?, ?)',
      [nombre.trim(), correo.trim(), celular.trim()]
    );
    await conn.end();

    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// UPDATE
app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, celular } = req.body;

    if (!nombre || !correo || !celular) {
      return res.status(400).json({ error: 'Faltan datos' });
    }

    const conn = await mysql.createConnection(dbConfig);
    const [result] = await conn.execute(
      'UPDATE usuarios SET nombre = ?, correo = ?, celular = ? WHERE id = ?',
      [nombre.trim(), correo.trim(), celular.trim(), id]
    );
    await conn.end();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// DELETE
app.delete('/api/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const conn = await mysql.createConnection(dbConfig);
    const [result] = await conn.execute('DELETE FROM usuarios WHERE id = ?', [id]);
    await conn.end();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
});

// Servidor + abrir navegador (como tu práctica)
app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log('Servidor corriendo en ' + url);
  abrirNavegador(url);
});

// Función para abrir el navegador (open es ESM-only)
async function abrirNavegador(url) {
  try {
    const open = (await import('open')).default;
    await open(url);
  } catch (err) {
    console.error('No se pudo abrir el navegador:', err.message);
  }
}