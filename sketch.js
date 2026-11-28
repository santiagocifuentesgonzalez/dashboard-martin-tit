// Para Martín. Apoya la decisión de cuándo organizar un partido en La Dehesa.
// Datos de las APIs Weather Forecast y Air Quality de Open-Meteo (CAMS para aire).
// Las coordenadas y el uso de US AQI como desempate están pendientes de validación.
const usarSimulada = new URLSearchParams(window.location.search).get("modo") === "simulado";
const latitud = -33.35;
const longitud = -70.53;
const zona = "America/Santiago";
const minutosConsulta = 60;
const edadMaxima = 75 * 60;
const temperaturaLimite = 26;
const falla = { clima: false, aire: false };
const formateadorLocal = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zona, dateStyle: "short", timeStyle: "short", hourCycle: "h23"
});
const diaSemana = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const campos = id => document.getElementById(id);

function horaLocal(fecha = new Date()) {
  const partes = formateadorLocal.format(fecha);
  return partes.replace(" ", "T");
}

function fechaDisponible(validarDia, hora) {
  const ahora = horaLocal();
  const fecha = new Date(ahora.slice(0, 10) + "T12:00:00Z");
  for (let i = 0; i < 8; i++) {
    const dia = fecha.toISOString().slice(0, 10);
    if (validarDia(fecha.getUTCDay()) && dia + "T" + hora > ahora) return dia;
    fecha.setUTCDate(fecha.getUTCDate() + 1);
  }
}

function estadoFuente(nombre) {
  if (falla[nombre]) return "sin datos";
  if (usarSimulada) return "al día";
  const edad = segundosSinDatos(nombre);
  if (!Number.isFinite(edad)) return "sin datos";
  return edad > edadMaxima ? "dato viejo" : "al día";
}

function leerHoras(nombre, fecha, horas, variables) {
  if (estadoFuente(nombre) !== "al día") return null;
  const datos = datosDe(nombre)?.hourly;
  if (!Array.isArray(datos?.time)) return null;
  const filas = horas.map(hora => {
    const indice = datos.time.indexOf(fecha + "T" + hora);
    return variables.map(variable => datos[variable]?.[indice]);
  });
  return filas.every(fila => fila.every(Number.isFinite)) ? filas : null;
}

function leerClima(opcion) {
  if (falla.clima) return null;
  const temperatura = usarSimulada ? [[opcion.sabado ? 22 : 25]]
    : leerHoras("clima", opcion.fecha, opcion.horas, ["temperature_2m"]);
  // La precipitación de Open-Meteo se acumula en la hora anterior al sello.
  const lluvia = usarSimulada ? [[0]]
    : leerHoras("clima", opcion.fecha, opcion.horas.map(hora =>
        horaTexto(Number(hora.slice(0, 2)) * 60 + 60)
      ), ["precipitation"]);
  if (!temperatura || !lluvia) return null;
  return {
    temperatura: Math.max(...temperatura.map(fila => fila[0])),
    lluvia: Math.max(...lluvia.map(fila => fila[0]))
  };
}

function leerAire(opcion) {
  if (falla.aire) return null;
  const filas = usarSimulada
    ? [[opcion.sabado ? 42 : 55, opcion.sabado ? 7 : 12]]
    : leerHoras("aire", opcion.fecha, opcion.horas, ["us_aqi", "pm2_5"]);
  if (!filas) return null;
  return {
    aqi: Math.max(...filas.map(fila => fila[0])),
    pm25: Math.max(...filas.map(fila => fila[1]))
  };
}

function horaTexto(minutos) {
  return String(Math.floor(minutos / 60)).padStart(2, "0") + ":" +
    String(minutos % 60).padStart(2, "0");
}

function construirOpcion(sabado) {
  const clave = sabado ? "Sabado" : "Semana";
  const fecha = campos("fecha" + clave).value;
  const inicio = sabado ? campos("horaSabado").value : "15:00";
  const [h, m] = inicio.split(":").map(Number);
  const duracion = sabado ? 60 : 40;
  const primerMinuto = h * 60 + m;
  const fin = primerMinuto + duracion;
  const dia = new Date(fecha + "T12:00:00Z").getUTCDay();
  const horas = [];
  for (let minuto = Math.floor(primerMinuto / 60) * 60; minuto < fin; minuto += 60) {
    horas.push(horaTexto(minuto));
  }
  const opcion = {
    sabado, fecha, horas, dia: diaSemana[dia] || "",
    titulo: sabado ? "Sábado" : "Entre semana",
    horario: inicio ? inicio + "–" + horaTexto(fin) : "Hora pendiente",
    duracion, motivo: ""
  };
  if (!fecha || !inicio) opcion.motivo = "Completa fecha y hora.";
  else if (sabado ? dia !== 6 || h < 6 || h >= 12 || fin > 15 * 60 : dia < 1 || dia > 5) {
    opcion.motivo = "Elige un día y una hora de la franja indicada.";
  } else if (fecha + "T" + inicio <= horaLocal()) opcion.motivo = "Ese horario ya pasó.";
  else if (campos("ocupado" + clave).checked) opcion.motivo = "Hay un compromiso en la agenda.";
  if (opcion.motivo) return opcion;
  opcion.clima = leerClima(opcion);
  opcion.aire = leerAire(opcion);
  return opcion;
}

function comparar(opciones) {
  const libres = opciones.filter(opcion => !opcion.motivo);
  if (!libres.length) return "No hay horarios disponibles en la agenda.";
  if (libres.some(opcion => !opcion.clima || !opcion.aire)) {
    return "Comparación incompleta. Faltan datos vigentes para uno o más horarios libres.";
  }
  const aptas = libres.filter(({clima}) => clima.lluvia === 0 && clima.temperatura < temperaturaLimite);
  if (!aptas.length) return "Ninguna franja libre cumple el criterio de clima: sin lluvia prevista y menos de 26 °C.";
  const [elegida, otra] = aptas.sort((a, b) => a.aire.aqi - b.aire.aqi || b.duracion - a.duracion);
  const razon = !otra ? "es la única franja libre que cumple el criterio de clima"
    : elegida.aire.aqi < otra.aire.aqi ? "tiene el menor US AQI previsto entre las franjas aptas"
    : "con el mismo US AQI, permite jugar más minutos";
  return elegida.titulo + " " + elegida.horario + ": " + razon + ".";
}

function filasOpcion(opcion) {
  if (opcion.motivo) return [opcion.motivo];
  return [
    opcion.clima ? `Temperatura máx. · ${opcion.clima.temperatura} °C` : "Temperatura · sin datos para esta franja",
    opcion.clima ? `Precipitación horaria máx. · ${opcion.clima.lluvia} mm` : "Precipitación · sin datos para esta franja",
    opcion.aire ? `US AQI máx. · ${opcion.aire.aqi}` : "US AQI · sin datos para esta franja",
    opcion.aire ? `PM2,5 máx. · ${opcion.aire.pm25} µg/m³` : "PM2,5 · sin datos para esta franja"
  ];
}

function dibujarTarjeta(opcion, x, y, ancho) {
  noStroke();
  fill("#ffffff");
  rect(x, y, ancho, 190, 12);
  fill("#24553c");
  textSize(17);
  text(opcion.titulo + " · " + opcion.dia + " " + opcion.fecha, x + 16, y + 27);
  fill("#182c23");
  textSize(24);
  text(opcion.horario + " · " + opcion.duracion + " min", x + 16, y + 59);
  textSize(14);
  filasOpcion(opcion).forEach((fila, i) => text(fila, x + 16, y + 91 + i * 23));
}

function setup() {
  const ancho = campos("pantalla").clientWidth;
  createCanvas(ancho, ancho < 620 ? 392 : 190).parent("pantalla");
  textFont("system-ui");
  frameRate(2);
  campos("fechaSemana").value = fechaDisponible(dia => dia >= 1 && dia <= 5, "15:00");
  campos("fechaSabado").value = fechaDisponible(dia => dia === 6, "11:00");
  const consulta = `latitude=${latitud}&longitude=${longitud}&timezone=${encodeURIComponent(zona)}&forecast_days=7`;
  if (usarSimulada) {
    campos("modo").href = window.location.pathname;
    campos("modo").textContent = "Volver al pronóstico en vivo";
    campos("pruebas").hidden = false;
    campos("fallaClima").onclick = () => falla.clima = !falla.clima;
    campos("fallaAire").onclick = () => falla.aire = !falla.aire;
  } else {
    cargarFuente("clima", `https://api.open-meteo.com/v1/forecast?${consulta}&hourly=temperature_2m,precipitation`, minutosConsulta);
    cargarFuente("aire", `https://air-quality-api.open-meteo.com/v1/air-quality?${consulta}&hourly=us_aqi,pm2_5`, minutosConsulta);
  }
}

function mostrarTexto(id, contenido) {
  const elemento = campos(id);
  if (elemento.textContent !== contenido) elemento.textContent = contenido;
}

function draw() {
  const opciones = [construirOpcion(false), construirOpcion(true)];
  mostrarTexto("mensaje", comparar(opciones));
  mostrarTexto("estados", `${usarSimulada ? "Datos simulados" : "Pronóstico en línea"} · Clima: ${estadoFuente("clima")} · Aire: ${estadoFuente("aire")} · Criterio de aire provisional`);
  mostrarTexto("detalle", opciones.map(opcion =>
    [opcion.titulo, opcion.fecha, opcion.horario, ...filasOpcion(opcion)].join(". ")
  ).join(". "));
  clear();
  const compacto = width < 620;
  const ancho = compacto ? width : (width - 12) / 2;
  dibujarTarjeta(opciones[0], 0, 0, ancho);
  dibujarTarjeta(opciones[1], compacto ? 0 : ancho + 12, compacto ? 202 : 0, ancho);
}

function windowResized() {
  const ancho = campos("pantalla").clientWidth;
  resizeCanvas(ancho, ancho < 620 ? 392 : 190);
}
