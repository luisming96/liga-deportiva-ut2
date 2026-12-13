const bcrypt = require('bcryptjs');
const cors = require('cors');
const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const archivoUsuarios = path.join(__dirname, 'usuarios.json');
const carpetaFrontend = path.join(__dirname, '..', 'dist', 'liga-deportiva-ut2-app', 'browser');

app.use(cors());
app.use(express.json());
app.use(express.static(carpetaFrontend));

async function leerUsuarios() {
  const datos = await fs.readFile(archivoUsuarios, 'utf8');
  return JSON.parse(datos);
}

app.post('/usuarios', async (req, res) => {
  const cuerpo = req.body || {};
  const usuario = typeof cuerpo.usuario === 'string' ? cuerpo.usuario.trim() : '';
  const password = cuerpo.password;

  if (!usuario || typeof password !== 'string' || !password) {
    return res.status(400).json({ mensaje: 'Escribe el usuario y la contraseña.' });
  }

  try {
    const usuarios = await leerUsuarios();
    const usuarioExistente = usuarios.find(elemento => elemento.usuario === usuario);

    if (usuarioExistente) {
      return res.status(409).json({ mensaje: 'Ese usuario ya existe.' });
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);
    usuarios.push({ usuario, password: passwordEncriptada, tipo: 'normal' });
    await fs.writeFile(archivoUsuarios, JSON.stringify(usuarios, null, 2));

    return res.status(201).json({ mensaje: 'Usuario registrado.' });
  } catch (error) {
    console.error('Error al guardar el usuario:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo registrar el usuario.' });
  }
});

app.get('/usuarios', async (req, res) => {
  const usuario = typeof req.query.usuario === 'string' ? req.query.usuario.trim() : '';
  const password = req.get('x-password');

  if (!usuario || !password) {
    return res.status(400).json({ mensaje: 'Faltan el usuario o la contraseña.' });
  }

  try {
    const usuarios = await leerUsuarios();
    const usuarioEncontrado = usuarios.find(elemento => elemento.usuario === usuario);

    if (!usuarioEncontrado || !(await bcrypt.compare(password, usuarioEncontrado.password))) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos.' });
    }

    return res.json({
      usuario: usuarioEncontrado.usuario,
      tipo: usuarioEncontrado.tipo
    });
  } catch (error) {
    console.error('Error al leer los usuarios:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo iniciar sesión.' });
  }
});

app.get(/.*/, (req, res, next) => {
  res.sendFile(path.join(carpetaFrontend, 'index.html'), error => {
    if (error) {
      next(error);
    }
  });
});

const puerto = process.env.PORT || 3000;

app.listen(puerto, () => {
  console.log(`Servidor escuchando en el puerto ${puerto}.`);
});
