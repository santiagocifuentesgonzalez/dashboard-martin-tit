# Agenda de partidos de Martín

Abre la carpeta en VS Code. En su terminal ejecuta `python3 -m http.server 8000`
y abre http://localhost:8000 en el navegador. p5.js se carga desde un CDN.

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

Pendiente de confirmar con Martín: ubicación de la cancha, hora preferida del
sábado, relevancia del aire y resultado de la prueba del panel. Las coordenadas
son de ejemplo. Probando en modo real, comprueba que cada API responde y que las
variables y horas sean las correctas para la cancha. Registra el resultado en la
bitácora del equipo.
