const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { after, before, test } = require('node:test');
const bcrypt = require('bcryptjs');

const password = 'temporary-test-pass';
let servidor;
let carpetaTemporal;
let apiUrl;

async function buscarPuertoDisponible() {
  const comprobador = net.createServer();
  await new Promise(resolve => comprobador.listen(0, '127.0.0.1', resolve));
  const { port } = comprobador.address();
  await new Promise(resolve => comprobador.close(resolve));
  return port;
}

async function iniciarSesion(usuario) {
  const respuesta = await fetch(`${apiUrl}/usuarios?usuario=${usuario}`, {
    headers: { 'x-password': password }
  });
  assert.equal(respuesta.status, 200);
  return respuesta.json();
}

async function solicitar(ruta, token, metodo = 'GET', datos) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (datos) {
    headers['Content-Type'] = 'application/json';
  }
  const respuesta = await fetch(`${apiUrl}${ruta}`, {
    method: metodo,
    headers,
    body: datos ? JSON.stringify(datos) : undefined
  });
  const cuerpo = respuesta.status === 204 ? null : await respuesta.json();
  return { status: respuesta.status, cuerpo };
}

before(async () => {
  carpetaTemporal = await fs.mkdtemp(path.join(os.tmpdir(), 'liga-api-test-'));
  const archivoUsuarios = path.join(carpetaTemporal, 'usuarios.json');
  const archivoPartidos = path.join(carpetaTemporal, 'partidos.json');
  const passwordEncriptada = bcrypt.hashSync(password, 10);
  const usuarios = [
    { usuario: 'admin-test', password: passwordEncriptada, tipo: 'admin' },
    { usuario: 'capitan-local-test', password: passwordEncriptada, tipo: 'capitan', equipo: 'Los Halcones' },
    { usuario: 'capitan-visitante-test', password: passwordEncriptada, tipo: 'capitan', equipo: 'Canasta Java' },
    { usuario: 'capitan-remate-test', password: passwordEncriptada, tipo: 'capitan', equipo: 'Remate Web' },
    { usuario: 'arbitro-test', password: passwordEncriptada, tipo: 'arbitro' },
    { usuario: 'arbitro-otro-test', password: passwordEncriptada, tipo: 'arbitro' },
    { usuario: 'usuario-test', password: passwordEncriptada, tipo: 'normal', equipo: 'Los Halcones' }
  ];
  await fs.writeFile(archivoUsuarios, JSON.stringify(usuarios));
  await fs.writeFile(archivoPartidos, '[]');

  const puerto = await buscarPuertoDisponible();
  apiUrl = `http://127.0.0.1:${puerto}`;
  servidor = spawn(process.execPath, ['server.js'], {
    cwd: __dirname,
    env: {
      ...process.env,
      PORT: String(puerto),
      USUARIOS_JSON_PATH: archivoUsuarios,
      PARTIDOS_JSON_PATH: archivoPartidos
    },
    stdio: 'ignore'
  });

  const limite = Date.now() + 10000;
  while (Date.now() < limite) {
    if (servidor.exitCode !== null) {
      throw new Error('El servidor de pruebas se cerró antes de iniciar.');
    }
    try {
      await iniciarSesion('admin-test');
      return;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  throw new Error('El servidor de pruebas no respondió.');
});

after(async () => {
  if (servidor && servidor.exitCode === null) {
    servidor.kill();
  }
  if (carpetaTemporal) {
    await fs.rm(carpetaTemporal, { recursive: true, force: true });
  }
});

test('aplica permisos por rol y confirma o deriva los resultados de partidos', async () => {
  const admin = await iniciarSesion('admin-test');
  const capitanLocal = await iniciarSesion('capitan-local-test');
  const capitanVisitante = await iniciarSesion('capitan-visitante-test');
  const capitanRemate = await iniciarSesion('capitan-remate-test');
  const arbitro = await iniciarSesion('arbitro-test');
  const arbitroOtro = await iniciarSesion('arbitro-otro-test');
  const usuario = await iniciarSesion('usuario-test');
  const fechaAnterior = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const partidoLocal = {
    deporte: 'futbol',
    equipoLocal: 'Los Halcones',
    equipoVisitante: 'Canasta Java',
    arbitro: 'arbitro-test',
    fecha: fechaAnterior,
    ubicacion: 'Pista 1'
  };
  const partidoVisitante = {
    deporte: 'baloncesto',
    equipoLocal: 'Canasta Java',
    equipoVisitante: 'Remate Web',
    arbitro: 'arbitro-otro-test',
    fecha: fechaAnterior,
    ubicacion: 'Pista 2'
  };

  const fechaInvalida = await solicitar('/partidos', admin.token, 'POST', {
    ...partidoLocal,
    fecha: '2026-02-31'
  });
  assert.equal(fechaInvalida.status, 400);

  const creado = await solicitar('/partidos', admin.token, 'POST', partidoLocal);
  assert.equal(creado.status, 201);
  const segundo = await solicitar('/partidos', admin.token, 'POST', partidoVisitante);
  assert.equal(segundo.status, 201);

  await solicitar(`/partidos/${creado.cuerpo.id}/resultados`, capitanLocal.token, 'POST', {
    golesLocal: 2,
    golesVisitante: 1
  });
  const fechaReprogramada = new Date(Date.now() - 172800000).toISOString().slice(0, 10);
  const editado = await solicitar(`/partidos/${creado.cuerpo.id}`, admin.token, 'PUT', {
    ...partidoLocal,
    fecha: fechaReprogramada,
    ubicacion: 'Pista actualizada'
  });
  assert.equal(editado.cuerpo.estado, 'programado');
  assert.deepEqual(editado.cuerpo.resultadosCapitanes, {});

  const partidosUsuario = await solicitar('/partidos', usuario.token);
  assert.deepEqual(partidosUsuario.cuerpo.map(partido => partido.id), [creado.cuerpo.id]);
  const partidosArbitro = await solicitar('/partidos', arbitro.token);
  assert.deepEqual(partidosArbitro.cuerpo.map(partido => partido.id), [creado.cuerpo.id]);
  const partidosOtroArbitro = await solicitar('/partidos', arbitroOtro.token);
  assert.deepEqual(partidosOtroArbitro.cuerpo.map(partido => partido.id), [segundo.cuerpo.id]);

  const noPermitido = await solicitar('/partidos', usuario.token, 'POST', partidoLocal);
  assert.equal(noPermitido.status, 403);

  await solicitar(`/partidos/${creado.cuerpo.id}/resultados`, capitanLocal.token, 'POST', {
    golesLocal: 2,
    golesVisitante: 1
  });
  const confirmado = await solicitar(
    `/partidos/${creado.cuerpo.id}/resultados`,
    capitanVisitante.token,
    'POST',
    { golesLocal: 2, golesVisitante: 1 }
  );
  assert.equal(confirmado.cuerpo.estado, 'confirmado');

  await solicitar(`/partidos/${segundo.cuerpo.id}/resultados`, capitanVisitante.token, 'POST', {
    golesLocal: 1,
    golesVisitante: 0
  });
  const discrepante = await solicitar(
    `/partidos/${segundo.cuerpo.id}/resultados`,
    capitanRemate.token,
    'POST',
    { golesLocal: 1, golesVisitante: 2 }
  );
  assert.equal(discrepante.cuerpo.estado, 'revision');

  const revisado = await solicitar(
    `/partidos/${segundo.cuerpo.id}/revisar`,
    admin.token,
    'PUT',
    { golesLocal: 2, golesVisitante: 1 }
  );
  assert.equal(revisado.cuerpo.estado, 'confirmado');
  assert.deepEqual(revisado.cuerpo.resultadoFinal, { golesLocal: 2, golesVisitante: 1 });
});
