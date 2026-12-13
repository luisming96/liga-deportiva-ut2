const bcrypt = require('bcryptjs');
const cors = require('cors');
const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const archivoUsuarios = process.env.USUARIOS_JSON_PATH || path.join(__dirname, 'usuarios.json');
const archivoPartidos = process.env.PARTIDOS_JSON_PATH || path.join(__dirname, 'partidos.json');
const carpetaFrontend = path.join(__dirname, '..', 'dist', 'liga-deportiva-ut2-app', 'browser');
const equipos = ['Los Halcones', 'Canasta Java', 'Pívot Python', 'Remate Web'];
const sesiones = new Map();

app.use(cors());
app.use(express.json());
app.use(express.static(carpetaFrontend));

async function leerUsuarios() {
  const datos = await fs.readFile(archivoUsuarios, 'utf8');
  return JSON.parse(datos);
}

async function leerPartidos() {
  const datos = await fs.readFile(archivoPartidos, 'utf8');
  return JSON.parse(datos);
}

async function guardarPartidos(partidos) {
  await fs.writeFile(archivoPartidos, JSON.stringify(partidos, null, 2));
}

function autenticar(req, res, next) {
  const autorizacion = req.get('authorization') || '';
  const token = autorizacion.startsWith('Bearer ') ? autorizacion.slice(7) : '';
  const nombreUsuario = sesiones.get(token);

  if (!nombreUsuario) {
    return res.status(401).json({ mensaje: 'Inicia sesión para continuar.' });
  }

  leerUsuarios()
    .then(usuarios => {
      req.usuario = usuarios.find(elemento => elemento.usuario === nombreUsuario);
      if (!req.usuario) {
        return res.status(401).json({ mensaje: 'La sesión ya no es válida.' });
      }
      req.token = token;
      next();
    })
    .catch(error => {
      console.error('Error al comprobar la sesión:', error.message);
      res.status(500).json({ mensaje: 'No se pudo comprobar la sesión.' });
    });
}

function exigirTipo(...tipos) {
  return (req, res, next) => {
    if (!tipos.includes(req.usuario.tipo)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
    }
    next();
  };
}

function resultadoValido(resultado) {
  return resultado
    && Number.isInteger(resultado.golesLocal)
    && resultado.golesLocal >= 0
    && Number.isInteger(resultado.golesVisitante)
    && resultado.golesVisitante >= 0;
}

function fechaValida(fecha) {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return false;
  }

  const fechaComprobada = new Date(`${fecha}T00:00:00.000Z`);
  return !Number.isNaN(fechaComprobada.getTime())
    && fechaComprobada.toISOString().slice(0, 10) === fecha;
}

function datosPartidoValidos(datos) {
  return datos
    && typeof datos.deporte === 'string'
    && datos.deporte.trim()
    && equipos.includes(datos.equipoLocal)
    && equipos.includes(datos.equipoVisitante)
    && datos.equipoLocal !== datos.equipoVisitante
    && typeof datos.arbitro === 'string'
    && datos.arbitro.trim()
    && fechaValida(datos.fecha)
    && typeof datos.ubicacion === 'string'
    && datos.ubicacion.trim();
}

app.post('/usuarios', async (req, res) => {
  const cuerpo = req.body || {};
  const usuario = typeof cuerpo.usuario === 'string' ? cuerpo.usuario.trim() : '';
  const password = cuerpo.password;
  const equipo = typeof cuerpo.equipo === 'string' ? cuerpo.equipo : '';

  if (!usuario || typeof password !== 'string' || !password || !equipos.includes(equipo)) {
    return res.status(400).json({ mensaje: 'Escribe el usuario, la contraseña y el equipo.' });
  }

  try {
    const usuarios = await leerUsuarios();
    const usuarioExistente = usuarios.find(elemento => elemento.usuario === usuario);

    if (usuarioExistente) {
      return res.status(409).json({ mensaje: 'Ese usuario ya existe.' });
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);
    usuarios.push({ usuario, password: passwordEncriptada, tipo: 'normal', equipo });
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

    const token = crypto.randomBytes(32).toString('hex');
    sesiones.set(token, usuarioEncontrado.usuario);
    return res.json({
      usuario: usuarioEncontrado.usuario,
      tipo: usuarioEncontrado.tipo,
      equipo: usuarioEncontrado.equipo,
      token
    });
  } catch (error) {
    console.error('Error al leer los usuarios:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo iniciar sesión.' });
  }
});

app.post('/cerrar-sesion', autenticar, (req, res) => {
  sesiones.delete(req.token);
  res.status(204).end();
});

app.get('/partidos', autenticar, async (req, res) => {
  try {
    const partidos = await leerPartidos();
    let visibles = partidos;

    if (req.usuario.tipo === 'arbitro') {
      visibles = partidos.filter(partido => partido.arbitro === req.usuario.usuario);
    } else if (req.usuario.tipo !== 'admin') {
      visibles = partidos.filter(partido =>
        partido.equipoLocal === req.usuario.equipo
        || partido.equipoVisitante === req.usuario.equipo
      );
    }

    return res.json(visibles);
  } catch (error) {
    console.error('Error al leer los partidos:', error.message);
    return res.status(500).json({ mensaje: 'No se pudieron cargar los partidos.' });
  }
});

app.post('/partidos', autenticar, exigirTipo('admin'), async (req, res) => {
  const datos = req.body || {};

  if (!datosPartidoValidos(datos)) {
    return res.status(400).json({ mensaje: 'Revisa los datos del partido.' });
  }

  try {
    const usuarios = await leerUsuarios();
    const arbitro = usuarios.find(elemento =>
      elemento.usuario === datos.arbitro && elemento.tipo === 'arbitro'
    );
    if (!arbitro) {
      return res.status(400).json({ mensaje: 'El árbitro debe tener una cuenta con ese rol.' });
    }

    const partidos = await leerPartidos();
    const partido = {
      id: crypto.randomUUID(),
      deporte: datos.deporte.trim(),
      equipoLocal: datos.equipoLocal,
      equipoVisitante: datos.equipoVisitante,
      arbitro: datos.arbitro.trim(),
      fecha: datos.fecha,
      ubicacion: datos.ubicacion.trim(),
      resultadosCapitanes: {},
      resultadoFinal: null,
      estado: 'programado'
    };
    partidos.push(partido);
    await guardarPartidos(partidos);
    return res.status(201).json(partido);
  } catch (error) {
    console.error('Error al crear el partido:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo guardar el partido.' });
  }
});

app.put('/partidos/:id', autenticar, exigirTipo('admin'), async (req, res) => {
  const datos = req.body || {};

  if (!datosPartidoValidos(datos)) {
    return res.status(400).json({ mensaje: 'Revisa los datos del partido.' });
  }

  try {
    const usuarios = await leerUsuarios();
    const arbitro = usuarios.find(elemento =>
      elemento.usuario === datos.arbitro && elemento.tipo === 'arbitro'
    );
    if (!arbitro) {
      return res.status(400).json({ mensaje: 'El árbitro debe tener una cuenta con ese rol.' });
    }

    const partidos = await leerPartidos();
    const partido = partidos.find(elemento => elemento.id === req.params.id);
    if (!partido) {
      return res.status(404).json({ mensaje: 'No se encontró el partido.' });
    }

    const cambiaParticipantesOFecha = partido.equipoLocal !== datos.equipoLocal
      || partido.equipoVisitante !== datos.equipoVisitante
      || partido.fecha !== datos.fecha;
    Object.assign(partido, {
      deporte: datos.deporte.trim(),
      equipoLocal: datos.equipoLocal,
      equipoVisitante: datos.equipoVisitante,
      arbitro: datos.arbitro.trim(),
      fecha: datos.fecha,
      ubicacion: datos.ubicacion.trim()
    });
    if (cambiaParticipantesOFecha) {
      partido.resultadosCapitanes = {};
      partido.resultadoFinal = null;
      partido.estado = 'programado';
    }
    await guardarPartidos(partidos);
    return res.json(partido);
  } catch (error) {
    console.error('Error al modificar el partido:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo modificar el partido.' });
  }
});

app.post('/partidos/:id/resultados', autenticar, exigirTipo('capitan'), async (req, res) => {
  const resultado = req.body || {};
  if (!resultadoValido(resultado)) {
    return res.status(400).json({ mensaje: 'Escribe un resultado válido.' });
  }

  try {
    const partidos = await leerPartidos();
    const partido = partidos.find(elemento => elemento.id === req.params.id);
    if (!partido) {
      return res.status(404).json({ mensaje: 'No se encontró el partido.' });
    }
    if (![partido.equipoLocal, partido.equipoVisitante].includes(req.usuario.equipo)) {
      return res.status(403).json({ mensaje: 'Solo el capitán de uno de los equipos puede informar el resultado.' });
    }
    if (new Date(`${partido.fecha}T23:59:59`) >= new Date()) {
      return res.status(400).json({ mensaje: 'El resultado se puede enviar después de la fecha del partido.' });
    }
    if (partido.estado === 'confirmado') {
      return res.status(400).json({ mensaje: 'El resultado ya está confirmado.' });
    }

    partido.resultadosCapitanes[req.usuario.equipo] = {
      golesLocal: resultado.golesLocal,
      golesVisitante: resultado.golesVisitante
    };
    const equiposConResultado = [partido.equipoLocal, partido.equipoVisitante];
    const [resultadoLocal, resultadoVisitante] = equiposConResultado
      .map(equipo => partido.resultadosCapitanes[equipo]);

    if (!resultadoLocal || !resultadoVisitante) {
      partido.estado = 'pendiente';
    } else if (
      resultadoLocal.golesLocal === resultadoVisitante.golesLocal
      && resultadoLocal.golesVisitante === resultadoVisitante.golesVisitante
    ) {
      partido.resultadoFinal = resultadoLocal;
      partido.estado = 'confirmado';
    } else {
      partido.estado = 'revision';
    }

    await guardarPartidos(partidos);
    return res.json(partido);
  } catch (error) {
    console.error('Error al guardar el resultado:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo guardar el resultado.' });
  }
});

app.put('/partidos/:id/revisar', autenticar, exigirTipo('admin'), async (req, res) => {
  const resultado = req.body || {};
  if (!resultadoValido(resultado)) {
    return res.status(400).json({ mensaje: 'Escribe un resultado válido para confirmar.' });
  }

  try {
    const partidos = await leerPartidos();
    const partido = partidos.find(elemento => elemento.id === req.params.id);
    if (!partido) {
      return res.status(404).json({ mensaje: 'No se encontró el partido.' });
    }
    if (partido.estado !== 'revision') {
      return res.status(400).json({ mensaje: 'El partido no está pendiente de revisión.' });
    }

    partido.resultadoFinal = {
      golesLocal: resultado.golesLocal,
      golesVisitante: resultado.golesVisitante
    };
    partido.estado = 'confirmado';
    await guardarPartidos(partidos);
    return res.json(partido);
  } catch (error) {
    console.error('Error al confirmar el resultado:', error.message);
    return res.status(500).json({ mensaje: 'No se pudo confirmar el resultado.' });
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
