'use client';

/**
 * Carga gtag.js en toda la web e informa los cambios de ruta como página vista.
 * La cola y la configuración inicial viven en `ensureGtag` (lib/googleanalytics.ts),
 * para que los eventos disparados antes de cargar el script no se pierdan.
 */
import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GA_MEASUREMENT_ID, ensureGtag } from '@/lib/googleanalytics';

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const ultimaRuta = useRef<string | null>(null);

  useEffect(() => {
    ensureGtag();
    // La primera página vista ya la envía la configuración inicial.
    if (ultimaRuta.current !== null && ultimaRuta.current !== pathname) {
      window.gtag?.('config', GA_MEASUREMENT_ID, {
        page_path: pathname + (window.location.search || ''),
      });
    }
    ultimaRuta.current = pathname;
  }, [pathname]);

  return (
    <Script
      strategy="lazyOnload"
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
    />
  );
}
