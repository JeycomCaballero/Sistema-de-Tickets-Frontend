# Ticket

Una mesa de soporte que lee cada solicitud, decide a qué área enviarla, le pone prioridad y avisa cuando hace falta que una persona la revise. Los clientes escriben con sus palabras, el equipo de soporte ve la cola clasificada desde el primer minuto.

## Qué contiene este repositorio

- `back/` — la API (NestJS + PostgreSQL en Supabase). Clasifica con Gemini, guarda todo en la base de datos y expone el flujo de tickets [back](https://github.com/JeycomCaballero/Sistema-de-Tickets-Backend.git).
- `front/` — la aplicación web (Next.js). Página pública, acceso con cuenta, panel del cliente y consola del equipo de soporte.

## Qué pide el ejercicio y dónde está resuelto

| Pide el ejercicio | Dónde verlo |
| --- | --- |
| Leer `tickets.json` (lista con `id` y `texto`) y devolver un resultado por ticket, conservando el orden | Pestaña "Lotes" de la consola, o `POST /api/clasificador/lote` |
| Categorías: `acceso`, `facturacion`, `falla_tecnica` u `otro` | Catálogo cerrado y validado en el servidor (`clasificador.service.ts`) |
| Prioridad `alta` solo cuando la operación está detenida y no hay alternativa | La regla va en el prompt del modelo y en el modo local, y se valida igual |
| Revisión humana para ambiguos, vacíos o fallos del clasificador | Los vacíos se resuelven antes de llamar al modelo; un fallo marca revisión y no aborta el lote |
| Motivo breve en cada respuesta | Campo `motivo` en toda salida, siempre con contenido |
| Validar categoría, prioridad, revisión y motivo | Un validador común para el modo en vivo y el local |
| Subida masiva de peticiones por archivo | Pestaña "Lotes" → "Carga masiva desde archivo", o `POST /api/clasificador/lote/archivo` con `.json` o `.xlsx` |
| Modo de IA: modelo en vivo, más modo local sin credenciales | Gemini en vivo; sin `GEMINI_API_KEY` el sistema corre reglas locales con las mismas validaciones |
| Las 4 pruebas mínimas | Apartado "Cómo probarlo", más abajo, y `npm test` dentro de `back/` |
| Registro de IA con verificación | Apartado "Registro de IA", más abajo |
| Credenciales desde variables de entorno | `.env` en el back (nunca en el código ni en el repositorio) |

## Cómo probarlo (Windows)

1. **Base de datos**: crea un proyecto en [Supabase](https://supabase.com) y copia los datos del pooler (host, puerto, usuario y contraseña). En Supabase los host cortos `db.xxx.supabase.co` ya no funcionan: usa el pooler `aws-0-...pooler.supabase.com`.
2. **Back**: entra a `back/`, copia `.env.example` a `.env` y llena `DB_*`, `GEMINI_API_KEY` (opcional: sin ella corre el modo local), `SEED_ADMIN_*` y `FRONTEND_URL`. Después:
   ```
   npm install
   npm run start:dev
   ```
   La API queda en `http://localhost:3003/api` y las tablas se crean solas la primera vez.
3. **Front**: entra a `front/`, revisa que `.env.local` apunte a la API (`NEXT_PUBLIC_API_URL=http://localhost:3003/api`) y ejecuta:
   ```
   npm install
   npm run dev
   ```
4. Entra con la cuenta administradora que definiste en `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. La primera vez el sistema también crea un cliente de prueba (`cliente@demo.com` / `cliente123`) para probar el otro rol.
5. En la consola del admin: pestaña "Lotes" → botón "Ejecutar lote", o arrastra `back/lote-pruebas.json` / `back/lote-pruebas.xlsx` a la zona de carga masiva.

## Las cuatro pruebas mínimas

Con el back corriendo, puedes repetirlas desde la consola (pestaña "Lotes") o con `curl`. Entradas concretas y salida esperada:

| # | Caso | Entrada | Salida esperada |
| --- | --- | --- | --- |
| 1 | Solicitud clara | `"Me llegaron dos facturas por la misma compra. Me ayudan a revisar el cobro?"` | `facturacion`, `normal`, revisión `false`, con motivo |
| 2 | Solicitud ambigua | `"No sé qué pasó, algo raro tiene todo desde la mudanza, quizás la cuenta o quizás el internet o quizás la app."` | `otro`, `normal`, revisión `true` |
| 3 | Texto vacío o con espacios | `"   "` (viene en `lote-pruebas.json` como T05) | `otro`, `normal`, revisión `true`, resuelto antes de llamar al modelo (fuente `precheck`) |
| 4 | Fallo del clasificador | Pon `GEMINI_API_KEY=prueba-invalida` en el `.env` y reinicia | Cada ticket sale `otro`, `normal`, revisión `true` (fuente `error_ia`) y el resto del lote no se pierde |

Los mismos cuatro casos están automatizados en `back/` con `npm test`, incluyendo uno donde el clasificador se fuerza a devolver una salida inválida para comprobar que el validador la rechaza.

## Modo de IA elegido

Modelo por apikey(Gemini) con la salida forzada a JSON por esquema, más un modo local por palabras clave que corre con las mismas validaciones cuando no hay credenciales. El modelo apikey arranca con `GEMINI_MODEL` del `.env` (por defecto `gemini-3.8-flash`) y si se le agota la cuota o Google lo satura, pasa solo al siguientes modelos disponibles(`gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-2.5-flash-lite`), con una pausa de dos minutos por modelo para no ser bloqueado por exceso de peticiones a google. La llave nunca va en la URL: viaja en la cabecera `x-goog-api-key`.

## Registro de IA

Intercambio real con el asistente, marcando qué se conservó y qué se descartó (datos ficticios de ejemplo):

- **Qué le pedí**: "Reglas para decidir la prioridad de un ticket de soporte: quiero que sea alta solo cuando la operación del cliente está completamente detenida, y normal en el resto. Dame 3 ejemplos límite."
- **Qué propuso**: una escala de tres niveles (alta / media / baja) con ejemplos.
- **Qué conservé**: la idea de "operación detenida sin alternativa" como la única puerta a la prioridad alta.
- **Qué ajusté**: descarté el nivel medio porque el ejercicio pide exactamente dos valores; volqué la definición en una sola frase dentro del prompt y en el modo local.
- **Cómo lo comprobé**: con T03 (`"El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas..."`) que debe salir `falla_tecnica` con `alta`, y con T12 (`"El reporte tarda en cargar pero termina saliendo..."`) que debe salir `normal` aunque también reporta una falla. Ambas salidas se validan en `npm test` y en la pestaña "Clasificación IA" de la consola.

Respuestas que vienen del chat: la definición de la regla de prioridad. Respuestas preparadas para probar el código: los tickets T01-T12 de `lote-pruebas.json`.

## Una decisión técnica

La salida del modelo no se confía a la buena fe: se fuerza con `responseSchema` (enum cerrado) y aun así se valida campo por campo en el servidor, igual que la del modo local. Razón: un modelo puede alucinar o cambiar de formato un día cualquiera; el contrato del ejercicio (categoría, prioridad, revisión, motivo) tiene que cumplirse siempre, y si no se cumple, el ticket pasa a revisión humana en vez de romper el lote.

## Un pendiente

Guardar las clasificaciones repetidas: si dos clientes escriben el mismo problema palabra por palabra, hoy se clasifica dos veces. Un caché corto (una hora) ahorraría llamadas y aceleraría la respuesta.

## Cuentas de prueba

Las credenciales viven en el `.env` del back (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`). Si dejas la clave de ejemplo, la consola del back te avisa al arrancar. Cámbiala antes de exponer el servicio a otras personas.
