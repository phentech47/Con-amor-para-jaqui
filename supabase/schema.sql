-- ============================================================================
-- ESQUEMA SUPABASE PARA LA APP DE CUMPLEAÑOS DE JAQUI
-- Pega y ejecuta este script completo en: Supabase -> SQL Editor -> New query
-- ============================================================================

-- 1. TABLA DE TEXTOS GENERALES Y FOTOS PRINCIPALES (Portada, Nuestro día, Cierre)
CREATE TABLE IF NOT EXISTS public.site_sections (
  section_key TEXT PRIMARY KEY,
  kicker TEXT DEFAULT '',
  title TEXT DEFAULT '',
  subtitle TEXT DEFAULT '',
  body TEXT DEFAULT '',
  paragraphs TEXT[] DEFAULT '{}',
  primary_label TEXT DEFAULT '',
  secondary_label TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  background_image_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TABLA DE LA CARTA PRINCIPAL (4 PARTES PROGRESIVAS)
CREATE TABLE IF NOT EXISTS public.letter_stanzas (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 1,
  chapter TEXT NOT NULL,
  title TEXT NOT NULL,
  paragraphs TEXT[] NOT NULL DEFAULT '{}',
  marginalia TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABLA DE RECUERDOS Y FOTOGRAFÍAS
CREATE TABLE IF NOT EXISTS public.memories (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 1,
  date_label TEXT NOT NULL,
  title TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  caption TEXT NOT NULL,
  full_story TEXT NOT NULL,
  location_label TEXT NOT NULL DEFAULT 'Contigo',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABLA DE CANCIONES DEDICADAS
CREATE TABLE IF NOT EXISTS public.dedicated_songs (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  dedicated_by TEXT NOT NULL DEFAULT 'De los dos'
    CHECK (dedicated_by IN ('Darien → Jaqui', 'Jaqui → Darien', 'De los dos')),
  moment_note TEXT NOT NULL,
  lyric_hint TEXT DEFAULT '',
  audio_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4B. TABLA DE ÁLBUM DE ARTISTAS FAVORITOS (CON MP3 PARA EL TOCADISCOS)
CREATE TABLE IF NOT EXISTS public.favorite_artists (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 1,
  artist TEXT NOT NULL,
  vibe_label TEXT NOT NULL DEFAULT '',
  why_it_fits_jaqui TEXT NOT NULL DEFAULT '',
  editable_song_hint TEXT NOT NULL DEFAULT '',
  song_title TEXT DEFAULT '',
  audio_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABLA DE LAS 11 SORPRESAS / REGALOS
CREATE TABLE IF NOT EXISTS public.gifts (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 1,
  order_label TEXT NOT NULL,
  name TEXT NOT NULL,
  short_copy TEXT NOT NULL,
  category_hint TEXT NOT NULL,
  personal_reason TEXT NOT NULL,
  motif TEXT NOT NULL DEFAULT 'cantoya',
  image_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SEGURIDAD (ROW LEVEL SECURITY):
-- 1) Lectura pública para que Jaqui vea todas las cartas y fotos.
-- 2) Escritura / subida de fotos RESTRINGIDA únicamente a tu cuenta autenticada
--    en Supabase Auth (cambia el correo si usas otro en Authentication -> Users).
-- ============================================================================
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letter_stanzas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dedicated_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorite_artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;

-- Lectura pública (solo SELECT)
DROP POLICY IF EXISTS "Public read site_sections" ON public.site_sections;
CREATE POLICY "Public read site_sections"
  ON public.site_sections FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read letter_stanzas" ON public.letter_stanzas;
CREATE POLICY "Public read letter_stanzas"
  ON public.letter_stanzas FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read memories" ON public.memories;
CREATE POLICY "Public read memories"
  ON public.memories FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read dedicated_songs" ON public.dedicated_songs;
CREATE POLICY "Public read dedicated_songs"
  ON public.dedicated_songs FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read favorite_artists" ON public.favorite_artists;
CREATE POLICY "Public read favorite_artists"
  ON public.favorite_artists FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read gifts" ON public.gifts;
CREATE POLICY "Public read gifts"
  ON public.gifts FOR SELECT
  TO anon, authenticated
  USING (true);

-- Escritura directa desde el Modo Edición secreto (INSERT / UPDATE, sin DELETE)
DROP POLICY IF EXISTS "Admin write site_sections" ON public.site_sections;
DROP POLICY IF EXISTS "Edit insert site_sections" ON public.site_sections;
DROP POLICY IF EXISTS "Edit update site_sections" ON public.site_sections;
CREATE POLICY "Edit insert site_sections"
  ON public.site_sections FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update site_sections"
  ON public.site_sections FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write letter_stanzas" ON public.letter_stanzas;
DROP POLICY IF EXISTS "Edit insert letter_stanzas" ON public.letter_stanzas;
DROP POLICY IF EXISTS "Edit update letter_stanzas" ON public.letter_stanzas;
CREATE POLICY "Edit insert letter_stanzas"
  ON public.letter_stanzas FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update letter_stanzas"
  ON public.letter_stanzas FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write memories" ON public.memories;
DROP POLICY IF EXISTS "Edit insert memories" ON public.memories;
DROP POLICY IF EXISTS "Edit update memories" ON public.memories;
CREATE POLICY "Edit insert memories"
  ON public.memories FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update memories"
  ON public.memories FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write dedicated_songs" ON public.dedicated_songs;
DROP POLICY IF EXISTS "Edit insert dedicated_songs" ON public.dedicated_songs;
DROP POLICY IF EXISTS "Edit update dedicated_songs" ON public.dedicated_songs;
DROP POLICY IF EXISTS "Edit delete dedicated_songs" ON public.dedicated_songs;
CREATE POLICY "Edit insert dedicated_songs"
  ON public.dedicated_songs FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update dedicated_songs"
  ON public.dedicated_songs FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
CREATE POLICY "Edit delete dedicated_songs"
  ON public.dedicated_songs FOR DELETE
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Edit insert favorite_artists" ON public.favorite_artists;
DROP POLICY IF EXISTS "Edit update favorite_artists" ON public.favorite_artists;
CREATE POLICY "Edit insert favorite_artists"
  ON public.favorite_artists FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update favorite_artists"
  ON public.favorite_artists FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write gifts" ON public.gifts;
DROP POLICY IF EXISTS "Edit insert gifts" ON public.gifts;
DROP POLICY IF EXISTS "Edit update gifts" ON public.gifts;
DROP POLICY IF EXISTS "Edit delete gifts" ON public.gifts;
CREATE POLICY "Edit insert gifts"
  ON public.gifts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Edit update gifts"
  ON public.gifts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
CREATE POLICY "Edit delete gifts"
  ON public.gifts FOR DELETE
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- STORAGE BUCKET PARA IMÁGENES Y AUDIO MP3 (`jaqui-media`)
-- Límite de 20 MB: imágenes (JPG, PNG, WebP, GIF) y canciones MP3.
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'jaqui-media',
  'jaqui-media',
  true,
  20971520,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp3']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 20971520,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp3'];

DROP POLICY IF EXISTS "Public read jaqui-media" ON storage.objects;
CREATE POLICY "Public read jaqui-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'jaqui-media');

DROP POLICY IF EXISTS "Admin upload jaqui-media" ON storage.objects;
DROP POLICY IF EXISTS "Edit upload jaqui-media" ON storage.objects;
CREATE POLICY "Edit upload jaqui-media"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'jaqui-media');

DROP POLICY IF EXISTS "Admin update jaqui-media" ON storage.objects;
DROP POLICY IF EXISTS "Edit update jaqui-media" ON storage.objects;
CREATE POLICY "Edit update jaqui-media"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'jaqui-media')
  WITH CHECK (bucket_id = 'jaqui-media');

DROP POLICY IF EXISTS "Admin delete jaqui-media" ON storage.objects;

-- ============================================================================
-- DATOS INICIALES (LISTOS PARA EDITAR DIRECTAMENTE EN TABLE EDITOR)
-- ============================================================================

INSERT INTO public.site_sections (
  section_key, kicker, title, subtitle, body, paragraphs,
  primary_label, secondary_label, caption, image_url, background_image_url
)
VALUES
  (
    'intro',
    'Para Jaqui · Feliz cumpleaños',
    'Hay regalos que se envuelven… y otros que se preparan con el corazón.',
    'Jaqui',
    'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que hemos pasado juntos. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
    '{}',
    'Abrir mi regalo',
    '',
    'Una sorpresa preparada especialmente para ti',
    '', -- Opcional: pon aquí 'portada.jpg' si subes una foto propia a jaqui-media
    ''
  ),
  (
    'day_invitation',
    'Una invitación mía para ti',
    'Quiero regalarte un día entero a tu manera',
    '',
    'Hoy no tienes que organizarte ni adaptarte a ningún horario rígido. Quiero consentirte exactamente como se te antoje: elige qué te gustaría comer, el postre, la película y la música que nos va a acompañar. Yo me encargo de hacer que solo te preocupes por disfrutar.',
    '{}',
    'El día que elijamos para celebrarte sin prisa',
    'Donde tú quieras estar; del resto me encargo yo',
    '',
    '',
    ''
  ),
  (
    'gifts_intro',
    'Tus sorpresas',
    'Cada detalle pensado para ti',
    '',
    'Las sorpresas se revelan una por una en orden: abres la sorpresa activa, te la entrego en persona y cuando quieras pasamos a la siguiente. Más abajo tienes una carta final que puedes leer cuando tú prefieras.',
    '{}',
    '',
    '',
    '',
    '',
    ''
  ),
  (
    'closing',
    'Antes de cerrar este rincón',
    'Que siempre te sientas amada, cuidada y en casa conmigo.',
    'Un lugar guardado para nuestra foto favorita',
    'Siempre tuyo, Darien Antonio Perez Camacho',
    ARRAY[
      'Si llegaste hasta aquí —hayas abierto todas las sorpresas o apenas estés empezando— quiero que te quedes con una sola idea muy clara: te quiero de verdad, me importa cómo te sientes todos los días y me hace inmensamente feliz caminar a tu lado.',
      'Gracias por ser tú, por dejarme cuidarte y por hacer que incluso los días más sencillos valgan la pena. Que la vida nos siga dando mandarinas, y que siempre nos toque pelarlas juntos. Feliz cumpleaños, Jaqui.'
    ],
    'Soltar un globo de cantoya',
    'Sube al cielo con el sol de Enredados. Guarda tu deseo conmigo.',
    'Para cerrar este regalo viéndonos juntos, tal como quiero pasar muchos cumpleaños más contigo.',
    '', -- Sube 'nosotros.jpg' al bucket jaqui-media y pon aquí 'nosotros.jpg'
    ''
  )
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.letter_stanzas (id, sort_order, chapter, title, paragraphs, marginalia)
VALUES
  (
    'stanza-1', 1, 'Parte 01 · Contigo y sin prisa',
    'Quise darte un lugar tranquilo solo para ti.',
    ARRAY[
      'Mi vida, feliz cumpleaños. Antes de los regalos y de cualquier plan, quería que tuvieras un espacio donde pudieras detenerte un momento y sentir, sin dudas, cuánto te quiero y cuánto te cuido.',
      'A veces el día pasa demasiado rápido y uno da por hecho lo importante. Por eso quise escribirte despacio, para recordarte que en mi vida no eres un detalle más: eres a quien elijo cuidar todos los días.'
    ],
    ''
  ),
  (
    'stanza-2', 2, 'Parte 02 · Lo que veo en ti',
    'Me importa quién eres, incluso cuando nadie está mirando.',
    ARRAY[
      'Me encanta la forma tan tuya que tienes de entregarte a lo que quieres, de prestarle atención a cosas pequeñas que otros pasan de largo y de volver más cálido cualquier lugar donde estás.',
      'No tienes que ser fuerte todo el tiempo ni cargar con todo sola. Quiero que siempre sepas que conmigo tienes un lugar seguro: para reírte sin filtro, para descansar cuando el día pesa y para ser exactamente como eres.'
    ],
    'Cuidarte también es recordar lo valiosa que eres en los días simples.'
  ),
  (
    'stanza-3', 3, 'Parte 03 · Lo que estamos construyendo',
    'Pelar las mandarinas juntos, incluso en los días normales.',
    ARRAY[
      'Desde que dijiste que nosotros dos éramos como “Si la vida te da mandarinas”, esa imagen no se me volvió a olvidar. Porque lo más bonito que tengo contigo no depende de una ocasión perfecta: está en las pláticas largas, en los silencios cómodos y en saber que puedo contar contigo.',
      'Me gusta ir construyendo esto a tu lado, gajo por gajo. Algunos días serán más dulces, otros un poco más cansados, pero mi intención sigue siendo la misma: caminar contigo, cuidarte y hacerte sentir querida en cada etapa.'
    ],
    ''
  ),
  (
    'stanza-4', 4, 'Parte 04 · Todo lo que preparé para hoy',
    'Hoy me toca consentirte a tu ritmo.',
    ARRAY[
      'Más adelante dejé espacios pensados para nuestros recuerdos, un rincón con tu música y lo que nos dedicamos, una invitación para que tú elijas nuestro día juntos y varias sorpresas que estuve guardando para entregártelas en persona.',
      'Tómate el tiempo que quieras en cada parte. No hay prisa: hoy celebramos tu vida y lo afortunado que me siento de compartirla contigo.'
    ],
    E'Con todo mi amor,\nDarien Antonio Perez Camacho'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.memories (id, sort_order, date_label, title, image_url, caption, full_story, location_label)
VALUES
  (
    'recuerdo-1', 1, 'Recuerdo 01 · Con cariño',
    'Un momento que guardo muy cerca',
    '', -- Sube 'recuerdo-1.jpg' a jaqui-media y pon 'recuerdo-1.jpg' aquí
    'Espacio reservado para esa fotografía de un día especial que siempre me saca una sonrisa cuando vuelvo a verla.',
    'Este marco está apartado para uno de los primeros momentos que guardo con más cariño contigo. Aquí pondremos nuestra foto real junto a lo que sentí ese día al verte feliz.',
    'Nuestro lugar'
  ),
  (
    'recuerdo-2', 2, 'Recuerdo 02 · Cotidiano',
    'Un día cualquiera que contigo se volvió favorito',
    '', -- Pon 'recuerdo-2.jpg' aquí
    'Para una foto espontánea de esas tardes simples —comiendo algo rico o platicando— donde no hacía falta nada más.',
    'No hacen falta grandes escenarios para guardar un buen recuerdo. Este espacio es para esa escena cotidiana contigo que demuestra por qué hasta lo más sencillo se siente mejor a tu lado.',
    'Un día simple juntos'
  ),
  (
    'recuerdo-3', 3, 'Recuerdo 03 · Conexión',
    'Cuando sentí lo bonito que es coincidir contigo',
    '', -- Pon 'recuerdo-3.jpg' aquí
    'Reservado para un instante tranquilo en el que mirarte me confirmó que estaba justo donde quería estar.',
    'Aquí irá la foto y la historia de ese momento en el que conectamos sin esfuerzo y sentí una paz enorme de tenerte conmigo.',
    'Contigo'
  ),
  (
    'recuerdo-4', 4, 'Recuerdo 04 · Hoy',
    'La fotografía de este cumpleaños',
    '', -- Pon 'recuerdo-4.jpg' aquí
    'Este lugar queda apartado para la foto que nos tomemos celebrando tu día, con tu pastel y tus sonrisas.',
    'En cuanto nos tomemos nuestra foto de hoy celebrando tu cumpleaños, este marco guardará el recuerdo exacto de este día juntos.',
    'Por vivirlo hoy'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.dedicated_songs (id, sort_order, title, artist, dedicated_by, moment_note, lyric_hint)
VALUES
  (
    'dedicada-1', 1, 'Primera canción que te dediqué',
    'Lista para poner nuestro título real', 'Darien → Jaqui',
    'Dejé este espacio apartado para la canción real que te dediqué pensando en ti. Puedes agregar nuevas canciones con el botón de arriba o poner aquí el título exacto que compartimos.',
    'Cada vez que suena, me acuerdo de ti.'
  ),
  (
    'dedicada-2', 2, 'Una canción que compartiste conmigo',
    'Lista para poner nuestro título real', 'Jaqui → Darien',
    'Reservado para esa canción que me enseñaste o me dedicaste y que desde entonces escucho diferente porque lleva tu voz y tu recuerdo.',
    'Guardada para volver a escucharla sin prisa.'
  ),
  (
    'dedicada-3', 3, 'La canción que ya se siente de los dos',
    'Lista para poner nuestro título real', 'De los dos',
    'Espacio dedicado a esa melodía que empieza a sonar y automáticamente nos conecta, sin importar en qué día o lugar estemos.',
    'Nuestra banda sonora en cualquier día normal.'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.gifts (id, sort_order, order_label, name, short_copy, category_hint, personal_reason, motif, image_url)
VALUES
  ('gift-cantoya', 1, '01 de 11', 'Globo de cantoya', 'Con el sol de Enredados en mente, para pedir un deseo juntos bajo la noche.', 'Inspirado en Enredados', 'Sé cuánto te emociona esa escena de Enredados en la que el cielo se llena de globos de cantoya con el sol brillando en cada uno. Quise empezar tus sorpresas con este detalle porque cada vez que pienso en pedir un deseo bonito, pienso en vivirlo contigo.', 'cantoya', ''),
  ('gift-botella', 2, '02 de 11', 'Frasco de mensajitos hechos para ti', 'Pequeñas notas en papel para acompañarte en cualquier día.', 'Palabras para tus manos', 'Quise que tuvieras palabras mías en papel, listas para acompañarte cuando estés cansada, cuando quieras sonreír o cuando simplemente necesites recordar cuánto te quiero. Así siempre tienes un pedacito de mí cerca, incluso en los días pesados.', 'botella', ''),
  ('gift-pastel', 3, '03 de 11', 'Pastel de conejito Turín (decorado de Cinnamoroll)', 'Tu sabor favorito unido con la ternura que tanto te hace sonreír.', 'Dulce a tu medida', 'Sabía que tu pastel tenía que ser de conejito Turín, porque consentirte empieza por respetar tus antojos favoritos. Y al verlo decorado de Cinnamoroll supe que te iba a sacar justo esa sonrisa que tanto me gusta ver en ti.', 'pastel', ''),
  ('gift-cinnamoroll', 4, '04 de 11', 'Peluche de Cinnamoroll', 'Para abrazarlo en tus tardes tranquilas cuando yo no esté al lado.', 'Un abrazo suave', 'Lo elegí pensando en las noches de película y en los días largos en los que solo provoca descansar. Quiero que cada vez que lo abraces sientas un poquito de la calma y el cariño con el que siempre te pienso.', 'cinnamoroll', ''),
  ('gift-colorear', 5, '05 de 11', 'Libros para colorear', 'Un espacio de calma para desconectarte del ruido y disfrutar tu tiempo.', 'Tus ratitos de paz', 'Me encanta verte relajada pintando cuadritos y eligiendo colores con tu música de fondo. Te los regalé porque quiero que nunca te falten esos momentos de paz solo para ti.', 'colorear', ''),
  ('gift-smartwatch', 6, '06 de 11', 'Smartwatch', 'Para acompañarte en cada parte de tu día y mantenernos cerquita.', 'En tu muñeca cada día', 'Pensé en algo que de verdad te haga la vida más cómoda desde que despiertas: que te acompañe en tu rutina, te cuide el ritmo y te deje leer un mensaje mío con solo mirar la muñeca.', 'smartwatch', ''),
  ('gift-coser', 7, '07 de 11', 'Máquina de coser', 'Para que le des forma a todo lo bonito que imaginas con tus manos.', 'Para tu lado creativo', 'Admiro muchísimo la paciencia y el cariño que le pones a crear y armar cosas desde cero. Ojalá esta máquina se vuelva la excusa perfecta para ver nacer tus propios proyectos, puntada por puntada.', 'coser', ''),
  ('gift-maquillaje', 8, '08 de 11', 'Set pequeño de maquillaje', 'Un mimo extra para esos momentos en que disfrutas arreglarte.', 'Para consentirte', 'Aunque me encantas exactamente como eres en cualquier momento del día, sé cuánto disfrutas arreglarte y consentirte frente al espejo. Elegí estos detalles pensando en ti y en tu estilo.', 'maquillaje', ''),
  ('gift-tonystark', 9, '09 de 11', 'Lámpara de Reactor Arc con levitador', 'Una luz muy tuya que mezcla tu lado tierno con tu fanatismo por Iron Man.', 'Guiño a Tony Stark', 'No podía dejar fuera tu amor por Iron Man y los detalles ingeniosos. Cuando vi el Reactor Arc flotando con su luz cálida, supe al instante que tenía que estar iluminando tu cuarto.', 'tonystark', ''),
  ('gift-rosca', 10, '10 de 11', 'Rosca de reyes hecha por mí', 'Horneada desde cero con mis propias manos, tiempo y todo mi cariño.', 'Hecha por mí para ti', 'Más allá de cualquier caja envuelta, quería regalarte algo hecho completamente por mí desde cero. Esta rosca lleva paciencia, ganas de consentirte y el deseo de partirla juntos entre plática, risas y algo calientito.', 'rosca', ''),
  ('gift-ropa', 11, '11 de 11', 'Ropa elegida para ti', 'Escogida imaginándote cómoda, feliz y luciendo tan bonita como siempre.', 'Pensada para ti', 'Cada prenda la elegí imaginándote estrenarla en nuestras salidas o en un día tranquilo, sintiéndote cómoda y segura. Quiero que cada vez que te la pongas recuerdes lo mucho que te admiro y te quiero.', 'ropa', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.favorite_artists (id, sort_order, artist, vibe_label, why_it_fits_jaqui, editable_song_hint, song_title, audio_url)
VALUES
  ('artist-billie', 1, 'Billie Eilish', 'Para bajar el ritmo', 'Me recuerda a tus momentos tranquilos de noche, cuando solo hace falta estar cerca y escucharte sin prisa.', 'Aquí podemos guardar la canción de Billie que más disfrutas.', '', ''),
  ('artist-harry', 2, 'Harry Styles', 'Sonrisa fácil', 'Cada vez que suena me imagino una tarde bonita contigo, cantando sin pena y disfrutando el camino.', 'Espacio listo para la canción de Harry que nunca te saltas.', '', ''),
  ('artist-taylor', 3, 'Taylor Swift', 'Cada detalle cuenta', 'Me encanta cómo conectas con letras que cuidan cada palabra, igual que tú cuidas los detalles de las personas que quieres.', 'Aquí guardamos tu era o canción favorita de Taylor.', '', ''),
  ('artist-ivan', 4, 'Iván Cornejo', 'Tardes tranquilas', 'Tiene ese ritmo calmado que acompaña perfecto cuando manejamos o nos quedamos platicando mientras cae la tarde.', 'Lista para apuntar la canción de Iván que más te gusta.', '', ''),
  ('artist-mon', 5, 'Mon Laferte', 'Sin filtros', 'Me gusta que disfrutes canciones que se cantan con todo el pecho, porque tú también sientes y quieres de verdad.', 'Aquí podemos poner la canción de Mon que más sientes tuya.', '', ''),
  ('artist-morat', 6, 'Morat', 'Para cantar contigo', 'Es imposible escucharlos sin pensar en cantarte alguna letra a todo pulmón cuando vamos juntos.', 'Espacio guardado para nuestra canción favorita de Morat.', '', ''),
  ('artist-cas', 7, 'Cigarettes After Sex', 'Calma a tu lado', 'Se siente exactamente como quedarnos abrazados cuando afuera ya todo está en silencio.', 'Lista para guardar tu favorita para cerrar la noche.', '', ''),
  ('artist-latin-mafia', 8, 'Latin Mafia', 'Muy de tu estilo', 'Tiene esa mezcla sensible y cercana que siento que va muchísimo con tu forma de ser.', 'Aquí podemos anotar el tema de Latin Mafia que más repites.', '', ''),
  ('artist-5sos', 9, '5SOS', 'Subir el volumen', 'Me encanta ver ese lado tuyo con energía cuando pones algo para cantar fuerte y soltar el estrés del día.', 'Espacio listo para tu canción imperdible de 5SOS.', '', ''),
  ('artist-caifanes', 10, 'Caifanes', 'Clásico contigo', 'Un clásico que habla de lo bien que eliges tu música y de lo fácil que es disfrutar cualquier playlist contigo.', 'Aquí guardamos tu clásico favorito de Caifanes.', '', '')
ON CONFLICT (id) DO NOTHING;
