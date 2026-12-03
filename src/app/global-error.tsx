'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 px-6">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-black">starTAP Panamá</h1>
          <p className="text-sm text-gray-600">
            Algo ocurrió al cargar el sitio. Por favor recarga o vuelve al inicio.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 rounded-xl bg-black text-white text-sm font-bold"
            >
              Recargar
            </button>
            <a
              href="https://startap.com.pa/catalogo"
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-bold"
            >
              Ir al Catálogo
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
