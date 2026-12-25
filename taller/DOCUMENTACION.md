# Música para piano: cómo está hecho

Web: https://edmundo00.github.io/musicapiano/

## Carpetas (en `D:\Dropbox\MUSICA`)
- `musicapiano\`: la web tal como se publica. Portada, `motor\` y una carpeta por obra. No se edita a mano salvo la portada.
- `musicapiano-taller\`: donde se trabaja.
  - `fuentes\`: partituras en MusicXML, sacadas de los `.mscz` con MuseScore. Los originales no se tocan.
  - `obras\`: un archivo por obra con trozos, textos, acordes, técnica y vídeos.
  - `motor\`: los programas y lo común a todas las obras.
  - `clave.txt`: la contraseña de las obras con derechos. No se sube nunca.
- `Curso Laura Palmer\`: el primer curso, con el motor antiguo. Se conserva como estaba.

## Añadir o cambiar una obra
1. Exportar la partitura a `fuentes\nombre.musicxml`.
2. Escribir `obras\nombre.py`. `obras\preludio-do.py` sirve de plantilla. `python motor\ver.py fuentes\nombre.musicxml` lista las notas de cada compás.
3. `python motor\cifras.py nombre` compara los cifrados con las notas y señala los dudosos.
4. `python motor\construir.py nombre` monta la obra en la web. Sin nombre, las monta todas.
5. Añadir su línea en `NIVELES`, en `musicapiano\index.html`.
6. `python publicar.py "qué ha cambiado"`, desde `musicapiano\`. Con `--prueba` enseña lo que subiría sin subirlo.

`libre=True` publica la obra abierta. `libre=False` la publica cifrada (AES-GCM, clave derivada con PBKDF2). No se escribe ninguna contraseña: `abrir en la tablet.html` tiene el QR y el enlace personal que abren todas las obras en un aparato. Ni ese archivo ni `clave.txt` se suben. Si se cambia `clave.txt` hay que montar otra vez las obras cifradas y rehacer el enlace con `python motor\enlace.py`.

## Programas
- `leer.py` lee MusicXML. `dedos.py` calcula los dedos. `construir.py` junta todo y llama a MuseScore 4.
- `motor.js` y `motor.css` son la página del curso, igual para todas.
- `elisa.py` transcribe Para Elisa de la edición de dominio público de Mutopia.
- `arreglos.py` hace las versiones para piano de Poema y de Bohemian Rhapsody a partir de las partituras de grupo.

## Qué conviene saber de cada obra
- Los dedos son una propuesta calculada. En Laura Palmer y en el Nocturno se respetan los que traía la partitura.
- Preludio en Do: a la partitura le faltaba el compás 26. Está añadido.
- Vals nº 2: en el compás 77 el bajo es Mi natural. Faltaba el becuadro.
- Je te laisserai des mots: quitados cuatro compases vacíos del final.
- Tocata: compases 1 a 30, sin la fuga.
- Bohemian Rhapsody: introducción, estrofas y final. Sin la ópera ni el rock.
- Poema: la derecha une cuerdas y bandoneón, y la izquierda es el contrabajo.
- Invierno: transcrita nota a nota del PDF de Mariano Vázquez (`PARTITURAS PDF\Invierno - piano solo...pdf`) con `invierno_pdf.py`.
- La melodía del corazón: tu partitura dejaba la izquierda casi vacía. `melodia_bajo.py` la completa siguiendo el bajo de la parte de piano de orquesta y escribe seguida la repetición (D.S. al Coda). La original queda en `fuentes\melodia-corazon-original.musicxml`.
- Someone Like You: es solo el acompañamiento, sin la melodía de la voz. Con melodía está `MUSESCORE\Someone_Like_You_easy_piano.mscz`.
- La Foule: de `MUSESCORE\La_Foule_Que_nadie_sepa_mi_sufrir.mscz`, nota a nota.
- Niveles de la portada: súper fácil, fácil, intermedio, difícil y súper difícil, según velocidad, saltos, octavas y acordes de cada partitura.
- Pluto Projector (roseboodle), Love Story (SolFortissimo), Love Is in the Air Pt. 1 (fxyh_), Congratulations (ewest_1612) y Married Life (James Gullen): de MuseScore.com, nota a nota.
- Mr. Magic: de la versión de voz y teclado de heuscjen. `mr_magic.py` pone la voz una octava arriba en la derecha y el bajo con los golpes en la izquierda, y escribe seguido el D.S. al Coda. La original queda en `fuentes\magic-original.musicxml`.
- Love Is in the Air Pt. 1: los cifrados de los compases 1 a 12 son una interpretación; la partitura solo da el bajo.
- Life on Mars: pendiente, no hay partitura.

## Sin internet
La portada guarda las obras una a una en la tablet y enseña por cuál va. Cada publicación cambia el nombre de la copia y se vuelve a guardar sola con internet.

## Tocar con el piano conectado (motor.js)
- Cada tecla pasa por `juzga()`: verde si es la nota, rojo si no. Tocando a tempo vale si cae a menos de `TOL` (0,3 s) de su sitio; las que se saltan salen en rojo. No cuenta fallos hasta la primera tecla.
- «Me espera» avanza a la velocidad elegida y se para en la nota. Si se toca antes, sigue sin esperar. Al fallar dice qué se ha tocado y hacia dónde está la buena.
- Los compases con fallos se tiñen en la partitura. Al parar o acabar, `resumen()` propone practicar el peor.
- Velocidad de 20 a 200 %, se cambia sin volver al principio. El reloj es `performance.now()`, no el del sonido.
- Las notas de la app salen por el cable (`alPiano`, canal 1) y suenan en el piano; el botón «Suena en…» las devuelve a la tablet (`mp_son`). El metrónomo suena siempre en la tablet.
- Arriba hay un piano de 88 teclas que marca la zona que se ve abajo.

- Bucle: entre vuelta y vuelta hay un hueco de unos 3 segundos (`hueco()`, `S.hue`; `S.per` es la vuelta con hueco), con doble barra, cuenta atrás y las primeras teclas marcadas con su dedo. Lo que se toque ahí no cuenta como fallo. En «Me espera» se puede entrar antes.
- Elegir compases: «Del… al…» en Practicar, o en Partitura tocando el primero y el último. Se recuerda en `G.mio` y queda al final de la lista de trozos.
- Encima de las notas, la tira de la obra entera (`obra()`): trozos, lo elegido en claro y el compás actual en rojo. En la partitura de arriba, lo que no toca sale apagado.

- Barra de Practicar: compases, velocidad, mano y «Me espera / A ritmo». Lo demás (manos, bucle, metrónomo, nombres, octavas, dónde suena) está en «Más» (`#opc`). «Conectar piano» desaparece al conectarlo.
- «Metrónomo» y «Música» están siempre a la vista, también en la clase y en los juegos, y se quedan como se dejan en todos los modos y obras (`GUSTO`, `mp_metro`, `mp_mus`). De entrada: metrónomo sí, música no. `E.oir` (los botones de Escuchar) suena siempre y no cambia lo guardado; `E.otra` hace sonar lo que no toca el alumno.
- Menú: Aprender, Practicar, Partitura y Más (`MENU`). Jugar, Progreso, De memoria, Armonía, Técnica y Vídeo se abren desde Más (`OTROS`). La lista de trozos sale al abrir la obra y con «Todos los trozos».
- `E.yo`: los compases que toca el alumno; los demás los toca la app y no se corrigen.

## Juegos y progreso (motor/juegos.js, lo carga motor.js)
- `motor.js` publica `window.MP` y avisa a `juegos.js` por `MP.al` (`toca`, `suelta`, `pedal`, `apunta`, `vuelta`, `fin`…; dentro de motor.js se llama `gan`). Los modos son campos de `E`: `juego`, `mudo`, `otra`, `ciega`, `auto`, `tres`.
- «Jugar»: A por todas, Sin tempo, Supervivencia, Contra tu récord, Caza la nota, Caza el acorde, El eco, Velocidad automática, Tres seguidas, Yo hago la otra mano, Examen, De memoria y Analiza cómo toco.
- Puntos: 100 si cae a menos de 0,1 s, 50 hasta 0,3 s, −30 si es otra nota; racha de 10, 20 y 40 multiplica por 2, 3 y 4; se multiplica por la velocidad.
- «Progreso»: aciertos por compás, seis grabaciones y «Ajustar el pulso» (retraso del sonido, `mp_lat`).
- Portada: diario, calentamiento y repaso (a los 2, 4, 8, 16 y 30 días).
- Todo se guarda en localStorage, solo en ese aparato: `mp_diario`, `mp_obras`, `mp_calen` y la clave de cada obra (`mc` compases, `rec` récords, `ex` exámenes, `gr` grabaciones). Borrar los datos de Chrome lo pierde.

## Clase de hoy (motor/clase.js, se carga detrás de juegos.js)
- La portada prepara la lista de partes y la deja en `mp_clase`; cada obra se abre con `#clase`, hace las suyas y pasa a la siguiente: calentamiento, repaso, tropiezos, trozo del día (7 minutos), unir, lectura y por gusto.
- Tropiezo: `G.tr` cuenta fallos por nota (`compás|posición|mano`); en «Me espera» también cuenta tardar más de 1,5 s de más. Se practica solo el salto (`E.tr`) hasta el 95 % de la velocidad.
- Escalera por trozo: `G.n[k]` = {p: paso 0 a 8, f: fallos seguidos, c: veces recordado, d: último día}. Sube con un 90 % sin ritmo o un 85 % a ritmo; baja con menos de un 55 % o tres intentos. Se repasa a los 1, 3, 7, 14 y 30 días.
- «Seguir donde lo dejé» (`seguir()`) abre el trozo y el paso que tocan, igual que la clase.
- Dentro de la obra (`pasada()`): al dominar un trozo, al acabarse el tiempo o al subir de paso con las dos manos ya juntas, se toca con lo de antes y lo de después, 20 segundos por lado como mucho, sin nota. La app toca los lados que aún no se saben.
- Unir: `G.un[k]` de 0 a 3. Lectura: `mp_leer`, nivel 1 a 3, vale para todas las obras (`E.ley`).
- Los carteles se aceptan también tocando una tecla del piano.

## Manos (motor/manos.js)
- Botón «Manos» en Practicar y «Ver las manos» en la clase: dibuja cada posición de la mano con los dedos de la partitura (`f`), y dice dónde cambia. Lee el trozo de `MP.S().L`; los dedos que no tocan se colocan solos en teclas vecinas.
