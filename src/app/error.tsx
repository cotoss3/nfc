'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[starTAP ErrorBoundary]', error);
  }, [error]);

  return (
    <section className="min-h-[60vh] flex items-center justify-center px-6 py-16 bg-white">
      <div className="max-w-lg text-center space-y-5">
        <p className="text-xs font-extrabold uppercase tracking-widest text-sky-600">
          starTAP Panamá
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
          Tuvimos un inconveniente al cargar esta vista
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          Puedes recargar la página o ir directo a nuestro catálogo de placas y tarjetas NFC en Panamá.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-bold hover:bg-gray-800 transition-colors"
          >
            Reintentar
          </button>
          <Link
            href="/catalogo"
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-900 text-sm font-bold hover:bg-gray-50 transition-colors"
          >
            Ver Catálogo NFC
          </Link>
        </div>
      </div>
    </section>
  );
}
