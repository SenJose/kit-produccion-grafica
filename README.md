# Kit de Producción Gráfica

> Herramienta libre y gratuita para estandarizar la producción visual de tu estudio:
> guías de composición para Canva, montaje de personajes, pares limpio/marca de agua
> y generación de prompts de escena. Todo corre en tu navegador, sin servidor,
> sin dependencias y sin que ninguna imagen salga de tu computadora.

![Licencia MIT](https://img.shields.io/badge/licencia-MIT-22d3a7)
![Sin dependencias](https://img.shields.io/badge/dependencias-0-7c5cff)
![100% local](https://img.shields.io/badge/procesamiento-100%25_local-22d3ee)

---

## ¿Por qué existe?

Cada pieza de producción repite las mismas preguntas: ¿dónde termina la zona visible
del banner?, ¿dónde tapa YouTube la miniatura con el sello de duración?, ¿qué versión
le envío al cliente y cuál uso para mostrar avances? Este kit convierte esas respuestas
en herramientas de un clic, para que cualquier pieza salga con medidas exactas,
nombres de archivo consistentes y protección de autoría incluida.

Está pensado para diseñadores independientes y estudios pequeños que trabajan con
**Canva como etapa final de montaje** y quieren automatizar todo lo demás.

---

## Módulos

### 1 · Generador de bases y capas guía para Canva

- Elige un formato y exporta **dos PNG**: la *plantilla guía* (transparente, con zonas
  seguras y muertas dibujadas y etiquetadas) y la *base limpia* en el tamaño exacto.
- La plantilla guía se sube a Canva como primera capa de referencia y se apaga al final.
- Formatos incluidos (editables en `presets.js`):

| Formato | Tamaño del lienzo | Referencias incluidas |
| --- | --- | --- |
| Banner de YouTube | 2560 × 1440 px | Zona segura visible de 1546 × 423 px en (507, 508) |
| Miniatura de YouTube | 1280 × 720 px | Reserva del sello de duración de 136 × 48 px (esquina inferior derecha) + margen de 20 px |
| Post / Flyer (4:5) | 1080 × 1350 px | Recorte 1:1 de la cuadrícula (1080 × 1080) + guías de tercios |
| Historia / Reel (9:16) | 1080 × 1920 px | Zona muerta superior de 250 px y zona muerta inferior de 400 px |
| Avatar / Perfil | 800 × 800 px | Máscara circular completa + círculo seguro del 60 % central |
| Personalizado | A elección | Margen de 20 px + ejes centrales |

### 2 · Composición rápida de personajes

- Sube un PNG transparente (personaje, mascota, logo) sobre una base limpia.
- **Escalado proporcional garantizado**: un único factor de escala, jamás se deforma.
- **Centrado óptico automático**: el contenido visible se centra en el 46 % de la
  altura (el centro visual real, no el geométrico) y se alinea horizontalmente.
- **Sombra de contacto suave** opcional para evitar el efecto pegatina.
- **Verificación visual en vivo**: las guías del formato elegido se dibujan sobre la
  composición para comprobar que nada toca zonas muertas ni corta extremidades.
- Arrastre libre con ratón o dedo (Pointer Events).

### 3 · Generador de pares espejo: LIMPIO + marca de agua

- Carga el diseño final exportado de Canva (PNG o JPG) y genera:
  - `PROYECTO_pieza_v01_LIMPIO.png` — la versión de entrega para el cliente.
  - `PROYECTO_pieza_v01_AGUA.png` — la versión protegida para muestras y avances.
- La marca de agua se repite en **diagonal sobre toda la superficie**: al ser un
  mosaico de borde a borde, no existe ningún recorte que pueda eliminarla.
- Texto, opacidad, tamaño, ángulo y color configurables. El valor por defecto es
  `Samuel-BLOxZA`; cámbialo en la interfaz o en `presets.js` si otra persona usa el kit.

### 4 · Generador inteligente de prompts de escena

- Formulario: tipo de pieza, industria del cliente, atmósfera/iluminación, paleta de
  3 colores y notas libres.
- Genera un prompt profesional **solo para fondos y escenas con profundidad real**:
  planos en capas, primer plano desenfocado, espacio limpio reservado para tipografía.
- Entrega el prompt en **inglés** (Midjourney, DALL·E, Stable Diffusion, con `--ar`),
  en **español**, y un **prompt negativo** listo para copiar.
- Regla de oro integrada: *ningún texto en la IA*. La tipografía siempre se añade en
  Canva, evitando errores ortográficos, bordes de pegatina y plantillas planas.

---

## Inicio rápido

1. **Descarga** el repositorio (botón verde *Code* → *Download ZIP*) o clónalo:
   ```
   git clone https://github.com/SenJose/kit-produccion-grafica.git
   ```
2. **Abre `index.html`** con doble clic. No hay que instalar nada ni levantar un
   servidor: es HTML, CSS y JavaScript puros.
3. **Trabaja.** Tus imágenes se procesan dentro del navegador con Canvas y se
   descargan directamente a tu carpeta de descargas.

Compatible con versiones recientes de Chrome, Edge, Firefox y Safari (escritorio y
móvil). Funciona sin conexión una vez descargado.

---

## Flujo de trabajo recomendado con Canva

1. **Guías**: en el Módulo 1 elige el formato y exporta la *plantilla guía*.
2. **Canva**: crea un diseño personalizado con esas medidas exactas y sube la
   plantilla guía como primera capa. Diseña respetando zonas seguras y muertas.
3. **Personajes**: si la pieza lleva mascota o personaje, móntalo primero en el
   Módulo 2 (base limpia + centrado óptico + sombra) y sube esa composición a Canva.
4. **Fondos con IA**: usa el Módulo 4, copia el prompt y pégalo en tu generador
   favorito. Sube el resultado a Canva y añade TODA la tipografía allí.
5. **Entrega**: descarga el diseño terminado de Canva y pásalo por el Módulo 3.
   Obtienes el par `..._LIMPIO.png` y `..._AGUA.png` con nombres listos para enviar.

---

## Privacidad

- Todo el procesamiento ocurre **dentro de tu navegador** con HTML5 Canvas.
- Las imágenes se leen con `FileReader` como dataURL: no hay peticiones de red,
  por lo que el canvas nunca se contamina ni aparecen errores de CORS.
- El kit **no incluye analytics, cookies, ni llamadas externas** de ningún tipo.
- El código base no contiene archivos de clientes ni material exclusivo de ningún
  estudio: solo plantillas neutras y ejemplos genéricos.

---

## Personalización (sin tocar la interfaz)

Casi todo vive en `presets.js`:

- **Formatos y guías**: copia cualquier bloque de `PRESETS.formatos`, cambia medidas
  y la interfaz lo detecta automáticamente. Tipos de guía: `rect`, `circulo`, `linea`;
  estilos: `segura`, `muerta`, `neutra`.
- **Marca de agua**: valores por defecto en `PRESETS.marcaAgua` (texto, ángulo,
  opacidad, espaciado, colores).
- **Composición**: intensidad de la sombra de contacto y posición del centro óptico
  en `PRESETS.composicion`.
- **Prompts**: industrias, atmósferas y tipos de pieza en `PRESETS.prompt`; añade
  las tuyas siguiendo el mismo formato (`sujetoEN`/`sujetoES`, `luzEN`/`luzES`, etc.).

---

## Estructura del proyecto

```
kit-produccion-grafica/
├── index.html    # Interfaz y estructura de los 4 módulos
├── styles.css    # Tema oscuro profesional (solo CSS)
├── app.js        # Toda la lógica Canvas y de los módulos
├── presets.js    # Formatos, guías, estilos y vocabulario (editable)
├── LICENSE       # Licencia MIT
└── README.md
```

---

## Preguntas frecuentes

**¿Mis imágenes se suben a internet?**
No. Nunca. Se leen localmente con FileReader y se procesan con Canvas en tu propio
navegador. Puedes desconectar la red y el kit sigue funcionando.

**¿Puedo cambiar la marca de agua `Samuel-BLOxZA`?**
Sí. El campo de texto del Módulo 3 es editable en cada sesión, y el valor por
defecto vive en `presets.js` dentro de `PRESETS.marcaAgua.texto`.

**¿Por qué la plantilla guía es un PNG aparte y no una app dentro de Canva?**
Un PNG transparente funciona como capa de referencia en Canva, Photoshop, Figma o
cualquier editor: el kit no queda amarrado a una plataforma.

**¿Cómo agrego un formato nuevo?**
Copia un bloque dentro de `PRESETS.formatos` en `presets.js`, ajusta `ancho`, `alto`
y su arreglo `guias`. Aparecerá solo en los selectores de los Módulos 1 y 2.

---

## Hoja de ruta

- [ ] Exportación adicional en JPG con calidad configurable
- [ ] Conjuntos de guías por cliente (perfiles guardados en el navegador)
- [ ] Tema claro
- [ ] Importación de presets en JSON para compartir configuraciones
- [ ] Traducción de la interfaz (ES/EN)

Las sugerencias son bienvenidas: abre un *issue* con tu caso de uso.

---

## Contribuir

1. Haz un *fork* y crea una rama: `git checkout -b mi-mejora`
2. Realiza tus cambios con comentarios claros.
3. Abre un *pull request* describiendo el problema que resuelve.

Por favor, mantén el repositorio libre de material de clientes y recursos con
copyright: el código y las plantillas deben seguir siendo neutros y usables por
cualquier diseñador.

---

## Licencia

Código liberado bajo la [Licencia MIT](LICENSE). Úsalo, adáptalo y compártelo
libremente, también en uso comercial. La atribución no es obligatoria, pero se
agradece.
