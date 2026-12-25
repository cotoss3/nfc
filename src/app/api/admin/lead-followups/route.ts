/**
 * API de Seguimiento de Prospectos (Mini-CRM ligero) para Master Control.
 * Almacena cada ficha en `site_visits` bajo `session_id = 'revt_crm_<REF>'` y
 * `page = 'CRM_FOLLOWUP::<json>'`, por lo que:
 * - No requiere migración manual SQL en Supabase.
 * - No infla estadísticas de visitas (`revt_` es ignorado por `getVisitorStats`).
 */
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FollowupStatus, LeadFollowup } from '@/lib/lead-followups';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xnepnlaoiflngtikozqd.supabase.co';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const ADMINS_FROM_ENV = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((c) => c.trim().toLowerCase())
  .filter(Boolean);

const SUPER_ADMINS_DEFAULT = [
  'cotoss3@gmail.com',
  'fbcontrerras@gmail.com',
  'fcontreras@grupotova.com',
  'admin@startap.com.pa',
  'info@startap.com.pa',
];

const ALLOWED_ADMINS = Array.from(new Set([...SUPER_ADMINS_DEFAULT, ...ADMINS_FROM_ENV]));

const CRM_SESSION_PREFIX = 'revt_crm_';
const CRM_PAGE_PREFIX = 'CRM_FOLLOWUP::';

const VALID_STATUSES: FollowupStatus[] = [
  'nuevo',
  'cotizado',
  'esperando_logo',
  'seguimiento',
  'gano',
  'descartado',
];

async function verifyAdmin(request: NextRequest) {
  if (!serviceKey || !url || !anonKey) {
    return { authorized: false as const, error: 'Configuración de Supabase incompleta', status: 500 };
  }
  const token = request.headers.get('authorization')?.replace(/^bearer\s+/i, '');
  if (!token) {
    return { authorized: false as const, error: 'Token de autorización requerido', status: 401 };
  }
  const publicClient = createClient(url, anonKey);
  const { data: userData, error: authError } = await publicClient.auth.getUser(token);
  const email = userData?.user?.email?.trim().toLowerCase();
  if (authError || !email) {
    return { authorized: false as const, error: 'Sesión inválida o expirada', status: 401 };
  }
  if (!ALLOWED_ADMINS.includes(email)) {
    return { authorized: false as const, error: 'Acceso no autorizado', status: 403 };
  }
  return { authorized: true as const, email };
}

function parseFollowupRow(row: { session_id?: string; page?: string; created_at?: string }): LeadFollowup | null {
  if (!row.page || !row.page.startsWith(CRM_PAGE_PREFIX)) return null;
  try {
    const raw = JSON.parse(row.page.slice(CRM_PAGE_PREFIX.length));
    const refCode = String(raw.refCode || (row.session_id || '').replace(CRM_SESSION_PREFIX, '')).trim().toUpperCase();
    if (!refCode) return null;
    return {
      refCode,
      businessName: String(raw.businessName || ''),
      phone: String(raw.phone || ''),
      productInterest: String(raw.productInterest || 'Placa NFC ($35)'),
      status: VALID_STATUSES.includes(raw.status) ? raw.status : 'cotizado',
      nextFollowupDate: String(raw.nextFollowupDate || ''),
      note: String(raw.note || ''),
      source: String(raw.source || 'Web / Google'),
      touchCount: Number.isFinite(Number(raw.touchCount)) ? Number(raw.touchCount) : 0,
      lastContactAt: String(raw.lastContactAt || row.created_at || ''),
      updatedAt: String(raw.updatedAt || row.created_at || ''),
    };
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
  }

  const adminClient = createClient(url, serviceKey);
  const { data, error } = await adminClient
    .from('site_visits')
    .select('id, session_id, page, created_at')
    .like('session_id', `${CRM_SESSION_PREFIX}%`)
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const byRef = new Map<string, LeadFollowup>();
  for (const row of data || []) {
    const parsed = parseFollowupRow(row);
    if (parsed && !byRef.has(parsed.refCode)) {
      byRef.set(parsed.refCode, parsed);
    }
  }

  return NextResponse.json({
    success: true,
    followups: Array.from(byRef.values()),
  });
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.refCode) {
    return NextResponse.json({ success: false, error: 'refCode es obligatorio' }, { status: 400 });
  }

  const refCode = String(body.refCode).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!refCode) {
    return NextResponse.json({ success: false, error: 'refCode inválido' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const status: FollowupStatus = VALID_STATUSES.includes(body.status) ? body.status : 'cotizado';

  const record: LeadFollowup = {
    refCode,
    businessName: String(body.businessName || '').trim().slice(0, 120),
    phone: String(body.phone || '').trim().slice(0, 30),
    productInterest: String(body.productInterest || 'Placa NFC ($35)').trim().slice(0, 80),
    status,
    nextFollowupDate: String(body.nextFollowupDate || '').trim().slice(0, 10),
    note: String(body.note || '').trim().slice(0, 400),
    source: String(body.source || 'Web / Google').trim().slice(0, 60),
    touchCount: Math.max(0, Number(body.touchCount || 0)),
    lastContactAt: String(body.lastContactAt || nowIso),
    updatedAt: nowIso,
  };

  const sessionKey = `${CRM_SESSION_PREFIX}${refCode}`;
  const pagePayload = `${CRM_PAGE_PREFIX}${JSON.stringify(record)}`;

  const adminClient = createClient(url, serviceKey);
  const { data: existing, error: findError } = await adminClient
    .from('site_visits')
    .select('id')
    .eq('session_id', sessionKey)
    .order('created_at', { ascending: false })
    .limit(1);

  if (findError) {
    return NextResponse.json({ success: false, error: findError.message }, { status: 500 });
  }

  if (existing && existing.length > 0) {
    const { error: updateErr } = await adminClient
      .from('site_visits')
      .update({
        page: pagePayload,
        referrer: record.source,
        created_at: nowIso,
      })
      .eq('id', existing[0].id);

    if (updateErr) {
      return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
    }
  } else {
    const rowId = `crm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const { error: insertErr } = await adminClient.from('site_visits').insert({
      id: rowId,
      session_id: sessionKey,
      page: pagePayload,
      referrer: record.source,
      device: 'CRM Seguimiento',
      ip: '127.0.0.1',
      country: 'Panamá',
      province: 'Panamá',
      district: 'CRM',
      created_at: nowIso,
    });

    if (insertErr) {
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true, followup: record });
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const refCode = (searchParams.get('ref') || '').trim().toUpperCase();
  if (!refCode) {
    return NextResponse.json({ success: false, error: 'Parámetro ref requerido' }, { status: 400 });
  }

  const adminClient = createClient(url, serviceKey);
  const { error } = await adminClient
    .from('site_visits')
    .delete()
    .eq('session_id', `${CRM_SESSION_PREFIX}${refCode}`);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
