// src/utils/reservationCounter.js

const BASE_RESERVATION_NUMBER = 1118; // Primera reserva asignada: 1119
const LOCAL_STORAGE_KEY = 'ballard_tours_last_reservation_seq_v1';

const SUPABASE_URL = 'https://mjqtzvcwgzdaiqupldsr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_SBj3GMiba6QUNVJehnTncA_Cxs34UfG';
const SUPABASE_COUNTER_ROW_ID = 'CFG_CONTADOR_RESERVAS_BALLARD_V1';

function getLocalHint() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const num = parseInt(raw, 10);
    return !Number.isNaN(num) && num >= BASE_RESERVATION_NUMBER ? num : BASE_RESERVATION_NUMBER;
  } catch (e) {
    return BASE_RESERVATION_NUMBER;
  }
}

function saveLocalHint(num) {
  try {
    const parsed = parseInt(num, 10);
    if (!Number.isNaN(parsed)) {
      localStorage.setItem(LOCAL_STORAGE_KEY, String(parsed));
    }
  } catch (e) {
    // ignore storage errors
  }
}

async function syncSupabaseCounter(nextNumber, metadata = {}) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/presupuestos`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: SUPABASE_COUNTER_ROW_ID,
        folio: `RES-${nextNumber}`,
        tipo_documento: 'CONFIG_CONTADOR_RESERVAS',
        estado: 'ACTIVO',
        nombre_cliente: 'CONTADOR DE RESERVAS BALLARD TOURS',
        data_completa: {
          ultimoFolio: nextNumber,
          sitio: 'BALLARD TOURS (www.ballardtours.com)',
          ultimaReserva: metadata,
          updatedAt: new Date().toISOString(),
        },
        updated_at: new Date().toISOString(),
      }),
    });
  } catch (e) {
    // non-blocking backup sync
  }
}

async function getNextFromSupabaseFallback(minHint) {
  let currentMax = Math.max(BASE_RESERVATION_NUMBER, minHint);
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/presupuestos?id=eq.${SUPABASE_COUNTER_ROW_ID}&select=data_completa`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );
    if (res.ok) {
      const rows = await res.json();
      const cloudNum = parseInt(rows?.[0]?.data_completa?.ultimoFolio, 10);
      if (!Number.isNaN(cloudNum) && cloudNum > currentMax) {
        currentMax = cloudNum;
      }
    }
  } catch (e) {
    // fallback to currentMax
  }

  const assigned = currentMax + 1;
  await syncSupabaseCounter(assigned);
  return String(assigned);
}

/**
 * Obtiene el siguiente número consecutivo de reserva comenzando en 1119 (1119, 1120, 1121...).
 */
export async function getNextReservationNumber(metadata = {}) {
  const localHint = getLocalHint();

  // 1. Primario: Endpoint Serverless en Vercel con Vercel Blob (/api/next-reservation)
  try {
    const res = await fetch('/api/next-reservation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        minNumber: localHint,
        clientName: metadata.clientName || '',
        service: metadata.service || '',
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.success && data?.reservationNumber) {
        saveLocalHint(data.reservationNumber);
        syncSupabaseCounter(parseInt(data.reservationNumber, 10), metadata);
        return String(data.reservationNumber);
      }
    }
  } catch (err) {
    console.warn('Usando respaldo en la nube para consecutivo de reserva:', err.message);
  }

  // 2. Respaldo en la nube (Supabase) + persistencia local
  const fallbackNum = await getNextFromSupabaseFallback(localHint);
  saveLocalHint(fallbackNum);
  return fallbackNum;
}
