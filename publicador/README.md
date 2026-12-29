# Publicador directo de "Así nació"

Publica en Instagram y YouTube con las conexiones oficiales, sin Windsor y sin costo.
Las claves se guardan como secretos de GitHub: no están en el repositorio, no se ven
en los registros y la tarea diaria de Claude no las recibe.

Está **apagado** hasta que exista la variable `PUBLICACION_DIRECTA` con el valor `si`.

## Cómo funciona

| Flujo | Cuándo corre | Qué hace |
|---|---|---|
| Publicar el video del turno | Al llegar a `main` un archivo `publicar/NNN-tema.json` | Publica en Instagram y después en YouTube. Deja el resultado en `publicar/resultados/` |
| Leer estadísticas | Todos los días a las 17:20 (Uruguay), o a mano | Comprueba las claves y guarda `datos/estadisticas.json` |
| Renovar la clave de Instagram | Los lunes, o a mano | Cambia la clave, que dura 60 días, por una nueva |

Hay dos turnos por día: `mediodia` (hasta las 17:00 de Uruguay) y `tarde` (después).

Frenos: solo publica el pedido de hoy y de este turno; un video por turno y dos por día en
cada red; un número de video que ya salió, también con Windsor, no se repite nunca. Además comprueba que la cuenta y el canal sean los correctos, y respeta `MODO` e
`INSTAGRAM` de `registro.md`. Los videos van con la etiqueta de contenido hecho con IA
en Instagram. Si algo falla, GitHub manda un correo.

## Puesta en marcha (una sola vez, la hace Luciano)

Las claves se pegan **solo** en
[Secretos del repositorio](https://github.com/LucianoSilva21/videos-inventos/settings/secrets/actions)
→ **New repository secret**. Nunca en un chat ni en un archivo.

### 1. YouTube

1. Entrá a [youtube.com/account_advanced](https://www.youtube.com/account_advanced) con la
   cuenta del canal. Si aparece "Mover el canal a una cuenta de marca", seguí. Si no
   aparece, el canal ya es de marca y este camino no sirve: avisá antes de continuar.
2. Con esa misma cuenta, abrí el
   [modo personal de Google](https://console.cloud.google.com/auth/overview/personal).
   Elegí **Aplicación web** y en "URI de redireccionamiento" poné
   `https://developers.google.com/oauthplayground`.
3. Google muestra dos datos una sola vez. Guardalos como secretos: el ID de cliente en
   `YT_CLIENT_ID` y el secreto en `YT_CLIENT_SECRET`.
4. En el mismo proyecto, tocá **Habilitar** en
   [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) y en
   [YouTube Analytics API](https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com).
5. Abrí [OAuth Playground](https://developers.google.com/oauthplayground/), que es de
   Google. En la rueda de arriba a la derecha marcá **Use your own OAuth credentials** y
   pegá los dos datos.
6. En "Input your own scopes" pegá esta línea, tocá **Authorize APIs** y aceptá con la
   cuenta del canal:

   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly
   ```

7. Tocá **Exchange authorization code for tokens** y guardá el **Refresh token** en el
   secreto `YT_REFRESH_TOKEN`.

### 2. Instagram

1. Entrá a [developers.facebook.com/apps](https://developers.facebook.com/apps/) y creá una
   app con el caso de uso **Administrar mensajes y contenido en Instagram**.
2. En la configuración de la API **con inicio de sesión de Instagram**, agregá estos
   permisos: `instagram_business_basic`, `instagram_business_content_publish` e
   `instagram_business_manage_insights`.
3. En **Roles de la app** agregá la cuenta de Instagram como evaluadora y aceptá la
   invitación en Instagram (Configuración → Permisos de sitios web → Invitaciones).
4. En **Configuración → Básica** poné como política de privacidad
   `https://github.com/LucianoSilva21/videos-inventos/blob/main/publicador/PRIVACIDAD.md`,
   elegí una categoría y tocá **Publicar**. Hace falta porque lo que publica una app en
   desarrollo solo lo ven quienes tienen un rol en ella. Si Meta pide verificar una
   empresa, no sigas y avisá.
5. En la configuración de la API de Instagram tocá **Generar token** (después de agregar
   los permisos) y guardalo en el secreto `IG_TOKEN`.

### 3. Renovación automática de Instagram

1. Creá una [clave de GitHub](https://github.com/settings/personal-access-tokens/new) que
   venza en un año, con acceso **solo** a `videos-inventos` y un único permiso:
   **Secrets → Read and write**.
2. Guardala en el secreto `CLAVE_RENOVADORA`. Hay que repetir este paso una vez al año.

### 4. Probar sin publicar

En [Actions](https://github.com/LucianoSilva21/videos-inventos/actions) abrí **Leer
estadísticas** → **Run workflow**. En verde, las claves, las cuentas y los permisos están
bien. Este flujo nunca publica.

## Encenderlo

Recién cuando la tarea diaria deje de publicar con Windsor, para que nada salga dos veces:

1. Creá la [variable](https://github.com/LucianoSilva21/videos-inventos/settings/variables/actions)
   `PUBLICACION_DIRECTA` con el valor `si`. Para apagarlo, borrala.
2. Después del primer Reel, abrí su enlace en una ventana de incógnito para confirmar que
   lo ve cualquiera.

## Para la tarea diaria

- **Publicar:** subir a `main` el video y `publicar/NNN-tema.json` ([formato](../publicar/README.md))
  con la fecha de hoy y el turno. Esperar `publicar/resultados/NNN-tema.json` (unos minutos) y copiar
  ids y enlaces a `registro.md`.
- **Reintentar:** correr el flujo a mano en el mismo turno. Lo que ya salió no se repite.
- **Estadísticas:** leer `datos/estadisticas.json`. `ig_reels_avg_watch_time` y
  `reels_skip_rate` se guardan como los manda Instagram: la primera vez, comparar con los
  valores de `metricas.csv` para confirmar la unidad.
- **Comentarios:** este publicador solo cuenta cuántos hay. No los lee ni los responde,
  porque el repositorio es público.

## Pruebas

`python3 -m unittest discover publicador` (sin internet, no publica nada).
