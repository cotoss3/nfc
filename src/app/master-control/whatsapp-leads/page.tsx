'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  Bell,
  Plus,
  X,
  Phone,
  Calendar,
} from 'lucide-react';
import ConvertLeadSaleModal from '@/components/admin/ConvertLeadSaleModal';
import LeadFollowupCard from '@/components/admin/LeadFollowupCard';
import { authService } from '@/lib/auth';
import {
  FOLLOWUP_STATUS_META,
  FOLLOWUP_TEMPLATES,
  PRODUCT_INTEREST_OPTIONS,
  LEAD_SOURCE_OPTIONS,
  buildWhatsAppFollowupUrl,
  generateManualRefCode,
  getPanamaTodayYmd,
  isFollowupDueTodayOrOverdue,
  type LeadFollowup,
} from '@/lib/lead-followups';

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

function inferProductFromPage(pagePath?: string): string {
  const p = (pagePath || '').toLowerCase();
  if (p.includes('stand') || p.includes('hablador')) return 'Stand / Hablador NFC ($30)';
  if (p.includes('tarjeta')) return 'Tarjeta NFC ($20)';
  if (p.includes('pack') || p.includes('trio')) return 'Pack Trío ($50)';
  if (p.includes('instagram')) return 'Línea Instagram NFC';
  if (p.includes('corporativo')) return 'Lote Corporativo';
  return 'Placa NFC ($35)';
}

export default function WhatsAppLeadsPage() {
  const [recentLeads, setRecentLeads] = useState<VisitRow[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  const [followups, setFollowups] = useState<LeadFollowup[]>([]);
  const [loadingFollowups, setLoadingFollowups] = useState(true);
  const [leftTab, setLeftTab] = useState<'seguimientos' | 'clics'>('seguimientos');
  const [followupFilter, setFollowupFilter] = useState<'pendientes' | 'activos' | 'gano' | 'todos'>('activos');

  const [refInput, setRefInput] = useState('');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [journeySteps, setJourneySteps] = useState<VisitRow[]>([]);
  const [loadingJourney, setLoadingJourney] = useState(false);

  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Campos del modal rápido para agregar prospecto manual (Instagram / WhatsApp directo / Visita)
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualProduct, setManualProduct] = useState('Placa NFC ($35)');
  const [manualSource, setManualSource] = useState('WhatsApp Directo');
  const [manualDays, setManualDays] = useState<number>(1);
  const [manualNote, setManualNote] = useState('');
  const [savingManual, setSavingManual] = useState(false);
  const [crmError, setCrmError] = useState<string | null>(null);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const session = await authService.getSession();
    const token = session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchFollowups = async () => {
    setLoadingFollowups(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/lead-followups', { headers, cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.followups)) {
        setFollowups(data.followups);
      }
    } catch (err) {
      console.error('Error cargando seguimientos:', err);
    } finally {
      setLoadingFollowups(false);
    }
  };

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

  const refreshAll = () => {
    fetchRecentLeads();
    fetchFollowups();
  };

  const lookupJourney = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setSelectedRef(clean);
    setRefInput(clean);

    // Si es un lead manual (MAN-XXXX), no tiene recorrido web
    if (clean.startsWith('MAN-')) {
      setJourneySteps([]);
      setLoadingJourney(false);
      return;
    }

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

  const saveFollowup = async (record: LeadFollowup): Promise<boolean> => {
    setCrmError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/lead-followups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(record),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.followup) {
        setFollowups((prev) => {
          const rest = prev.filter((f) => f.refCode !== data.followup.refCode);
          return [data.followup, ...rest];
        });
        return true;
      }
      setCrmError(data?.error || `No se pudo guardar (HTTP ${res.status})`);
    } catch (err) {
      console.error('Error guardando seguimiento:', err);
      setCrmError('Error de conexión al guardar el seguimiento.');
    }
    return false;
  };

  const deleteFollowup = async (code: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/lead-followups?ref=${encodeURIComponent(code)}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        setFollowups((prev) => prev.filter((f) => f.refCode !== code));
        if (selectedRef === code && code.startsWith('MAN-')) {
          setSelectedRef(null);
        }
      }
    } catch (err) {
      console.error('Error eliminando seguimiento:', err);
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() && !manualPhone.trim()) return;
    setSavingManual(true);
    const code = generateManualRefCode();
    const ok = await saveFollowup({
      refCode: code,
      businessName: manualName.trim(),
      phone: manualPhone.trim(),
      productInterest: manualProduct,
      status: 'cotizado',
      nextFollowupDate: getPanamaTodayYmd(manualDays),
      note: manualNote.trim(),
      source: manualSource,
      touchCount: 0,
      lastContactAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setSavingManual(false);
    if (ok) {
      setIsManualModalOpen(false);
      setManualName('');
      setManualPhone('');
      setManualNote('');
      setLeftTab('seguimientos');
      setFollowupFilter('activos');
      lookupJourney(code);
    }
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const followupMap = useMemo(() => {
    const map = new Map<string, LeadFollowup>();
    followups.forEach((f) => map.set(f.refCode, f));
    return map;
  }, [followups]);

  const dueTodayLeads = useMemo(
    () =>
      followups
        .filter(isFollowupDueTodayOrOverdue)
        .sort((a, b) => a.nextFollowupDate.localeCompare(b.nextFollowupDate)),
    [followups]
  );

  const filteredFollowups = useMemo(() => {
    return followups.filter((f) => {
      if (followupFilter === 'pendientes') return isFollowupDueTodayOrOverdue(f);
      if (followupFilter === 'activos') return f.status !== 'gano' && f.status !== 'descartado';
      if (followupFilter === 'gano') return f.status === 'gano';
      return true;
    });
  }, [followups, followupFilter]);

  const firstStep = journeySteps[0];
  const lastWaStep = [...journeySteps].reverse().find((s) => s.page.startsWith('WHATSAPP_CLICK'));
  const existingSaleStep = journeySteps.find((s) => s.page.startsWith('WHATSAPP_SALE'));
  const selectedFollowup = selectedRef ? followupMap.get(selectedRef) || null : null;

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
            Seguimiento CRM &amp; Rastreo WhatsApp → GA4
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mt-2 tracking-tight">
            Leads WhatsApp &amp; Seguimiento
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Da seguimiento a clientes que aún no compran, envía recordatorios en 1 clic por WhatsApp y convierte cualquier lead en venta facturada hacia GA4.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsManualModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black uppercase tracking-wider shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Seguimiento</span>
          </button>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-bold text-slate-700 shadow-2xs transition"
          >
            <RefreshCw className={`w-4 h-4 ${loadingLeads || loadingFollowups ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Mensaje de error si falla guardado */}
      {crmError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-xs font-bold flex items-center justify-between gap-2">
          <span>⚠️ {crmError}</span>
          <button type="button" onClick={() => setCrmError(null)} className="text-rose-500 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 🔔 Alerta de Seguimientos Pendientes Hoy */}
      {dueTodayLeads.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950">
                  Pendientes de Seguimiento Hoy ({dueTodayLeads.length})
                </h2>
                <p className="text-[11px] text-amber-900/80">
                  Toca el botón verde para abrir WhatsApp con el mensaje listo o selecciona la ficha para editar.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {dueTodayLeads.map((item) => {
              const tpl =
                item.status === 'esperando_logo'
                  ? FOLLOWUP_TEMPLATES[1]
                  : item.touchCount >= 2
                  ? FOLLOWUP_TEMPLATES[3]
                  : item.touchCount === 1
                  ? FOLLOWUP_TEMPLATES[2]
                  : FOLLOWUP_TEMPLATES[0];
              const waUrl = buildWhatsAppFollowupUrl(item.phone, tpl.buildMessage(item));
              return (
                <div
                  key={item.refCode}
                  className="bg-white border border-amber-200 rounded-xl p-3 flex flex-col justify-between gap-2.5 shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => lookupJourney(item.refCode)}
                    className="text-left space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-950 truncate">
                        {item.businessName || item.phone || item.refCode}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded shrink-0">
                        {item.nextFollowupDate}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">
                      {item.productInterest} · {FOLLOWUP_STATUS_META[item.status].shortLabel}
                    </p>
                    {item.note && (
                      <p className="text-[11px] text-slate-500 italic truncate">&ldquo;{item.note}&rdquo;</p>
                    )}
                  </button>

                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          const nextTouch = item.touchCount + 1;
                          saveFollowup({
                            ...item,
                            touchCount: nextTouch,
                            status: item.status === 'nuevo' || item.status === 'cotizado' ? 'seguimiento' : item.status,
                            nextFollowupDate: getPanamaTodayYmd(nextTouch >= 2 ? 4 : 3),
                            lastContactAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                          });
                        }}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-white text-[11px] font-black uppercase text-center inline-flex items-center justify-center gap-1 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Escribir ({tpl.label})</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => lookupJourney(item.refCode)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold"
                      >
                        Agregar teléfono
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
            placeholder="Pega el código Ref del WhatsApp (ej. ST-8K4P o MAN-XXXX)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition shrink-0"
        >
          Abrir Ficha
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Tabs Seguimientos / Clics Web */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setLeftTab('seguimientos')}
              className={`py-3.5 px-3 text-xs font-black uppercase tracking-wider transition border-b-2 ${
                leftTab === 'seguimientos'
                  ? 'border-amber-500 text-slate-950 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Seguimientos ({followups.length})
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('clics')}
              className={`py-3.5 px-3 text-xs font-black uppercase tracking-wider transition border-b-2 ${
                leftTab === 'clics'
                  ? 'border-emerald-500 text-slate-950 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Clics Web ({recentLeads.length})
            </button>
          </div>

          {leftTab === 'seguimientos' ? (
            <>
              <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap gap-1.5 bg-slate-50/40">
                {(
                  [
                    { id: 'activos', label: 'Activos' },
                    { id: 'pendientes', label: `Hoy (${dueTodayLeads.length})` },
                    { id: 'gano', label: 'Compraron' },
                    { id: 'todos', label: 'Todos' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFollowupFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      followupFilter === f.id
                        ? 'bg-slate-950 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {loadingFollowups ? (
                <div className="p-8 text-center text-xs text-slate-400">Cargando seguimientos...</div>
              ) : filteredFollowups.length === 0 ? (
                <div className="p-8 text-center space-y-2.5">
                  <Bell className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">
                    No hay prospectos en esta vista.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Toca <strong>+ Nuevo Seguimiento</strong> para anotar a alguien que preguntó por WhatsApp o selecciona un lead en <strong>Clics Web</strong>.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
                  {filteredFollowups.map((item) => {
                    const isSelected = selectedRef === item.refCode;
                    const due = isFollowupDueTodayOrOverdue(item);
                    return (
                      <li key={item.refCode}>
                        <button
                          type="button"
                          onClick={() => lookupJourney(item.refCode)}
                          className={`w-full text-left px-5 py-3.5 transition flex items-start justify-between gap-3 ${
                            isSelected ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <span className="font-bold text-xs text-slate-950 truncate">
                                {item.businessName || item.phone || item.refCode}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${FOLLOWUP_STATUS_META[item.status].badgeClass}`}
                              >
                                {FOLLOWUP_STATUS_META[item.status].shortLabel}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 truncate">
                              {item.productInterest} {item.phone ? `· 📱 ${item.phone}` : ''}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                              <span className="font-mono font-bold text-slate-500">{item.refCode}</span>
                              {item.nextFollowupDate && (
                                <span
                                  className={`inline-flex items-center gap-0.5 font-bold ${
                                    due ? 'text-rose-600' : 'text-slate-500'
                                  }`}
                                >
                                  <Calendar className="w-3 h-3" /> {item.nextFollowupDate}
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          ) : loadingLeads ? (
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
                const savedCrm = followupMap.get(code);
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
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            {code}
                          </span>
                          {savedCrm && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${FOLLOWUP_STATUS_META[savedCrm.status].badgeClass}`}
                            >
                              {FOLLOWUP_STATUS_META[savedCrm.status].shortLabel}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400 truncate">
                            {formatDateTime(lead.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {savedCrm?.businessName ? `${savedCrm.businessName} · ${pageClean}` : pageClean}
                        </p>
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

        {/* Columna Derecha: Ficha de Seguimiento + Convertir en Venta + Línea de tiempo */}
        <div className="lg:col-span-7 space-y-5">
          {selectedRef ? (
            <>
              {/* Ficha de Seguimiento + Plantillas WhatsApp */}
              <LeadFollowupCard
                refCode={selectedRef}
                initialFollowup={selectedFollowup}
                defaultSource={firstStep?.referrer || 'Web / Google'}
                defaultProduct={inferProductFromPage(lastWaStep?.page || firstStep?.page)}
                onSave={saveFollowup}
                onDelete={deleteFollowup}
              />

              {/* CTA Principal para abrir el Popup Paso a Paso */}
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
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-10 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800">
                Selecciona un prospecto o agrega un nuevo seguimiento
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Aquí podrás guardar el teléfono, programar recordatorios (24h, 3 días, 7 días), enviar mensajes de seguimiento en 1 clic por WhatsApp y ver el recorrido completo del cliente.
              </p>
              <button
                type="button"
                onClick={() => setIsManualModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider transition"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Registrar Prospecto Manual</span>
              </button>
            </div>
          )}

          {/* Tarjeta de Línea de Tiempo (solo cuando hay recorrido web o se busca ST-XXXX) */}
          {selectedRef && !selectedRef.startsWith('MAN-') && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Route className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                    Flujo Completo: {selectedRef}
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

              {loadingJourney ? (
                <div className="py-10 text-center text-xs text-slate-400">Reconstruyendo recorrido del cliente...</div>
              ) : journeySteps.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No se encontraron visitas web registradas para <strong className="font-mono">{selectedRef}</strong>.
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
          )}
        </div>
      </div>

      {/* Modal rápido para agregar Prospecto Manual */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-950">
                  Nuevo Prospecto en Seguimiento
                </h3>
                <p className="text-[11px] text-slate-500">
                  Para clientes de WhatsApp, Instagram o visita que aún no compran.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualLead} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Nombre o Comercio</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Ej. Barbería El Rey / Juan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={manualPhone}
                  onChange={(e) => setManualPhone(e.target.value)}
                  placeholder="Ej. 6769-1222"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Producto</label>
                  <select
                    value={manualProduct}
                    onChange={(e) => setManualProduct(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
                  >
                    {PRODUCT_INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Canal</label>
                  <select
                    value={manualSource}
                    onChange={(e) => setManualSource(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
                  >
                    {LEAD_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Recordarme escribirle</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Mañana', days: 1 },
                    { label: 'En 3 días', days: 3 },
                    { label: 'En 7 días', days: 7 },
                  ].map((opt) => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => setManualDays(opt.days)}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        manualDays === opt.days
                          ? 'bg-slate-950 text-amber-400 border-slate-950'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Nota (opcional)</label>
                <input
                  type="text"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="Ej. Preguntó por placa con logo, quedó en revisar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingManual}
                className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-sm transition disabled:opacity-60"
              >
                {savingManual ? 'Guardando...' : 'Guardar en Seguimiento'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Wizard Paso a Paso (Mobile-First) */}
      {selectedRef && (
        <ConvertLeadSaleModal
          isOpen={isSaleModalOpen}
          onClose={() => setIsSaleModalOpen(false)}
          refCode={selectedRef}
          sessionId={firstStep?.session_id || `revt_manual_${selectedRef}`}
          originChannel={firstStep?.referrer || selectedFollowup?.source || 'WhatsApp Directo'}
          landingPage={firstStep?.page || '/catalogo'}
          closingPage={
            lastWaStep
              ? lastWaStep.page.replace(/^WHATSAPP_CLICK\s*->\s*/, '')
              : firstStep?.page || '/catalogo'
          }
          province={firstStep?.province || 'Panamá'}
          district={firstStep?.district || 'Panamá'}
          device={firstStep?.device || 'WhatsApp'}
          onSaleCompleted={async () => {
            if (selectedFollowup) {
              await saveFollowup({
                ...selectedFollowup,
                status: 'gano',
                nextFollowupDate: '',
                updatedAt: new Date().toISOString(),
              });
            }
            lookupJourney(selectedRef);
            fetchRecentLeads();
          }}
        />
      )}
    </div>
  );
}
