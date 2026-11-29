# Giorgito

Asistente con personalidad para un sistema web interno: orienta, enseña a usar las pantallas, permite practicar sin guardar nada y acompaña al usuario mientras trabaja.

Esta es una **copia para analizar**. Salió de un sistema en CodeIgniter 4 y no se instala sola: incluye el código del asistente, no el sistema donde vive.

> **Material interno.** Las guías y prácticas describen cómo opera la empresa. Mantener el repositorio en privado.

## Probarlo

1. Descargar (**Code → Download ZIP**) y descomprimir.
2. Abrir `demo.html` con doble clic, en Chrome o Edge.

No necesita servidor ni base de datos: la demo simula las respuestas. Los enlaces a pantallas del sistema no abren nada. Las prácticas no se pueden ejecutar aquí, porque corren sobre las pantallas reales.

## Qué hace

**Ayuda**
- **Chat** que lleva a las pantallas. Solo ofrece las que el usuario tiene permitidas.
- **"Enséñame"**: recorrido que va marcando cada parte de la pantalla.
- **Modo práctica**: la pantalla real, manejada por Giorgito con datos inventados. Mientras dura, corta la comunicación con el servidor y bloquea clics y teclado, así que no se puede grabar nada.
- **"Conoce el sistema"**: mapa de módulos con el avance de cada persona y una graduación al completar un grupo.

**Acompañamiento**
- Celebra al guardar, avisa rachas del día y se preocupa cuando algo falla.
- Saluda por el nombre y según la hora; se despide al salir.
- Gorros en diciembre y septiembre.

**Personalidad**
- Sigue el cursor con los ojos, se aburre y se duerme.
- Se puede arrastrar y lanzar. Se enoja con muchos clics.
- Comida, ejercicio, lentes y dos mini juegos.
- **Modo tranquilo** para quien no quiera travesuras.

No usa inteligencia artificial ni servicios externos: el chat reconoce palabras clave y los textos están escritos a mano.

## Archivos

| Archivo (en `public/js/`) | Para qué sirve | ¿Reutilizable en otro sistema? |
|---|---|---|
| `Vergarin.js` | Chat, motor de recorridos y carga del resto | Sí, ajustando textos |
| `VergarinVida.js` | Personalidad: ojos, ánimos, arrastre, comida, lentes | Sí |
| `VergarinJuego.js`, `VergarinCamioneta.js` | Mini juegos | Sí |
| `VergarinFiesta.js` | Celebración y rachas | Sí, cambiando los nombres de las acciones que guardan |
| `VergarinConoce.js` | Mapa de módulos y graduación | Sí, cambiando los grupos |
| `VergarinPractica.js` | Motor del modo práctica | Sí |
| `VergarinPractica*.js` (el resto) | Guion de práctica de cada pantalla | No, son de este sistema |
| `VergarinRecorridos.js` | Textos de las guías | No, son de este sistema |
| `BodegaMascota.js` | Versión propia del módulo de bodega | No; además depende de su pantalla y su controlador, que no vienen |

También vienen:
- `public/css/BodegaMascota.css`: estilos.
- `app/Controllers/AsistenteController.php`: define los destinos y los filtra por permisos en el servidor.
- `sql/asistentevirtual_pregunta.sql`: tabla (PostgreSQL) donde quedan las preguntas que no entendió.

Los archivos se llaman `Vergarin*` porque ese fue su primer nombre.

## Cómo se conecta a un sistema

1. La pantalla incluye `public/js/Vergarin.js`, que carga solo los estilos y los demás archivos.
2. El servidor expone:
   - `GET asistente/mapa` → `{ ok, destinos: [{ id, titulo, ruta, claves, ayuda }], quien, nombre }`
   - `POST asistente/registrar` → guarda una pregunta no entendida.
3. `VergarinFiesta.js` se incluye aparte. La celebración y la cara de preocupado necesitan jQuery.
4. El modo práctica lo incluye cada pantalla solo cuando se abre con `?practica=1`, antes de su propio código.

El controlador depende de funciones de permisos y de un modelo de usuarios del sistema original, que no vienen en la copia.

## Datos y seguridad

- Los permisos se filtran **en el servidor**: al navegador solo llegan los destinos permitidos.
- El asistente no consulta datos del negocio.
- La única escritura en base de datos son las preguntas no entendidas, con el usuario que las hizo.
- En el navegador (`localStorage`) quedan: nombre de pila, posición, preferencias, avance, medallas, rachas y récords.

## Límites actuales

- El avance y las medallas son **por navegador**: si la persona cambia de computador, empieza de cero y la empresa no puede ver quién se capacitó.
- Las guías y prácticas hay que actualizarlas a mano cuando cambia una pantalla.
- No trae pruebas automatizadas.
- No explica *por qué* falla una operación; solo avisa que algo falló.
- El modo tranquilo se activa por persona; no hay una forma de apagar funciones para toda la empresa.

## Posibles siguientes pasos

- Explicar los errores en palabras simples.
- Guardar el avance de capacitación en el servidor.
- Un panel para revisar las preguntas que no entendió.
