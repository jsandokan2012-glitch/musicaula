# MúsicAula

Aplicación web de música con juegos, teoría y evaluación por niveles, de **Inicial 2 a 3.º BGU** (sistema educativo ecuatoriano). Funciona en celulares Android y computadoras, y se puede instalar como app desde el navegador.

## Qué hace

- **Estudiantes**: entran desde su propio dispositivo con el **código de la clase** y su **PIN de 4 números**. Juegan los juegos de su grado y sus notas llegan solas al docente.
- **Docentes** (entran con Google): crean paralelos A–F por grado (hasta 30 estudiantes cada uno), generan los PIN, ajustan la **planificación por unidades** del grado y revisan las calificaciones por unidad.
- **Coordinación** (entra con Google): ve el avance, el promedio y la distribución DAR/AAR/PAAR/NAAR (o A/EP/I en Inicial y 1.º EGB) de todos los paralelos, sin poder modificar nada.
- **Administrador**: aprueba a docentes y coordinadores.
- Herramientas: metrónomo, ritmos del Ecuador (pasillo, sanjuanito, albazo), ritmos clásicos (vals, marcha, habanera) y cancionero de dominio público.

## Puesta en marcha (una sola vez)

1. **Reglas de seguridad**: en la consola de Firebase, abre *Firestore Database → Reglas*, borra lo que haya, pega el contenido de [`firestore.rules`](firestore.rules) y pulsa **Publicar**.
2. **Dominio autorizado**: en *Authentication → Configuración → Dominios autorizados*, agrega `jsandokan2012-glitch.github.io`.
3. **GitHub Pages**: en el repositorio, *Settings → Pages → Source*: **GitHub Actions**. Cada cambio en `main` se publica solo en `https://jsandokan2012-glitch.github.io/musicaula/`.
4. **Hacerte administrador**: abre la app, entra con Google. Verás "Tu cuenta espera aprobación" y un código (tu UID). En Firestore pulsa *Iniciar colección*, nombre `admins`, ID del documento = ese código, sin campos (o un campo cualquiera). Vuelve a la app y pulsa "Ya me aprobaron".

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página de la app |
| `js/motor.js` | Currículo, sonido (Tone.js), pentagramas (VexFlow) y juegos |
| `js/app.js` | Cuentas, datos en Firestore y pantallas |
| `js/firebase-config.js` | Configuración pública del proyecto Firebase |
| `firestore.rules` | Quién puede leer y escribir cada dato |
| `sw.js`, `manifest.webmanifest`, `icons/` | App instalable y apertura sin conexión |
| `lib/` | Librerías de código abierto incluidas en el repositorio |
| `tests/` | Pruebas de las reglas con el emulador de Firebase |

## Datos en Firestore

`usuarios/{uid}` (rol), `admins/{uid}`, `cursos/{grado-paralelo}`, `estudiantes/{id}` (con PIN), `claves/{CODIGO-PIN}` (acceso de estudiantes, solo lectura por ID exacto), `vinculos/{uid anónimo}`, `resultados/{estudianteId}`, `planes/{grado}`.

## Probar en local

```bash
python3 -m http.server 8000          # abre http://localhost:8000
cd tests && npm install && npm test  # reglas de seguridad (requiere Java)
```

Con `?emu=1` en la dirección, la app usa los emuladores de Firebase en lugar del proyecto real.

## Licencias de terceros

Tone.js (MIT), VexFlow (MIT), Firebase JS SDK (Apache 2.0). Ver `lib/LICENSE-*`. Las canciones del cancionero son de dominio público.
