# Evoluciones - Así nació

Segunda línea de videos, pedida por Luciano el 2026-12-30: cómo fue cambiando un mismo invento hasta hoy. **Una por día, a las 12:30.** A las 18:35 sigue el video de origen (`inventos.md`). El mismo día no se repite el invento en las dos líneas.

La corrida del mediodía toma el PRIMERO de "Pendientes". Luciano puede agregar, quitar o reordenar. La numeración es la misma de todos los videos (`videos/NNN-evolucion-tema.mp4`).

## Pendientes (en orden)
Formato: invento | etapas que se ven | idea de gancho | votación final. Las etapas y los ganchos son una guía SIN VERIFICAR: hay que confirmar cada año y cada dato antes de usarlos.
2. (EN PROCESO: 015, 2027-01-02, mediodía) El teléfono | de pared, de disco, celular ladrillo, con tapa, pantalla | uno que no te dejaba moverte | ¿disco o tapita?
3. La tele | caja con pantalla mínima, mueble, tubo a color, plana | se veía más el mueble que la imagen | ¿tubo o plana?
4. El reloj | de sol, de agua, de torre, de bolsillo, pulsera, digital | uno que de noche no servía | ¿agujas o números?
5. La plancha | con brasas, de hierro al fuego, eléctrica, a vapor | adentro llevaba brasas prendidas | ¿planchás o arrugado?
6. El auto | tres ruedas, a manivela, cerrado, eléctrico | arrancarlo te podía quebrar el brazo | ¿clásico o eléctrico?
7. La cámara de fotos | cajón, de fuelle, de rollo, digital, celular | posar era aguantar sin moverse | ¿rollo o celular?
8. El lavarropas | tabla, tina con manija, con rodillos, automático | los rodillos agarraban los dedos | ¿a mano o automático?
9. La computadora | sala entera, de escritorio, portátil, en el bolsillo | un cuarto entero para hacer cuentas | ¿escritorio o portátil?
10. La música en casa | cilindro, disco, casete, disco compacto, celular | había que darle manija | ¿vinilo o celular?
11. La luz | fogata, vela, lámpara de aceite, bombita, LED | leer de noche llenaba todo de humo | ¿vela o LED?
12. El paraguas | sombrilla, armazón pesado, plegable | nació para el sol | ¿paraguas o mojarse?
13. La afeitadora | navaja, maquinita, eléctrica | un temblor y te cortabas | ¿navaja o eléctrica?
14. La cocina | fuego en el piso, a leña, a gas, inducción | el humo quedaba adentro | ¿leña o gas?

## Hechos
- La bicicleta (013, 2027-01-01)

## Cómo se hace
Vale todo lo de `proyecto-3d/README.md` y `voces/README.md` (duración, controles, voz, gancho de 2,5 s o más, bucle). Copiar `proyecto-3d/evo-01-bicicleta`, no `heladera`. Lo propio de esta línea:
- **Un solo objeto que se transforma sin cortes** mientras se usa. Nada de fotos en fila ni una lista de modelos. En `film.js`, `K` guarda las medidas de cada etapa y `KEYS` dice cuándo pasa de una a otra.
- **4 o 5 etapas**, con el año grande arriba, que corre durante el cambio, y "Hoy" al final. Cambian también el paisaje y la ropa. Cada año en pantalla tiene su fuente en `FACTS.md`.
- **Cada cambio resuelve el problema del anterior**: la historia es "tenía este problema, entonces...", no una enumeración.
- **Gancho:** la etapa más peligrosa o ridícula, en plena acción, congelada antes del desenlace. El desenlace llega a mitad del video.
- **Un primer plano** de la pieza que cambió todo, funcionando (en la bici, la cadena).
- **Cierre:** votar entre dos etapas con una palabra, y el objeto se convierte en cada una al nombrarla. La última es la del gancho y cierra el bucle. En esta línea no se alterna con "Mandáselo".
- El render tarda unos 6 minutos: revisar antes con `hoja.sh`.
- En `registro.md`, anotar `línea: evolución`, para comparar con los de origen. Esa comparación mezcla formato y horario: decirlo siempre al dar el resultado.

## Textos de la bicicleta (013)
- Instagram (thumb_offset 1000, is_ai_generated true), con los saltos de línea marcados con /: "Esta bici te tiraba de cabeza 🚲 / En 1871, para ir más rápido había que agrandar la rueda. / ¿Cuál probarías: madera o gigante? Votá con una palabra 👇 / Así nació · historia de los inventos / #bicicleta #evolucion #sabiasque #curiosidades #asinacio"
- YouTube, solo si ese día queda lugar: título "Esta bici te tiraba de cabeza 🚲 #Shorts". Descripción: "De la bici de madera sin pedales de 1817 a la de hoy: cómo la cadena trajo las ruedas chicas y los pies cerca del piso. Así nació · historia de los inventos. #Shorts #bicicleta #historia #inventos"
- Registro: "línea: evolución, estilo 3D, fondo petróleo oscuro, 19,9 s, con música, voz 7 (mujer), gancho peligro, cierre elegir entre dos".

## Textos del teléfono (015)
- Instagram (thumb_offset 1400, is_ai_generated true), con los saltos de línea marcados con /: "Alguien podía escuchar todas tus llamadas 👂 / Hacia 1892 el teléfono no tenía números: girabas una manija y una operadora te conectaba. / ¿Vos cuál querés: tapita o manija? Votá con una palabra 👇 / Así nació · historia de los inventos / #telefono #evolucion #sabiasque #curiosidades #asinacio"
- Registro: "línea: evolución, estilo 3D, fondo azul noche, 19,5 s, con música, voz 8 (hombre), gancho misterio, cierre elegir entre dos".
