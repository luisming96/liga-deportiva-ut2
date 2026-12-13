# Liga Deportiva - Proyecto UT2

Proyecto Angular y Bootstrap 5 para la segunda unidad de Framework. Incluye las páginas de
inicio, equipos, jugadores, registro, inicio de sesión y panel de usuario.

## Ejecución local

En una terminal, inicia Angular:

```powershell
npm install
npm start
```

En otra terminal, inicia la API:

```powershell
cd server
npm install
npm start
```

La aplicación estará disponible en `http://localhost:4200` y la API en
`http://localhost:3000`. Angular reenvía las peticiones de usuarios, partidos y cierre de
sesión a la API local. Para validar los permisos y el flujo de resultados, ejecuta
`npm --prefix server test`.

## Usuarios

La API guarda los usuarios en `server/usuarios.json`. El registro crea usuarios de tipo
`normal`, guarda la contraseña cifrada y permite seleccionar el equipo. Para probar los otros
roles localmente, registra cada cuenta y cambia su campo `tipo` en ese archivo a `admin`,
`capitan` o `arbitro`; el equipo del capitán se elige durante el registro. Después, inicia
sesión de nuevo con esa cuenta.

La API ofrece:

- `POST /usuarios` para registrar un usuario.
- `GET /usuarios?usuario=...` para iniciar sesión, enviando la contraseña en la cabecera
  `x-password`.
- `GET /partidos` para consultar los partidos visibles para el rol autenticado.
- `POST /partidos` y `PUT /partidos/:id` para que el administrador cree o modifique partidos.
- `POST /partidos/:id/resultados` para que cada capitán informe el resultado tras la fecha.
- `PUT /partidos/:id/revisar` para que el administrador confirme un resultado discrepante.

Los partidos se guardan en `server/partidos.json`. Los capitanes de ambos equipos informan el
resultado: si coincide, queda confirmado; si no, queda pendiente de revisión administrativa.
Los árbitros solo ven sus partidos y los usuarios/capitanes ven los de su equipo. La API
comprueba el rol y usa un token de sesión para estas operaciones.

## Despliegue en Render

Configura un servicio web desde la raíz del repositorio con estos comandos:

```text
Build command: npm install && npm run build && npm --prefix server install
Start command: npm --prefix server start
```

El servidor usa el puerto indicado por Render y sirve tanto la API como la versión compilada
de Angular. No necesita MongoDB; los usuarios y partidos se guardan en archivos JSON locales.

Las capturas de las páginas están en `documentacion/capturas`.
