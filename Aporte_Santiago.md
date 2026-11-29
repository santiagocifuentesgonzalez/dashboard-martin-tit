# Santiago Cifuentes · Indicador y pantalla

- **Parte del proyecto:** la pantalla compara las franjas disponibles y presenta la recomendación. El indicador usa la agenda, el clima y el US AQI. La implementación contó con asistencia de IA, declarada en el informe.
- **Decisión que defenderé:** si falta un dato vigente para una franja libre, mostrar «Comparación incompleta». Recomendar solo con la fuente disponible dejaría fuera uno de los criterios.
- **Dónde verlo:** `comparar()` en [sketch.js](sketch.js). En el modo simulado, el botón **Alternar falla de aire** permite demostrar la decisión.

## Commits relacionados

- [63c22a1](https://github.com/santiagocifuentesgonzalez/dashboard-martin-tit/commit/63c22a160c6576f2c8d0fcfdb6598e0738cb8860) agrega la primera versión del dashboard.
- [3c1929a](https://github.com/santiagocifuentesgonzalez/dashboard-martin-tit/commit/3c1929aff91e832893822ebb38f95545b518cd83) activa las fuentes en vivo y añade el acceso al modo simulado.
