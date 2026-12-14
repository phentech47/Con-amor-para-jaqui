import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_APP_CONTENT,
  fetchSupabaseAppContent,
  type AppContentData,
} from '../utils/supabaseContent';

/**
 * Carga inmediatamente el contenido base (sin pantallas en blanco) y luego
 * sincroniza en segundo plano con las tablas e imágenes de Supabase.
 * Expone también `setContent` y `refreshContent` para reflejar cambios del modo edición.
 */
export function useAppContent() {
  const [content, setContent] = useState<AppContentData>(DEFAULT_APP_CONTENT);

  const refreshContent = useCallback(async () => {
    const remote = await fetchSupabaseAppContent();
    setContent(remote);
  }, []);

  useEffect(() => {
    let active = true;
    fetchSupabaseAppContent().then((remote) => {
      if (active) {
        setContent(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { content, setContent, refreshContent };
}
