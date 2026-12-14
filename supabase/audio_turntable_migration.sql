-- ============================================================================
-- ACTUALIZACIÓN PARA TOCADISCOS Y AUDIO MP3 EN SUPABASE
-- Pega y ejecuta este bloque en: Supabase -> SQL Editor -> New query
-- (No borra ninguno de los textos, canciones o fotos que ya guardaste)
-- ============================================================================

-- 1. Agregar columna audio_url a dedicated_songs y permitir borrar canciones extra
ALTER TABLE public.dedicated_songs
  ADD COLUMN IF NOT EXISTS audio_url TEXT DEFAULT '';

DROP POLICY IF EXISTS "Edit delete dedicated_songs" ON public.dedicated_songs;
CREATE POLICY "Edit delete dedicated_songs"
  ON public.dedicated_songs FOR DELETE
  TO anon, authenticated
  USING (true);

-- 2. Crear tabla favorite_artists para guardar los MP3 y títulos de los 10 artistas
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

ALTER TABLE public.favorite_artists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read favorite_artists" ON public.favorite_artists;
CREATE POLICY "Public read favorite_artists"
  ON public.favorite_artists FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Edit insert favorite_artists" ON public.favorite_artists;
CREATE POLICY "Edit insert favorite_artists"
  ON public.favorite_artists FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Edit update favorite_artists" ON public.favorite_artists;
CREATE POLICY "Edit update favorite_artists"
  ON public.favorite_artists FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO public.favorite_artists (
  id, sort_order, artist, vibe_label, why_it_fits_jaqui, editable_song_hint, song_title, audio_url
)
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

-- 3. Permitir archivos MP3 (hasta 20 MB) en el bucket jaqui-media
UPDATE storage.buckets
SET
  file_size_limit = 20971520,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'audio/mpeg',
    'audio/mp3'
  ]
WHERE id = 'jaqui-media';
