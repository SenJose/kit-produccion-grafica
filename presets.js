/* ============================================================================
   KIT DE PRODUCCIÓN GRÁFICA — presets.js
   ----------------------------------------------------------------------------
   Base de datos editable de formatos, zonas seguras, estilos y vocabulario.

   ¿Cómo editar este archivo?
   · Cada formato vive dentro de PRESETS.formatos. Copia cualquier bloque,
     cambia sus medidas y la interfaz lo detectará automáticamente
     (no hace falta tocar index.html ni app.js).
   · Cada guía vive dentro del arreglo `guias` de su formato.

   Tipos de guía disponibles (campo `tipo`):
     "rect"    → rectángulo (zona segura o zona muerta)
     "circulo" → círculo o máscara redonda
     "linea"   → línea de referencia (tercios, ejes centrales)

   Estilos de guía disponibles (campo `estilo`):
     "segura" → verde: aquí debe vivir el contenido importante
     "muerta" → rojo: la plataforma tapa o recorta esta zona
     "neutra" → blanco translúcido: referencia de composición
   ============================================================================ */

const PRESETS = {

  /* ------------------------------------------------------------------------
     1) FORMATOS DE LIENZO
  ------------------------------------------------------------------------ */
  formatos: [

    {
      id: "banner-youtube",
      nombre: "Banner de YouTube",
      descripcion: "2560 × 1440 px. La zona segura de 1546 × 423 px es lo único visible en móvil, escritorio y TV: coloca ahí el mensaje clave.",
      ancho: 2560,
      alto: 1440,
      guias: [
        {
          tipo: "rect",
          nombre: "Zona segura visible",
          x: 507,
          y: 508,
          ancho: 1546,
          alto: 423,
          estilo: "segura"
        },
        {
          tipo: "linea",
          nombre: "Eje central horizontal",
          orientacion: "h",
          posicion: 720,
          estilo: "neutra"
        }
      ]
    },

    {
      id: "miniatura-youtube",
      nombre: "Miniatura de YouTube",
      descripcion: "1280 × 720 px. Reserva la esquina inferior derecha: ahí YouTube pinta el sello de duración encima de tu diseño.",
      ancho: 1280,
      alto: 720,
      guias: [
        {
          tipo: "rect",
          nombre: "Reserva del sello de duración",
          x: 1120,
          y: 648,
          ancho: 136,
          alto: 48,
          estilo: "muerta"
        },
        {
          tipo: "rect",
          nombre: "Margen de seguridad (20 px)",
          x: 20,
          y: 20,
          ancho: 1240,
          alto: 680,
          estilo: "segura"
        }
      ]
    },

    {
      id: "post-45",
      nombre: "Post / Flyer (4:5)",
      descripcion: "1080 × 1350 px. La franja central de 1080 × 1080 px es lo que se ve en la cuadrícula de Instagram: no cortes ahí lo importante.",
      ancho: 1080,
      alto: 1350,
      guias: [
        {
          tipo: "rect",
          nombre: "Recorte 1:1 de la cuadrícula",
          x: 0,
          y: 135,
          ancho: 1080,
          alto: 1080,
          estilo: "segura"
        },
        {
          tipo: "linea",
          nombre: "Tercio horizontal 1",
          orientacion: "h",
          posicion: 450,
          estilo: "neutra"
        },
        {
          tipo: "linea",
          nombre: "Tercio horizontal 2",
          orientacion: "h",
          posicion: 900,
          estilo: "neutra"
        },
        {
          tipo: "linea",
          nombre: "Tercio vertical 1",
          orientacion: "v",
          posicion: 360,
          estilo: "neutra"
        },
        {
          tipo: "linea",
          nombre: "Tercio vertical 2",
          orientacion: "v",
          posicion: 720,
          estilo: "neutra"
        }
      ]
    },

    {
      id: "historia-916",
      nombre: "Historia / Reel / Vertical (9:16)",
      descripcion: "1080 × 1920 px. Evita la franja superior (250 px) y la inferior (400 px): la interfaz de la app tapa esas zonas.",
      ancho: 1080,
      alto: 1920,
      guias: [
        {
          tipo: "rect",
          nombre: "Zona muerta superior (250 px)",
          x: 0,
          y: 0,
          ancho: 1080,
          alto: 250,
          estilo: "muerta"
        },
        {
          tipo: "rect",
          nombre: "Zona muerta inferior (400 px)",
          x: 0,
          y: 1520,
          ancho: 1080,
          alto: 400,
          estilo: "muerta"
        }
      ]
    },

    {
      id: "avatar-800",
      nombre: "Avatar / Foto de perfil (800 × 800)",
      descripcion: "800 × 800 px. La plataforma recorta en círculo: mantén el rostro dentro del 60 % central para que nunca se corte.",
      ancho: 800,
      alto: 800,
      guias: [
        {
          tipo: "circulo",
          nombre: "Máscara circular de la plataforma",
          cx: 400,
          cy: 400,
          radio: 400,
          estilo: "neutra"
        },
        {
          tipo: "circulo",
          nombre: "Zona segura del rostro (60 %)",
          cx: 400,
          cy: 400,
          radio: 240,
          estilo: "segura"
        }
      ]
    },

    {
      id: "personalizado",
      nombre: "Formato personalizado",
      descripcion: "Escribe el ancho y el alto en píxeles. Ideal para piezas de clientes con medidas propias.",
      ancho: 1080,
      alto: 1080,
      personalizado: true,
      guias: []
    }
  ],

  /* ------------------------------------------------------------------------
     2) ESTILOS DE DIBUJO DE LAS GUÍAS
  ------------------------------------------------------------------------ */
  estilosGuias: {
    segura: { color: "#22d3a7", relleno: "rgba(34, 211, 167, 0.10)", guion: [10, 8] },
    muerta: { color: "#ff5d6c", relleno: "rgba(255, 93, 108, 0.12)", guion: [6, 6] },
    neutra: { color: "rgba(255, 255, 255, 0.55)", relleno: "transparent", guion: [4, 8] }
  },

  /* ------------------------------------------------------------------------
     3) MÓDULO 3 — MARCA DE AGUA DIAGONAL ANTI-RECORTE
     Todos los valores se pueden cambiar desde la interfaz; estos son los
     valores por defecto. Cambia `texto` si otro diseñador usará el kit.
  ------------------------------------------------------------------------ */
  marcaAgua: {
    texto: "Samuel-BLOxZA",
    angulo: -30,            // grados; negativo = la marca sube hacia la derecha
    opacidad: 0.16,         // de 0 a 1
    tamanoFuente: 34,       // px medidos sobre un lienzo de 1080 (se escala)
    espaciadoX: 60,         // separación horizontal entre marcas
    espaciadoY: 110,        // separación vertical entre filas
    colorClaro: "#ffffff",  // para fondos oscuros
    colorOscuro: "#111318", // para fondos claros
    colorPorDefecto: "claro"
  },

  /* ------------------------------------------------------------------------
     4) MÓDULO 2 — SOMBRAS DE CONTACTO Y CENTRADO ÓPTICO
  ------------------------------------------------------------------------ */
  composicion: {
    sombra: {
      opacidad: 0.35,      // intensidad de la sombra de contacto
      escalaAncho: 0.72,   // ancho de la sombra respecto al ancho del personaje
      factorAltura: 0.14   // grosor de la sombra respecto a su ancho
    },
    centroOptico: 0.46,    // el centro visual real está ~46 % de la altura
    encajeInicial: 0.80    // el personaje entra al 80 % del lado menor
  },

  /* ------------------------------------------------------------------------
     5) MÓDULO 4 — VOCABULARIO DEL GENERADOR DE PROMPTS
     Añade industrias, atmósferas o tipos de pieza cuando quieras.
  ------------------------------------------------------------------------ */
  prompt: {

    tiposPieza: [
      {
        id: "banner-youtube",
        nombre: "Banner de YouTube",
        framingEN: "an ultra-wide YouTube channel banner (2560x1440) with the key visual centered in the central safe band",
        framingES: "un banner ultra-panorámico de canal de YouTube (2560×1440) con el motivo principal centrado en la franja central segura",
        ar: "16:9"
      },
      {
        id: "miniatura-youtube",
        nombre: "Miniatura de YouTube",
        framingEN: "a high-impact YouTube thumbnail background (1280x720) with one bold focal point and negative space on one side for big typography",
        framingES: "un fondo de miniatura de YouTube (1280×720) con un foco visual potente y espacio negativo a un lado para tipografía grande",
        ar: "16:9"
      },
      {
        id: "post-45",
        nombre: "Post / Flyer (4:5)",
        framingEN: "a vertical 4:5 social media post background (1080x1350) with room at the top for a headline",
        framingES: "un fondo vertical 4:5 para publicación social (1080×1350) con espacio arriba para el titular",
        ar: "4:5"
      },
      {
        id: "historia-916",
        nombre: "Historia / Reel (9:16)",
        framingEN: "a vertical 9:16 story background (1080x1920) with the main elements in the middle band, leaving top and bottom clean for interface overlays",
        framingES: "un fondo vertical 9:16 para historias (1080×1920) con los elementos principales en la franja central, dejando arriba y abajo limpio para la interfaz",
        ar: "9:16"
      },
      {
        id: "avatar",
        nombre: "Avatar / Perfil",
        framingEN: "a square avatar background (800x800) designed for a circular crop, with the subject perfectly centered",
        framingES: "un fondo cuadrado para avatar (800×800) pensado para recorte circular, con el motivo perfectamente centrado",
        ar: "1:1"
      },
      {
        id: "fondo-libre",
        nombre: "Fondo libre / Genérico",
        framingEN: "a versatile wide background artwork with generous negative space",
        framingES: "una pieza de fondo versátil y amplia con espacio negativo generoso",
        ar: "16:9"
      }
    ],

    industrias: [
      {
        nombre: "Gastronomía / Restaurante",
        sujetoEN: "appetizing gourmet food scene with fresh ingredients, gentle steam and rich textures",
        sujetoES: "escena gastronómica apetitosa con ingredientes frescos, vapor suave y texturas ricas"
      },
      {
        nombre: "Fitness / Gimnasio",
        sujetoEN: "energetic athletic scene with dynamic movement, sweat detail and powerful body language",
        sujetoES: "escena atlética enérgica con movimiento dinámico, detalle de sudor y lenguaje corporal potente"
      },
      {
        nombre: "Tecnología / Software",
        sujetoEN: "sleek technology scene with glowing interfaces, floating panels and modern device surfaces",
        sujetoES: "escena tecnológica depurada con interfaces luminosas, paneles flotantes y superficies de dispositivos modernos"
      },
      {
        nombre: "Moda / Boutique",
        sujetoEN: "editorial fashion scene with elegant fabrics, texture detail and refined styling",
        sujetoES: "escena de moda editorial con telas elegantes, detalle de texturas y estilismo refinado"
      },
      {
        nombre: "Música / Artista",
        sujetoEN: "music scene with instruments, stage haze and vibrant rhythm",
        sujetoES: "escena musical con instrumentos, bruma de escenario y ritmo vibrante"
      },
      {
        nombre: "Belleza / Estética",
        sujetoEN: "beauty scene with soft cosmetic textures, silk and delicate reflections",
        sujetoES: "escena de belleza con texturas suaves de cosméticos, seda y reflejos delicados"
      },
      {
        nombre: "Educación / Cursos",
        sujetoEN: "inspiring learning scene with books, a warm desk atmosphere and creative tools",
        sujetoES: "escena educativa inspiradora con libros, atmósfera cálida de escritorio y herramientas creativas"
      },
      {
        nombre: "Inmobiliaria / Arquitectura",
        sujetoEN: "real estate scene with modern architecture, interior design and inviting light",
        sujetoES: "escena inmobiliaria con arquitectura moderna, diseño de interiores y luz acogedora"
      },
      {
        nombre: "Gaming / Esports",
        sujetoEN: "gaming esports scene with neon arena energy, chrome details and dramatic atmosphere",
        sujetoES: "escena gaming y esports con energía de arena neón, detalles cromados y atmósfera dramática"
      },
      {
        nombre: "Agencia / Servicios creativos",
        sujetoEN: "versatile creative agency scene with abstract shapes, paper craft and studio props",
        sujetoES: "escena versátil de agencia creativa con formas abstractas, papel troquelado y utilería de estudio"
      },
      {
        nombre: "Otra (la escribo yo)",
        otra: true,
        sujetoEN: "custom subject described by the user",
        sujetoES: "motivo descrito por el usuario"
      }
    ],

    atmosferas: [
      {
        nombre: "Luz natural cálida",
        luzEN: "warm natural window light with soft realistic shadows",
        luzES: "luz natural cálida de ventana con sombras suaves y realistas"
      },
      {
        nombre: "Hora dorada / Golden hour",
        luzEN: "golden hour backlight with long shadows and glowing haze",
        luzES: "contraluz de hora dorada con sombras largas y bruma luminosa"
      },
      {
        nombre: "Estudio con luz suave",
        luzEN: "clean studio lighting with a large softbox and a gentle gradient backdrop",
        luzES: "iluminación de estudio limpia con softbox grande y fondo en degradado suave"
      },
      {
        nombre: "Neón nocturno / Cyberpunk",
        luzEN: "night neon lighting with reflections, volumetric glow and cyberpunk accents",
        luzES: "iluminación neón nocturna con reflejos, brillo volumétrico y acentos cyberpunk"
      },
      {
        nombre: "Dramática con contraluz",
        luzEN: "dramatic low-key lighting with a strong rim light and deep shadows",
        luzES: "iluminación dramática low-key con luz de contorno intensa y sombras profundas"
      },
      {
        nombre: "Minimalista y luminosa",
        luzEN: "bright airy minimal lighting with white bounce and soft pastel tones",
        luzES: "iluminación mínima luminosa con rebote blanco y tonos pastel suaves"
      },
      {
        nombre: "Tropical vibrante",
        luzEN: "vibrant tropical daylight with saturated colors and playful shadows",
        luzES: "luz tropical vibrante con colores saturados y sombras juguetonas"
      },
      {
        nombre: "Editorial monocromática",
        luzEN: "monochrome editorial lighting with graphic contrast and negative space",
        luzES: "iluminación editorial monocromática con contraste gráfico y espacio negativo"
      }
    ],

    /* Frases fijas: la tipografía SIEMPRE se añade después, en Canva. */
    sinTextoEN: "Absolutely no text, no letters, no numbers, no logos and no watermarks: all typography will be added later in Canva. No sticker borders, no frames, no flat template look.",
    sinTextoES: "Sin texto, sin letras, sin números, sin logos y sin marcas de agua: toda la tipografía se añadirá después en Canva. Sin bordes de pegatina, sin marcos y sin aspecto de plantilla plana.",

    /* Prompt negativo sugerido para generadores con campo "negative prompt". */
    exclusionesEN: "text, letters, numbers, typography, captions, logos, watermark, signature, sticker borders, frames, borders, flat template, flat flyer design, distorted hands, bad anatomy, deformed characters, extra limbs, low resolution, noise, jpeg artifacts, oversaturated"
  }
};
