"""Pruebas sin internet: un servidor de mentira reemplaza a Instagram y YouTube.

    python3 -m unittest discover publicador
"""

import contextlib
import io
import json
import os
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from unittest import mock
from urllib.parse import parse_qs, urlparse

import publicador as p

HOY = "2027-01-15"
CANAL = {
    "id": "canal-1",
    "snippet": {"title": "Así nació"},
    "contentDetails": {"relatedPlaylists": {"uploads": "lista-1"}},
}


class RedesFalsas:
    """Imita las respuestas de las API y anota cada pedido."""

    def __init__(self):
        self.pedidos = []
        self.reels = []
        self.subidos = []
        self.cuenta_ig = p.CUENTA_IG
        self.canal_del_video = "canal-1"
        self.publicar_ig = lambda: (200, {}, {"id": "media-9"})
        self.estado_contenedor = "FINISHED"
        self.respuestas_subida = [(200, {}, {"id": "yt-9", "status": {"privacyStatus": "public"}})]

    def cuantos(self, texto):
        return sum(texto in url for _, url, _ in self.pedidos)

    def __call__(self, url, *, metodo="GET", params=None, datos=None, cabeceras=None, espera=60):
        campos = dict(params or {})
        if datos and metodo == "POST" and not datos.startswith(b"{"):
            campos.update({k: v[0] for k, v in parse_qs(datos.decode()).items()})
        self.pedidos.append((metodo, url, campos if not (datos or b"").startswith(b"{") else json.loads(datos)))
        estado, cab, cuerpo = self.responder(metodo, urlparse(url), cabeceras or {})
        return estado, cab, json.dumps(cuerpo).encode()

    def responder(self, metodo, url, cabeceras):
        ruta = url.path
        if url.netloc == "raw.githubusercontent.com":
            return 200, {}, {}
        if url.netloc == "oauth2.googleapis.com":
            return 200, {}, {"access_token": "acceso"}
        if ruta.endswith("/media_publish"):
            return self.publicar_ig()
        if ruta.endswith("/me"):
            return 200, {}, {"user_id": self.cuenta_ig, "username": "cuenta"}
        if ruta.endswith("/media"):
            return (200, {}, {"id": "cont-1"}) if metodo == "POST" else (200, {}, {"data": self.reels})
        if ruta.endswith("/cont-1"):
            return 200, {}, {"status_code": self.estado_contenedor}
        if ruta.endswith("/insights"):
            return 200, {}, {"data": [{"name": "reach", "values": [{"value": 100}]}]}
        if ruta.endswith("/media-9"):
            return 200, {}, {"permalink": "https://instagram.com/reel/x"}
        if ruta.endswith("/channels"):
            return 200, {}, {"items": [CANAL]}
        if ruta.endswith("/playlistItems"):
            return 200, {}, {"items": self.subidos}
        if ruta.endswith("/reports"):
            return 200, {}, {"columnHeaders": [{"name": "video"}, {"name": "views"}], "rows": [["a", 5]]}
        if ruta.startswith("/upload/"):
            return 200, {"Location": "https://subida.example/sesion"}, {}
        if url.netloc == "subida.example":
            return self.respuestas_subida.pop(0)
        if ruta.endswith("/v3/videos"):
            return 200, {}, {"items": [{"snippet": {"channelId": self.canal_del_video}}]}
        return 200, {}, {}


class Base(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.raiz = Path(carpeta.name)
        (self.raiz / "videos").mkdir()
        (self.raiz / "publicar").mkdir()
        (self.raiz / "videos/026-x.mp4").write_bytes(b"0123456789")
        self.hora = datetime(2027, 1, 15, 18, 40, tzinfo=p.ZONA)
        self.registro("MODO: publico\nINSTAGRAM: habilitado (cuenta x)\n")
        self.pedido()
        self.red = RedesFalsas()
        claves = {
            "IG_TOKEN": "ig-secreto",
            "YT_CLIENT_ID": "id",
            "YT_CLIENT_SECRET": "cs",
            "YT_REFRESH_TOKEN": "rt",
            "GITHUB_REPOSITORY": "dueno/repo",
            "GITHUB_SHA": "abc",
        }
        self.salida = io.StringIO()
        for parche in (
            mock.patch.dict(os.environ, claves),
            mock.patch.object(p, "pedir", self.red),
            mock.patch.object(p.time, "sleep"),
            mock.patch.object(p, "ahora", lambda: self.hora),
            contextlib.redirect_stdout(self.salida),
        ):
            parche.__enter__()
            self.addCleanup(parche.__exit__, None, None, None)

    def registro(self, texto):
        (self.raiz / "registro.md").write_text(texto, encoding="utf-8")

    def pedido(self, nombre="026-x", **cambios):
        pedido = {
            "fecha": HOY,
            "turno": "tarde",
            "video": "videos/026-x.mp4",
            "instagram": {"caption": "Hola #asinacio"},
            "youtube": {"title": "Hola #Shorts", "description": "Texto"},
            **cambios,
        }
        (self.raiz / f"publicar/{nombre}.json").write_text(json.dumps(pedido), encoding="utf-8")

    def resultado(self):
        return json.loads((self.raiz / "publicar/resultados/026-x.json").read_text())


class Publicar(Base):
    def test_publica_en_las_dos_redes(self):
        self.assertTrue(p.publicar(self.raiz))
        r = self.resultado()
        self.assertEqual((r["instagram"]["id"], r["youtube"]["id"]), ("media-9", "yt-9"))
        contenedor = next(c for m, u, c in self.red.pedidos if m == "POST" and u.endswith("/media"))
        self.assertEqual(contenedor["is_ai_generated"], "true")
        self.assertEqual(
            contenedor["video_url"],
            "https://raw.githubusercontent.com/dueno/repo/abc/videos/026-x.mp4",
        )

    def test_repetir_no_duplica(self):
        p.publicar(self.raiz)
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish"), 1)
        self.assertEqual(self.red.cuantos("/upload/"), 1)

    def test_pedido_de_otro_dia_no_se_publica(self):
        self.pedido(fecha="2027-01-14")
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.pedidos, [])

    def test_dos_pedidos_para_el_turno_es_error(self):
        self.pedido("027-y")
        with self.assertRaises(p.ErrorPublicador):
            p.publicar(self.raiz)
        self.assertEqual(self.red.pedidos, [])

    def test_si_ya_salio_algo_en_el_turno_no_publica(self):
        # 01:00 UTC del 16 todavía es 15 en Uruguay.
        self.red.reels = [
            {"id": "otro", "timestamp": "2027-01-16T01:00:00+0000", "media_product_type": "REELS"}
        ]
        self.red.subidos = [
            {"snippet": {"publishedAt": "2027-01-15T20:00:00Z", "resourceId": {"videoId": "v"}}}
        ]
        self.assertFalse(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish") + self.red.cuantos("/upload/"), 0)

    def al_mediodia(self):
        """Publica el 027 al mediodía y deja las redes como quedarían después."""
        self.hora = self.hora.replace(hour=12, minute=50)
        (self.raiz / "videos/027-y.mp4").write_bytes(b"abc")
        self.pedido("027-y", turno="mediodia", video="videos/027-y.mp4")
        self.red.publicar_ig = lambda: (200, {}, {"id": "media-m"})
        self.red.respuestas_subida.insert(0, (200, {}, {"id": "yt-m"}))
        self.assertTrue(p.publicar(self.raiz))
        self.hora = self.hora.replace(hour=18, minute=40)
        self.red.publicar_ig = lambda: (200, {}, {"id": "media-9"})

    def ya_salio(self, *publicaciones):
        self.red.reels = [
            {"id": f"media-{i}", "timestamp": f"2027-01-15T{h}:00+0000", "media_product_type": "REELS"}
            for i, h in publicaciones
        ]
        self.red.subidos = [
            {"snippet": {"publishedAt": f"2027-01-15T{h}:00Z", "resourceId": {"videoId": f"yt-{i}"}}}
            for i, h in publicaciones
        ]

    def test_dos_turnos_en_el_dia(self):
        self.al_mediodia()
        self.ya_salio(("m", "15:55"))
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish"), 2)
        self.assertEqual(self.red.cuantos("/upload/"), 2)

    def test_mediodia_que_sale_pasadas_las_17_no_frena_la_tarde(self):
        self.al_mediodia()
        self.ya_salio(("m", "20:03"))  # 17:03 en Uruguay
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish"), 2)

    def test_nunca_un_tercero(self):
        self.ya_salio(("a", "14:00"), ("b", "15:30"))
        self.assertFalse(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish") + self.red.cuantos("/upload/"), 0)

    def test_pedido_del_otro_turno_no_se_publica(self):
        self.pedido(turno="mediodia")
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.pedidos, [])

    def test_turno_mal_escrito_es_error(self):
        self.pedido(turno="noche")
        with self.assertRaises(p.ErrorPublicador):
            p.publicar(self.raiz)

    def test_un_video_no_se_repite_otro_dia_con_otro_pedido(self):
        p.publicar(self.raiz)
        self.hora = self.hora.replace(day=16)
        self.pedido("030-z", fecha="2027-01-16")
        self.assertFalse(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish"), 1)
        self.assertEqual(self.red.cuantos("/upload/"), 1)

    def test_no_se_reutiliza_un_pedido_ya_publicado(self):
        p.publicar(self.raiz)
        self.hora = self.hora.replace(day=16)
        self.pedido(fecha="2027-01-16")
        with self.assertRaises(p.ErrorPublicador):
            p.publicar(self.raiz)
        self.assertEqual(self.resultado()["fecha"], HOY)

    def test_no_repite_lo_publicado_con_windsor(self):
        self.registro(
            "MODO: publico\nINSTAGRAM: habilitado\n"
            "- 026 | X | publico (solo Instagram) | YouTube: omitido | Instagram media 123 | 19 s\n"
        )
        self.assertFalse(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish"), 0)
        self.assertEqual(self.resultado()["youtube"]["id"], "yt-9")

    def test_modo_privado(self):
        self.registro("MODO: privado\nINSTAGRAM: habilitado\n")
        p.publicar(self.raiz)
        self.assertEqual(self.red.cuantos("graph.instagram.com"), 0)
        ficha = next(c for _, u, c in self.red.pedidos if "/upload/" in u)
        self.assertEqual(ficha["status"]["privacyStatus"], "private")

    def test_sin_linea_modo_es_privado(self):
        self.registro("INSTAGRAM: habilitado\n")
        self.assertEqual(p.leer_modo(self.raiz), (False, False))

    def test_cuenta_o_canal_equivocados(self):
        self.red.cuenta_ig = "999"
        self.red.canal_del_video = "otro-canal"
        self.assertFalse(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("media_publish") + self.red.cuantos("/upload/"), 0)

    def test_falla_instagram_y_youtube_sale_igual(self):
        self.red.estado_contenedor = "ERROR"
        self.assertFalse(p.publicar(self.raiz))
        self.assertIn("error", self.resultado()["instagram"])
        self.assertEqual(self.resultado()["youtube"]["id"], "yt-9")

    def test_respuesta_perdida_al_publicar(self):
        def se_corta():
            self.red.estado_contenedor = "PUBLISHED"
            self.red.reels = [
                {
                    "id": "media-7",
                    "timestamp": "2027-01-15T21:41:00+0000",
                    "media_product_type": "REELS",
                }
            ]
            raise OSError("se cortó")

        self.red.publicar_ig = se_corta
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.resultado()["instagram"]["id"], "media-7")
        self.assertEqual(self.red.cuantos("media_publish"), 1)

    def test_subida_cortada_sigue_la_misma_sesion(self):
        self.red.respuestas_subida = [
            (503, {}, {}),
            (308, {"Range": "bytes=0-3"}, {}),
            (200, {}, {"id": "yt-9"}),
        ]
        self.assertTrue(p.publicar(self.raiz))
        self.assertEqual(self.red.cuantos("/upload/"), 1)

    def test_datos_invalidos(self):
        for cambio in (
            {"video": "../registro.md"},
            {"video": "videos/099-no-existe.mp4"},
            {"video": "videos/sin-numero.mp4"},
            {"instagram": {"caption": ""}},
            {"youtube": {"title": "a" * 101, "description": "x"}},
            {"youtube": {"title": "<b>", "description": "x"}},
        ):
            with self.subTest(cambio):
                self.pedido(**cambio)
                with self.assertRaises(p.ErrorPublicador):
                    p.publicar(self.raiz)
        self.assertEqual(self.red.pedidos, [])


class Lectura(Base):
    def test_verificar_no_publica(self):
        self.assertTrue(p.verificar())
        escrituras = [u for m, u, _ in self.red.pedidos if m != "GET" and "oauth2" not in u]
        self.assertEqual(escrituras, [])

    def test_estadisticas(self):
        self.red.reels = [
            {"id": "1", "timestamp": "2026-12-22T21:00:00+0000", "media_product_type": "REELS"},
            {"id": "0", "timestamp": "2024-01-01T21:00:00+0000", "media_product_type": "REELS"},
        ]
        self.assertTrue(p.estadisticas(self.raiz))
        datos = json.loads((self.raiz / "datos/estadisticas.json").read_text())
        self.assertEqual([(f["id"], f["reach"]) for f in datos["instagram"]], [("1", 100)])
        self.assertEqual(datos["youtube"], [{"video": "a", "views": 5}])

    def test_la_renovacion_no_muestra_la_clave(self):
        nueva = {"access_token": "clave-nueva", "expires_in": 5184000}
        self.red.responder = lambda *a: (200, {}, nueva)
        with mock.patch.dict(os.environ, {"GH_TOKEN": "t"}), mock.patch.object(
            p.subprocess, "run"
        ) as run:
            p.renovar_instagram()
        self.assertEqual(run.call_args.kwargs["input"], "clave-nueva")
        self.assertNotIn("clave-nueva", self.salida.getvalue())
        self.assertNotIn("clave-nueva", str(run.call_args.args))


if __name__ == "__main__":
    unittest.main()
