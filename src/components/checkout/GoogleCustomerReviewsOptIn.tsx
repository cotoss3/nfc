'use client';

import { useEffect, useRef } from 'react';

interface GoogleCustomerReviewsOptInProps {
  orderId: string;
  email: string;
  province?: string;
}

declare global {
  interface Window {
    renderOptIn?: () => void;
    gapi?: {
      load: (module: string, callback: () => void) => void;
      surveyoptin?: {
        render: (config: {
          merchant_id: number;
          order_id: string;
          email: string;
          delivery_country: string;
          estimated_delivery_date: string;
          opt_in_style?: string;
        }) => void;
      };
    };
  }
}

const GOOGLE_MERCHANT_ID = 666381414;

/**
 * Calcula la fecha estimada de entrega en formato YYYY-MM-DD (hora de Panamá).
 * Ciudad de Panamá / Panamá Oeste: +3 días calendario; Interior: +5 días calendario.
 */
function getEstimatedDeliveryDate(province?: string): string {
  const isMetro =
    !province ||
    province.toLowerCase().includes('panamá') ||
    province.toLowerCase().includes('panama');
  const daysToAdd = isMetro ? 3 : 5;

  const target = new Date();
  target.setDate(target.getDate() + daysToAdd);

  // Formatear en zona horaria de Panamá (UTC-5) en YYYY-MM-DD
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Panama',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(target);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  return `${year}-${month}-${day}`;
}

export default function GoogleCustomerReviewsOptIn({
  orderId,
  email,
  province,
}: GoogleCustomerReviewsOptInProps) {
  const renderedOrderRef = useRef<string | null>(null);

  useEffect(() => {
    const cleanOrderId = orderId?.trim();
    const cleanEmail = email?.trim();

    if (!cleanOrderId || !cleanEmail || !cleanEmail.includes('@')) {
      return;
    }

    if (renderedOrderRef.current === cleanOrderId) {
      return;
    }
    renderedOrderRef.current = cleanOrderId;

    const estimatedDeliveryDate = getEstimatedDeliveryDate(province);

    const renderSurvey = () => {
      if (!window.gapi) return;
      window.gapi.load('surveyoptin', () => {
        window.gapi?.surveyoptin?.render({
          merchant_id: GOOGLE_MERCHANT_ID,
          order_id: cleanOrderId,
          email: cleanEmail,
          delivery_country: 'PA',
          estimated_delivery_date: estimatedDeliveryDate,
        });
      });
    };

    window.renderOptIn = renderSurvey;

    // Si platform.js ya estaba cargado en esta sesión SPA, renderizar directo
    if (window.gapi) {
      renderSurvey();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://apis.google.com/js/platform.js"]'
    );
    if (existingScript) {
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/platform.js?onload=renderOptIn';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, [orderId, email, province]);

  return null;
}
