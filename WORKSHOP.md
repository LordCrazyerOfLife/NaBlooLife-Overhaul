# Community Workshop (scripts/tools/workshop.js)

Backend: Supabase (proyecto `uibdpfoldunyndgjrnmr`). En el juego solo viven la URL y la **publishable key** (publicas). La secret key NUNCA va al repo.
Instalar un mod reutiliza `FL_MODS_USER` (`unsorted/mod-workshop.js`, codigo en IndexedDB). Test: `cd unsorted && node dev/workshop_test.js` (cliente con fetch falso; la UI no esta probada).

## Modelo
- `mods` (info publica, `current_version_id` = version aprobada), `mod_versions` (inmutables: pending/approved/rejected), `admins`, `reports`, bucket publico `mod-files` (`uid/modid/version/mod.js`, `uid/modid/icon.png`, `shotN.png`).
- RLS: nadie ve un mod hasta que una version se aprueba; el autor no puede aprobarse, tocar descargas ni sobrescribir/borrar archivos; solo admin aprueba (trigger `ver_approved` pone `current_version_id`).
- El SQL completo se corrio en el SQL Editor (ver historial del chat de 2026-12-05). Si hay que recrearlo: tablas `mods`, `mod_versions`, `admins`, `reports`, funciones `is_admin`, `is_mod_author`, `mods_guard`, `ver_approved`, `bump_download`, policies "mods *", "ver *", "reports *", "files read/insert".

## Pasos del dueno
1. Authentication -> Emails -> plantilla **Magic Link**: poner `Your code: {{ .Token }}` (sin esto no llega el codigo, solo un link). Site URL `https://www.nabloolife.com`.
2. Entrar al juego (Main Menu -> Workshop -> Sign in) una vez y luego en el SQL Editor: `insert into public.admins select id from auth.users where email = 'TU_EMAIL';`
3. Rotar la secret key si se pego en algun chat.

## Pendiente
Correo gratis de Supabase: pocos emails por hora (SMTP propio o Google login pa lanzar). APK: redirect URLs de Capacitor. i18n (freebuff) de todos los textos de workshop.js. Visual no visto en navegador.

## Ratings y comentarios (2026-12-05)
Correr `WORKSHOP-reviews.sql` en el SQL Editor (una vez, despues del esquema base). Una resena por persona por mod (1-5 estrellas + comentario de hasta 600), promedio en `mods.rating_avg/rating_count` por trigger, ocultas no cuentan. Cliente: Browse con orden Popular / Top rated / Newest y estrellas en cada fila; en el detalle, formulario (solo si tienes el mod instalado), lista de comentarios y Report por comentario; el admin ve los reportes de comentarios en Reports y puede ocultarlos. `workshop.js?v=6`.

## Make a mod (2026-12-05)
Workshop > "Make a mod": chat con modelos gratis de UnoRouter (`workshop.js?v=8`), selector de modelo, boton "Install this mod" (usa `FL_MODS_USER.add` + `inject`). La key `AI_KEY` va en el cliente (publica pa quien abra el codigo): dejarla limitada a modelos `:free` en UnoRouter. Visual y llamada real no vistos en navegador.
Make a mod v2 (`workshop.js?v=9`): UI tipo DM de Instagram (burbujas, avatar, hora, "...", barra con emoji / archivo / foto / stickers). Fotos van al modelo como `image_url` (reducidas a 1024 px; modelos sin vision pueden fallar), archivos de texto <=100 KB van como texto, stickers = `emoji/*.png`. Si el modelo falla, tus mensajes se quedan con "Not sent. Tap to retry". Chat solo en memoria (se pierde al recargar). No visto en navegador.

Make a mod con tu propia API (`workshop.js?v=20`): el icono de llave en el header abre **YOUR API** = proveedor (OpenAI, OpenRouter, Groq, DeepSeek, Mistral, Together o Custom OpenAI-compatible) + base URL + tu API key + model id. Se guarda solo en el dispositivo (`localStorage.fl-ws-ai-own`) y el modelo aparece como `own:<modelo>` en el select. No visto en navegador.

## Todo anonimo + clave de admin (2026-12-05)
Sin email: cualquier accion crea una cuenta invitada en silencio (Supabase > Authentication > Providers > **Anonymous sign-ins** debe estar ON). La pantalla Account ya no tiene login por email. Admin: correr `WORKSHOP-admin.sql` una vez y luego, tambien una vez, `select public.set_admin_code('TU CLAVE');` en el SQL Editor (la clave NO esta en el repo ni en el juego: solo su SHA-256 en una tabla que la API no puede leer). En el juego: Workshop > Account > Admin key > Unlock admin. 8 intentos fallidos cada 10 minutos en total. Ojo: un admin aprueba codigo que corre en el dispositivo de todos: usa una clave larga.
