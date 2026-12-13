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
`http://localhost:3000`. Angular reenvía las peticiones a `/usuarios` a la API local.

## Usuarios

La API guarda los usuarios en `server/usuarios.json`. El registro crea usuarios de tipo
`normal` y guarda la contraseña cifrada. El inicio de sesión consulta el usuario y el tipo,
guarda los datos de sesión en `sessionStorage` y abre el panel correspondiente. Las rutas de
los paneles comprueban que coincida el tipo de la sesión.

La API ofrece:

- `POST /usuarios` para registrar un usuario.
- `GET /usuarios?usuario=...` para iniciar sesión, enviando la contraseña en la cabecera
  `x-password`.

## Despliegue en Render

Configura un servicio web desde la raíz del repositorio con estos comandos:

```text
Build command: npm install && npm run build && npm --prefix server install
Start command: npm --prefix server start
```

El servidor usa el puerto indicado por Render y sirve tanto la API como la versión compilada
de Angular. No necesita MongoDB; los usuarios se guardan en el archivo JSON.

Las capturas de las páginas están en `documentacion/capturas`.
