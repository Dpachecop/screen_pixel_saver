# Pixeluna

[**Abrir el salvapantallas**](https://pixeluna.vercel.app)

Doce escenas animadas de pixel art para disfrutar en silencio desde el navegador. Pulsa **Iniciar** para ver la portada o elige una miniatura. Los controles se ocultan solos y vuelven cuando mueves el ratón o tocas la pantalla.

## Qué puedes ver

| Ambiente | Escenas |
| --- | --- |
| Colombia | Valle de Cocora, Atardecer en Cartagena, Mar de siete colores (San Andrés) y Chiva de paseo |
| Paisajes | Lago Sakura, Noche de fogata, Tren de otoño y Aurora boreal |
| Personajes y rincones | Gato espacial, El rey del estanque, Gigante azul y Lluvia de neón |

Pulsa el corazón para guardar una escena. Si entras desde una miniatura, las flechas recorren solo el filtro activo. Así puedes iniciar una sesión con tus favoritas o con escenas de Colombia. **Aleatorio** elige una del filtro actual y recurre al catálogo completo si la lista está vacía.

En **Ajustes** puedes mostrar el reloj, cambiar la velocidad, desactivar las animaciones de la galería o elegir cada cuánto cambia la escena. La rotación está desactivada por defecto. El navegador guarda las preferencias y los favoritos en este dispositivo mediante `localStorage`.

### Controles del reproductor

| Acción | Teclado | Pantalla táctil |
| --- | --- | --- |
| Cambiar de escena | ← / → | Desliza en horizontal o toca las flechas |
| Pausar o reanudar | Espacio sobre el fondo | Toca el botón central |
| Alternar pantalla completa | F | Toca el icono de las esquinas, si está disponible |
| Volver a la galería | Esc o botón de regreso | Toca la flecha superior izquierda |

El salvapantallas se inicia manualmente dentro de la pestaña. El navegador puede reservar la primera pulsación de Esc para salir de pantalla completa. Si no admite la API de pantalla completa, el reproductor ocupa la ventana. La opción de mantener la pantalla activa requiere un navegador compatible con Screen Wake Lock, una conexión segura y permiso del sistema.

## Desarrollo local

Usa **Node.js 24** y npm. La aplicación funciona sin claves, base de datos ni servicios externos. Las fuentes se sirven desde el propio sitio.

```sh
npm ci
npm run dev
```

Abre la dirección que muestra Vite. Para probar en un teléfono de la misma red de confianza, ejecuta `npm run dev -- --host 0.0.0.0` y abre la dirección de red que indique Vite. Usa la versión HTTPS de producción para comprobar el bloqueo de pantalla.

### Pruebas y compilación

```sh
npm test
npm run build
npm run test:e2e
```

Las pruebas de Node comprueban el catálogo, los filtros y las preferencias. Playwright sirve el contenido compilado de `dist/` en el puerto 4173 y prueba Chromium en escritorio y con emulación táctil. Verifica el movimiento real de cada escena, la pausa, los favoritos, la navegación con teclado y la preferencia de movimiento reducido.

Si falta el navegador, ejecuta `npx playwright install chromium`. En Linux se detecta `/usr/bin/chromium` si existe. Puedes indicar otro ejecutable mediante `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

## Cómo está organizado

| Ruta | Responsabilidad |
| --- | --- |
| `src/domain/gallery.js` | Catálogo, filtros, rotación y validación de preferencias. No depende del navegador. |
| `src/scenes/` | Dibujos originales y animaciones en JavaScript con Canvas 2D. |
| `src/platform/` | Persistencia, visibilidad, tiempo y renderizado. |
| `src/ui/` | Iconos, controles, gestos, reloj y pantalla completa. |
| `src/main.js` | Conecta el catálogo, las vistas y los ajustes. |
| `tests/` | Pruebas unitarias y de navegador. |

### Añadir una escena

1. Crea `src/scenes/brisa.js` y exporta una función `brisa(ctx, t)`. El nombre del archivo, la función y el identificador coinciden.
2. Dibuja un fotograma opaco de 480 × 270 píxeles. Usa el tiempo `t` en segundos para mover los elementos. Guarda las capas estáticas en memoria. En `pixel.js` encontrarás utilidades para trazar píxeles y controlar la aleatoriedad.
3. Registra la escena en `src/domain/gallery.js` con su nombre, etiquetas y foco horizontal de 0 a 100 para el encuadre vertical.
4. Comprueba la miniatura, la portada panorámica y el modo vertical. Ejecuta las tres verificaciones antes del PR.

El motor usa un único bucle de animación y solo actualiza los lienzos visibles. La aplicación no carga imágenes, audio ni vídeos.

## Colaboración y despliegue

Trabaja en una rama corta, usa Conventional Commits y abre un PR hacia `main`. Consulta las [reglas del repositorio](AGENTS.md) y la [plantilla del PR](.github/pull_request_template.md).

El proyecto de Vercel se llama `pixeluna`. La configuración de Vite en `vercel.json` utiliza `npm run build` y publica `dist/`. Para publicar una nueva versión manualmente desde una terminal autenticada, vincula la carpeta al proyecto existente con `vercel link` y ejecuta `vercel --prod`. Las credenciales de despliegue se administran fuera del repositorio y del código del cliente.
