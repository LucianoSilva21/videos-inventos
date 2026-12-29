"""Publica en Instagram y YouTube con las API oficiales, y lee sus estadísticas.

Corre en GitHub Actions; las claves llegan como variables de entorno desde los
secretos del repositorio. Solo usa la biblioteca estándar de Python.

    python3 publicador.py verificar      comprueba las claves sin publicar
    python3 publicador.py publicar       publica el pedido de este turno (publicar/*.json)
    python3 publicador.py estadisticas   guarda datos/estadisticas.json
    python3 publicador.py renovar        renueva la clave de Instagram
"""

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

RAIZ = Path(__file__).resolve().parent.parent
ZONA = ZoneInfo("America/Montevideo")
IG = "https://graph.instagram.com/v27.0"
IG_RENOVAR = "https://graph.instagram.com/refresh_access_token"
GOOGLE_TOKEN = "https://oauth2.googleapis.com/token"
YT = "https://www.googleapis.com/youtube/v3"
YT_SUBIDA = "https://www.googleapis.com/upload/youtube/v3/videos"
YT_ANALYTICS = "https://youtubeanalytics.googleapis.com/v2/reports"
CUENTA_IG = "17841453463295184"
# Un Short ya publicado por el canal: sirve para confirmar que la clave de Google
# corresponde al canal correcto.
VIDEO_DEL_CANAL = "FPVEmQ40p3s"
DESDE = "2026-12-20"
CAMBIO_DE_TURNO = 17  # Hora de Uruguay: antes es "mediodia" y después, "tarde".
TURNOS = ("mediodia", "tarde")
METRICAS_IG = (
    "views,reach,ig_reels_avg_watch_time,reels_skip_rate,likes,comments,shares,saved"
)
METRICAS_YT = "views,engagedViews,averageViewDuration,averageViewPercentage,likes,comments,shares"


class ErrorPublicador(Exception):
    """Un problema que se le puede explicar a Luciano tal cual."""


class ErrorApi(ErrorPublicador):
    def __init__(self, servicio, estado, detalle):
        super().__init__(f"{servicio} respondió {estado}: {detalle}")
        self.estado = estado


# --- HTTP -------------------------------------------------------------------


def pedir(url, *, metodo="GET", params=None, datos=None, cabeceras=None, espera=60):
    """Devuelve (estado, cabeceras, cuerpo). Los errores HTTP no lanzan excepción."""
    if params:
        url += "?" + urllib.parse.urlencode(params)
    pedido = urllib.request.Request(
        url, data=datos, method=metodo, headers=cabeceras or {}
    )
    try:
        with urllib.request.urlopen(pedido, timeout=espera) as r:
            return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()


def leer_json(servicio, respuesta):
    estado, _, cuerpo = respuesta
    try:
        contenido = json.loads(cuerpo or b"{}")
    except ValueError:
        contenido = {}
    if estado >= 400:
        error = contenido.get("error", {})
        if isinstance(error, dict):
            detalle = error.get("message") or "sin detalle"
        else:
            detalle = f"{error} {contenido.get('error_description', '')}".strip()
        raise ErrorApi(servicio, estado, detalle)
    return contenido


def clave(nombre):
    valor = os.environ.get(nombre, "").strip()
    if not valor:
        raise ErrorPublicador(f"Falta el secreto {nombre} en el repositorio.")
    return valor


def ocultar(valor):
    """Pide a GitHub Actions que tape este valor en los registros, que son públicos."""
    if os.environ.get("GITHUB_ACTIONS") == "true":
        print(f"::add-mask::{valor}", flush=True)


def ahora():
    return datetime.now(ZONA)


def hora_local(fecha_iso):
    """Convierte la fecha de una API (UTC) en la hora de Uruguay."""
    texto = re.sub(r"\+0000$|Z$", "+00:00", fecha_iso)
    return datetime.fromisoformat(texto).astimezone(ZONA)


def dia_local(fecha_iso):
    return hora_local(fecha_iso).date().isoformat()


def turno_de(momento):
    return TURNOS[momento.hour >= CAMBIO_DE_TURNO]


# --- Instagram --------------------------------------------------------------


class Instagram:
    def __init__(self):
        self.token = clave("IG_TOKEN")

    def get(self, ruta, **params):
        params["access_token"] = self.token
        return leer_json("Instagram", pedir(f"{IG}/{ruta}", params=params))

    def post(self, ruta, **campos):
        campos["access_token"] = self.token
        cuerpo = urllib.parse.urlencode(campos).encode()
        return leer_json(
            "Instagram", pedir(f"{IG}/{ruta}", metodo="POST", datos=cuerpo)
        )

    def verificar(self):
        yo = self.get("me", fields="user_id,username")
        if str(yo.get("user_id")) != CUENTA_IG:
            raise ErrorPublicador(
                f"La clave de Instagram es de otra cuenta ({yo.get('username')})."
            )
        # Este dato exige el permiso de publicar, así que prueba el permiso sin publicar.
        self.get(f"{CUENTA_IG}/content_publishing_limit", fields="quota_usage")
        return yo["username"]

    def publicaciones(self):
        campos = "id,timestamp,permalink,media_product_type,like_count,comments_count"
        return self.get(f"{CUENTA_IG}/media", fields=campos, limit=50).get("data", [])

    def reels_de(self, dia):
        """Reels de ese día, del más nuevo al más viejo, como {id: fecha}."""
        return {
            m["id"]: m["timestamp"]
            for m in self.publicaciones()
            if m.get("media_product_type") == "REELS" and dia_local(m["timestamp"]) == dia
        }

    def publicar(self, video_url, pedido, dia, anteriores=(), pausa=20, intentos=30):
        contenedor = self.post(
            f"{CUENTA_IG}/media",
            media_type="REELS",
            video_url=video_url,
            caption=pedido["caption"],
            thumb_offset=pedido.get("thumb_offset", 1200),
            share_to_feed="true",
            is_ai_generated="true",
        )["id"]
        self._esperar(contenedor, pausa, intentos)
        try:
            media = self.post(f"{CUENTA_IG}/media_publish", creation_id=contenedor)["id"]
        except (ErrorPublicador, OSError) as error:
            # La respuesta pudo perderse después de publicar. Volver a pedirlo podría
            # duplicar el Reel, así que se mira qué pasó en vez de reintentar.
            time.sleep(pausa)
            if self._estado(contenedor) != "PUBLISHED":
                raise error
            nuevos = [id_ for id_ in self.reels_de(dia) if id_ not in anteriores]
            if not nuevos:
                raise ErrorPublicador(
                    "Instagram dice que publicó, pero el Reel todavía no aparece. "
                    "Miralo en la app antes de reintentar."
                ) from error
            media = nuevos[0]
        try:
            enlace = self.get(media, fields="permalink").get("permalink")
        except (ErrorPublicador, OSError):
            enlace = None  # Ya está publicado: no tener el enlace no es una falla.
        return {"id": media, "enlace": enlace}

    def _estado(self, contenedor):
        return self.get(contenedor, fields="status_code").get("status_code")

    def _esperar(self, contenedor, pausa, intentos):
        for _ in range(intentos):
            estado = self._estado(contenedor)
            if estado == "FINISHED":
                return
            if estado in ("ERROR", "EXPIRED"):
                raise ErrorPublicador(f"Instagram no pudo procesar el video ({estado}).")
            time.sleep(pausa)
        raise ErrorPublicador("Instagram no terminó de procesar el video a tiempo.")

    def estadisticas(self):
        filas = []
        for m in self.publicaciones():
            if m.get("media_product_type") != "REELS" or dia_local(m["timestamp"]) < DESDE:
                continue
            fila = {
                "id": m["id"],
                "publicado": m["timestamp"],
                "enlace": m.get("permalink"),
            }
            try:
                datos = self.get(f"{m['id']}/insights", metric=METRICAS_IG)["data"]
                fila.update({d["name"]: d["values"][0]["value"] for d in datos})
            except ErrorApi as error:
                fila["error"] = str(error)
            filas.append(fila)
        return filas


def renovar_instagram():
    """Cambia la clave de Instagram por una nueva de 60 días y la guarda."""
    vieja = clave("IG_TOKEN")
    clave("GH_TOKEN")
    repo = clave("GITHUB_REPOSITORY")
    # Primero se comprueba que se pueda guardar, para no pedir una clave que se pierda.
    subprocess.run(
        ["gh", "secret", "list", "--repo", repo], check=True, stdout=subprocess.DEVNULL
    )
    nueva = leer_json(
        "Instagram",
        pedir(
            IG_RENOVAR,
            params={"grant_type": "ig_refresh_token", "access_token": vieja},
        ),
    )
    ocultar(nueva["access_token"])
    subprocess.run(
        ["gh", "secret", "set", "IG_TOKEN", "--repo", repo],
        input=nueva["access_token"],
        text=True,
        check=True,
    )
    print(f"Clave de Instagram renovada por {int(nueva['expires_in']) // 86400} días.")


# --- YouTube ----------------------------------------------------------------


class YouTube:
    def __init__(self):
        cuerpo = urllib.parse.urlencode(
            {
                "client_id": clave("YT_CLIENT_ID"),
                "client_secret": clave("YT_CLIENT_SECRET"),
                "refresh_token": clave("YT_REFRESH_TOKEN"),
                "grant_type": "refresh_token",
            }
        ).encode()
        token = leer_json("Google", pedir(GOOGLE_TOKEN, metodo="POST", datos=cuerpo))
        ocultar(token["access_token"])
        self.auth = {"Authorization": f"Bearer {token['access_token']}"}

    def get(self, url, **params):
        return leer_json("YouTube", pedir(url, params=params, cabeceras=self.auth))

    def _canal(self):
        canales = self.get(f"{YT}/channels", part="snippet,contentDetails", mine="true")
        if not canales.get("items"):
            raise ErrorPublicador("La cuenta de Google autorizada no tiene canal.")
        return canales["items"][0]

    def verificar(self):
        canal = self._canal()
        propio = self.get(f"{YT}/videos", part="snippet", id=VIDEO_DEL_CANAL)
        if not propio.get("items"):
            raise ErrorPublicador(f"No se encontró el video de control {VIDEO_DEL_CANAL}.")
        if propio["items"][0]["snippet"]["channelId"] != canal["id"]:
            raise ErrorPublicador(
                f"La clave de YouTube es de otro canal ({canal['snippet']['title']})."
            )
        return canal["snippet"]["title"]

    def subidos_el(self, dia):
        lista = self._canal()["contentDetails"]["relatedPlaylists"]["uploads"]
        subidos = self.get(
            f"{YT}/playlistItems", part="snippet", playlistId=lista, maxResults=20
        )
        return {
            v["snippet"]["resourceId"]["videoId"]: v["snippet"]["publishedAt"]
            for v in subidos.get("items", [])
            if dia_local(v["snippet"]["publishedAt"]) == dia
        }

    def publicar(self, archivo, pedido, privacidad, pausa=10):
        ficha = {
            "snippet": {
                "title": pedido["title"],
                "description": pedido["description"],
                "categoryId": "27",
                "defaultLanguage": "es",
                "defaultAudioLanguage": "es",
            },
            "status": {"privacyStatus": privacidad, "selfDeclaredMadeForKids": False},
        }
        video = archivo.read_bytes()
        inicio = pedir(
            YT_SUBIDA,
            metodo="POST",
            params={"uploadType": "resumable", "part": "snippet,status"},
            datos=json.dumps(ficha).encode(),
            cabeceras={
                **self.auth,
                "Content-Type": "application/json; charset=UTF-8",
                "X-Upload-Content-Type": "video/mp4",
                "X-Upload-Content-Length": str(len(video)),
            },
        )
        leer_json("YouTube", inicio)
        resultado = self._subir(inicio[1]["Location"], video, pausa)
        return {
            "id": resultado["id"],
            "enlace": f"https://www.youtube.com/watch?v={resultado['id']}",
            "privacidad": resultado.get("status", {}).get("privacyStatus"),
        }

    def _subir(self, sesion, video, pausa, intentos=5):
        """Sube el archivo; si se corta, sigue la misma subida, que no puede duplicarse."""
        total = len(video)
        desde = 0
        for intento in range(intentos):
            if intento:
                time.sleep(pausa * intento)
            try:
                if intento:
                    respuesta = pedir(
                        sesion,
                        metodo="PUT",
                        datos=b"",
                        cabeceras={**self.auth, "Content-Range": f"bytes */{total}"},
                    )
                    if respuesta[0] == 308:
                        rango = respuesta[1].get("Range")
                        desde = int(rango.rsplit("-", 1)[1]) + 1 if rango else 0
                    elif respuesta[0] < 500:
                        return leer_json("YouTube", respuesta)
                    else:
                        continue
                respuesta = pedir(
                    sesion,
                    metodo="PUT",
                    datos=video[desde:],
                    cabeceras={
                        **self.auth,
                        "Content-Type": "video/mp4",
                        "Content-Range": f"bytes {desde}-{total - 1}/{total}",
                    },
                    espera=300,
                )
            except OSError:
                continue
            if respuesta[0] != 308 and respuesta[0] < 500:
                return leer_json("YouTube", respuesta)
        raise ErrorPublicador("La subida a YouTube se cortó varias veces.")

    def estadisticas(self):
        informe = self.get(
            YT_ANALYTICS,
            ids="channel==MINE",
            startDate=DESDE,
            endDate=ahora().date().isoformat(),
            metrics=METRICAS_YT,
            dimensions="video",
            sort="-views",
            maxResults=200,
        )
        nombres = [c["name"] for c in informe.get("columnHeaders", [])]
        return [dict(zip(nombres, fila)) for fila in informe.get("rows") or []]


# --- Pedido del turno -------------------------------------------------------


def leer_modo(raiz):
    """MODO y permiso de Instagram, según registro.md. Ante la duda, privado."""
    texto = (raiz / "registro.md").read_text(encoding="utf-8")
    modo = re.search(r"^MODO:\s*(\w+)", texto, re.M)
    instagram = re.search(r"^INSTAGRAM:\s*(\w+)", texto, re.M)
    publico = bool(modo) and modo[1].lower() in ("publico", "público")
    return publico, publico and bool(instagram) and instagram[1].lower() == "habilitado"


def validar(pedido, raiz):
    video = pedido.get("video", "")
    if not re.fullmatch(r"videos/\d{3,}-[A-Za-z0-9._-]+\.mp4", video):
        raise ErrorPublicador(f"Ruta de video no válida: {video!r}")
    if not (raiz / video).is_file():
        raise ErrorPublicador(f"No existe {video}")
    caption = pedido.get("instagram", {}).get("caption", "")
    if not 0 < len(caption) <= 2200:
        raise ErrorPublicador("El caption de Instagram debe tener de 1 a 2200 caracteres.")
    if len(re.findall(r"#\w", caption)) > 30:
        raise ErrorPublicador("Instagram acepta hasta 30 hashtags.")
    titulo = pedido.get("youtube", {}).get("title", "")
    descripcion = pedido.get("youtube", {}).get("description", "")
    if not 0 < len(titulo) <= 100:
        raise ErrorPublicador("El título de YouTube debe tener de 1 a 100 caracteres.")
    if not 0 < len(descripcion.encode()) <= 5000:
        raise ErrorPublicador("La descripción de YouTube es demasiado larga o falta.")
    if re.search(r"[<>]", titulo + descripcion):
        raise ErrorPublicador("YouTube no acepta los signos < y >.")


def pedido_de(dia, turno, raiz):
    """El único pedido para este día y turno. Los demás no se publican."""
    elegidos = []
    for archivo in sorted((raiz / "publicar").glob("*.json")):
        pedido = json.loads(archivo.read_text(encoding="utf-8"))
        if pedido.get("fecha") != dia:
            continue
        if pedido.get("turno") not in TURNOS:
            raise ErrorPublicador(f'{archivo.name}: el turno debe ser "mediodia" o "tarde".')
        if pedido["turno"] == turno:
            elegidos.append((archivo.stem, pedido))
    if len(elegidos) > 1:
        raise ErrorPublicador(
            f"Hay {len(elegidos)} pedidos para {dia}, turno {turno}; tiene que haber uno."
        )
    return elegidos[0] if elegidos else None


def leer_resultados(raiz):
    return {
        archivo.stem: json.loads(archivo.read_text(encoding="utf-8"))
        for archivo in (raiz / "publicar" / "resultados").glob("*.json")
    }


def numero(video):
    return re.match(r"videos/(\d+)-", video)[1]


def comprobar_nunca_publicado(red, video, raiz):
    """Frena si este número de video ya salió alguna vez en esa red."""
    nro = numero(video)
    for nombre, anterior in leer_resultados(raiz).items():
        if anterior.get(red, {}).get("id") and numero(anterior["video"]) == nro:
            raise ErrorPublicador(f"El video {nro} ya salió en {red} (pedido {nombre}).")
    # registro.md tiene también lo que se publicó con Windsor.
    marca = {"instagram": r"Instagram media \d+", "youtube": r"youtube\.com/watch\?v="}[red]
    registro = (raiz / "registro.md").read_text(encoding="utf-8")
    for linea in re.findall(rf"^- {nro} \|.*$", registro, re.M):
        if re.search(marca, linea):
            raise ErrorPublicador(f"El video {nro} ya figura publicado en {red} en registro.md.")


def comprobar_cupo(red, publicados, turno, raiz):
    """Un video por turno y dos por día. `publicados` es {id: fecha} de hoy en esa red."""
    # Un video del mediodía que terminó de salir pasadas las 17 sigue siendo del mediodía.
    turnos = {
        r[red]["id"]: r["turno"]
        for r in leer_resultados(raiz).values()
        if r.get(red, {}).get("id")
    }
    for id_, fecha in publicados.items():
        if turnos.get(id_, turno_de(hora_local(fecha))) == turno:
            raise ErrorPublicador(f"En el turno {turno} ya salió un video en {red} ({id_}).")
    if len(publicados) >= len(TURNOS):
        raise ErrorPublicador(f"Hoy ya salieron {len(publicados)} videos en {red}.")


def guardar(ruta, contenido):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(
        json.dumps(contenido, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def url_publica(video):
    # Con el commit en la dirección, Instagram baja exactamente este archivo.
    url = "https://raw.githubusercontent.com/{}/{}/{}".format(
        clave("GITHUB_REPOSITORY"), clave("GITHUB_SHA"), video
    )
    estado, _, _ = pedir(url, metodo="HEAD")
    if estado != 200:
        raise ErrorPublicador(f"El enlace público del video respondió {estado}.")
    return url


def publicar_instagram(pedido, raiz):
    comprobar_nunca_publicado("instagram", pedido["video"], raiz)
    ig = Instagram()
    ig.verificar()
    hoy = ig.reels_de(pedido["fecha"])
    comprobar_cupo("instagram", hoy, pedido["turno"], raiz)
    return ig.publicar(
        url_publica(pedido["video"]), pedido["instagram"], pedido["fecha"], hoy
    )


def publicar_youtube(pedido, raiz, publico):
    comprobar_nunca_publicado("youtube", pedido["video"], raiz)
    yt = YouTube()
    yt.verificar()
    hoy = yt.subidos_el(pedido["fecha"])
    comprobar_cupo("youtube", hoy, pedido["turno"], raiz)
    return yt.publicar(
        raiz / pedido["video"], pedido["youtube"], "public" if publico else "private"
    )


def publicar(raiz=RAIZ):
    """Publica primero en Instagram y después en YouTube. Devuelve True si salió todo."""
    momento = ahora()
    dia, turno = momento.date().isoformat(), turno_de(momento)
    encontrado = pedido_de(dia, turno, raiz)
    if not encontrado:
        print(f"No hay ningún pedido para {dia}, turno {turno}. No se publicó nada.")
        return True
    nombre, pedido = encontrado
    validar(pedido, raiz)
    publico, instagram_habilitado = leer_modo(raiz)

    ruta = raiz / "publicar" / "resultados" / f"{nombre}.json"
    resultado = leer_resultados(raiz).get(nombre, {})
    ya_salio = any(resultado.get(red, {}).get("id") for red in ("instagram", "youtube"))
    if ya_salio and (resultado["fecha"], resultado["turno"]) != (dia, turno):
        # Cambiarle la fecha borraría a qué turno perteneció lo que ya salió.
        raise ErrorPublicador(f"El pedido {nombre} ya se usó el {resultado['fecha']}.")
    resultado.update(fecha=dia, turno=turno, video=pedido["video"])

    redes = {"youtube": lambda: publicar_youtube(pedido, raiz, publico)}
    if instagram_habilitado:
        redes = {"instagram": lambda: publicar_instagram(pedido, raiz), **redes}
    else:
        resultado["instagram"] = {"omitido": "MODO privado o Instagram no habilitado"}

    todo_bien = True
    for red, accion in redes.items():
        if resultado.get(red, {}).get("id"):
            print(f"{red}: ya estaba publicado, no se repite.")
            continue
        try:
            resultado[red] = accion()
            print(f"{red}: publicado, {resultado[red]['enlace']}")
        except (ErrorPublicador, OSError, KeyError) as error:
            todo_bien = False
            resultado[red] = {"error": str(error)}
            print(f"{red}: NO se publicó. {error}")
        # Se guarda después de cada red, para que un corte no borre lo ya publicado.
        guardar(ruta, resultado)
    guardar(ruta, resultado)
    return todo_bien


# --- Comandos ---------------------------------------------------------------


def en_cada_red(accion):
    """Ejecuta la acción en las dos redes aunque una falle."""
    salida, todo_bien = {}, True
    for nombre, clase in (("instagram", Instagram), ("youtube", YouTube)):
        try:
            salida[nombre] = accion(clase())
        except (ErrorPublicador, OSError, KeyError) as error:
            todo_bien = False
            salida[nombre] = {"error": str(error)}
            print(f"{nombre}: {error}")
    return salida, todo_bien


def verificar():
    def comprobar(red):
        cuenta = red.verificar()
        red.estadisticas()  # Comprueba también el permiso de leer estadísticas.
        return cuenta

    cuentas, todo_bien = en_cada_red(comprobar)
    for red, cuenta in cuentas.items():
        if isinstance(cuenta, str):
            print(f"{red}: clave correcta, cuenta {cuenta}")
    return todo_bien


def estadisticas(raiz=RAIZ):
    datos, todo_bien = en_cada_red(lambda red: red.estadisticas())
    guardar(
        raiz / "datos" / "estadisticas.json",
        {"leido": ahora().isoformat(timespec="minutes"), **datos},
    )
    return todo_bien


def main():
    comandos = {
        "verificar": verificar,
        "publicar": publicar,
        "estadisticas": estadisticas,
        "renovar": lambda: renovar_instagram() is None,
    }
    if len(sys.argv) != 2 or sys.argv[1] not in comandos:
        sys.exit(__doc__)
    try:
        sys.exit(0 if comandos[sys.argv[1]]() else 1)
    except ErrorPublicador as error:
        sys.exit(f"Error: {error}")


if __name__ == "__main__":
    main()
