'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  MessageCircle,
  Phone,
  Save,
  Send,
  Trash2,
  User,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  FOLLOWUP_STATUS_META,
  FOLLOWUP_TEMPLATES,
  PRODUCT_INTEREST_OPTIONS,
  LEAD_SOURCE_OPTIONS,
  buildWhatsAppFollowupUrl,
  getPanamaTodayYmd,
  type FollowupStatus,
  type LeadFollowup,
} from '@/lib/lead-followups';

interface LeadFollowupCardProps {
  refCode: string;
  initialFollowup?: LeadFollowup | null;
  defaultSource?: string;
  defaultProduct?: string;
  onSave: (record: LeadFollowup) => Promise<boolean>;
  onDelete?: (refCode: string) => Promise<void>;
}

const STATUS_ORDER: FollowupStatus[] = [
  'nuevo',
  'cotizado',
  'esperando_logo',
  'seguimiento',
  'gano',
  'descartado',
];

export default function LeadFollowupCard({
  refCode,
  initialFollowup,
  defaultSource = 'Web / Google',
  defaultProduct = 'Placa NFC ($35)',
  onSave,
  onDelete,
}: LeadFollowupCardProps) {
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [productInterest, setProductInterest] = useState(defaultProduct);
  const [source, setSource] = useState(defaultSource);
  const [status, setStatus] = useState<FollowupStatus>('cotizado');
  const [nextFollowupDate, setNextFollowupDate] = useState(getPanamaTodayYmd(1));
  const [note, setNote] = useState('');
  const [touchCount, setTouchCount] = useState(0);

  const [selectedTemplateId, setSelectedTemplateId] = useState<'24h' | 'logo' | '3d' | '7d' | 'resena'>('24h');
  const [customMessage, setCustomMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (initialFollowup) {
      setBusinessName(initialFollowup.businessName || '');
      setPhone(initialFollowup.phone || '');
      setProductInterest(initialFollowup.productInterest || defaultProduct);
      setSource(initialFollowup.source || defaultSource);
      setStatus(initialFollowup.status || 'cotizado');
      setNextFollowupDate(initialFollowup.nextFollowupDate || '');
      setNote(initialFollowup.note || '');
      setTouchCount(initialFollowup.touchCount || 0);
      if (initialFollowup.status === 'esperando_logo') setSelectedTemplateId('logo');
      else if (initialFollowup.status === 'gano') setSelectedTemplateId('resena');
      else if ((initialFollowup.touchCount || 0) >= 2) setSelectedTemplateId('7d');
      else if ((initialFollowup.touchCount || 0) === 1) setSelectedTemplateId('3d');
      else setSelectedTemplateId('24h');
    } else {
      setBusinessName('');
      setPhone('');
      setProductInterest(defaultProduct);
      setSource(defaultSource);
      setStatus('cotizado');
      setNextFollowupDate(getPanamaTodayYmd(1));
      setNote('');
      setTouchCount(0);
      setSelectedTemplateId('24h');
    }
    setSavedFeedback(false);
  }, [refCode, initialFollowup, defaultProduct, defaultSource]);

  useEffect(() => {
    const tpl = FOLLOWUP_TEMPLATES.find((t) => t.id === selectedTemplateId) || FOLLOWUP_TEMPLATES[0];
    setCustomMessage(tpl.buildMessage({ businessName, productInterest }));
  }, [selectedTemplateId, businessName, productInterest]);

  const buildRecord = (overrides?: Partial<LeadFollowup>): LeadFollowup => ({
    refCode,
    businessName: businessName.trim(),
    phone: phone.trim(),
    productInterest,
    status,
    nextFollowupDate,
    note: note.trim(),
    source,
    touchCount,
    lastContactAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  });

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    const ok = await onSave(buildRecord());
    setSaving(false);
    if (ok) {
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2500);
    }
  };

  const handleSendWhatsApp = async () => {
    const waUrl = buildWhatsAppFollowupUrl(phone, customMessage);
    if (!waUrl) return;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    const nextTouches = touchCount + 1;
    setTouchCount(nextTouches);
    const nextDate =
      status === 'gano' || status === 'descartado'
        ? ''
        : nextTouches === 1
        ? getPanamaTodayYmd(3)
        : nextTouches === 2
        ? getPanamaTodayYmd(4)
        : getPanamaTodayYmd(7);

    const nextStatus: FollowupStatus =
      status === 'nuevo' || status === 'cotizado' ? 'seguimiento' : status;

    setStatus(nextStatus);
    setNextFollowupDate(nextDate);

    setSaving(true);
    await onSave(
      buildRecord({
        touchCount: nextTouches,
        status: nextStatus,
        nextFollowupDate: nextDate,
      })
    );
    setSaving(false);
  };

  const waUrlPreview = buildWhatsAppFollowupUrl(phone, customMessage);

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950">
            Seguimiento del Prospecto ({refCode})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {touchCount > 0 && (
            <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {touchCount} {touchCount === 1 ? 'contacto' : 'contactos'}
            </span>
          )}
          <span
            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${FOLLOWUP_STATUS_META[status].badgeClass}`}
          >
            {FOLLOWUP_STATUS_META[status].label}
          </span>
        </div>
      </div>

      {/* Datos rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" /> Nombre / Comercio
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Ej. Café del Parque / Carlos"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" /> WhatsApp del Cliente
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej. 6769-1222"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-600">Producto de interés</label>
          <select
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white outline-none"
          >
            {PRODUCT_INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-600">Canal / Origen</label>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white outline-none"
          >
            {!LEAD_SOURCE_OPTIONS.includes(source) && <option value={source}>{source}</option>}
            {LEAD_SOURCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Estado del embudo */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-600 block">Estado del prospecto</label>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_ORDER.map((st) => {
            const meta = FOLLOWUP_STATUS_META[st];
            const active = status === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatus(st);
                  if (st === 'gano' || st === 'descartado') setNextFollowupDate('');
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                  active
                    ? meta.activeBtnClass
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recordatorio rápido */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-slate-400" /> Próximo seguimiento
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'Hoy', days: 0 },
            { label: 'Mañana (24h)', days: 1 },
            { label: 'En 3 días', days: 3 },
            { label: 'En 7 días', days: 7 },
          ].map((preset) => {
            const targetYmd = getPanamaTodayYmd(preset.days);
            const isSelected = nextFollowupDate === targetYmd;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setNextFollowupDate(targetYmd)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                  isSelected
                    ? 'bg-slate-950 text-amber-400 border-slate-950'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          <input
            type="date"
            value={nextFollowupDate}
            onChange={(e) => setNextFollowupDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none"
          />
        </div>
      </div>

      {/* Nota rápida */}
      <div className="space-y-1">
        <label className="text-[11px] font-bold text-slate-600">Nota corta</label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej. Pidió placa con logo (+$5), quedó de enviar PNG por WhatsApp"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
        />
      </div>

      {/* Botón guardar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{savedFeedback ? '¡Guardado!' : 'Guardar Seguimiento'}</span>
        </button>

        {savedFeedback && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Ficha actualizada
          </span>
        )}

        {initialFollowup && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(refCode)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-rose-600 transition ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" /> Quitar ficha
          </button>
        )}
      </div>

      {/* Bloque 1-clic WhatsApp con plantillas */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Mensaje de Seguimiento en 1 Clic
          </span>
          {!phone.trim() && (
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
              Agrega el WhatsApp arriba
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FOLLOWUP_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setSelectedTemplateId(tpl.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                selectedTemplateId === tpl.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-emerald-900 border-emerald-200 hover:border-emerald-400'
              }`}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800 leading-relaxed focus:ring-2 focus:ring-emerald-500 outline-none"
        />

        <button
          type="button"
          disabled={!waUrlPreview || saving}
          onClick={handleSendWhatsApp}
          className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] disabled:bg-slate-300 text-white font-black text-xs uppercase tracking-wider shadow-sm transition inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Enviar por WhatsApp y Reprogramar</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
}
