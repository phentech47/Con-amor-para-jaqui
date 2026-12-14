# Plan de Mejoras por Pasos — Experiencia de Cumpleaños para Jaqui

Este plan organiza en cuatro fases claras las mejoras de ergonomía móvil, voz personal, claridad en las sorpresas y cierre emocional de la aplicación, para que Jaqui recorra cada rincón sin obstrucciones visuales y se sienta profundamente amada y cuidada.

---

## Decisiones Clave y Puntos a Confirmar

> [!IMPORTANT]
> **Resumen de preferencias confirmadas y punto por defecto antes de ejecutar:**
> - **Exclusión confirmada:** No se agregará la sección ni la dinámica de la botella *«Lee esto cuando…»*, y se limpiará cualquier referencia suelta a una botella digital en los textos para mantener coherencia total.
> - **Botones flotantes en celular (confirmado):** Se retirará el botón flotante rojo que tapaba tarjetas y textos, integrando cada acción dentro de su propia sección con respeto estricto al área segura (`safe-area`).
> - **Textos y tono emocional (confirmado):** Se aplicará la nueva propuesta de portada y se reescribirán los textos con una voz más cercana, auténtica y fácil de editar después, con el objetivo central de que Jaqui se sienta **profundamente amada y cuidada**.
> - **Cierre especial y ritual de luces (opción recomendada por haberse omitido):** Se conservará la atmósfera mágica inspirada en *Enredados* como un ritual seguro de **luces digitales de deseo en pantalla** (sin fomentar encender fuego real) y se añadirá una **carta final con marco para fotografía de ambos**, accesible siempre a su propio ritmo sin exigir abrir los 11 regalos primero. Si prefieres cambiar este cierre por estrellas o dejar solo la carta con foto, indícalo antes de aprobar.

---

## 1. Visión General y Hoja de Ruta por Pasos

- **Qué resuelve:** Corrige las fricciones visuales detectadas en pantallas móviles pequeñas, sustituye los textos con tono genérico o de catálogo por una voz íntima y real, aclara el avance secuencial de las 11 sorpresas y cierra el recorrido con un momento memorable en lugar de un retorno abrupto al menú.
- **Destinataria y contexto:** Jaqui, recorriendo su regalo principalmente desde el teléfono en un ambiente tranquilo, alternando lectura personal con la entrega física en persona de cada sorpresa junto a Darien.
- **Valor principal:** Una experiencia sin ruido ni controles encimados, donde cada sección respira mejor y cada palabra suena a un detalle hecho con cariño genuino.

### Planificación recomendada en 4 pasos

| Paso | Enfoque | Mejoras incluidas |
| :--- | :--- | :--- |
| **Paso 1** | **Ergonomía móvil y limpieza de capas flotantes** | Retirar el botón flotante rojo, integrar *«Elegir canción al azar»* y accesos de avance dentro de sus secciones, aplicar márgenes de área segura (`safe-area`), evitar colisiones entre avisos y Cinnamoroll, y dar más respiro visual a *Música* y *Recuerdos*. |
| **Paso 2** | **Portada y voz personal (Carta, Recuerdos, Música y Nuestro día)** | Aplicar la nueva portada cálida, reescribir las 4 partes de la carta con enfoque en amor y cuidado, dar propósito narrativo a los 4 marcos de fotos reales, hacer más personales las notas de artistas y transformar la introducción de *Nuestro día* en una invitación cercana. |
| **Paso 3** | **Revisión integral de las 11 sorpresas** | Aclarar el contador y los estados (*Abierta*, *Recibida en persona*, *Bloqueada*), corregir cualquier inconsistencia visual de la Sorpresa 10 y reescribir las notas de cada regalo para que transmitan por qué fue elegido para ella y no parezcan catálogo. |
| **Paso 4** | **Cierre especial independiente y ritual seguro** | Incorporar una carta final de despedida con marco reservado para una foto de ambos, siempre accesible al final del recorrido (sin bloquearse detrás de los 11 regalos), acompañada del ritual digital de luces de deseo y verificación completa en escritorio y móvil. |

---

## 2. Experiencia de Usuario y Diseño Visual

### Recorrido paso a paso

1. **Portada cinematográfica:** Jaqui ve el nuevo mensaje cálido (*«Para Jaqui · Hay regalos que se envuelven… y otros que se preparan con el corazón»*) y al abrir se despliega el telón lateral lento hacia la carta.
2. **La carta (4 partes):** Lectura pausada con medida cómoda de 65–75 caracteres por línea, botón integrado de *«Siguiente parte»* justo al pie del bloque activo y cero elementos rojos flotando sobre los párrafos.
3. **Recuerdos (4 marcos narrativos):** Carrusel táctil en móvil y cuadrícula de dos columnas en escritorio, con cuatro intenciones claras: un momento querido, una escena cotidiana que hace sonreír, un instante de conexión especial y el espacio para la foto de este cumpleaños.
4. **Tu mundo y música:** Estructura más respirable dividida en tres bloques bien separados: *Canciones que nos hemos dedicado* (con botones integrados de *«Agregar canción nuestra»* y *«Elegir canción al azar»* en la misma cabecera), *Tus artistas favoritos* (con vista inicial limpia y expansión suave para evitar muros interminables en celular) y *Tu mundo* con pestañas interactivas.
5. **Nuestro día:** Encabezado de invitación íntima (no formulario de reservación) donde elige comida, postre, película, música y una idea o actividad extra, con resumen natural y confirmación clara.
6. **Tus sorpresas y Cierre especial:** Cuadrícula ordenada de 11 regalos con estados inequívocos (progreso abierto vs. entregado en persona), seguida de un **Cierre especial** con carta final, marco fotográfico de ambos y ritual seguro de luces digitales disponible en todo momento.

### Identidad Visual y Sistema de Diseño

- **Dirección estética:** Editorial cálida e íntima, con calma cinematográfica y tacto de papel fino; sin píldoras decorativas alrededor de metadatos (se usan separadores tipográficos discretos con `·`), sin bordes laterales gruesos y con elevación suave de un solo nivel por tarjeta.
- **Paleta y atmósfera (60-30-10):**
  - *Lienzo dominante (60%):* Beige cálido (`--bg-beige: #F5EFE6`) con destellos de estrellitas tenues y motivo discreto de mandarina.
  - *Superficies estructurales (30%):* Papel lino (`--surface-linen: #FAF7F2`), arena suave (`--surface-sand: #EBE2D3`) y azul marino profundo (`--blue-deep: #1E324A`) para bloques de contraste y telón.
  - *Acentos de acción (10%):* Rojo editorial (`--accent-red: #B91C1C`) reservado estrictamente a acciones principales, y toque mandarina (`--accent-tangerine: #D96B27`) para acentos poéticos.
- **Tipografía y jerarquía:**
  - *Display y títulos:* `Fraunces` con `text-wrap: balance` para evitar palabras huérfanas.
  - *Lectura y controles:* `Plus Jakarta Sans` con interlineado holgado (`1.75`) en cartas y `tabular-nums` en contadores de partes y sorpresas.
- **Ergonomía móvil y áreas seguras:**
  - **Regla del 15% en elementos fijos:** Al retirar el botón flotante rojo, solo la barra superior compacta permanece fija (`~56px`), dejando más del 90% del alto útil libre para lectura y tarjetas en pantallas de `375px–390px`.
  - **Áreas seguras (`safe-area`):** Aplicación de `env(safe-area-inset-top)` y `env(safe-area-inset-bottom)` en el encabezado, la lámina inferior de detalles y el margen final del contenido.
  - **Objetivos táctiles:** Todos los botones interactivos mantendrán al menos `44px × 44px` con etiquetas de una sola línea.

### Retroalimentación Interactiva y Movimiento

- **Transiciones pausadas:** Se mantiene el telón lateral en Portada → Carta y el ritmo lento y suave entre capítulos, respetando `prefers-reduced-motion`.
- **Avisos (Snackbar) y Cinnamoroll sin colisiones:** Los avisos de confirmación se anclan en una franja superior limpia debajo del encabezado (sin tapar tarjetas ni botones inferiores), y Cinnamoroll aparece de forma discreta en el margen inferior seguro ocultándose automáticamente ante láminas abiertas, transiciones o avisos activos.

---

## 3. Decisiones Clave de Producto y Trade-Offs

- **Integrar acciones en cada sección en lugar del botón flotante rojo**
  - *Enfoque elegido:* Mover *«Elegir canción al azar»* al encabezado de *Tu mundo y música*, apoyarse en los botones contextuales ya visibles dentro de *La carta* y *Sorpresas*, y ofrecer un acceso sutil para volver arriba dentro del pie de sección.
  - *Por qué:* Elimina por completo las superposiciones sobre tarjetas y texto en celulares pequeños y reduce la fatiga visual.
  - *Alternativa descartada:* Mantener un botón flotante reducido, ya que seguiría invadiendo las tarjetas al hacer scroll en pantallas de `390px`.

- **Excluir «Lee esto cuando…» y depurar referencias heredadas**
  - *Enfoque elegido:* Conservar los 5 capítulos existentes (más el cierre especial integrado al final) y quitar menciones residuales a una botella digital dentro de la carta o de las notas.
  - *Por qué:* Respeta exactamente tu preferencia y evita que Jaqui lea menciones a una sección que no existe en la app.

- **Cierre especial desacoplado del desbloqueo de los 11 regalos**
  - *Enfoque elegido:* Mostrar la carta final con espacio para fotografía de ambos al final del recorrido sin exigir que los 11 regalos estén desbloqueados, agregando además un salto directo en la barra de capítulos o al pie para leerla cuando quiera.
  - *Por qué:* Permite que Jaqui disfrute la despedida a su ritmo incluso si van abriendo los regalos físicos poco a poco a lo largo del día.

- **Vista más aireada en Música y Artistas**
  - *Enfoque elegido:* Mostrar inicialmente un grupo balanceado de tarjetas de artistas con un control limpio para expandir el listado completo (10 artistas) en móvil, además de mayor separación vertical entre *Canciones dedicadas*, *Artistas* y *Tu mundo*.
  - *Por qué:* Evita la sensación de «bloque interminable» en teléfono sin perder ninguno de los 10 artistas reales de Jaqui.

---

## 4. Arquitectura Técnica y Estrategia de Datos *(Referencia Técnica)*

### Diagrama de Arquitectura y Flujo de Experiencia

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                     Capa de Contenido Editable + Estado                  │
│  [Textos, Portada, 4 Recuerdos, Música, 11 Sorpresas, Cierre + Foto]     │
│  [Persistencia Local segura (localStorage) + Reglas puras verificables]  │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     Orquestador Principal de Escenas                     │
│  ┌────────────────────┐    Telón lateral    ┌──────────────────────────┐ │
│  │ Portada Renovada   │ ──────────────────► │  Marco con Área Segura   │ │
│  │ (Tono cálido)      │                     │  + Estrellas en Beige    │ │
│  └────────────────────┘                     └────────────┬─────────────┘ │
│                                                          │               │
│  Capa de Avisos (Superior segura)   ·   Cinnamoroll (Esquina segura,     │
│  sin colisionar con tarjetas)           pausado en modales y avisos)     │
└──────────────────────────────────────────────────────────┬───────────────┘
                                                           │
          ┌──────────────────┬──────────────────┬──────────┴──────────┐
          ▼                  ▼                  ▼                     ▼
  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐     ┌────────────────┐
  │  La Carta    │   │  Recuerdos   │   │  Tu Mundo y  │     │  Nuestro Día   │
  │  4 partes    │   │  4 marcos    │   │  Música      │     │  Invitación    │
  │  voz cercana │   │  narrativos  │   │  (Azar +     │     │  cálida sin    │
  │  sin FAB     │   │  para fotos  │   │   expansión) │     │  tono form     │
  └──────────────┘   └──────────────┘   └──────────────┘     └───────┬────────┘
                                                                     │
                                                                     ▼
                                                    ┌──────────────────────────┐
                                                    │  Sorpresas (11 en orden) │
                                                    │  Contador claro:         │
                                                    │  Abiertas vs. Recibidas  │
                                                    ├──────────────────────────┤
                                                    │  Cierre Especial         │
                                                    │  • Carta final + Foto    │
                                                    │  • Siempre accesible     │
                                                    │  • Luces digitales       │
                                                    └──────────────────────────┘
```

### Modelo de Datos y Estado

- **Contenido centralizado y fácil de editar:** Todos los textos nuevos (portada, 4 partes de la carta, 4 recuerdos con guía narrativa, notas personales de los 10 artistas, invitación de *Nuestro día*, descripciones personales de los 11 regalos y contenido de la carta final con campo `photoUrl` listo para foto real) permanecerán agrupados en un único módulo de datos con comentarios claros para edición posterior.
- **Estado de progreso persistente:** Conserva el capítulo activo, las partes leídas de la carta, favoritos y canciones agregadas en vivo, selección de *Nuestro día*, sorpresas desbloqueadas, sorpresas marcadas como recibidas en persona y deseos/luces digitales enviadas. Se añadirán pruebas unitarias para validar el cálculo claro de estados de cada sorpresa (`locked`, `next`, `unlocked`, `received`) y evitar inconsistencias en los contadores.

### Mapeo de Interacciones y Estados

- **Acciones integradas sin solapamiento:**
  - *Música:* El botón **«Elegir canción al azar»** vive en la cabecera del bloque musical junto a **«Agregar canción nuestra»**, abriendo la lámina de detalle de una canción o artista sin repetir el último mostrado. Un botón **«Ver los 10 artistas / Mostrar menos»** alterna la densidad en celular.
  - *Sorpresas:* Cada tarjeta refleja exactamente uno de cuatro estados visuales y textuales claros (*Bloqueada*, *Lista para abrir*, *Abierta · por recibir*, *Recibida en persona*). Al abrir la tarjeta activa se desbloquea en orden y se abre su nota personal con botón para marcarla como recibida. El contador superior muestra claramente `X de 11 abiertas` y `Y entregadas en persona` sin mezclar significados.
  - *Cierre especial:* Reside al final de la sección de sorpresas (y con acceso directo desde la navegación inferior) con estado de foto real o marco editorial de respaldo cuando aún no se agrega la fotografía, más el botón interactivo de luces digitales seguras que lanza la animación suave en pantalla y suma al contador de deseos.
- **Verificación tras ejecución:** Compilación, chequeo de tipos, pruebas unitarias y revisión visual en navegador real tanto en escritorio (`1440×900`) como en celular (`390×844` y `360×780`) para confirmar cero solapamientos, cero desbordamiento horizontal y cero errores de consola.
