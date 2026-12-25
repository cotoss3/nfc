export type FollowupStatus =
  | 'nuevo'
  | 'cotizado'
  | 'esperando_logo'
  | 'seguimiento'
  | 'gano'
  | 'descartado';

export interface LeadFollowup {
  refCode: string;
  businessName: string;
  phone: string;
  productInterest: string;
  status: FollowupStatus;
  nextFollowupDate: string; // YYYY-MM-DD (hora Panamá) o ''
  note: string;
  source: string;
  touchCount: number;
  lastContactAt: string;
  updatedAt: string;
}

export const FOLLOWUP_STATUS_META: Record<
  FollowupStatus,
  { label: string; shortLabel: string; badgeClass: string; activeBtnClass: string }
> = {
  nuevo: {
    label: '🆕 Nuevo',
    shortLabel: 'Nuevo',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    activeBtnClass: 'bg-sky-600 text-white border-sky-600',
  },
  cotizado: {
    label: '💬 Cotizado',
    shortLabel: 'Cotizado',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    activeBtnClass: 'bg-amber-500 text-slate-950 border-amber-500',
  },
  esperando_logo: {
    label: '🎨 Esperando Logo',
    shortLabel: 'Esperando Logo',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    activeBtnClass: 'bg-purple-600 text-white border-purple-600',
  },
  seguimiento: {
    label: '⏳ En Seguimiento',
    shortLabel: 'Seguimiento',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    activeBtnClass: 'bg-orange-500 text-white border-orange-500',
  },
  gano: {
    label: '✅ Compró',
    shortLabel: 'Compró',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    activeBtnClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  descartado: {
    label: '❌ No concretó',
    shortLabel: 'Descartado',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    activeBtnClass: 'bg-slate-700 text-white border-slate-700',
  },
};

export const PRODUCT_INTEREST_OPTIONS = [
  'Placa NFC ($35)',
  'Stand / Hablador NFC ($30)',
  'Tarjeta NFC ($20)',
  'Pack Trío ($50)',
  'Línea Instagram NFC',
  'Lote Corporativo',
];

export const LEAD_SOURCE_OPTIONS = [
  'Web / Google',
  'Instagram',
  'WhatsApp Directo',
  'Visita Presencial',
  'Referido',
];

/** Retorna YYYY-MM-DD en zona horaria de Panamá (UTC-5) */
export function getPanamaTodayYmd(offsetDays = 0): string {
  const PANAMA_OFFSET_MS = -5 * 3600 * 1000;
  const nowPanama = new Date(Date.now() + PANAMA_OFFSET_MS + offsetDays * 86400 * 1000);
  const y = nowPanama.getUTCFullYear();
  const m = String(nowPanama.getUTCMonth() + 1).padStart(2, '0');
  const d = String(nowPanama.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isFollowupDueTodayOrOverdue(lead: LeadFollowup): boolean {
  if (lead.status === 'gano' || lead.status === 'descartado') return false;
  if (!lead.nextFollowupDate) return false;
  return lead.nextFollowupDate <= getPanamaTodayYmd(0);
}

export function normalizePanamaPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 8) return `507${digits}`;
  if (digits.startsWith('00507')) return digits.slice(2);
  return digits;
}

export function generateManualRefCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'MAN-';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export interface FollowupTemplate {
  id: '24h' | '3d' | '7d' | 'logo' | 'resena';
  label: string;
  buildMessage: (lead: Pick<LeadFollowup, 'businessName' | 'productInterest'>) => string;
}

export const FOLLOWUP_TEMPLATES: FollowupTemplate[] = [
  {
    id: '24h',
    label: '24h · Suave',
    buildMessage: ({ businessName, productInterest }) => {
      const saludo = businessName ? `¡Hola ${businessName}! 👋` : '¡Hola! 👋';
      const prod = productInterest ? `la ${productInterest}` : 'tu dispositivo NFC';
      return `${saludo} Te escribo de starTAP Panamá. ¿Pudiste revisar la info de ${prod}? Si me pasas tu logo te preparo un demo rápido sin compromiso para que veas cómo quedaría 😊`;
    },
  },
  {
    id: 'logo',
    label: 'Pedir Logo',
    buildMessage: ({ businessName, productInterest }) => {
      const saludo = businessName ? `¡Hola ${businessName}! 🎨` : '¡Hola! 🎨';
      const prod = productInterest || 'tu dispositivo NFC';
      return `${saludo} Paso rapidito por aquí: cuando tengas tu logo a mano me lo envías por aquí y te armo la muestra digital de ${prod} para tu visto bueno antes de producir 🙌`;
    },
  },
  {
    id: '3d',
    label: '3 días · Valor',
    buildMessage: ({ businessName, productInterest }) => {
      const saludo = businessName ? `¡Hola ${businessName}! 😊` : '¡Hola! 😊';
      const prod = productInterest || 'tu placa o stand NFC';
      return `${saludo} Te escribo rapidito por si quieres apartar producción de ${prod} esta semana. Entregamos en 24-48h en Panamá, pago único sin mensualidades y con panel gratuito incluido. ¿Te ayudo con alguna duda?`;
    },
  },
  {
    id: '7d',
    label: '7 días · Cierre',
    buildMessage: ({ businessName, productInterest }) => {
      const saludo = businessName ? `¡Hola ${businessName}! 👋` : '¡Hola! 👋';
      const prod = productInterest || 'tu dispositivo NFC';
      return `${saludo} Solo confirmo si todavía te interesa ${prod} para tu negocio o si prefieres que lo dejemos para más adelante. ¡Sin compromiso, aquí quedo a la orden!`;
    },
  },
  {
    id: 'resena',
    label: '⭐ Pedir Reseña',
    buildMessage: ({ businessName, productInterest }) => {
      const saludo = businessName ? `¡Hola ${businessName}! 🙌` : '¡Hola! 🙌';
      const prod = productInterest || 'tu dispositivo NFC de starTAP';
      return `${saludo} ¿Cómo te ha ido con ${prod}? Si quedaste contento(a) con la atención y el producto, ¿me podrías apoyar con una reseñita rápida en Google? Te toma 20 segundos y nos ayuda un montón aquí en Panamá 😊`;
    },
  },
];

export function buildWhatsAppFollowupUrl(phone: string, message: string): string | null {
  const normalized = normalizePanamaPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
