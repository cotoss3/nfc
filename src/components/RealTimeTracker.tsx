'use client';

/**
 * Seguimiento de visitas y de leads de WhatsApp en la web pública.
 *
 * 1. Envía a `/api/tracking/ping` la página, el origen y el carrito de cada visita.
 * 2. Único rastreador de clics a WhatsApp: añade [Ref: ST-XXXX] al mensaje, guarda el lead
 *    en Supabase y envía a GA4 `whatsapp_click` y `generate_lead`. No crear otro.
 *    Cada enlace a wa.me lleva `data-wa-origen` para saber qué botón se usó (`boton_origen`).
 */

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { trackGA } from '@/lib/googleanalytics';

function getDeviceType(): string {
  if (typeof window === 'undefined') return 'Desconocido';
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return 'iPhone (Safari)';
  if (/iPad/i.test(ua)) return 'iPad (Safari)';
  if (/Android/i.test(ua)) return 'Android Mobile (Chrome)';
  if (/Macintosh/i.test(ua)) return 'MacBook Pro (Safari)';
  if (/Windows/i.test(ua)) return 'Windows PC (Chrome)';
  if (/Linux/i.test(ua)) return 'Linux PC';
  return 'Navegador Web';
}

function isSearchBot(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  return /Googlebot|Google-InspectionTool|Storebot-Google|AdsBot-Google|Mediapartners-Google|bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Sogou|Exabot|facebot|ia_archiver|Lighthouse|HeadlessChrome/i.test(ua);
}

/**
 * Genera o recupera el ID de sesión y el código corto legible (ej. ST-8K4P).
 * El session_id incluye el refCode al inicio para poder reconstruir todo el recorrido en Supabase.
 */
function getOrSetSessionInfo(): { sessionId: string; refCode: string } {
  if (typeof window === 'undefined') return { sessionId: '', refCode: '' };
  try {
    let refCode = sessionStorage.getItem('startap_ref_code');
    let sessionId = sessionStorage.getItem('startap_session_id');

    if (!refCode) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      refCode = `ST-${code}`;
      sessionStorage.setItem('startap_ref_code', refCode);
    }

    if (!sessionId || !sessionId.startsWith(refCode)) {
      const timestamp = Date.now().toString(36).toUpperCase();
      sessionId = `${refCode}-${timestamp}`;
      sessionStorage.setItem('startap_session_id', sessionId);
    }

    return { sessionId, refCode };
  } catch {
    const fallback = `ST-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    return { sessionId: fallback, refCode: fallback };
  }
}

/**
 * Captura y persiste el origen real de la primera visita (UTMs o document.referrer)
 * para no perder la atribución cuando el visitante navega por varias páginas.
 */
function getOrSetTrafficSource(): string {
  if (typeof window === 'undefined') return 'Enlace Directo';
  try {
    const existing = sessionStorage.getItem('startap_traffic_source');
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const utmCampaign = params.get('utm_campaign');

    if (utmSource) {
      const label = [utmSource, utmMedium, utmCampaign].filter(Boolean).join(' / ');
      sessionStorage.setItem('startap_traffic_source', `UTM: ${label}`);
      return `UTM: ${label}`;
    }

    if (existing) return existing;

    let referrer = 'Enlace Directo / Navegador';
    if (document.referrer) {
      try {
        const host = new URL(document.referrer).hostname.toLowerCase();
        if (!host.includes('startap.com.pa') && !host.includes('localhost')) {
          if (host.includes('google')) referrer = 'Google Search (SEO Orgánico)';
          else if (host.includes('instagram')) referrer = 'Instagram (@startap507)';
          else if (host.includes('facebook') || host.includes('fb.')) referrer = 'Facebook';
          else if (host.includes('tiktok')) referrer = 'TikTok';
          else if (host.includes('bing')) referrer = 'Bing Search';
          else referrer = host;
        }
      } catch {
        referrer = 'Enlace Directo / Navegador';
      }
    }

    sessionStorage.setItem('startap_traffic_source', referrer);
    return referrer;
  } catch {
    return 'Enlace Directo / Navegador';
  }
}

/** Botón del que viene el clic; si el enlace no está marcado, la zona de la página. */
function getBotonOrigen(enlace: Element): string {
  const marcado = enlace.getAttribute('data-wa-origen');
  if (marcado) return marcado;
  const zona = enlace.closest('header, nav, footer, aside, article, main');
  return zona ? `sin_marcar_${zona.tagName.toLowerCase()}` : 'sin_marcar';
}

export default function RealTimeTracker() {
  const pathname = usePathname();
  const { cart } = useCart();
  const pageStartTimeRef = useRef<string>(new Date().toISOString());
  const prevPathnameRef = useRef<string>(pathname || '/');

  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const firstItemName = cart[0]?.product_name || '';

  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      pageStartTimeRef.current = new Date().toISOString();
      prevPathnameRef.current = pathname || '/';
    }
  }, [pathname]);

  // 1. Tracking continuo de visitas y páginas vistas
  useEffect(() => {
    if (typeof window === 'undefined' || isSearchBot()) return;

    if (pathname && (pathname.startsWith('/master-control') || pathname.startsWith('/dashboard'))) {
      return;
    }

    const { sessionId } = getOrSetSessionInfo();
    const device = getDeviceType();
    const referrer = getOrSetTrafficSource();

    let cartSummary = 'Carrito vacío';
    if (cartCount > 0 && firstItemName) {
      cartSummary = `${cartCount}x ${firstItemName} ($${cartTotal.toFixed(2)})`;
    }

    const payload = {
      session_id: sessionId,
      current_page: pathname || '/',
      referrer,
      device,
      has_cart: cartCount > 0,
      cart_count: cartCount,
      cart_total: cartTotal,
      cart_summary: cartSummary,
      page_start_time: pageStartTimeRef.current,
    };

    const sendPing = () => {
      fetch('/api/tracking/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch((err) => console.debug('Tracking ping error:', err));
    };

    const initialTimer = setTimeout(sendPing, 800);
    const interval = setInterval(sendPing, 45000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [pathname, cartCount, cartTotal, firstItemName]);

  // 2. Interceptor global de clics en WhatsApp: inyecta [Ref: ST-XXXX], registra en Supabase y dispara GA4
  useEffect(() => {
    if (typeof window === 'undefined' || isSearchBot()) return;
    if (pathname && (pathname.startsWith('/master-control') || pathname.startsWith('/dashboard'))) {
      return;
    }

    const handleGlobalClick = (e: MouseEvent) => {
      // `auxclick` cubre el botón central; el derecho no abre el enlace.
      if (e.button > 1) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref.includes('wa.me/50764839004')) return;

      const { sessionId, refCode } = getOrSetSessionInfo();
      const referrer = getOrSetTrafficSource();
      const device = getDeviceType();
      const currentPath = pathname || '/';
      const botonOrigen = getBotonOrigen(anchor);

      // Inyectar [Ref: ST-XXXX] al mensaje de WhatsApp si aún no está presente
      try {
        const url = new URL(anchor.href);
        const existingText = url.searchParams.get('text') || 'Hola starTAP Panamá, quiero información sobre sus productos.';
        if (!existingText.includes('[Ref:')) {
          url.searchParams.set('text', `${existingText}\n[Ref: ${refCode}]`);
          // searchParams codifica los espacios como "+" y WhatsApp podría mostrarlos tal cual.
          // Un "+" real del mensaje ya va como %2B, así que el reemplazo es seguro.
          url.search = url.search.replace(/\+/g, '%20');
          anchor.href = url.toString();
        }
      } catch {
        // Ignorar si la URL no es parseable
      }

      // Enviar eventos a Google Analytics 4 (GA4)
      trackGA('whatsapp_click', {
        ref_id: refCode,
        page_path: currentPath,
        traffic_source: referrer,
        boton_origen: botonOrigen,
      });
      trackGA('generate_lead', {
        method: 'whatsapp',
        ref_id: refCode,
        page_path: currentPath,
        traffic_source: referrer,
        boton_origen: botonOrigen,
      });

      // Guardar el evento de clic en WhatsApp en Supabase (site_visits)
      fetch('/api/tracking/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          current_page: `WHATSAPP_CLICK -> ${currentPath}`,
          referrer,
          device,
          has_cart: cartCount > 0,
          cart_count: cartCount,
          cart_total: cartTotal,
          cart_summary: cartCount > 0 && firstItemName ? `${cartCount}x ${firstItemName} ($${cartTotal.toFixed(2)})` : 'Sin carrito',
          page_start_time: new Date().toISOString(),
          force_record: true,
        }),
        keepalive: true,
      }).catch(() => {});
    };

    document.addEventListener('click', handleGlobalClick, true);
    document.addEventListener('auxclick', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
      document.removeEventListener('auxclick', handleGlobalClick, true);
    };
  }, [pathname, cartCount, cartTotal, firstItemName]);

  return null;
}
