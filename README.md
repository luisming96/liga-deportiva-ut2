# Liga Deportiva - UT2

Este es el proyecto de la segunda unidad de Framework. La web sirve para ver los equipos y
jugadores de la liga. También tiene registro, inicio de sesión y un panel distinto según el
tipo de usuario.

## Para ejecutarlo

En una terminal, desde la carpeta principal:

```powershell
npm install
npm start
```

En otra terminal, inicia el servidor:

```powershell
cd server
npm install
npm start
```

La web se abre en `http://localhost:4200` y el servidor en `http://localhost:3000`. El proxy de
Angular envía al servidor las peticiones de registro, partidos y cierre de sesión.

## Usuarios y partidos

Los usuarios se guardan en `server/usuarios.json` y los partidos en `server/partidos.json`.
Al registrarse hay que elegir un equipo. Las cuentas nuevas tienen el tipo `normal` y la
contraseña se guarda cifrada.

Para probar los otros paneles en local, registra una cuenta y cambia su campo `tipo` en
`usuarios.json` por `admin`, `capitan` o `arbitro`. En el caso de un capitán, deja también el
equipo que le corresponde. Después, vuelve a iniciar sesión con esa cuenta. El formulario no
permite que alguien se registre directamente como administrador.

El administrador puede crear y modificar partidos. Los árbitros ven los que tienen asignados y
los usuarios y capitanes ven los de su equipo. Después del partido, los capitanes envían el
resultado. Si los dos resultados son distintos, el administrador lo revisa.

Para ejecutar las pruebas del servidor:

```powershell
npm --prefix server test
```

## Render

La web está publicada en <https://liga-deportiva-ut2-tcxq.onrender.com/>.

En Render se usan estos comandos:

```text
Build: npm install && npm run build && npm --prefix server install
Start: npm --prefix server start
```

No he configurado MongoDB: los datos se guardan en los JSON, tal como se permitió para la
práctica. En el servicio gratuito de Render los archivos pueden perderse al reiniciar o volver
a desplegar la aplicación.
