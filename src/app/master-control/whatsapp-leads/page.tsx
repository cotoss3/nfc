'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  Search,
  RefreshCw,
  Clock,
  MapPin,
  Smartphone,
  Globe,
  ArrowRight,
  Route,
  Sparkles,
  CheckCircle2,
  Receipt,
  Tag,
} from 'lucide-react';
import ConvertLeadSaleModal from '@/components/admin/ConvertLeadSaleModal';

interface VisitRow {
  id: string;
  session_id: string;
  page: string;
  referrer: string;
  device: string;
  country: string;
  province: string;
  district: string;
  created_at: string;
}

function extractRefCode(sessionId: string): string {
  const m = sessionId?.match(/ST-[A-Z0-9]{4}/i);
  return m ? m[0].toUpperCase() : sessionId;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-PA', {
    timeZone: 'America/Panama',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function WhatsAppLeadsPage() {
  const [recentLeads, setRecentLeads] = useState<VisitRow[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  const [refInput, setRefInput] = useState('');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [journeySteps, setJourneySteps] = useState<VisitRow[]>([]);
  const [loadingJourney, setLoadingJourney] = useState(false);

  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);

  const fetchRecentLeads = async () => {
    setLoadingLeads(true);
    try {
      const res = await fetch('/api/tracking/ping?recent_whatsapp=1', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.leads)) {
        setRecentLeads(data.leads);
      }
    } catch (err) {
      console.error('Error cargando leads de WhatsApp:', err);
    } finally {
      setLoadingLeads(false);
    }
  };

  const lookupJourney = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setSelectedRef(clean);
    setRefInput(clean);
    setLoadingJourney(true);
    try {
      const res = await fetch(`/api/tracking/ping?ref=${encodeURIComponent(clean)}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.steps)) {
        setJourneySteps(data.steps);
      } else {
        setJourneySteps([]);
      }
    } catch (err) {
      console.error('Error consultando recorrido:', err);
      setJourneySteps([]);
    } finally {
      setLoadingJourney(false);
    }
  };

  useEffect(() => {
    fetchRecentLeads();
  }, []);

  const firstStep = journeySteps[0];
  const lastWaStep = [...journeySteps].reverse().find((s) => s.page.startsWith('WHATSAPP_CLICK'));
  const existingSaleStep = journeySteps.find((s) => s.page.startsWith('WHATSAPP_SALE'));

  const channelCounts = recentLeads.reduce<Record<string, number>>((acc, item) => {
    const key = item.referrer || 'Enlace Directo';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topChannels = Object.entries(channelCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <MessageCircle className="w-3.5 h-3.5" />
            Rastreo y Facturación WhatsApp → GA4
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mt-2 tracking-tight">
            Leads WhatsApp &amp; Flujo de Compra
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Busca el código <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-800">ST-XXXX</code> del mensaje de WhatsApp para ver su recorrido completo, activar sus TAGs y facturar directo hacia Google Analytics 4.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchRecentLeads}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-bold text-slate-700 shadow-2xs transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loadingLeads ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Resumen rápido de Canales */}
      {topChannels.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {topChannels.map(([channel, count]) => (
            <div key={channel} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block truncate">
                Canal de entrada
              </span>
              <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{channel}</p>
              <p className="text-xl font-black text-emerald-600 mt-1">
                {count} <span className="text-[11px] font-semibold text-slate-400">clics WA</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Buscador por Ref ID */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupJourney(refInput);
        }}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value.toUpperCase())}
            placeholder="Pega el código Ref del WhatsApp (ej. ST-8K4P)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition shrink-0"
        >
          Ver Recorrido Completo
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Últimos clics en WhatsApp */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Últimos Clics a WhatsApp ({recentLeads.length})
            </h2>
            <span className="text-[11px] text-slate-400">Clic para ver flujo</span>
          </div>

          {loadingLeads ? (
            <div className="p-8 text-center text-xs text-slate-400">Cargando leads de WhatsApp...</div>
          ) : recentLeads.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <MessageCircle className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-500">
                Aún no hay clics registrados con el nuevo rastreador.
              </p>
              <p className="text-[11px] text-slate-400">
                En cuanto el próximo visitante toque cualquier botón de WhatsApp aparecerá aquí al instante.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
              {recentLeads.map((lead) => {
                const code = extractRefCode(lead.session_id);
                const pageClean = lead.page.replace(/^WHATSAPP_CLICK\s*->\s*/, '');
                const isSelected = selectedRef === code;
                return (
                  <li key={lead.id}>
                    <button
                      type="button"
                      onClick={() => lookupJourney(code)}
                      className={`w-full text-left px-5 py-3.5 transition flex items-start justify-between gap-3 ${
                        isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            {code}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {formatDateTime(lead.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 truncate">{pageClean}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {lead.referrer} · {lead.province || lead.country}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Columna Derecha: Línea de tiempo + Botón para abrir Wizard Popup */}
        <div className="lg:col-span-7 space-y-5">
          {/* CTA Principal para abrir el Popup Paso a Paso */}
          {selectedRef && firstStep && (
            <div className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    Convertir {selectedRef} en Venta &amp; Activar TAGs
                  </h3>
                </div>
                <p className="text-xs text-slate-300">
                  Asistente paso a paso para activar 1 o más TAGs (`STT-...`), configurar enlace/comercio y enviar la venta a GA4.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSaleModalOpen(true)}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Tag className="w-4 h-4" />
                <span>Convertir en Venta</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Tarjeta de Línea de Tiempo */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-emerald-600" />
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                  {selectedRef ? `Flujo Completo: ${selectedRef}` : 'Línea de Tiempo del Cliente'}
                </h2>
              </div>
              {existingSaleStep ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Vendido
                </span>
              ) : journeySteps.length > 0 ? (
                <span className="text-xs font-bold text-slate-500">
                  {journeySteps.length} {journeySteps.length === 1 ? 'evento' : 'eventos'}
                </span>
              ) : null}
            </div>

            {!selectedRef ? (
              <div className="py-12 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">Selecciona un lead o busca un código ST-XXXX</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Aquí verás cómo entró, cada página que recorrió y podrás abrir el asistente paso a paso para activar sus TAGs y facturar la venta.
                </p>
              </div>
            ) : loadingJourney ? (
              <div className="py-12 text-center text-xs text-slate-400">Reconstruyendo recorrido del cliente...</div>
            ) : journeySteps.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No se encontraron visitas registradas para <strong className="font-mono">{selectedRef}</strong>.
              </div>
            ) : (
              <>
                {firstStep && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs">
                    <div className="flex items-start gap-2">
                      <Globe className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Origen</span>
                        <span className="font-bold text-slate-900">{firstStep.referrer || 'Directo'}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Ubicación</span>
                        <span className="font-bold text-slate-900">
                          {[firstStep.province, firstStep.district].filter(Boolean).join(', ') || firstStep.country || 'Panamá'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Smartphone className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Dispositivo</span>
                        <span className="font-bold text-slate-900">{firstStep.device || 'Web'}</span>
                      </div>
                    </div>
                  </div>
                )}

                <ol className="relative border-l-2 border-slate-200 ml-3 space-y-3.5">
                  {journeySteps.map((step, idx) => {
                    const isSale = step.page.startsWith('WHATSAPP_SALE');
                    const isWa = step.page.startsWith('WHATSAPP_CLICK');
                    const displayPage = step.page
                      .replace(/^WHATSAPP_CLICK\s*->\s*/, '')
                      .replace(/^WHATSAPP_SALE\s*->\s*/, '');
                    return (
                      <li key={step.id} className="ml-5">
                        <span
                          className={`absolute -left-[9px] w-4 h-4 rounded-full border-2 border-white shadow-xs ${
                            isSale ? 'bg-amber-500' : isWa ? 'bg-[#25D366]' : idx === 0 ? 'bg-sky-500' : 'bg-slate-400'
                          }`}
                        />
                        <div
                          className={`rounded-xl p-3 border ${
                            isSale
                              ? 'bg-amber-50 border-amber-300'
                              : isWa
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-slate-50/70 border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider ${
                                isSale
                                  ? 'text-amber-900'
                                  : isWa
                                  ? 'text-emerald-800'
                                  : idx === 0
                                  ? 'text-sky-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {isSale
                                ? '💰 Venta Facturada + Enviada a GA4'
                                : isWa
                                ? '💬 Clic en WhatsApp'
                                : idx === 0
                                ? '🚀 Página de Entrada'
                                : `Paso ${idx + 1}`}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                              <Clock className="w-3 h-3" />
                              {formatDateTime(step.created_at)}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1 break-all">
                            {displayPage}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal Wizard Paso a Paso (Mobile-First) */}
      {selectedRef && firstStep && (
        <ConvertLeadSaleModal
          isOpen={isSaleModalOpen}
          onClose={() => setIsSaleModalOpen(false)}
          refCode={selectedRef}
          sessionId={firstStep.session_id}
          originChannel={firstStep.referrer || 'Enlace Directo'}
          landingPage={firstStep.page || '/'}
          closingPage={lastWaStep ? lastWaStep.page.replace(/^WHATSAPP_CLICK\s*->\s*/, '') : firstStep.page || '/'}
          province={firstStep.province}
          district={firstStep.district}
          device={firstStep.device}
          onSaleCompleted={() => {
            lookupJourney(selectedRef);
            fetchRecentLeads();
          }}
        />
      )}
    </div>
  );
}
