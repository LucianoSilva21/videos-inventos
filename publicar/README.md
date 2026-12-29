# Pedidos de publicación

Un archivo `NNN-tema.json` por video. Al llegar a `main`, GitHub lo publica si la
fecha es la de hoy y el turno es el actual: `mediodia` hasta las 17:00 de Uruguay,
`tarde` después. El resultado queda en `publicar/resultados/`.

```json
{
  "fecha": "2027-01-15",
  "turno": "tarde",
  "video": "videos/026-tema.mp4",
  "instagram": {
    "caption": "Gancho, dato, cierre y hashtags",
    "thumb_offset": 1200
  },
  "youtube": {
    "title": "Gancho con emoji #Shorts",
    "description": "Dos o tres frases y hashtags"
  }
}
```

Detalles y puesta en marcha: [publicador/README.md](../publicador/README.md).
