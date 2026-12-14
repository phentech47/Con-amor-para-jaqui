/*
 * ============================================================================
 * ARCHIVO CENTRAL DE CONTENIDO PARA JAQUI
 * ============================================================================
 * Aquí puedes editar TODOS los textos, fotos, fechas, recuerdos, notas de la
 * botella, detalles de los regalos y la invitación de su día juntos.
 *
 * CÓMO AGREGAR FOTOS REALES:
 * 1. Coloca tus fotos dentro de la carpeta `/public/fotos/` (por ejemplo:
 *    `public/fotos/recuerdo-1.jpg`).
 * 2. En `MEMORY_PLACEHOLDERS`, cambia `imageUrl: ''` por `imageUrl: './fotos/recuerdo-1.jpg'`.
 *    (Usar `./fotos/...` funciona tanto en local como en GitHub Pages).
 *
 * CÓMO CONECTAR CON SUPABASE DESPUÉS:
 * Cada bloque tiene un `id` estable para que puedas reemplazar estos arreglos
 * estáticos por consultas a Supabase (`supabase.from('memories').select('*')`,
 * `bottle_notes`, `gift_unlocks`, `date_plans`) sin tocar la interfaz.
 * ============================================================================
 */

import heroTangerineImg from '../assets/images/hero_tangerine_evening_1794936231302.jpg';
import bottleNotesImg from '../assets/images/bottle_notes_still_life_1794936231887.jpg';
import lanternSkyImg from '../assets/images/lantern_sky_closing_1794936233562.jpg';

export const MEDIA_ASSETS = {
  heroTangerine: heroTangerineImg,
  bottleNotes: bottleNotesImg,
  lanternSky: lanternSkyImg,
};

export interface LetterStanza {
  id: string;
  chapter: string;
  title: string;
  paragraphs: string[];
  /** Nota breve al pie del párrafo; opcional */
  marginalia?: string;
}

export interface MemoryItem {
  id: string;
  /** [EDITAR] Fecha real o etapa (ej. "Octubre 2025"). Dejado abierto para que no haya datos inventados. */
  dateLabel: string;
  /** [EDITAR] Título corto del momento */
  title: string;
  /** [EDITAR] Ruta a tu foto real (ej. "./fotos/nuestro-momento-1.jpg") o URL de Supabase Storage */
  imageUrl: string;
  /** [EDITAR] Descripción o nota corta visible en la tarjeta */
  caption: string;
  /** [EDITAR] Texto más largo que se abre en el bottom sheet al tocar la tarjeta */
  fullStory: string;
  /** [EDITAR] Lugar o detalle extra */
  locationLabel: string;
}

export interface FavoriteArtistItem {
  id: string;
  artist: string;
  vibeLabel: string;
  whyItFitsJaqui: string;
  /** [EDITAR] Canción favorita suya o dedicada de este artista */
  editableSongHint: string;
  /** Título real de la canción que suena en el tocadiscos (desde Supabase) */
  songTitle?: string;
  /** URL segura del archivo MP3 en Supabase Storage */
  audioUrl?: string;
}

export interface DedicatedSongPreset {
  id: string;
  /** [EDITAR] Título real de la canción que se han dedicado */
  title: string;
  /** [EDITAR] Artista real */
  artist: string;
  dedicatedBy: 'Darien → Jaqui' | 'Jaqui → Darien' | 'De los dos';
  /** [EDITAR] Por qué se la dedicaron o qué momento representa */
  momentNote: string;
  /** [EDITAR] Frase o detalle breve opcional */
  lyricHint: string;
  /** URL segura del archivo MP3 en Supabase Storage */
  audioUrl?: string;
}

export type TasteCategory = 'personajes' | 'peliculas' | 'pasatiempos' | 'antojos';

export interface JaquiTasteItem {
  id: string;
  category: TasteCategory;
  title: string;
  subtitle: string;
  personalNote: string;
}

export interface GiftItem {
  id: string;
  orderLabel: string;
  name: string;
  /** Copy corto y cariñoso visible en la tarjeta antes y después de abrir */
  shortCopy: string;
  categoryHint: string;
  /** [EDITAR] Escribe aquí tu mensaje íntimo al abrir la sorpresa */
  personalReason: string;
  /** Imagen opcional cargada desde Supabase Storage */
  imageUrl?: string;
  /** Motivo visual minimalista */
  motif:
    | 'cantoya'
    | 'botella'
    | 'pastel'
    | 'cinnamoroll'
    | 'colorear'
    | 'smartwatch'
    | 'coser'
    | 'maquillaje'
    | 'tonystark'
    | 'rosca'
    | 'ropa';
}

export const INTRO_CONTENT = {
  kicker: 'Para Jaqui · Feliz cumpleaños',
  recipient: 'Jaqui',
  headline:
    'Hay regalos que se envuelven… y otros que se preparan con el corazón.',
  subcopy:
    'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que hemos pasado juntos. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
  ctaLabel: 'Abrir mi regalo',
  /** [EDITAR] Cambia esta línea si quieres agregar la fecha exacta de su cumpleaños */
  signatureLine: 'Una sorpresa preparada especialmente para ti',
};

/*
 * ----------------------------------------------------------------------------
 * 1. CARTA PRINCIPAL PROGRESIVA
 * ----------------------------------------------------------------------------
 * [EDITAR] Puedes ajustar cada parte con tus propias palabras cuando gustes.
 * Escrita con tono cercano y personal, pensada para que Jaqui se sienta
 * profundamente amada y cuidada.
 */
export const LETTER_STANZAS: LetterStanza[] = [
  {
    id: 'stanza-1',
    chapter: 'Parte 01 · Contigo y sin prisa',
    title: 'Quise darte un lugar tranquilo solo para ti.',
    paragraphs: [
      'Mi vida, feliz cumpleaños. Antes de los regalos y de cualquier plan, quería que tuvieras un espacio donde pudieras detenerte un momento y sentir, sin dudas, cuánto te quiero y cuánto te cuido.',
      'A veces el día pasa demasiado rápido y uno da por hecho lo importante. Por eso quise escribirte despacio, para recordarte que en mi vida no eres un detalle más: eres a quien elijo cuidar todos los días.',
    ],
  },
  {
    id: 'stanza-2',
    chapter: 'Parte 02 · Lo que veo en ti',
    title: 'Me importa quién eres, incluso cuando nadie está mirando.',
    paragraphs: [
      'Me encanta la forma tan tuya que tienes de entregarte a lo que quieres, de prestarle atención a cosas pequeñas que otros pasan de largo y de volver más cálido cualquier lugar donde estás.',
      'No tienes que ser fuerte todo el tiempo ni cargar con todo sola. Quiero que siempre sepas que conmigo tienes un lugar seguro: para reírte sin filtro, para descansar cuando el día pesa y para ser exactamente como eres.',
    ],
    marginalia: 'Cuidarte también es recordar lo valiosa que eres en los días simples.',
  },
  {
    id: 'stanza-3',
    chapter: 'Parte 03 · Lo que estamos construyendo',
    title: 'Pelar las mandarinas juntos, incluso en los días normales.',
    paragraphs: [
      'Desde que dijiste que nosotros dos éramos como “Si la vida te da mandarinas”, esa imagen no se me volvió a olvidar. Porque lo más bonito que tengo contigo no depende de una ocasión perfecta: está en las pláticas largas, en los silencios cómodos y en saber que puedo contar contigo.',
      'Me gusta ir construyendo esto a tu lado, gajo por gajo. Algunos días serán más dulces, otros un poco más cansados, pero mi intención sigue siendo la misma: caminar contigo, cuidarte y hacerte sentir querida en cada etapa.',
    ],
  },
  {
    id: 'stanza-4',
    chapter: 'Parte 04 · Todo lo que preparé para hoy',
    title: 'Hoy me toca consentirte a tu ritmo.',
    paragraphs: [
      'Más adelante dejé espacios pensados para nuestros recuerdos, un rincón con tu música y lo que nos dedicamos, una invitación para que tú elijas nuestro día juntos y varias sorpresas que estuve guardando para entregártelas en persona.',
      'Tómate el tiempo que quieras en cada parte. No hay prisa: hoy celebramos tu vida y lo afortunado que me siento de compartirla contigo.',
    ],
    marginalia: 'Con todo mi amor,\nDarien Antonio Perez Camacho',
  },
];

/*
 * ----------------------------------------------------------------------------
 * 2. RECUERDOS / MOMENTOS (4 MARCOS CON PROPÓSITO NARRATIVO PARA FOTOS REALES)
 * ----------------------------------------------------------------------------
 * [EDITAR] Sustituye cada `imageUrl` con tu foto real (ej. './fotos/recuerdo-1.jpg')
 * y actualiza fecha, lugar e historia cuando cargues tus fotografías.
 */
export const MEMORY_PLACEHOLDERS: MemoryItem[] = [
  {
    id: 'recuerdo-1',
    dateLabel: 'Recuerdo 01 · Con cariño',
    title: 'Un momento que guardo muy cerca',
    imageUrl: '', // [EDITAR] Ejemplo: './fotos/recuerdo-1.jpg'
    caption:
      'Espacio reservado para esa fotografía de un día especial que siempre me saca una sonrisa cuando vuelvo a verla.',
    fullStory:
      'Este marco está apartado para uno de los primeros momentos que guardo con más cariño contigo. Aquí pondremos nuestra foto real junto a lo que sentí ese día al verte feliz.',
    locationLabel: 'Nuestro lugar',
  },
  {
    id: 'recuerdo-2',
    dateLabel: 'Recuerdo 02 · Cotidiano',
    title: 'Un día cualquiera que contigo se volvió favorito',
    imageUrl: '', // [EDITAR] Ejemplo: './fotos/recuerdo-2.jpg'
    caption:
      'Para una foto espontánea de esas tardes simples —comiendo algo rico o platicando— donde no hacía falta nada más.',
    fullStory:
      'No hacen falta grandes escenarios para guardar un buen recuerdo. Este espacio es para esa escena cotidiana contigo que demuestra por qué hasta lo más sencillo se siente mejor a tu lado.',
    locationLabel: 'Un día simple juntos',
  },
  {
    id: 'recuerdo-3',
    dateLabel: 'Recuerdo 03 · Conexión',
    title: 'Cuando sentí lo bonito que es coincidir contigo',
    imageUrl: '', // [EDITAR] Ejemplo: './fotos/recuerdo-3.jpg'
    caption:
      'Reservado para un instante tranquilo en el que mirarte me confirmó que estaba justo donde quería estar.',
    fullStory:
      'Aquí irá la foto y la historia de ese momento en el que conectamos sin esfuerzo y sentí una paz enorme de tenerte conmigo.',
    locationLabel: 'Contigo',
  },
  {
    id: 'recuerdo-4',
    dateLabel: 'Recuerdo 04 · Hoy',
    title: 'La fotografía de este cumpleaños',
    imageUrl: '', // [EDITAR] Ejemplo: './fotos/cumple-jaqui.jpg'
    caption:
      'Este lugar queda apartado para la foto que nos tomemos celebrando tu día, con tu pastel y tus sonrisas.',
    fullStory:
      'En cuanto nos tomemos nuestra foto de hoy celebrando tu cumpleaños, este marco guardará el recuerdo exacto de este día juntos.',
    locationLabel: 'Por vivirlo hoy',
  },
];

/*
 * ----------------------------------------------------------------------------
 * 3. TUS GUSTOS, TU MÚSICA FAVORITA Y CANCIONES DEDICADAS
 * ----------------------------------------------------------------------------
 * [EDITAR] Reemplaza los 3 espacios de `DEDICATED_SONGS_PRESETS` con las
 * canciones reales que se hayan dedicado (sin inventar títulos al azar).
 * También pueden agregar canciones nuevas en vivo desde la pantalla.
 */
export const DEDICATED_SONGS_PRESETS: DedicatedSongPreset[] = [
  {
    id: 'dedicada-1',
    title: 'Primera canción que te dediqué',
    artist: 'Lista para poner nuestro título real',
    dedicatedBy: 'Darien → Jaqui',
    momentNote:
      'Dejé este espacio apartado para la canción real que te dediqué pensando en ti. Puedes agregar nuevas canciones con el botón de arriba o poner aquí el título exacto que compartimos.',
    lyricHint: 'Cada vez que suena, me acuerdo de ti.',
  },
  {
    id: 'dedicada-2',
    title: 'Una canción que compartiste conmigo',
    artist: 'Lista para poner nuestro título real',
    dedicatedBy: 'Jaqui → Darien',
    momentNote:
      'Reservado para esa canción que me enseñaste o me dedicaste y que desde entonces escucho diferente porque lleva tu voz y tu recuerdo.',
    lyricHint: 'Guardada para volver a escucharla sin prisa.',
  },
  {
    id: 'dedicada-3',
    title: 'La canción que ya se siente de los dos',
    artist: 'Lista para poner nuestro título real',
    dedicatedBy: 'De los dos',
    momentNote:
      'Espacio dedicado a esa melodía que empieza a sonar y automáticamente nos conecta, sin importar en qué día o lugar estemos.',
    lyricHint: 'Nuestra banda sonora en cualquier día normal.',
  },
];

export const JAQUI_FAVORITE_ARTISTS: FavoriteArtistItem[] = [
  {
    id: 'artist-billie',
    artist: 'Billie Eilish',
    vibeLabel: 'Para bajar el ritmo',
    whyItFitsJaqui:
      'Me recuerda a tus momentos tranquilos de noche, cuando solo hace falta estar cerca y escucharte sin prisa.',
    editableSongHint: 'Aquí podemos guardar la canción de Billie que más disfrutas.',
  },
  {
    id: 'artist-harry',
    artist: 'Harry Styles',
    vibeLabel: 'Sonrisa fácil',
    whyItFitsJaqui:
      'Cada vez que suena me imagino una tarde bonita contigo, cantando sin pena y disfrutando el camino.',
    editableSongHint: 'Espacio listo para la canción de Harry que nunca te saltas.',
  },
  {
    id: 'artist-taylor',
    artist: 'Taylor Swift',
    vibeLabel: 'Cada detalle cuenta',
    whyItFitsJaqui:
      'Me encanta cómo conectas con letras que cuidan cada palabra, igual que tú cuidas los detalles de las personas que quieres.',
    editableSongHint: 'Aquí guardamos tu era o canción favorita de Taylor.',
  },
  {
    id: 'artist-ivan',
    artist: 'Iván Cornejo',
    vibeLabel: 'Tardes tranquilas',
    whyItFitsJaqui:
      'Tiene ese ritmo calmado que acompaña perfecto cuando manejamos o nos quedamos platicando mientras cae la tarde.',
    editableSongHint: 'Lista para apuntar la canción de Iván que más te gusta.',
  },
  {
    id: 'artist-mon',
    artist: 'Mon Laferte',
    vibeLabel: 'Sin filtros',
    whyItFitsJaqui:
      'Me gusta que disfrutes canciones que se cantan con todo el pecho, porque tú también sientes y quieres de verdad.',
    editableSongHint: 'Aquí podemos poner la canción de Mon que más sientes tuya.',
  },
  {
    id: 'artist-morat',
    artist: 'Morat',
    vibeLabel: 'Para cantar contigo',
    whyItFitsJaqui:
      'Es imposible escucharlos sin pensar en cantarte alguna letra a todo pulmón cuando vamos juntos.',
    editableSongHint: 'Espacio guardado para nuestra canción favorita de Morat.',
  },
  {
    id: 'artist-cas',
    artist: 'Cigarettes After Sex',
    vibeLabel: 'Calma a tu lado',
    whyItFitsJaqui:
      'Se siente exactamente como quedarnos abrazados cuando afuera ya todo está en silencio.',
    editableSongHint: 'Lista para guardar tu favorita para cerrar la noche.',
  },
  {
    id: 'artist-latin-mafia',
    artist: 'Latin Mafia',
    vibeLabel: 'Muy de tu estilo',
    whyItFitsJaqui:
      'Tiene esa mezcla sensible y cercana que siento que va muchísimo con tu forma de ser.',
    editableSongHint: 'Aquí podemos anotar el tema de Latin Mafia que más repites.',
  },
  {
    id: 'artist-5sos',
    artist: '5SOS',
    vibeLabel: 'Subir el volumen',
    whyItFitsJaqui:
      'Me encanta ver ese lado tuyo con energía cuando pones algo para cantar fuerte y soltar el estrés del día.',
    editableSongHint: 'Espacio listo para tu canción imperdible de 5SOS.',
  },
  {
    id: 'artist-caifanes',
    artist: 'Caifanes',
    vibeLabel: 'Clásico contigo',
    whyItFitsJaqui:
      'Un clásico que habla de lo bien que eliges tu música y de lo fácil que es disfrutar cualquier playlist contigo.',
    editableSongHint: 'Aquí guardamos tu clásico favorito de Caifanes.',
  },
];

export const JAQUI_TASTE_ITEMS: JaquiTasteItem[] = [
  // Personajes
  {
    id: 'taste-cinnamoroll',
    category: 'personajes',
    title: 'Cinnamoroll',
    subtitle: 'Nubes suaves',
    personalNote: 'Tu lado más dulce, presente hasta en tus sorpresas.',
  },
  {
    id: 'taste-kuromi',
    category: 'personajes',
    title: 'Kuromi',
    subtitle: 'Con chispa',
    personalNote: 'Tierna cuando quieres, siempre con carácter propio.',
  },
  {
    id: 'taste-rapunzel',
    category: 'personajes',
    title: 'Rapunzel',
    subtitle: 'Luces en el cielo',
    personalNote: 'Como la noche de globos que siempre me hace pensar en ti.',
  },
  {
    id: 'taste-baymax',
    category: 'personajes',
    title: 'Baymax',
    subtitle: 'Abrazos seguros',
    personalNote: 'Justo como quiero que te sientas siempre conmigo.',
  },
  {
    id: 'taste-pochacco',
    category: 'personajes',
    title: 'Pochacco',
    subtitle: 'Alegría simple',
    personalNote: 'Compañía bonita para sacarte una sonrisa fácil.',
  },
  {
    id: 'taste-ironman',
    category: 'personajes',
    title: 'Iron Man',
    subtitle: 'Corazón de hierro',
    personalNote: 'Tu lado fan de Tony Stark también tiene un guiño hoy.',
  },
  // Películas
  {
    id: 'taste-enredados',
    category: 'peliculas',
    title: 'Enredados',
    subtitle: 'Nuestra favorita',
    personalNote: 'Para verla juntos cada vez que quieras pedir un deseo.',
  },
  {
    id: 'taste-chihiro',
    category: 'peliculas',
    title: 'El viaje de Chihiro',
    subtitle: 'Tarde en calma',
    personalNote: 'Cobija, silencio bonito y cero prisas.',
  },
  {
    id: 'taste-love-rosie',
    category: 'peliculas',
    title: 'Love, Rosie',
    subtitle: 'Romance suave',
    personalNote: 'Perfecta para compartir algo dulce juntos.',
  },
  {
    id: 'taste-your-name',
    category: 'peliculas',
    title: 'Your Name',
    subtitle: 'Atardeceres',
    personalNote: 'Para cerrar el día abrazados.',
  },
  {
    id: 'taste-dragon',
    category: 'peliculas',
    title: 'Cómo entrenar a tu dragón',
    subtitle: 'Volar juntos',
    personalNote: 'De las que nunca cansa volver a poner contigo.',
  },
  {
    id: 'taste-avengers',
    category: 'peliculas',
    title: 'Avengers y Baymax',
    subtitle: 'Maratón seguro',
    personalNote: 'Entre Tony Stark y Baymax siempre tenemos plan.',
  },
  // Pasatiempos
  {
    id: 'taste-rompecabezas',
    category: 'pasatiempos',
    title: 'Rompecabezas',
    subtitle: 'Pieza a pieza',
    personalNote: 'Me encanta verte concentrada encontrando cada lugar.',
  },
  {
    id: 'taste-legos',
    category: 'pasatiempos',
    title: 'Legos',
    subtitle: 'Armar desde cero',
    personalNote: 'Ojalá armemos muchos juntos, sin mirar el reloj.',
  },
  {
    id: 'taste-cuadritos',
    category: 'pasatiempos',
    title: 'Pintar y colorear',
    subtitle: 'Tu ratito de paz',
    personalNote: 'Colores, tu música y todo el ruido afuera.',
  },
  // Antojos
  {
    id: 'taste-pechuga',
    category: 'antojos',
    title: 'Pechuga empanizada',
    subtitle: 'Con spaghetti',
    personalNote: 'Lista para cuando se te antoje en nuestro día.',
  },
  {
    id: 'taste-tacos',
    category: 'antojos',
    title: 'Tacos campechanos',
    subtitle: 'Imperdibles',
    personalNote: 'Nunca fallan cuando salimos con hambre.',
  },
  {
    id: 'taste-boneless',
    category: 'antojos',
    title: 'Boneless y papas',
    subtitle: 'Plan de peli',
    personalNote: 'La pareja oficial de cualquier maratón.',
  },
  {
    id: 'taste-pastel-turin',
    category: 'antojos',
    title: 'Pastel Turín',
    subtitle: 'El favorito',
    personalNote: 'Y este año llega con un detalle muy especial.',
  },
  {
    id: 'taste-pay-limon',
    category: 'antojos',
    title: 'Pay de limón',
    subtitle: 'Postre ligero',
    personalNote: 'Dulce, fresco y siempre buena idea.',
  },
  {
    id: 'taste-crepas',
    category: 'antojos',
    title: 'Crepas',
    subtitle: 'Antojo de tarde',
    personalNote: 'La excusa perfecta para salir a caminar.',
  },
  {
    id: 'taste-cheesecake',
    category: 'antojos',
    title: 'Cheesecake',
    subtitle: 'De zarzamora',
    personalNote: 'Para compartirlo cucharada a cucharada.',
  },
];

/*
 * ----------------------------------------------------------------------------
 * 4. INVITACIÓN A "UN DÍA JUNTOS" (INVITACIÓN PERSONAL, NO FORMULARIO)
 * ----------------------------------------------------------------------------
 * [EDITAR] Ajusta `datePlaceholder` y `placePlaceholder` cuando tengan día y lugar.
 */
export const DAY_INVITATION = {
  kicker: 'Una invitación mía para ti',
  title: 'Quiero regalarte un día entero a tu manera',
  datePlaceholder: 'El día que elijamos para celebrarte sin prisa',
  placePlaceholder: 'Donde tú quieras estar; del resto me encargo yo',
  introText:
    'Hoy no tienes que organizarte ni adaptarte a ningún horario rígido. Quiero consentirte exactamente como se te antoje: elige qué te gustaría comer, el postre, la película y la música que nos va a acompañar. Yo me encargo de hacer que solo te preocupes por disfrutar.',
};

export const JAQUI_FOOD_OPTIONS = [
  'Pechuga empanizada con spaghetti',
  'Tacos campechanos',
  'Boneless y papas',
];

export const JAQUI_DESSERT_OPTIONS = [
  'Pastel de conejito Turín',
  'Pay de limón',
  'Crepas',
  'Cheesecake de zarzamora',
];

export const JAQUI_MOVIE_OPTIONS = [
  'Enredados',
  'El viaje de Chihiro',
  'Love Rosie',
  'Your Name',
  'Cómo entrenar a tu dragón',
  'Avengers',
  'Grandes Héroes (Baymax)',
];

export const JAQUI_MUSIC_OPTIONS = [
  'Billie Eilish',
  'Harry Styles',
  'Taylor Swift',
  'Iván Cornejo',
  'Mon Laferte',
  'Morat',
  'Cigarettes After Sex',
  'Latin Mafia',
  '5SOS',
  'Caifanes',
];

export const GIFTS_INTRO = {
  kicker: 'Tus sorpresas',
  title: 'Cada detalle pensado para ti',
  introText:
    'Las sorpresas se revelan una por una en orden: abres la sorpresa activa, te la entrego en persona y cuando quieras pasamos a la siguiente. Más abajo tienes una carta final que puedes leer cuando tú prefieras.',
};

/*
 * ----------------------------------------------------------------------------
 * 5. REVELACIÓN PROGRESIVA DE REGALOS (LOS 11 REALES CON VOZ PERSONAL)
 * ----------------------------------------------------------------------------
 */
export const JAQUI_GIFTS: GiftItem[] = [
  {
    id: 'gift-cantoya',
    orderLabel: '01 de 11',
    name: 'Globo de cantoya',
    shortCopy: 'Con el sol de Enredados en mente, para pedir un deseo juntos bajo la noche.',
    categoryHint: 'Inspirado en Enredados',
    personalReason:
      'Sé cuánto te emociona esa escena de Enredados en la que el cielo se llena de globos de cantoya con el sol brillando en cada uno. Quise empezar tus sorpresas con este detalle porque cada vez que pienso en pedir un deseo bonito, pienso en vivirlo contigo.',
    motif: 'cantoya',
  },
  {
    id: 'gift-botella',
    orderLabel: '02 de 11',
    name: 'Frasco de mensajitos hechos para ti',
    shortCopy: 'Pequeñas notas en papel para acompañarte en cualquier día.',
    categoryHint: 'Palabras para tus manos',
    personalReason:
      'Quise que tuvieras palabras mías en papel, listas para acompañarte cuando estés cansada, cuando quieras sonreír o cuando simplemente necesites recordar cuánto te quiero. Así siempre tienes un pedacito de mí cerca, incluso en los días pesados.',
    motif: 'botella',
  },
  {
    id: 'gift-pastel',
    orderLabel: '03 de 11',
    name: 'Pastel de conejito Turín (decorado de Cinnamoroll)',
    shortCopy: 'Tu sabor favorito unido con la ternura que tanto te hace sonreír.',
    categoryHint: 'Dulce a tu medida',
    personalReason:
      'Sabía que tu pastel tenía que ser de conejito Turín, porque consentirte empieza por respetar tus antojos favoritos. Y al verlo decorado de Cinnamoroll supe que te iba a sacar justo esa sonrisa que tanto me gusta ver en ti.',
    motif: 'pastel',
  },
  {
    id: 'gift-cinnamoroll',
    orderLabel: '04 de 11',
    name: 'Peluche de Cinnamoroll',
    shortCopy: 'Para abrazarlo en tus tardes tranquilas cuando yo no esté al lado.',
    categoryHint: 'Un abrazo suave',
    personalReason:
      'Lo elegí pensando en las noches de película y en los días largos en los que solo provoca descansar. Quiero que cada vez que lo abraces sientas un poquito de la calma y el cariño con el que siempre te pienso.',
    motif: 'cinnamoroll',
  },
  {
    id: 'gift-colorear',
    orderLabel: '05 de 11',
    name: 'Libros para colorear',
    shortCopy: 'Un espacio de calma para desconectarte del ruido y disfrutar tu tiempo.',
    categoryHint: 'Tus ratitos de paz',
    personalReason:
      'Me encanta verte relajada pintando cuadritos y eligiendo colores con tu música de fondo. Te los regalé porque quiero que nunca te falten esos momentos de paz solo para ti.',
    motif: 'colorear',
  },
  {
    id: 'gift-smartwatch',
    orderLabel: '06 de 11',
    name: 'Smartwatch',
    shortCopy: 'Para acompañarte en cada parte de tu día y mantenernos cerquita.',
    categoryHint: 'En tu muñeca cada día',
    personalReason:
      'Pensé en algo que de verdad te haga la vida más cómoda desde que despiertas: que te acompañe en tu rutina, te cuide el ritmo y te deje leer un mensaje mío con solo mirar la muñeca.',
    motif: 'smartwatch',
  },
  {
    id: 'gift-coser',
    orderLabel: '07 de 11',
    name: 'Máquina de coser',
    shortCopy: 'Para que le des forma a todo lo bonito que imaginas con tus manos.',
    categoryHint: 'Para tu lado creativo',
    personalReason:
      'Admiro muchísimo la paciencia y el cariño que le pones a crear y armar cosas desde cero. Ojalá esta máquina se vuelva la excusa perfecta para ver nacer tus propios proyectos, puntada por puntada.',
    motif: 'coser',
  },
  {
    id: 'gift-maquillaje',
    orderLabel: '08 de 11',
    name: 'Set pequeño de maquillaje',
    shortCopy: 'Un mimo extra para esos momentos en que disfrutas arreglarte.',
    categoryHint: 'Para consentirte',
    personalReason:
      'Aunque me encantas exactamente como eres en cualquier momento del día, sé cuánto disfrutas arreglarte y consentirte frente al espejo. Elegí estos detalles pensando en ti y en tu estilo.',
    motif: 'maquillaje',
  },
  {
    id: 'gift-tonystark',
    orderLabel: '09 de 11',
    name: 'Lámpara de Reactor Arc con levitador',
    shortCopy: 'Una luz muy tuya que mezcla tu lado tierno con tu fanatismo por Iron Man.',
    categoryHint: 'Guiño a Tony Stark',
    personalReason:
      'No podía dejar fuera tu amor por Iron Man y los detalles ingeniosos. Cuando vi el Reactor Arc flotando con su luz cálida, supe al instante que tenía que estar iluminando tu cuarto.',
    motif: 'tonystark',
  },
  {
    id: 'gift-rosca',
    orderLabel: '10 de 11',
    name: 'Rosca de reyes hecha por mí',
    shortCopy: 'Horneada desde cero con mis propias manos, tiempo y todo mi cariño.',
    categoryHint: 'Hecha por mí para ti',
    personalReason:
      'Más allá de cualquier caja envuelta, quería regalarte algo hecho completamente por mí desde cero. Esta rosca lleva paciencia, ganas de consentirte y el deseo de partirla juntos entre plática, risas y algo calientito.',
    motif: 'rosca',
  },
  {
    id: 'gift-ropa',
    orderLabel: '11 de 11',
    name: 'Ropa elegida para ti',
    shortCopy: 'Escogida imaginándote cómoda, feliz y luciendo tan bonita como siempre.',
    categoryHint: 'Pensada para ti',
    personalReason:
      'Cada prenda la elegí imaginándote estrenarla en nuestras salidas o en un día tranquilo, sintiéndote cómoda y segura. Quiero que cada vez que te la pongas recuerdes lo mucho que te admiro y te quiero.',
    motif: 'ropa',
  },
];

/*
 * ----------------------------------------------------------------------------
 * 6. CIERRE ESPECIAL (CARTA FINAL + MARCO PARA FOTO DE AMBOS + LUCES SEGURAS)
 * ----------------------------------------------------------------------------
 * Siempre accesible al final del recorrido, sin obligar a abrir los 11 regalos.
 * [EDITAR] Coloca tu foto real juntos en `photoUrl` (ej. './fotos/nosotros.jpg').
 */
export const CLOSING_CONTENT = {
  kicker: 'Antes de cerrar este rincón',
  headline: 'Que siempre te sientas amada, cuidada y en casa conmigo.',
  paragraphs: [
    'Si llegaste hasta aquí —hayas abierto todas las sorpresas o apenas estés empezando— quiero que te quedes con una sola idea muy clara: te quiero de verdad, me importa cómo te sientes todos los días y me hace inmensamente feliz caminar a tu lado.',
    'Gracias por ser tú, por dejarme cuidarte y por hacer que incluso los días más sencillos valgan la pena. Que la vida nos siga dando mandarinas, y que siempre nos toque pelarlas juntos. Feliz cumpleaños, Jaqui.',
  ],
  photoUrl: '', // [EDITAR] Agrega aquí la foto de ustedes juntos, ej: './fotos/nosotros-cierre.jpg'
  photoTitle: 'Un lugar guardado para nuestra foto favorita',
  photoCaption:
    'Para cerrar este regalo viéndonos juntos, tal como quiero pasar muchos cumpleaños más contigo.',
  signature: 'Siempre tuyo, Darien Antonio Perez Camacho',
  ritualButton: 'Soltar un globo de cantoya',
  ritualSuccessNote:
    'Sube al cielo con el sol de Enredados. Guarda tu deseo conmigo.',
};

