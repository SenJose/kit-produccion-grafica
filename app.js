/* ============================================================================
   KIT DE PRODUCCIÓN GRÁFICA — app.js
   ----------------------------------------------------------------------------
   Toda la lógica de los 4 módulos. 100 % local: las imágenes se leen con
   FileReader (dataURL) y se procesan con Canvas dentro de tu navegador.
   Ninguna petición de red, ningún servidor, ninguna imagen sale de tu equipo.

   Módulos:
     1) Bases y capas guía para Canva
     2) Composición rápida de personajes (centrado óptico + sombra)
     3) Par espejo: versión LIMPIA + versión con marca de agua anti-recorte
     4) Generador de prompts de escena (fondos con profundidad, sin texto)
   ============================================================================ */

"use strict";

/* ==========================================================================
   0) UTILIDADES GENERALES
   ========================================================================== */

const $ = (selector) => document.querySelector(selector);

/** Muestra un mensaje de estado dentro de un módulo. */
function avisar(elemento, texto, tipo = "info") {
  if (!elemento) return;
  if (!texto) {
    elemento.textContent = "";
    elemento.className = "aviso oculto";
    return;
  }
  elemento.textContent = texto;
  elemento.className = "aviso " + tipo;
}

/**
 * Lee un archivo local elegido por el usuario y lo convierte en <img>.
 * Se usa FileReader con dataURL: al no haber URLs externas, el canvas
 * nunca se "contamina" y no aparecen errores de CORS.
 */
function cargarImagenDesdeArchivo(archivo) {
  return new Promise((resolver, rechazar) => {
    if (!archivo) {
      rechazar(new Error("No se seleccionó ningún archivo."));
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => resolver(img);
      img.onerror = () => rechazar(new Error("El archivo no se pudo leer como imagen."));
      img.src = String(lector.result);
    };
    lector.onerror = () => rechazar(new Error("No se pudo leer el archivo."));
    lector.readAsDataURL(archivo);
  });
}

/** Descarga un canvas como PNG con el nombre exacto que se le pasa. */
function descargarPNG(canvas, nombreArchivo) {
  const enlace = document.createElement("a");
  enlace.download = nombreArchivo;
  enlace.href = canvas.toDataURL("image/png");
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}

/** Limpia un texto para usarlo dentro de un nombre de archivo. */
function limpiarNombre(texto, alternativa = "pieza") {
  const limpio = String(texto || "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/-+/g, "-");
  return limpio || alternativa;
}

function hexMayusculas(hex) {
  return String(hex || "#000000").toUpperCase();
}

/** Copia texto al portapapeles con respaldo para navegadores antiguos. */
async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch (error) {
    const temporal = document.createElement("textarea");
    temporal.value = texto;
    temporal.style.position = "fixed";
    temporal.style.opacity = "0";
    document.body.appendChild(temporal);
    temporal.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    temporal.remove();
    return ok;
  }
}

/** Aclara (porcentaje > 0) u oscurece (porcentaje < 0) un color #RRGGBB. */
function ajustarColor(hex, porcentaje) {
  const limpio = String(hex || "#000000").replace("#", "");
  const completo = limpio.length === 3
    ? limpio.split("").map((c) => c + c).join("")
    : limpio;
  const numero = parseInt(completo, 16);
  let r = (numero >> 16) & 255;
  let g = (numero >> 8) & 255;
  let b = numero & 255;
  const f = porcentaje / 100;
  const ajustar = (v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  r = ajustar(r); g = ajustar(g); b = ajustar(b);
  return "rgb(" + r + ", " + g + ", " + b + ")";
}

/** Dibuja un rectángulo con esquinas redondeadas (trayectoria abierta). */
function redondearRect(ctx, x, y, ancho, alto, radio) {
  const r = Math.min(radio, ancho / 2, alto / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + ancho, y, x + ancho, y + alto, r);
  ctx.arcTo(x + ancho, y + alto, x, y + alto, r);
  ctx.arcTo(x, y + alto, x, y, r);
  ctx.arcTo(x, y, x + ancho, y, r);
  ctx.closePath();
}

/**
 * Activa arrastrar-y-soltar en una zona y delega el archivo recibido.
 * Complementa (no sustituye) al input de archivos.
 */
function activarZonaSoltar(zona, input, alRecibir) {
  if (!zona || !input) return;
  ["dragenter", "dragover"].forEach((ev) =>
    zona.addEventListener(ev, (e) => {
      e.preventDefault();
      zona.classList.add("soltando");
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    zona.addEventListener(ev, (e) => {
      e.preventDefault();
      zona.classList.remove("soltando");
    })
  );
  zona.addEventListener("drop", (e) => {
    const archivos = e.dataTransfer && e.dataTransfer.files;
    if (!archivos || !archivos[0]) return;
    try { input.files = archivos; } catch (err) { /* asignación opcional */ }
    alRecibir(archivos[0]);
  });
}

/** Lienzo vacío con un mensaje centrado (para previsualizaciones sin carga). */
function dibujarLienzoVacio(canvas, texto) {
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 960, 540);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(232, 234, 242, 0.5)";
  ctx.font = "500 26px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(texto, 480, 250);
  ctx.fillStyle = "rgba(232, 234, 242, 0.32)";
  ctx.font = "400 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("El archivo nunca sale de tu navegador", 480, 290);
  ctx.textAlign = "left";
}

/* ==========================================================================
   1) PESTAÑAS DE NAVEGACIÓN ENTRE MÓDULOS
   ========================================================================== */

function iniciarPestanas() {
  const botones = document.querySelectorAll("[data-modulo]");
  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      botones.forEach((b) => b.classList.toggle("activo", b === boton));
      document.querySelectorAll(".modulo").forEach((seccion) => {
        seccion.classList.toggle("activo", seccion.id === "modulo-" + boton.dataset.modulo);
      });
    });
  });
}

/* ==========================================================================
   2) AYUDANTES COMPARTIDOS: formatos, guías y su dibujo
   ========================================================================== */

function medidasDe(formato, campoAncho, campoAlto) {
  if (formato.personalizado) {
    const ancho = Math.max(64, Math.min(6000, parseInt(campoAncho && campoAncho.value, 10) || 1080));
    const alto = Math.max(64, Math.min(6000, parseInt(campoAlto && campoAlto.value, 10) || 1080));
    return { ancho, alto };
  }
  return { ancho: formato.ancho, alto: formato.alto };
}

/** Guías de un formato; los formatos libres reciben margen + ejes centrales. */
function guiasDeFormato(formato, ancho, alto) {
  if (formato.personalizado) {
    const margen = 20;
    return [
      {
        tipo: "rect",
        nombre: "Margen de seguridad (20 px)",
        x: margen,
        y: margen,
        ancho: ancho - margen * 2,
        alto: alto - margen * 2,
        estilo: "segura"
      },
      { tipo: "linea", nombre: "", orientacion: "v", posicion: Math.round(ancho / 2), estilo: "neutra" },
      { tipo: "linea", nombre: "", orientacion: "h", posicion: Math.round(alto / 2), estilo: "neutra" }
    ];
  }
  return formato.guias || [];
}

/** Rellena un <select> con todos los formatos de presets.js. */
function poblarSelectorFormatos(selector) {
  selector.innerHTML = "";
  PRESETS.formatos.forEach((formato, indice) => {
    const opcion = document.createElement("option");
    opcion.value = String(indice);
    opcion.textContent = formato.nombre;
    selector.appendChild(opcion);
  });
}

/** Etiqueta tipo "chip" con el nombre de la guía, legible sobre cualquier fondo. */
function etiquetaGuia(ctx, x, y, texto, color, t) {
  ctx.save();
  ctx.setLineDash([]);
  ctx.font = "600 " + t + "px 'Segoe UI', system-ui, sans-serif";
  const wTexto = ctx.measureText(texto).width;
  const padX = t * 0.6;
  const padY = t * 0.35;
  const wChip = wTexto + padX * 2;
  const hChip = t + padY * 2;
  const cx = Math.min(Math.max(x, 4), ctx.canvas.width - wChip - 4);
  const cy = Math.min(Math.max(y, 4), ctx.canvas.height - hChip - 4);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = color;
  redondearRect(ctx, cx, cy, wChip, hChip, t * 0.3);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#0e1118";
  ctx.fillText(texto, cx + padX, cy + padY + t * 0.82);
  ctx.restore();
}

/** Dibuja todas las guías (rectángulos, círculos y líneas) sobre un contexto. */
function dibujarGuiasEn(ctx, ancho, alto, guias) {
  const estilos = PRESETS.estilosGuias;
  const t = Math.max(12, Math.round(Math.min(ancho, alto) * 0.018));

  guias.forEach((g) => {
    const estilo = estilos[g.estilo] || estilos.neutra;
    ctx.save();
    ctx.lineWidth = Math.max(2, Math.round(t * 0.12));
    ctx.setLineDash(estilo.guion || []);
    ctx.strokeStyle = estilo.color;
    ctx.fillStyle = estilo.relleno;

    if (g.tipo === "rect") {
      ctx.beginPath();
      ctx.rect(g.x, g.y, g.ancho, g.alto);
      ctx.fill();
      ctx.stroke();
      if (g.nombre) etiquetaGuia(ctx, g.x + t * 0.6, g.y + t * 0.5, g.nombre, estilo.color, t);
    } else if (g.tipo === "circulo") {
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.radio, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (g.nombre) etiquetaGuia(ctx, g.cx - g.radio + t * 0.6, g.cy - g.radio + t * 0.5, g.nombre, estilo.color, t);
    } else if (g.tipo === "linea") {
      ctx.beginPath();
      if (g.orientacion === "h") {
        ctx.moveTo(0, g.posicion);
        ctx.lineTo(ancho, g.posicion);
      } else {
        ctx.moveTo(g.posicion, 0);
        ctx.lineTo(g.posicion, alto);
      }
      ctx.stroke();
      if (g.nombre) {
        if (g.orientacion === "h") etiquetaGuia(ctx, 10, g.posicion - t * 2, g.nombre, estilo.color, t);
        else etiquetaGuia(ctx, g.posicion + t * 0.8, 10, g.nombre, estilo.color, t);
      }
    }
    ctx.restore();
  });
}

/* ==========================================================================
   MÓDULO 1 — BASES Y CAPAS GUÍA PARA CANVA
   ========================================================================== */

const M1 = { formato: null };

function medidasM1() {
  return medidasDe(M1.formato, $("#m1-ancho"), $("#m1-alto"));
}

function dibujarModulo1() {
  const { ancho, alto } = medidasM1();
  const canvas = $("#m1-canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, ancho, alto);

  // La previsualización muestra el color de base elegido; la exportación
  // de la guía se hace sobre fondo transparente (ver exportarGuiaM1).
  ctx.fillStyle = $("#m1-color-base").value;
  ctx.fillRect(0, 0, ancho, alto);
  dibujarGuiasEn(ctx, ancho, alto, guiasDeFormato(M1.formato, ancho, alto));

  // Lista legible de guías incluidas en este formato
  const lista = $("#m1-lista-guias");
  lista.innerHTML = "";
  const guias = guiasDeFormato(M1.formato, ancho, alto);
  if (!guias.length) {
    const li = document.createElement("li");
    li.className = "nota";
    li.textContent = "Este formato no lleva guías predefinidas.";
    lista.appendChild(li);
  }
  guias.forEach((g) => {
    const li = document.createElement("li");
    const punto = document.createElement("span");
    punto.className = "punto";
    punto.style.background = (PRESETS.estilosGuias[g.estilo] || PRESETS.estilosGuias.neutra).color;
    li.appendChild(punto);
    li.appendChild(document.createTextNode(g.nombre || "Guía"));
    lista.appendChild(li);
  });
}

function exportarGuiaM1() {
  const { ancho, alto } = medidasM1();
  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, ancho, alto);
  dibujarGuiasEn(ctx, ancho, alto, guiasDeFormato(M1.formato, ancho, alto));
  const nombre = "GUIA_" + limpiarNombre(M1.formato.id, "formato") + "_" + ancho + "x" + alto + ".png";
  descargarPNG(canvas, nombre);
  avisar($("#m1-aviso"), "Exportada la plantilla guía: " + nombre + " — súbelo a Canva como capa de referencia.", "exito");
}

function exportarLimpiaM1() {
  const { ancho, alto } = medidasM1();
  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = $("#m1-color-base").value;
  ctx.fillRect(0, 0, ancho, alto);
  const nombre = "BASE_" + limpiarNombre(M1.formato.id, "formato") + "_" + ancho + "x" + alto + ".png";
  descargarPNG(canvas, nombre);
  avisar($("#m1-aviso"), "Exportada la base limpia: " + nombre, "exito");
}

function iniciarModulo1() {
  const selector = $("#m1-formato");
  poblarSelectorFormatos(selector);
  M1.formato = PRESETS.formatos[0];
  $("#m1-descripcion").textContent = M1.formato.descripcion;

  selector.addEventListener("change", () => {
    M1.formato = PRESETS.formatos[Number(selector.value)];
    $("#m1-personalizado").classList.toggle("oculto", !M1.formato.personalizado);
    $("#m1-descripcion").textContent = M1.formato.descripcion;
    dibujarModulo1();
  });
  $("#m1-ancho").addEventListener("input", dibujarModulo1);
  $("#m1-alto").addEventListener("input", dibujarModulo1);
  $("#m1-color-base").addEventListener("input", dibujarModulo1);
  $("#m1-exportar-guia").addEventListener("click", exportarGuiaM1);
  $("#m1-exportar-limpia").addEventListener("click", exportarLimpiaM1);

  dibujarModulo1();
}

/* ==========================================================================
   MÓDULO 2 — COMPOSICIÓN RÁPIDA DE PERSONAJES
   ========================================================================== */

const M2 = {
  img: null,
  bbox: null,          // caja delimitadora de los píxeles con alfa > 0
  escala: 1,
  dx: 0,
  dy: 0,
  arrastrando: false,
  ultimoX: 0,
  ultimoY: 0
};

function medidasM2() {
  const formato = PRESETS.formatos[Number($("#m2-formato").value)];
  return medidasDe(formato, $("#m2-ancho"), $("#m2-alto"));
}

/**
 * Caja delimitadora del contenido NO transparente de la imagen.
 * Se calcula una sola vez por imagen (muestreada a máx. 2048 px para
 * no penalizar archivos gigantes) y se vuelve a mapear a tamaño real.
 */
function calcularBBoxAlfa(img) {
  const MAX = 2048;
  const factor = Math.min(1, MAX / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * factor));
  const h = Math.max(1, Math.round(img.height * factor));
  const temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  const tctx = temp.getContext("2d");
  tctx.drawImage(img, 0, 0, w, h);
  let datos;
  try {
    datos = tctx.getImageData(0, 0, w, h).data;
  } catch (error) {
    return { x: 0, y: 0, ancho: img.width, alto: img.height };
  }
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (datos[(y * w + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { x: 0, y: 0, ancho: img.width, alto: img.height };
  return {
    x: minX / factor,
    y: minY / factor,
    ancho: (maxX - minX + 1) / factor,
    alto: (maxY - minY + 1) / factor
  };
}

/** Centra la caja del personaje en el eje X y su centro visual al 46 % de la altura. */
function centradoOpticoM2() {
  if (!M2.img) return;
  const { ancho, alto } = medidasM2();
  const b = M2.bbox;
  const centroX = (b.x + b.ancho / 2) * M2.escala;
  const centroY = (b.y + b.alto / 2) * M2.escala;
  M2.dx = ancho / 2 - centroX;
  M2.dy = alto * PRESETS.composicion.centroOptico - centroY;
}

/** Encaja el personaje al 80 % del lado menor del lienzo y lo centra. */
function colocarCentradoM2() {
  if (!M2.img) return;
  const { ancho, alto } = medidasM2();
  const objetivo = Math.min(ancho, alto) * PRESETS.composicion.encajeInicial;
  const ladoMayor = Math.max(M2.img.width, M2.img.height);
  M2.escala = Math.max(0.02, Math.min(8, objetivo / ladoMayor));
  $("#m2-escala").value = String(Math.round(M2.escala * 100));
  $("#m2-escala-valor").textContent = Math.round(M2.escala * 100) + " %";
  centradoOpticoM2();
}

function pintarFondoM2(ctx, ancho, alto) {
  const tipo = (document.querySelector('input[name="m2-fondo"]:checked') || {}).value || "transparente";
  if (tipo === "transparente") return;
  const color = $("#m2-color-fondo").value;
  if (tipo === "degradado") {
    const grad = ctx.createLinearGradient(0, 0, 0, alto);
    grad.addColorStop(0, ajustarColor(color, 18));
    grad.addColorStop(1, ajustarColor(color, -22));
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = color;
  }
  ctx.fillRect(0, 0, ancho, alto);
}

/** Sombra de contacto suave bajo los pies del personaje (elipse con degradado radial). */
function pintarSombraM2(ctx) {
  if (!M2.img || !$("#m2-sombra").checked) return;
  if (!(document.querySelector('input[name="m2-fondo"]:checked') || {}).value) return;
  const tipo = document.querySelector('input[name="m2-fondo"]:checked').value;
  if (tipo === "transparente") return; // sobre transparencia la sombra no aporta

  const cfg = PRESETS.composicion.sombra;
  const b = M2.bbox;
  const piesY = M2.dy + (b.y + b.alto) * M2.escala;
  const centroX = M2.dx + (b.x + b.ancho / 2) * M2.escala;
  const anchoSombra = Math.max(20, b.ancho * M2.escala * cfg.escalaAncho);
  const altoSombra = Math.max(6, anchoSombra * cfg.factorAltura);

  ctx.save();
  ctx.globalAlpha = cfg.opacidad;
  ctx.translate(centroX, piesY + altoSombra * 0.4);
  ctx.scale(1, altoSombra / anchoSombra);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, anchoSombra / 2);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, anchoSombra / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Dibuja el personaje con un ÚNICO factor de escala: nunca se deforma. */
function pintarPersonajeM2(ctx) {
  if (!M2.img) return;
  ctx.drawImage(
    M2.img,
    M2.dx,
    M2.dy,
    M2.img.width * M2.escala,
    M2.img.height * M2.escala
  );
}

function dibujarModulo2() {
  const { ancho, alto } = medidasM2();
  const canvas = $("#m2-canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, ancho, alto);

  if (!M2.img) {
    dibujarLienzoVacio(canvas, "Arrastra aquí tu PNG transparente");
    return;
  }

  pintarFondoM2(ctx, ancho, alto);
  pintarSombraM2(ctx);
  pintarPersonajeM2(ctx);

  // Capa de verificación visual: zonas seguras y muertas del formato elegido
  if ($("#m2-ver-guias").checked) {
    const formato = PRESETS.formatos[Number($("#m2-formato").value)];
    ctx.save();
    ctx.globalAlpha = 0.85;
    dibujarGuiasEn(ctx, ancho, alto, guiasDeFormato(formato, ancho, alto));
    ctx.restore();
  }
}

async function recibirArchivoM2(archivo) {
  try {
    const img = await cargarImagenDesdeArchivo(archivo);
    M2.img = img;
    M2.bbox = calcularBBoxAlfa(img);
    colocarCentradoM2();
    dibujarModulo2();
    $("#m2-info").textContent = "Personaje cargado: " + img.width + " × " + img.height + " px";
    avisar($("#m2-aviso"), "Personaje cargado y centrado ópticamente. Ajusta escala y arrástralo con el ratón o el dedo.", "exito");
  } catch (error) {
    avisar($("#m2-aviso"), error.message, "error");
  }
}

function exportarM2() {
  if (!M2.img) {
    avisar($("#m2-aviso"), "Primero carga un PNG transparente.", "error");
    return;
  }
  const { ancho, alto } = medidasM2();
  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  pintarFondoM2(ctx, ancho, alto);
  pintarSombraM2(ctx);
  pintarPersonajeM2(ctx);
  const formato = PRESETS.formatos[Number($("#m2-formato").value)];
  const nombre = "COMPOSICION_" + limpiarNombre(formato.id, "formato") + "_" + ancho + "x" + alto + ".png";
  descargarPNG(canvas, nombre);
  avisar($("#m2-aviso"), "Exportada la composición: " + nombre + " (sin guías, lista para Canva).", "exito");
}

function iniciarModulo2() {
  const selector = $("#m2-formato");
  poblarSelectorFormatos(selector);

  selector.addEventListener("change", () => {
    const formato = PRESETS.formatos[Number(selector.value)];
    $("#m2-personalizado").classList.toggle("oculto", !formato.personalizado);
    if (M2.img) colocarCentradoM2();
    dibujarModulo2();
  });
  $("#m2-ancho").addEventListener("input", () => {
    if (M2.img) centradoOpticoM2();
    dibujarModulo2();
  });
  $("#m2-alto").addEventListener("input", () => {
    if (M2.img) centradoOpticoM2();
    dibujarModulo2();
  });

  const input = $("#m2-archivo");
  input.addEventListener("change", () => {
    if (input.files && input.files[0]) recibirArchivoM2(input.files[0]);
  });
  activarZonaSoltar($("#m2-zona-soltar"), input, recibirArchivoM2);

  $("#m2-escala").addEventListener("input", (e) => {
    M2.escala = Number(e.target.value) / 100;
    $("#m2-escala-valor").textContent = e.target.value + " %";
    dibujarModulo2();
  });
  document.querySelectorAll('input[name="m2-fondo"]').forEach((radio) =>
    radio.addEventListener("change", dibujarModulo2)
  );
  $("#m2-color-fondo").addEventListener("input", dibujarModulo2);
  $("#m2-sombra").addEventListener("change", dibujarModulo2);
  $("#m2-ver-guias").addEventListener("change", dibujarModulo2);
  $("#m2-centrar").addEventListener("click", () => {
    if (!M2.img) {
      avisar($("#m2-aviso"), "Primero carga un PNG transparente.", "error");
      return;
    }
    centradoOpticoM2();
    dibujarModulo2();
  });
  $("#m2-exportar").addEventListener("click", exportarM2);

  // Arrastre libre del personaje (ratón y táctil, vía Pointer Events)
  const canvas = $("#m2-canvas");
  canvas.addEventListener("pointerdown", (e) => {
    if (!M2.img) return;
    M2.arrastrando = true;
    M2.ultimoX = e.clientX;
    M2.ultimoY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* opcional */ }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!M2.arrastrando) return;
    const rect = canvas.getBoundingClientRect();
    const factor = canvas.width / Math.max(1, rect.width);
    M2.dx += (e.clientX - M2.ultimoX) * factor;
    M2.dy += (e.clientY - M2.ultimoY) * factor;
    M2.ultimoX = e.clientX;
    M2.ultimoY = e.clientY;
    dibujarModulo2();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) =>
    canvas.addEventListener(ev, () => { M2.arrastrando = false; })
  );

  dibujarModulo2();
}

/* ==========================================================================
   MÓDULO 3 — PAR ESPEJO: LIMPIO + MARCA DE AGUA ANTI-RECORTE
   ========================================================================== */

const M3 = { img: null };

/**
 * Marca de agua diagonal repetida que cubre TODA la diagonal del lienzo.
 * Al estar en mosaico de borde a borde, no existe ningún recorte que
 * pueda eliminarla: es protección anti-crop por diseño.
 */
function dibujarMarcaAgua(ctx, ancho, alto) {
  const cfg = PRESETS.marcaAgua;
  const texto = $("#m3-texto").value || cfg.texto;
  const opacidad = Number($("#m3-opacidad").value) / 100;
  const tamanoRel = Number($("#m3-tamano").value);
  const anguloRad = (Number($("#m3-angulo").value) * Math.PI) / 180;
  const colorBase = $("#m3-color").value === "oscuro" ? cfg.colorOscuro : cfg.colorClaro;
  const escala = ancho / 1080;
  const fuente = Math.max(12, tamanoRel * escala);

  ctx.save();
  ctx.globalAlpha = opacidad;
  ctx.fillStyle = colorBase;
  ctx.font = "600 " + fuente + "px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  // La retícula se calcula con el texto ya medido y se dibuja girada.
  const anchoTexto = ctx.measureText(texto).width;
  const pasoX = anchoTexto + cfg.espaciadoX * escala;
  const pasoY = fuente + cfg.espaciadoY * escala;
  const alcance = Math.hypot(ancho, alto) / 2 + pasoX + pasoY;

  ctx.translate(ancho / 2, alto / 2);
  ctx.rotate(anguloRad);

  let fila = 0;
  for (let y = -alcance; y <= alcance; y += pasoY) {
    const desfase = fila % 2 === 1 ? pasoX / 2 : 0; // patrón tipo ladrillo
    for (let x = -alcance - desfase; x <= alcance; x += pasoX) {
      ctx.fillText(texto, x + desfase, y);
    }
    fila++;
  }
  ctx.restore();
}

function nombreBaseM3() {
  const proyecto = limpiarNombre($("#m3-proyecto").value, "PROYECTO");
  const pieza = limpiarNombre($("#m3-pieza").value, "pieza");
  const version = limpiarNombre($("#m3-version").value, "v01");
  return proyecto + "_" + pieza + "_" + version;
}

function refrescarNombresM3() {
  const base = nombreBaseM3();
  $("#m3-nombres").textContent = base + "_LIMPIO.png   ·   " + base + "_AGUA.png";
}

/** Lienzo con la imagen base (limitada a 4096 px por lado por seguridad de memoria). */
function lienzoBaseM3() {
  const MAX = 4096;
  const reduccion = Math.min(1, MAX / Math.max(M3.img.width, M3.img.height));
  const ancho = Math.round(M3.img.width * reduccion);
  const alto = Math.round(M3.img.height * reduccion);
  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(M3.img, 0, 0, ancho, alto);
  return canvas;
}

function dibujarModulo3() {
  const canvas = $("#m3-canvas");
  if (!M3.img) {
    dibujarLienzoVacio(canvas, "Carga aquí el PNG o JPG final exportado de Canva");
    return;
  }
  const base = lienzoBaseM3();
  canvas.width = base.width;
  canvas.height = base.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(base, 0, 0);
  dibujarMarcaAgua(ctx, base.width, base.height);
}

async function recibirArchivoM3(archivo) {
  try {
    const img = await cargarImagenDesdeArchivo(archivo);
    M3.img = img;
    dibujarModulo3();
    $("#m3-info").textContent = "Imagen cargada: " + img.width + " × " + img.height + " px";
    refrescarNombresM3();
    avisar($("#m3-aviso"), "Imagen lista. Exporta el par LIMPIO + AGUA con los botones de abajo.", "exito");
  } catch (error) {
    avisar($("#m3-aviso"), error.message, "error");
  }
}

function exportarLimpioM3() {
  if (!M3.img) {
    avisar($("#m3-aviso"), "Primero carga la imagen final de Canva.", "error");
    return;
  }
  const canvas = lienzoBaseM3();
  const nombre = nombreBaseM3() + "_LIMPIO.png";
  descargarPNG(canvas, nombre);
  avisar($("#m3-aviso"), "Exportado: " + nombre, "exito");
}

function exportarAguaM3() {
  if (!M3.img) {
    avisar($("#m3-aviso"), "Primero carga la imagen final de Canva.", "error");
    return;
  }
  const canvas = lienzoBaseM3();
  dibujarMarcaAgua(canvas.getContext("2d"), canvas.width, canvas.height);
  const nombre = nombreBaseM3() + "_AGUA.png";
  descargarPNG(canvas, nombre);
  avisar($("#m3-aviso"), "Exportado: " + nombre + " — la marca cubre toda la diagonal, no se puede recortar.", "exito");
}

function iniciarModulo3() {
  const input = $("#m3-archivo");
  input.addEventListener("change", () => {
    if (input.files && input.files[0]) recibirArchivoM3(input.files[0]);
  });
  activarZonaSoltar($("#m3-zona-soltar"), input, recibirArchivoM3);

  $("#m3-texto").value = PRESETS.marcaAgua.texto;
  $("#m3-opacidad").value = String(Math.round(PRESETS.marcaAgua.opacidad * 100));
  $("#m3-opacidad-valor").textContent = Math.round(PRESETS.marcaAgua.opacidad * 100) + " %";
  $("#m3-tamano").value = String(PRESETS.marcaAgua.tamanoFuente);
  $("#m3-tamano-valor").textContent = PRESETS.marcaAgua.tamanoFuente + " px";
  $("#m3-angulo").value = String(PRESETS.marcaAgua.angulo);
  $("#m3-angulo-valor").textContent = PRESETS.marcaAgua.angulo + "°";
  $("#m3-color").value = PRESETS.marcaAgua.colorPorDefecto;

  $("#m3-texto").addEventListener("input", dibujarModulo3);
  $("#m3-opacidad").addEventListener("input", (e) => {
    $("#m3-opacidad-valor").textContent = e.target.value + " %";
    dibujarModulo3();
  });
  $("#m3-tamano").addEventListener("input", (e) => {
    $("#m3-tamano-valor").textContent = e.target.value + " px";
    dibujarModulo3();
  });
  $("#m3-angulo").addEventListener("input", (e) => {
    $("#m3-angulo-valor").textContent = e.target.value + "°";
    dibujarModulo3();
  });
  $("#m3-color").addEventListener("change", dibujarModulo3);
  ["m3-proyecto", "m3-pieza", "m3-version"].forEach((id) =>
    $("#" + id).addEventListener("input", refrescarNombresM3)
  );

  $("#m3-exportar-limpio").addEventListener("click", exportarLimpioM3);
  $("#m3-exportar-agua").addEventListener("click", exportarAguaM3);

  refrescarNombresM3();
  dibujarModulo3();
}

/* ==========================================================================
   MÓDULO 4 — GENERADOR DE PROMPTS DE ESCENA
   ========================================================================== */

function poblarModulo4() {
  const datos = PRESETS.prompt;
  const llenar = (selector, arreglo) => {
    selector.innerHTML = "";
    arreglo.forEach((item, indice) => {
      const opcion = document.createElement("option");
      opcion.value = String(indice);
      opcion.textContent = item.nombre;
      selector.appendChild(opcion);
    });
  };
  llenar($("#m4-tipo"), datos.tiposPieza);
  llenar($("#m4-industria"), datos.industrias);
  llenar($("#m4-atmosfera"), datos.atmosferas);
}

function generarPromptM4() {
  const datos = PRESETS.prompt;
  const tipo = datos.tiposPieza[Number($("#m4-tipo").value)] || datos.tiposPieza[0];
  const industria = datos.industrias[Number($("#m4-industria").value)] || datos.industrias[0];
  const atmosfera = datos.atmosferas[Number($("#m4-atmosfera").value)] || datos.atmosferas[0];
  const textoOtra = $("#m4-industria-otra").value.trim();
  const esOtra = Boolean(industria.otra) && textoOtra.length > 0;
  const c1 = hexMayusculas($("#m4-color-1").value);
  const c2 = hexMayusculas($("#m4-color-2").value);
  const c3 = hexMayusculas($("#m4-color-3").value);
  const conReferencia = $("#m4-referencia").checked;
  const notas = $("#m4-notas").value.trim();

  const sujetoEN = esOtra ? textoOtra : industria.sujetoEN;
  const sujetoES = esOtra ? textoOtra : industria.sujetoES;

  const nucleoEN = [
    "Professional commercial background scene for " + tipo.framingEN,
    sujetoEN,
    atmosfera.luzEN,
    "harmonized color palette based on " + c1 + ", " + c2 + " and " + c3,
    "clear sense of depth with layered planes: softly blurred foreground, detailed midground and clean open background space reserved for typography",
    "high-end commercial finish, sharp focus, rich detail, high resolution"
  ];
  if (conReferencia) nucleoEN.push("use the attached image as the visual reference for subject, materials and style");
  if (notas) nucleoEN.push(notas);

  const nucleoES = [
    "Escena de fondo comercial profesional para " + tipo.framingES,
    sujetoES,
    atmosfera.luzES,
    "paleta de colores armonizada a partir de " + c1 + ", " + c2 + " y " + c3,
    "clara sensación de profundidad con planos en capas: primer plano desenfocado, término medio detallado y fondo limpio reservado para la tipografía",
    "acabado comercial de alto nivel, foco nítido, detalle rico y alta resolución"
  ];
  if (conReferencia) nucleoES.push("usa la imagen adjunta como referencia visual de motivo, materiales y estilo");
  if (notas) nucleoES.push(notas);

  const promptEN = nucleoEN.join(", ") + ". " + datos.sinTextoEN + (tipo.ar ? " --ar " + tipo.ar : "");
  const promptES = nucleoES.join(", ") + ". " + datos.sinTextoES;

  $("#m4-prompt-en").value = promptEN;
  $("#m4-prompt-es").value = promptES;
  $("#m4-prompt-neg").value = datos.exclusionesEN;
  $("#m4-salida").classList.remove("oculto");
  avisar($("#m4-aviso"), "Prompt generado. Pégalo en tu generador favorito y añade TODA la tipografía en Canva.", "exito");
}

function iniciarModulo4() {
  poblarModulo4();

  const refrescarOtra = () => {
    const industria = PRESETS.prompt.industrias[Number($("#m4-industria").value)];
    $("#m4-industria-otra").classList.toggle("oculto", !(industria && industria.otra));
  };
  $("#m4-industria").addEventListener("change", refrescarOtra);
  refrescarOtra();

  $("#m4-generar").addEventListener("click", generarPromptM4);

  document.querySelectorAll("[data-copiar]").forEach((boton) => {
    boton.addEventListener("click", async () => {
      const destino = document.querySelector(boton.dataset.copiar);
      if (!destino) return;
      const ok = await copiarTexto(destino.value);
      boton.textContent = ok ? "¡Copiado!" : "No se pudo copiar";
      setTimeout(() => { boton.textContent = "Copiar"; }, 1800);
    });
  });
}

/* ==========================================================================
   ARRANQUE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  iniciarPestanas();
  iniciarModulo1();
  iniciarModulo2();
  iniciarModulo3();
  iniciarModulo4();
});
