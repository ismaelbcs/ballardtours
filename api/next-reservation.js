// api/next-reservation.js
const { list, put } = require('@vercel/blob');

const BASE_RESERVATION_NUMBER = 1118; // El siguiente número asignado será 1119
const COUNTER_PREFIX = 'reservas-counter/';

/**
 * Lee el número de reserva más alto registrado en Vercel Blob
 * y asigna el siguiente consecutivo (empezando en 1119).
 * Utiliza archivos inmutables con nombre numérico para garantizar que
 * nunca retroceda y sea resistente a llamadas simultáneas.
 */
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    let maxFound = BASE_RESERVATION_NUMBER;
    let cursor;

    do {
      const page = await list({
        prefix: COUNTER_PREFIX,
        cursor,
        limit: 1000,
      });

      for (const blob of page.blobs || []) {
        const match = blob.pathname.match(/reservas-counter\/seq-(\d+)\.json$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!Number.isNaN(num) && num > maxFound) {
            maxFound = num;
          }
        }
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    if (req.method === 'GET') {
      return res.status(200).json({
        current: maxFound,
        next: maxFound + 1,
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const clientHint = parseInt(body.minNumber, 10);
    if (!Number.isNaN(clientHint) && clientHint >= maxFound) {
      maxFound = clientHint;
    }

    let nextNumber = maxFound + 1;
    let reserved = false;

    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        await put(
          `${COUNTER_PREFIX}seq-${nextNumber}.json`,
          JSON.stringify({
            reservationNumber: nextNumber,
            site: 'BALLARD TOURS (www.ballardtours.com)',
            client: body.clientName || null,
            service: body.service || null,
            createdAt: new Date().toISOString(),
          }),
          {
            access: 'public',
            addRandomSuffix: false,
            allowOverwrite: false,
            contentType: 'application/json',
          }
        );
        reserved = true;
        break;
      } catch (conflictErr) {
        // Si otra reserva simultánea tomó ese número en el mismo milisegundo, probamos el siguiente
        nextNumber += 1;
      }
    }

    if (!reserved) {
      // Último recurso garantizando escritura
      await put(
        `${COUNTER_PREFIX}seq-${nextNumber}.json`,
        JSON.stringify({
          reservationNumber: nextNumber,
          site: 'BALLARD TOURS (www.ballardtours.com)',
          createdAt: new Date().toISOString(),
        }),
        {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: 'application/json',
        }
      );
    }

    return res.status(200).json({
      success: true,
      reservationNumber: String(nextNumber),
    });
  } catch (error) {
    console.error('Error generando consecutivo de reserva:', error);
    return res.status(500).json({
      success: false,
      error: 'No se pudo generar el consecutivo en servidor',
      details: error.message,
    });
  }
};
