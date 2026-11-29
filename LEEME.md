# Agenda de partidos de Martín

Abre el [editor de p5.js](https://editor.p5js.org/), copia los archivos `index.html` y `sketch.js`, agrega `fuentes.js` al proyecto y pulsa **Run**.

La pantalla abre en modo real. Usa **Probar con datos simulados** (o agrega
`?modo=simulado` a la dirección) para cambiar la única variable de modo,
`usarSimulada`. Ambos modos usan las mismas
reglas de comparación. Los dos botones del modo simulado permiten cortar una
fuente a la vez. En modo real se consulta al abrir y cada 60 minutos. Una
respuesta recibida hace más de 75 minutos se considera antigua.

El panel toma el máximo de las horas del pronóstico que se usan para cada
franja. El criterio de temperatura es el de la ficha. Marcar un compromiso
bloquea la opción y la comparación queda incompleta cuando una franja libre
carece de clima o de aire. Cuando ambas opciones cumplen el criterio de clima
se elige el menor US AQI y, si empatan, la mayor duración de juego.


Las consultas usan el punto cartográfico de la cancha del Complejo Puente Nuevo (−33.36382, −70.51045).
