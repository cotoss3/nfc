/**
 * Reglas compartidas de una venta de TAG físico (navegador y servidor).
 *
 * Es la única fuente de verdad para: qué producto es un TAG según su prefijo, cómo se
 * llama su pedido en `orders` y si una activación cuenta como venta, regalía o prueba.
 * La usan GA4 (`googleanalytics.ts`), la sincronización con Supabase
 * (`admin-sales-sync.ts`) y el almacenamiento local (`db.ts`).
 */

export type TipoActivacion = 'venta' | 'regalia' | 'prueba';

export interface ProductoTag {
  productId: string;
  productName: string;
}

/** Resultado de asentar un TAG en `orders`; el servidor lo devuelve al panel en `sale`. */
export interface ResultadoVentaTag {
  /** El pedido quedó guardado en `orders`. */
  synced: boolean;
  /** Primera vez que este TAG se asienta con ese carácter: solo entonces se informa a GA4. */
  isNew: boolean;
  tipo: TipoActivacion;
  orderId?: string;
  /** Pedido web ya pagado al que pertenece el TAG: su ingreso no se cuenta dos veces. */
  onlineOrderId?: string;
  error?: string;
}

export function normalizarTag(cardId?: string | null): string {
  return String(cardId || '').trim().toUpperCase();
}

export function productoDeTag(cardId: string, esCombo = false): ProductoTag {
  const tag = normalizarTag(cardId);
  if (esCombo) {
    return { productId: 'pack-trio-comercial', productName: 'Combo Pack Trío (1 Placa + 2 Tarjetas NFC)' };
  }
  if (tag.startsWith('STTS-')) return { productId: 'stand-nfc-mesa', productName: 'Stand NFC de Mesa' };
  if (tag.startsWith('STTT-')) return { productId: 'tarjeta-nfc-bolsillo', productName: 'Tarjeta NFC de Bolsillo' };
  return { productId: 'placa-nfc-mostrador', productName: 'Placa NFC para Reseñas de Google' };
}

/** Id del pedido presencial de un TAG. También es el `transaction_id` en GA4. */
export function idPedidoVisita(cardId: string): string {
  return `PED-VISITA-${normalizarTag(cardId).replace(/[^A-Z0-9]/g, '')}`;
}

/**
 * Una regalía o prueba nunca es venta, aunque el TAG conserve un precio anterior.
 * Los TAGs antiguos sin tipo se consideran venta si tienen precio.
 */
export function clasificarActivacion(
  tipoActivacion?: string | null,
  precioVenta?: number | string | null
): { tipo: TipoActivacion; precio: number } {
  const tipo = String(tipoActivacion || '').trim().toLowerCase();
  const precio = Number(precioVenta) || 0;
  if (tipo === 'regalia') return { tipo: 'regalia', precio: 0 };
  if (tipo !== 'prueba' && precio > 0) return { tipo: 'venta', precio };
  return { tipo: 'prueba', precio: 0 };
}
