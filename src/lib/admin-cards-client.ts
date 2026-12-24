/**
 * Cliente del navegador para `/api/admin/cards` (paneles de Master Control).
 * Adjunta la sesión del administrador y siempre devuelve un resultado explícito, para
 * que la pantalla no dé por guardado un TAG (ni lo informe a GA4) si el servidor falló.
 */
import { authService } from '@/lib/auth';
import type { ResultadoVentaTag } from '@/lib/tag-ventas';

export interface RespuestaApiTarjetas {
  success: boolean;
  error?: string;
  /** Resultado de asentar la venta en `orders`; null si la acción no la implica. */
  sale?: ResultadoVentaTag | null;
}

export async function llamarApiTarjetas(body: Record<string, unknown>): Promise<RespuestaApiTarjetas> {
  try {
    const session = await authService.getSession();
    const token = session?.access_token;
    const res = await fetch('/api/admin/cards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      console.error('Error en API admin cards:', data);
      return { success: false, error: data?.error || `Error ${res.status} del servidor` };
    }
    return data as RespuestaApiTarjetas;
  } catch (err) {
    console.error('Error de red al llamar API admin cards:', err);
    return { success: false, error: 'Error de red al guardar' };
  }
}
