'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Calculator,
  Star,
  TrendingUp,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { track } from '@/lib/fbpixel';
import { trackTikTok } from '@/lib/tiktokpixel';

const WHATSAPP_NUMBER = '50764839004';

export default function CalculadoraClient() {
  const [currentRating, setCurrentRating] = useState<string>('4.2');
  const [currentCount, setCurrentCount] = useState<string>('25');
  const [targetRating, setTargetRating] = useState<string>('4.7');
  const [weeklyReviews, setWeeklyReviews] = useState<number>(6);

  const calc = useMemo(() => {
    const r = parseFloat(currentRating);
    const n = parseInt(currentCount, 10);
    const t = parseFloat(targetRating);

    if (isNaN(r) || isNaN(n) || isNaN(t) || n < 0 || r < 1 || r > 5 || t < 1 || t > 5) {
      return { status: 'invalid' as const };
    }

    if (t <= r) {
      return { status: 'already_reached' as const, r, n, t };
    }

    if (t >= 5) {
      return { status: 'impossible_five' as const, r, n, t };
    }

    // Fórmula exacta: (r * n + 5 * x) / (n + x) >= t  =>  x >= n * (t - r) / (5 - t)
    const rawNeeded = (n * (t - r)) / (5 - t);
    const needed = Math.max(1, Math.ceil(rawNeeded));
    const finalTotal = n + needed;
    const projectedRating = (r * n + 5 * needed) / finalTotal;

    // Semanas estimadas: sin sistema (~1 reseña/semana) vs con placa NFC en mostrador
    const weeksWithNfc = Math.max(1, Math.ceil(needed / Math.max(1, weeklyReviews)));
    const weeksOrganic = Math.max(1, Math.ceil(needed / 1));

    // Recomendación de producto según volumen necesario
    const recommendPack = needed >= 15;

    return {
      status: 'ok' as const,
      r,
      n,
      t,
      needed,
      finalTotal,
      projectedRating,
      weeksWithNfc,
      weeksOrganic,
      recommendPack,
    };
  }, [currentRating, currentCount, targetRating, weeklyReviews]);

  const whatsappHref = useMemo(() => {
    if (calc.status === 'ok') {
      const msg =
        `Hola starTAP Panamá, usé la Calculadora de Reseñas de Google:\n` +
        `- Mi nota actual: ${calc.r.toFixed(1)}★ (${calc.n} reseñas)\n` +
        `- Mi meta: ${calc.t.toFixed(1)}★\n` +
        `- Necesito: ${calc.needed} reseñas de 5★\n\n` +
        `Quiero asesoría para elegir ${calc.recommendPack ? 'el Pack Trío ($50 con envío gratis)' : 'la Placa NFC de Mostrador ($35)'} para mi negocio.`;
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      'Hola starTAP Panamá, estuve en la Calculadora de Reseñas de Google y quiero asesoría para aumentar las reseñas de mi negocio.'
    )}`;
  }, [calc]);

  const handleWhatsAppClick = () => {
    track('Contact', { method: 'whatsapp_calculadora_resenas' });
    trackTikTok('Contact', { method: 'whatsapp_calculadora_resenas' });
  };

  return (
    <div className="space-y-12">
      {/* Calculadora Interactiva */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Panel Izquierdo: Inputs */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-950 uppercase tracking-tight">
                Datos de tu Ficha en Google Maps
              </h2>
              <p className="text-xs text-slate-500">
                Ingresa tu calificación actual y el objetivo que quieres alcanzar.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="current-rating" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Puntuación actual (1.0 - 4.9)
              </label>
              <div className="relative">
                <input
                  id="current-rating"
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="4.9"
                  value={currentRating}
                  onChange={(e) => setCurrentRating(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none text-lg font-black text-slate-950"
                />
                <Star className="w-5 h-5 text-amber-400 fill-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="current-count" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Cantidad actual de reseñas
              </label>
              <input
                id="current-count"
                type="number"
                step="1"
                min="1"
                max="50000"
                value={currentCount}
                onChange={(e) => setCurrentCount(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none text-lg font-black text-slate-950"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="target-rating" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Puntuación objetivo deseada
              </label>
              <span className="text-sm font-black text-amber-600">{targetRating} ★</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['4.5', '4.6', '4.7', '4.8', '4.9'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetRating(preset)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                    targetRating === preset
                      ? 'bg-slate-950 text-amber-400 shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset} ★
                </button>
              ))}
            </div>
            <input
              id="target-rating"
              type="range"
              min="3.5"
              max="4.9"
              step="0.1"
              value={targetRating}
              onChange={(e) => setTargetRating(e.target.value)}
              className="w-full accent-amber-500 mt-2 cursor-pointer"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label htmlFor="weekly-pace" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Ritmo con Placa NFC en mostrador
              </label>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                {weeklyReviews} reseñas / semana
              </span>
            </div>
            <input
              id="weekly-pace"
              type="range"
              min="2"
              max="25"
              step="1"
              value={weeklyReviews}
              onChange={(e) => setWeeklyReviews(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">
              Un comercio promedio en Panamá con placa NFC en caja capta entre 5 y 15 reseñas nuevas cada semana.
            </p>
          </div>
        </div>

        {/* Panel Derecho: Resultado + Plan de Acción */}
        <div className="lg:col-span-6 bg-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
          {calc.status === 'ok' ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Diagnóstico en tiempo real
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {calc.r.toFixed(1)}★ → {calc.t.toFixed(1)}★
                </span>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
                <p className="text-xs uppercase font-bold tracking-widest text-slate-400">
                  Necesitas exactamente
                </p>
                <div className="text-5xl sm:text-6xl font-black text-amber-400 font-mono">
                  {calc.needed}
                </div>
                <p className="text-sm sm:text-base font-bold text-white">
                  {calc.needed === 1 ? 'reseña nueva de 5 estrellas' : 'reseñas nuevas de 5 estrellas consecutivas'}
                </p>
                <p className="text-xs text-slate-400">
                  Al llegar a <strong className="text-slate-200">{calc.finalTotal} reseñas totales</strong>, tu nota subirá a{' '}
                  <strong className="text-emerald-400">{calc.projectedRating.toFixed(2)}★</strong>.
                </p>
              </div>

              {/* Comparativa de tiempo */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    Sin sistema (~1/sem)
                  </div>
                  <div className="text-xl font-black text-slate-300">
                    ~{calc.weeksOrganic} {calc.weeksOrganic === 1 ? 'semana' : 'semanas'}
                  </div>
                  <p className="text-[11px] text-slate-500">Esperando reseñas espontáneas</p>
                </div>

                <div className="bg-emerald-950/60 border border-emerald-700/60 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 uppercase">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Con starTAP NFC
                  </div>
                  <div className="text-xl font-black text-emerald-400">
                    ~{calc.weeksWithNfc} {calc.weeksWithNfc === 1 ? 'semana' : 'semanas'}
                  </div>
                  <p className="text-[11px] text-emerald-200/80">A {weeklyReviews} reseñas/semana en caja</p>
                </div>
              </div>

              {/* Recomendación de Hardware + WhatsApp Prellenado */}
              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                      Equipo recomendado para lograrlo rápido
                    </p>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {calc.recommendPack ? (
                        <>
                          Para conseguir <strong>{calc.needed} reseñas</strong> en pocas semanas, te conviene el{' '}
                          <strong>Pack Trío Comercial ($50 con envío gratis)</strong>: 1 Placa fija en caja + 2 Tarjetas para tu equipo.
                        </>
                      ) : (
                        <>
                          Para sumar <strong>{calc.needed} reseñas</strong> rápido, basta con instalar una{' '}
                          <strong>Placa NFC de Mostrador ($35)</strong> o un <strong>Stand de Mesa ($30)</strong> junto al punto de pago.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    data-wa-origen="calculadora_resultado"
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar mi meta por WhatsApp</span>
                  </a>
                  <Link
                    href={calc.recommendPack ? '/catalogo/pack-trio-comercial' : '/catalogo/placa-nfc-mostrador'}
                    className="inline-flex items-center justify-center gap-1.5 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition"
                  >
                    <span>{calc.recommendPack ? 'Ver Pack ($50)' : 'Ver Placa ($35)'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </>
          ) : calc.status === 'already_reached' ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="text-xl font-black text-white">¡Ya superaste esa meta!</h3>
              <p className="text-sm text-slate-300">
                Tu puntuación actual ({calc.r.toFixed(1)}★) ya es igual o mayor a {calc.t.toFixed(1)}★. Sube la puntuación objetivo o enfócate en sumar volumen de reseñas recientes para dominar el Top 3 de Google Maps.
              </p>
              <Link
                href="/catalogo"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider"
              >
                <span>Ver Catálogo NFC Panamá</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="py-8 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
              <p className="text-sm font-bold text-white">
                {calc.status === 'impossible_five'
                  ? 'Matemáticamente, si ya tienes alguna reseña menor a 5★, no se puede alcanzar 5.0 exacto, pero sí 4.9★.'
                  : 'Ingresa valores válidos (nota entre 1.0 y 4.9 y al menos 1 reseña).'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Nota de Transparencia y Políticas de Google (E-E-A-T) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p className="font-bold text-slate-900">
            100% acorde a las políticas oficiales de Google Business Profile
          </p>
          <p>
            Esta calculadora sirve para planificar tu captación de <strong>reseñas reales de clientes auténticos</strong>. Nunca compres reseñas falsas ni filtres clientes descontentos (*review gating*): ambos incumplen las normas de Google y pueden suspender tu ficha. Un dispositivo físico NFC + QR en el mostrador simplemente elimina la fricción para que cualquier cliente satisfecho califique en 5 segundos.
          </p>
        </div>
      </div>
    </div>
  );
}
