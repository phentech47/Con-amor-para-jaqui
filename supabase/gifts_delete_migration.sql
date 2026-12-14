-- ============================================================================
-- MIGRACIÓN: PERMITIR ELIMINAR SORPRESAS Y ACTUALIZAR TEXTO DE PORTADA
-- Ejecuta este breve SQL en Supabase -> SQL Editor si ya habías creado las tablas.
-- ============================================================================

DROP POLICY IF EXISTS "Edit delete gifts" ON public.gifts;
CREATE POLICY "Edit delete gifts"
  ON public.gifts FOR DELETE
  TO anon, authenticated
  USING (true);

UPDATE public.site_sections
SET
  body = 'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que hemos pasado juntos. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
  updated_at = NOW()
WHERE section_key = 'intro'
  AND body LIKE '%algunos momentos que todavía nos esperan%';
