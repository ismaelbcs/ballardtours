import React, { useState, useMemo, useEffect, useRef } from 'react';

import Footer from './Footer';

import PhoneInputWithCountry from './components/PhoneInputWithCountry';

import TermsAndConditions from './TermsAndConditions';

import AboutUs from './AboutUs';

import Contact from './Contact';

import Fleet from './Fleet';

import TransportationPage from './TransportationPage';

import ToursPage from './ToursPage'; // <--- AGREGAR ESTO

import PoliticasCancelacion from './PoliticasCancelacion';

import {
  LuxurySuvPage,
  GroupVanPage,
  DinnerTransfersPage,
  GolfTransfersPage,
  HotelToHotelPage,
  NightlifeTransfersPage,
  FaqsPage,
  PrivacyPolicyPage,
  RestaurantSeoPage
} from './SpecialServicesPages';

import { YachtCharterPage } from './YachtsPages';
import CookieBanner from './CookieBanner';

import { hotelesSEO } from './datosHoteles';

import { BrowserRouter as Router, Routes, useLocation, Route, useNavigate } from 'react-router-dom';

import { Link } from 'react-router-dom';

import DestinationsHub from './DestinationsHub';

import { Helmet, HelmetProvider } from 'react-helmet-async';

import { collection, addDoc, query, where, getDocs, setDoc, doc } from "firebase/firestore";

import { db } from './firebase';

import { sendEmail } from './utils/sendEmail';

import { getNextReservationNumber } from './utils/reservationCounter';

import { FAQSection } from './FAQSection';
import { HeroReviewsBadge } from './HeroReviewsBadge';

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

import { translations } from './data/translations';

import {

  landingPagesSEO,

  toursLandingPages,

  catalogoHoteles,

  zonasData, // <--- AGREGA ESTO

  toursData  // <--- AGREGA ESTO

} from './data/seoData';

import {

  PlaneLanding, PlaneTakeoff, RefreshCw, Map as MapIcon, Car, Users,

  Calendar, Clock, ChevronRight, ChevronLeft, CheckCircle, Info, User,

  Phone, Mail, MapPin, ShieldCheck, Palmtree, Search, Compass, Check,

  ArrowLeft, Settings, LayoutDashboard, Edit, Trash2, Plus, X, Image as ImageIcon,

  Save, EyeOff, Globe, CreditCard, Banknote, ShoppingBag, Baby, ShoppingCart,

  LogIn, LogOut, Gift

} from 'lucide-react';

import { Drawer } from 'vaul';

import { Toaster, toast } from 'sonner';

const allDestinationsRoutes = (() => {
  const routesMap = new Map();

  // 1. Primero registramos todos los hoteles de catalogoHoteles (485)
  catalogoHoteles.forEach(hotel => {
    const existing = landingPagesSEO.find(h => h.nombre === hotel.nombre);
    if (existing) {
      routesMap.set(existing.slug, {
        ...existing,
        imagen: existing.image ? `/${existing.image}` : `/suburban-airport-los-cabos-ballard-sjd.webp`
      });
    } else {
      const slug = `sjd-to-${hotel.nombre.toLowerCase().replace(/[^a-z0-9áéíóúüñ]+/gi, '-')}`;
      routesMap.set(slug, {
        ...hotel,
        slug,
        imagen: `/suburban-airport-los-cabos-ballard-sjd.webp`,
        desc: 'a wonderful place to stay',
        tiempo: hotel.zona === 1 ? '20-25 min' : hotel.zona === 2 ? '35-45 min' : hotel.zona === 3 ? '45-55 min' : '60-70 min',
        dist: hotel.zona === 1 ? '15 km' : hotel.zona === 2 ? '25 km' : hotel.zona === 3 ? '40 km' : '50 km',
        zonaText: (zonasData.find(z => z.id === hotel.zona) || {}).nombre || 'Los Cabos'
      });
    }
  });

  // 2. Agregamos los 53+ hoteles adicionales de landingPagesSEO que no estaban en catalogoHoteles
  landingPagesSEO.forEach(item => {
    if (item && item.slug && !routesMap.has(item.slug)) {
      routesMap.set(item.slug, {
        ...item,
        imagen: item.image ? `/${item.image}` : `/suburban-airport-los-cabos-ballard-sjd.webp`,
        desc: item.desc || 'a wonderful luxury resort in Los Cabos',
        tiempo: item.tiempo || (item.zona === 1 ? '20-25 min' : item.zona === 2 ? '35-45 min' : item.zona === 3 ? '45-55 min' : '60-70 min'),
        dist: item.dist || (item.zona === 1 ? '15 km' : item.zona === 2 ? '25 km' : item.zona === 3 ? '40 km' : '50 km'),
        zonaText: item.zonaText || (zonasData.find(z => z.id === item.zona) || {}).nombre || 'Los Cabos'
      });
    }
  });

  // 3. Aseguramos la ruta sjd-to-four-seasons enlazada en páginas internas
  if (!routesMap.has('sjd-to-four-seasons')) {
    routesMap.set('sjd-to-four-seasons', {
      id: 'h-four-seasons-cabo',
      nombre: 'Four Seasons Resort Los Cabos',
      zona: 2,
      slug: 'sjd-to-four-seasons',
      imagen: '/suburban-airport-los-cabos-ballard-sjd.webp',
      desc: 'an ultra-luxury beachfront resort in Los Cabos',
      tiempo: '35-40 min',
      dist: '32 km',
      zonaText: 'Corredor Turístico'
    });
  }

  return Array.from(routesMap.values());
})();

const allToursLandingRoutes = (() => {
  const list = [...toursLandingPages];
  const aliases = [
    { from: 'clear-boat-tour-cabo-arch', alias: 'clear-boat-tour-cabo-san-lucas-arch' },
    { from: 'espiritu-santo-island-tour-from-la-paz', alias: 'espiritu-santo-island-tour-from-cabo' },
    { from: 'san-jose-del-cabo-art-walk-tour', alias: 'san-jose-del-cabo-art-walk' }
  ];
  aliases.forEach(({ from, alias }) => {
    const base = toursLandingPages.find(t => t.slug === from);
    if (base && !list.some(t => t.slug === alias)) {
      list.push({ ...base, slug: alias, canonicalSlug: base.slug });
    }
  });
  return list;
})();









const VEHICULOS = [

  { id: 'suburban', nombre: 'Luxury SUV', maxPax: 6, descripcion: { es: 'Elegancia y confort para familias o grupos pequeños.', en: 'Elegance and comfort for families or small groups.' } },

  { id: 'sprinter', nombre: 'Van', maxPax: 10, descripcion: { es: 'Amplitud y lujo para grupos grandes.', en: 'Spaciousness and luxury for large groups.' } },

];



// =========================================================

// GENERADOR DE PLANTILLA HTML PARA ADMIN (FIREBASE)

// =========================================================

const generarHtmlCorreoAdmin = (item, datosCliente, numConfirmacion) => {

  // 1. Manejo de "N/A" para campos vacíos

  const nombreCliente = `${datosCliente.clienteNombre || ''} ${datosCliente.clienteApellidos || ''}`.trim() || 'N/A';

  const correoCliente = datosCliente.clienteEmail || 'N/A';

  const telefonoCliente = datosCliente.clienteTelefono || 'N/A';

  const metodoPago = datosCliente.paymentMethod === 'paypal' ? 'PayPal (Pagado)' : 'Efectivo al llegar';



  // 2. Extraer datos generales

  const pasajeros = item.config?.pasajeros || item.extrasEspeciales?.cenaPax || item.extrasEspeciales?.hotelPax || item.extrasEspeciales?.golfPax || item.extrasEspeciales?.nightlifePax || item.config?.hhPax || 'N/A';

  const fechaLlegadaItem = item.config?.fechaLlegada || item.config?.fechaTour || datosCliente.fechaLlegadaEstancia || '';
  const fechaSalidaItem = item.config?.fechaSalida || datosCliente.fechaSalidaEstancia || '';
  const fechaActividadItem = item.config?.fechaActividad || ((item.servicio === 'tours' || item.tipoEspecial) ? (item.config?.fechaLlegada || item.config?.fechaTour || '') : '');

  const fechaLlegadaFinal = fechaLlegadaItem || 'No especificada';
  const fechaSalidaFinal = fechaSalidaItem || 'No especificada';



  const aerolineaLlegada = item.flightInfo?.aerolineaLlegada || 'N/A';

  const vueloLlegada = item.flightInfo?.vueloLlegada || 'N/A';

  const horaLlegada = item.flightInfo?.horaLlegada || 'N/A';



  const aerolineaSalida = item.flightInfo?.aerolineaSalida || 'N/A';

  const vueloSalida = item.flightInfo?.vueloSalida || 'N/A';

  const horaSalida = item.flightInfo?.horaSalida || 'N/A';



  const pickup = item.flightInfo?.horaPickUp || item.extrasEspeciales?.cenaHora || item.extrasEspeciales?.hotelHora || item.extrasEspeciales?.golfHora || item.extrasEspeciales?.nightlifeHora || item.config?.hhHora || item.config?.cenaHora || item.config?.golfHora || item.config?.nightlifeHora || 'N/A';



  // 3. Generar la tabla de pasajeros SI ES UN TOUR

  let pasajerosTourHtml = '';

  if (item.servicio === 'tours' && item.config?.participantes && item.config.participantes.length > 0) {

    pasajerosTourHtml = `

      <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">

        Lista de Pasajeros (Tour)

      </h2>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">

        <tbody>

          ${item.config.participantes.map((p, index) => `

            <tr style="border-bottom: 1px solid #f8fafc;">

              <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Pasajero ${index + 1}:</td>

              <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">

                ${p.nombre || 'N/A'} <span style="color: #1e3a8a;">(Edad: ${p.edad || 'N/A'})</span>

              </td>

            </tr>

          `).join('')}

        </tbody>

      </table>

    `;

  }



  // 4. Construcción Inteligente de "Detalles Logísticos"

  let logisticaHtml = '';



  // A) RUTAS DE SERVICIOS ESPECIALES O HOTEL NORMAL

  if (item.tipoEspecial) {
    let origenEspecial = item.extrasEspeciales?.cenaOrigen || item.extrasEspeciales?.golfOrigen || item.extrasEspeciales?.nightlifeOrigen || item.extrasEspeciales?.hotelOrigen || item.config?.hhOrigen || item.config?.hotelId || 'N/A';
    if (origenEspecial.includes('|')) origenEspecial = origenEspecial.split('|')[0];
    let destinoLugar = item.extrasEspeciales?.cenaRestauranteNombre || item.extrasEspeciales?.golfNombre || item.extrasEspeciales?.nightlifeLugarNombre || item.extrasEspeciales?.hotelNombre || item.config?.hhDestino || 'N/A';
    let detallesHorarios = '';
    if (item.tipoEspecial === 'cena') {
      detallesHorarios = `<br><span style="color: #64748b; font-size: 12px; font-weight: normal;">Hora Reserva: ${item.extrasEspeciales?.cenaHoraReserva || item.config?.cenaHoraReserva || 'N/A'} | Regreso: ${item.extrasEspeciales?.cenaHoraRegreso || item.config?.cenaHoraRegreso || 'N/A'}</span>`;
    } else if (item.tipoEspecial === 'golf') {
      detallesHorarios = `<br><span style="color: #64748b; font-size: 12px; font-weight: normal;">Tee Time: ${item.extrasEspeciales?.golfHoraReserva || item.config?.golfHoraReserva || 'N/A'} | Regreso: ${item.extrasEspeciales?.golfHoraRegreso || item.config?.golfHoraRegreso || 'N/A'}</span>`;
    } else if (item.tipoEspecial === 'nightlife') {
      detallesHorarios = `<br><span style="color: #64748b; font-size: 12px; font-weight: normal;">Llegada: ${item.extrasEspeciales?.nightlifeHoraReserva || item.config?.nightlifeHoraReserva || 'N/A'} | Regreso: ${item.extrasEspeciales?.nightlifeHoraRegreso || item.config?.nightlifeHoraRegreso || 'N/A'}</span>`;
    }
    logisticaHtml += `
        <tr style="border-bottom: 1px solid #f8fafc;">
          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Cuadro de Recogida (Ruta):</td>
          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">
            <span style="color: #1e3a8a;">Origen:</span> ${origenEspecial}<br>
            <span style="color: #ea580c;">Destino:</span> ${destinoLugar}
            ${detallesHorarios}
          </td>
        </tr>
      `;
  } else if (item.servicio !== 'tours') {
    let hotelNormal = item.config?.hotelId || 'N/A';
    if (hotelNormal.includes('|')) hotelNormal = hotelNormal.split('|')[0];
    logisticaHtml += `
        <tr style="border-bottom: 1px solid #f8fafc;">
          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Hotel / Destino:</td>
          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${hotelNormal}</td>
        </tr>
      `;
  }



  // B) COMENTARIOS / LUGAR DE RECOGIDA (Especialmente para Tours)

  if (item.config?.comentarios) {

    logisticaHtml += `

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Lugar de Recogida / Comentarios:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right; font-style: italic;">

            "${item.config.comentarios}"

          </td>

        </tr>

      `;

  }



  // C) EXTRAS: Sillas, Compras, Amenidades de Cena

  const extrasList = [];

  if (Number(item.config?.carSeat || item.detalles?.extras?.carSeat || 0) > 0) extrasList.push(`${item.config?.carSeat || item.detalles?.extras?.carSeat}x Silla de Auto (Car Seat)`);

  if (Number(item.config?.babySeat || item.detalles?.extras?.babySeat || 0) > 0) extrasList.push(`${item.config?.babySeat || item.detalles?.extras?.babySeat}x Silla de Bebé (Baby Seat)`);

  if (Number(item.config?.boosterSeat || item.detalles?.extras?.boosterSeat || 0) > 0) extrasList.push(`${item.config?.boosterSeat || item.detalles?.extras?.boosterSeat}x Asiento Elevador (Booster)`);

  if (item.config?.shoppingStop || item.config?.paradaCompras || item.detalles?.extras?.shoppingStop || item.detalles?.extras?.paradaCompras) extrasList.push(`🛒 Parada de Compras (Shopping Stop) (+$30 USD)`);

  if (item.config?.rosas || item.detalles?.extras?.rosas) extrasList.push(`🌹 Rosas (+$50 USD)`);

  if (item.config?.vino || item.detalles?.extras?.vino) extrasList.push(`🍷 Botella de Vino (+$70 USD)`);

  if (item.config?.vinoEspumoso || item.detalles?.extras?.vinoEspumoso) extrasList.push(`🥂 Vino Espumoso (+$70 USD)`);



  if (extrasList.length > 0) {

    logisticaHtml += `

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Extras Solicitados:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">

            <ul style="margin: 0; padding: 0; list-style: none;">

              ${extrasList.map(extra => `<li style="margin-bottom: 4px; color: #047857;">+ ${extra}</li>`).join('')}

            </ul>

          </td>

        </tr>

      `;

  }



  // D) FECHAS DEL CLIENTE Y PASAJEROS TOTALES

  logisticaHtml += `

    <tr style="border-bottom: 1px solid #f8fafc; background-color: #eff6ff;">

      <td style="padding: 10px 8px; font-size: 14px; color: #1e3a8a; font-weight: 700; width: 40%; vertical-align: top;">🛬 Fecha de Llegada Cliente:</td>

      <td style="padding: 10px 8px; font-size: 14px; font-weight: 800; color: #1e3a8a; width: 60%; vertical-align: top; text-align: right;">${fechaLlegadaFinal}</td>

    </tr>

    <tr style="border-bottom: 1px solid #f8fafc; background-color: #fff7ed;">

      <td style="padding: 10px 8px; font-size: 14px; color: #c2410c; font-weight: 700; width: 40%; vertical-align: top;">🛫 Fecha de Salida Cliente:</td>

      <td style="padding: 10px 8px; font-size: 14px; font-weight: 800; color: #c2410c; width: 60%; vertical-align: top; text-align: right;">${fechaSalidaFinal}</td>

    </tr>

    ${fechaActividadItem ? `
    <tr style="border-bottom: 1px solid #f8fafc;">
      <td style="padding: 10px 0; font-size: 14px; color: #047857; font-weight: 700; width: 40%; vertical-align: top;">📅 Fecha de la Actividad / Servicio:</td>
      <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #047857; width: 60%; vertical-align: top; text-align: right;">${fechaActividadItem}</td>
    </tr>` : ''}

    <tr style="border-bottom: 1px solid #f8fafc;">

      <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Pasajeros Totales:</td>

      <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${pasajeros}</td>

    </tr>

  `;



  // E) VUELOS (Solo si es traslado de Aeropuerto)

  if (['aeropuerto_hotel', 'hotel_aeropuerto', 'redondo'].includes(item.servicio)) {

    logisticaHtml += `

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Aerolínea Llegada:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${aerolineaLlegada} (Vuelo: ${vueloLlegada})</td>

        </tr>

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Hora Llegada Vuelo:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #1e3a8a; width: 60%; vertical-align: top; text-align: right;">${horaLlegada}</td>

        </tr>

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Aerolínea Salida:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${aerolineaSalida} (Vuelo: ${vueloSalida})</td>

        </tr>

        <tr style="border-bottom: 1px solid #f8fafc;">

          <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Hora Salida Vuelo:</td>

          <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #1e3a8a; width: 60%; vertical-align: top; text-align: right;">${horaSalida}</td>

        </tr>

      `;

  }



  // F) HORA EXACTA DE RECOGIDA (Para todos)

  logisticaHtml += `

    <tr style="border-bottom: 1px solid #f8fafc;">

      <td style="padding: 10px 0; font-size: 14px; color: #ea580c; font-weight: bold; width: 40%; vertical-align: top;">Hora Pick-Up / Servicio:</td>

      <td style="padding: 10px 0; font-size: 16px; font-weight: 900; color: #ea580c; width: 60%; vertical-align: top; text-align: right;">${pickup}</td>

    </tr>

  `;



  // 5. Retornar el HTML final ensamblado

  return `

    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 30px 15px; color: #1e293b; display: block; width: 100%; box-sizing: border-box;">

      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">

        

        <div style="background-color: #1e3a8a; padding: 35px 30px; text-align: center; color: #ffffff;">

          <span style="display: inline-block; background-color: #fbbf24; color: #0f172a; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">🌐 RESERVA PÁGINA: BALLARD TOURS</span>

          <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">¡Nuevo Servicio Recibido! (#${numConfirmacion})</h1>

          <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">${item.titulo || 'N/A'}</p>

          <p style="margin: 6px 0 0 0; font-size: 12px; color: #bfdbfe; font-weight: 600;">Sitio Web Oficial: www.ballardtours.com</p>

        </div>



        <div style="padding: 30px;">

          

          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Información General</h2>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">

            <tbody>

              <tr style="border-bottom: 1px solid #f8fafc; background-color: #fef9c3;">

                <td style="padding: 10px 8px; font-size: 14px; color: #854d0e; font-weight: 700; width: 40%; vertical-align: top;">Página de Origen:</td>

                <td style="padding: 10px 8px; font-size: 14px; font-weight: 900; color: #854d0e; width: 60%; vertical-align: top; text-align: right;">BALLARD TOURS (www.ballardtours.com)</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">N° de Reserva / Confirmación:</td>

                <td style="padding: 10px 0; font-size: 16px; font-weight: 900; color: #1e3a8a; width: 60%; vertical-align: top; text-align: right;">#${numConfirmacion}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Tipo de Servicio:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${item.subtitulo || 'N/A'}</td>

              </tr>

            </tbody>

          </table>



          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Datos del Cliente</h2>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">

            <tbody>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Nombre Completo:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${nombreCliente}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Teléfono:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${telefonoCliente}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Correo Electrónico:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 500; color: #1e293b; width: 60%; vertical-align: top; text-align: right;">${correoCliente}</td>

              </tr>
              ${datosCliente.paypalPayerEmail && datosCliente.paypalPayerEmail !== correoCliente ? `
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">Correo PayPal:</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #2563eb; width: 60%; vertical-align: top; text-align: right;">${datosCliente.paypalPayerEmail}</td>
              </tr>` : ''}
              ${datosCliente.paypalOrderId ? `
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%; vertical-align: top;">ID Transacción PayPal:</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #059669; width: 60%; vertical-align: top; text-align: right;">${datosCliente.paypalOrderId}</td>
              </tr>` : ''}

            </tbody>

          </table>



          ${pasajerosTourHtml}



          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Detalles Logísticos</h2>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">

            <tbody>

              ${logisticaHtml}

            </tbody>

          </table>



          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Resumen de Pago</h2>

          <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 30px;">

            <table style="width: 100%; border-collapse: collapse;">

              <tbody>

                <tr>

                  <td style="font-size: 14px; color: #64748b;">Método de Pago:</td>

                  <td style="font-size: 14px; font-weight: 600; text-align: right;">${metodoPago}</td>

                </tr>

                <tr>

                  <td style="font-size: 16px; font-weight: 700; padding-top: 10px; color: #1e293b;">Valor de este servicio:</td>

                  <td style="font-size: 20px; font-weight: 700; text-align: right; padding-top: 10px; color: #1e3a8a;">$${item.precio.toFixed(2)} USD</td>

                </tr>

              </tbody>

            </table>

          </div>



          <a href="mailto:${correoCliente}?subject=Consulta sobre su reserva ${numConfirmacion}" style="display: block; text-align: center; background-color: #ffffff; color: #1e3a8a; border: 2px solid #1e3a8a; padding: 12px 24px; border-radius: 8px; font-size: 15px; font-weight: 600; text-decoration: none; margin-bottom: 15px;">

            💬 Contactar con el Cliente

          </a>



          <p style="text-align: center; font-size: 12px; color: #64748b; margin-top: 25px; line-height: 1.5;">

            Este es un correo automático generado por el nuevo sistema de reservas.<br />

            Por favor, revisa la información y agenda el servicio.

          </p>



        </div>

      </div>

    </div>

  `;

};



// =========================================================

// 1. GENERADOR DE PLANTILLA HTML PARA CLIENTE (DINÁMICO)

// =========================================================

const generarHtmlCorreoCliente = (item, datosCliente, numConfirmacion) => {

  const nombreCliente = `${datosCliente.clienteNombre || ''} ${datosCliente.clienteApellidos || ''}`.trim() || 'Pasajero';

  const metodoPago = datosCliente.paymentMethod === 'paypal' ? 'PayPal (Pagado)' : 'Efectivo al llegar';



  // Extraemos la logística general (reutilizamos la lógica del admin)

  const hotel = item.config?.hotelId || item.extrasEspeciales?.hotelOrigen || item.extrasEspeciales?.cenaOrigen || item.extrasEspeciales?.golfOrigen || item.extrasEspeciales?.nightlifeOrigen || 'N/A';

  const pasajeros = item.config?.pasajeros || item.extrasEspeciales?.cenaPax || item.extrasEspeciales?.hotelPax || item.extrasEspeciales?.golfPax || item.extrasEspeciales?.nightlifePax || item.config?.hhPax || 'N/A';

  const pickup = item.flightInfo?.horaPickUp || item.extrasEspeciales?.cenaHora || item.extrasEspeciales?.hotelHora || item.extrasEspeciales?.golfHora || item.extrasEspeciales?.nightlifeHora || item.config?.hhHora || 'N/A';

  const fechaLlegadaCliente = item.config?.fechaLlegada || item.config?.fechaTour || datosCliente.fechaLlegadaEstancia || 'No especificada';
  const fechaSalidaCliente = item.config?.fechaSalida || datosCliente.fechaSalidaEstancia || 'No especificada';
  const fechaActividadCliente = item.config?.fechaActividad || ((item.servicio === 'tours' || item.tipoEspecial) ? (item.config?.fechaLlegada || item.config?.fechaTour || '') : '');

  const extrasCliente = [];
  if (Number(item.config?.carSeat || item.detalles?.extras?.carSeat || 0) > 0) extrasCliente.push(`${item.config?.carSeat || item.detalles?.extras?.carSeat}x Car Seat (Silla de Auto)`);
  if (Number(item.config?.babySeat || item.detalles?.extras?.babySeat || 0) > 0) extrasCliente.push(`${item.config?.babySeat || item.detalles?.extras?.babySeat}x Baby Seat (Silla de Bebé)`);
  if (Number(item.config?.boosterSeat || item.detalles?.extras?.boosterSeat || 0) > 0) extrasCliente.push(`${item.config?.boosterSeat || item.detalles?.extras?.boosterSeat}x Booster Seat (Asiento Elevador)`);
  if (item.config?.shoppingStop || item.config?.paradaCompras || item.detalles?.extras?.shoppingStop || item.detalles?.extras?.paradaCompras) extrasCliente.push(`🛒 Parada de Compras (Shopping Stop) (+$30 USD)`);
  if (item.config?.rosas || item.detalles?.extras?.rosas) extrasCliente.push(`🌹 Rosas (+$50 USD)`);
  if (item.config?.vino || item.detalles?.extras?.vino) extrasCliente.push(`🍷 Botella de Vino (+$70 USD)`);
  if (item.config?.vinoEspumoso || item.detalles?.extras?.vinoEspumoso) extrasCliente.push(`🥂 Vino Espumoso (+$70 USD)`);



  // --- LÓGICA DEL ENCABEZADO VISUAL ---

  let bgStyle = `background-color: #1e3a8a;`; // Fondo azul por defecto

  let headerText = `

    <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">¡Gracias por reservar con nosotros!</h1>

    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">${item.titulo || 'N/A'}</p>

  `;



  // Si es un Tour o Servicio Especial, ponemos una imagen de fondo según la categoría

  if (item.servicio === 'tours' || item.tipoEspecial) {

    // Imágenes por defecto de alta calidad (puedes cambiar las URLs por las tuyas)

    let bgImg = 'https://images.unsplash.com/photo-1549558549-415fe4c37b60?q=80&w=800'; // Default Cabo

    if (item.tipoEspecial === 'cena') bgImg = 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800';

    else if (item.tipoEspecial === 'golf') bgImg = 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=800';

    else if (item.tipoEspecial === 'nightlife') bgImg = 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800';

    else if (item.servicio === 'tours') bgImg = 'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?q=80&w=800';



    bgStyle = `background: linear-gradient(to bottom, rgba(30,58,138,0.7), rgba(30,58,138,0.85)), url('${bgImg}') center/cover no-repeat;`;



    headerText = `

      <span style="font-size: 14px; font-weight: 500; opacity: 0.9;">Gracias por reservar con nosotros tu producto de</span><br/>

      <span style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; display: inline-block; margin-top: 5px;">${item.titulo}</span>

    `;

  }



  // IMPORTANTE: Cambia "https://tudominio.com" por la URL real de tu página web

  const linkModificacion = `https://ballardtours.com/?id=${numConfirmacion}`;

  const linkWhatsApp = `https://wa.me/526121943286?text=Hola,%20tengo%20una%20duda%20sobre%20mi%20reserva%20${numConfirmacion}`;



  return `

    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 30px 15px; color: #1e293b; display: block; width: 100%; box-sizing: border-box;">

      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">

        

        <div style="${bgStyle} padding: 40px 30px; text-align: center; color: #ffffff;">

          <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); backdrop-filter: blur(4px); color: #ffffff; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px;">Confirmación Oficial · BALLARD TOURS</span><br/>

          ${headerText}

        </div>



        <div style="padding: 30px;">

          <p style="font-size: 16px; margin-top: 0; color: #334155;">Hola <strong>${nombreCliente}</strong>,</p>

          <p style="font-size: 15px; color: #64748b; line-height: 1.5; margin-bottom: 25px;">Hemos recibido tu solicitud y tu transporte/experiencia en Los Cabos está asegurado. Aquí tienes los detalles de este servicio:</p>

          

          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Resumen del Servicio</h2>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">

            <tbody>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Sitio Oficial:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #1e3a8a; width: 60%; text-align: right;">BALLARD TOURS (www.ballardtours.com)</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">N° de Reserva:</td>

                <td style="padding: 10px 0; font-size: 16px; font-weight: 900; color: #1e3a8a; width: 60%; text-align: right;">#${numConfirmacion}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Servicio:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${item.subtitulo || 'N/A'}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Fecha de Llegada:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #1e293b; width: 60%; text-align: right;">${fechaLlegadaCliente}</td>

              </tr>

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Fecha de Salida:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #1e293b; width: 60%; text-align: right;">${fechaSalidaCliente}</td>

              </tr>

              ${fechaActividadCliente ? `
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #047857; font-weight: 700; width: 40%;">Fecha de Actividad / Servicio:</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 800; color: #047857; width: 60%; text-align: right;">${fechaActividadCliente}</td>
              </tr>` : ''}

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Pasajeros:</td>

                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${pasajeros}</td>

              </tr>
              ${extrasCliente.length > 0 ? `
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #047857; font-weight: 700; width: 40%; vertical-align: top;">Extras Incluidos:</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #047857; width: 60%; text-align: right;">${extrasCliente.map(ex => `+ ${ex}`).join('<br/>')}</td>
              </tr>` : ''}

              <tr style="border-bottom: 1px solid #f8fafc;">

                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">Hora Sugerida/Pick-Up:</td>

                <td style="padding: 10px 0; font-size: 15px; font-weight: 900; color: #ea580c; width: 60%; text-align: right;">${pickup}</td>

              </tr>

            </tbody>

          </table>



          <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 30px;">

            <table style="width: 100%; border-collapse: collapse;">

              <tbody>

                <tr>

                  <td style="font-size: 14px; color: #64748b;">Método de Pago:</td>

                  <td style="font-size: 14px; font-weight: 600; text-align: right;">${metodoPago}</td>

                </tr>

                <tr>

                  <td style="font-size: 16px; font-weight: 700; padding-top: 10px; color: #1e293b;">Total:</td>

                  <td style="font-size: 20px; font-weight: 700; text-align: right; padding-top: 10px; color: #1e3a8a;">$${item.precio.toFixed(2)} USD</td>

                </tr>

              </tbody>

            </table>

          </div>



          <div style="text-align: center; margin-top: 20px;">

            <a href="${linkModificacion}" style="display: block; background-color: #1e3a8a; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 8px; font-weight: bold; margin-bottom: 12px; box-shadow: 0 4px 6px rgba(30,58,138,0.2);">

              ✏️ Modificar mi Reserva

            </a>

            <a href="${linkWhatsApp}" target="_blank" style="display: block; background-color: #ffffff; color: #059669; border: 2px solid #059669; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: bold;">

              💬 Chat con el Proveedor

            </a>

          </div>



          <p style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 30px; line-height: 1.5;">

            Ballard Tours Los Cabos<br/>

            Si necesitas asistencia urgente, responde a este correo.

          </p>

        </div>

      </div>

    </div>

  `;

};



// =========================================================

// 2. GENERADOR DE PLANTILLA HTML PARA MODIFICACIONES (ADMIN)

// =========================================================

const generarHtmlModificacionAdmin = (idModificar, datosModificar, costoDiferencia) => {

  const avisoCosto = costoDiferencia > 0

    ? `<tr style="background-color: #fef08a;"><td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #b45309; width: 40%;">⚠️ PAGO EXTRA POR ZONA:</td><td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #b45309; text-align: right;">$${costoDiferencia} USD (${datosModificar.metodoPagoExtra})</td></tr>`

    : '';



  return `

    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 30px 15px; color: #1e293b; display: block; width: 100%; box-sizing: border-box;">

      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">

        

        <div style="background-color: #ea580c; padding: 35px 30px; text-align: center; color: #ffffff;">

          <span style="display: inline-block; background-color: #fbbf24; color: #0f172a; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">🌐 BALLARD TOURS · Alerta de Actualización</span>

          <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">El Cliente Modificó su Reserva</h1>

          <p style="margin: 5px 0 0 0; font-weight: 900; font-size: 18px; tracking-widest">#${idModificar}</p>

        </div>



        <div style="padding: 30px;">

          <p style="font-size: 15px; color: #64748b; margin-bottom: 25px;">El cliente ha utilizado el enlace de autogestión para actualizar sus datos. Por favor, revisa la información resaltada a continuación:</p>

          

          <h2 style="font-size: 14px; font-weight: 700; color: #ea580c; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">Nuevos Datos Guardados</h2>

          

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; background-color: #fff7ed; border-radius: 8px;">

            <tbody>

              ${avisoCosto}

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">Nuevo Nombre:</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 700; color: #7c2d12; width: 60%; text-align: right;">${datosModificar.nombre || 'N/A'}</td>

              </tr>

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">Nuevo Hotel/Zona:</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 700; color: #7c2d12; width: 60%; text-align: right;">${datosModificar.hotel || 'N/A'} (Zona ${datosModificar.zonaNueva})</td>

              </tr>

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">🛬 Llegada (Fecha/Vuelo):</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 600; color: #9a3412; width: 60%; text-align: right;">${datosModificar.fechaLlegada} | ${datosModificar.aerolineaLlegada} ${datosModificar.vueloLlegada}</td>

              </tr>

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">🛬 Hora Llegada:</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 700; color: #7c2d12; width: 60%; text-align: right;">${datosModificar.horaLlegada || 'N/A'}</td>

              </tr>

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">🛫 Salida (Fecha/Vuelo):</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 600; color: #9a3412; width: 60%; text-align: right;">${datosModificar.fechaSalida} | ${datosModificar.aerolineaSalida} ${datosModificar.vueloSalida}</td>

              </tr>

              <tr style="border-bottom: 1px solid #fed7aa;">

                <td style="padding: 12px 10px; font-size: 14px; color: #9a3412; width: 40%; font-weight: bold;">🛫 Hora Salida:</td>

                <td style="padding: 12px 10px; font-size: 14px; font-weight: 700; color: #7c2d12; width: 60%; text-align: right;">${datosModificar.horaSalida || 'N/A'}</td>

              </tr>

              <tr>

                <td style="padding: 12px 10px; font-size: 14px; color: #c2410c; width: 40%; font-weight: 900;">⏰ NUEVA HORA PICK-UP:</td>

                <td style="padding: 12px 10px; font-size: 16px; font-weight: 900; color: #c2410c; width: 60%; text-align: right;">${datosModificar.horaPickUp || 'N/A'}</td>

              </tr>

            </tbody>

          </table>



        </div>

      </div>

    </div>

  `;

};





const HelpBookingWidget = ({ lang }) => {

  return (

    <div className="bg-white border border-gray-200 rounded-[1.5rem] p-5 shadow-sm mb-4 flex justify-between items-center">

      <div className="flex-1">

        <h3 className="text-xl font-black text-blue-900 leading-tight mb-2">

          {lang === 'es' ? '¿Necesitas ayuda con tu reserva?' : 'Need help with your booking?'}

        </h3>

        <p className="text-gray-600 text-sm mb-1">

          {lang === 'es' ? 'Envía SMS al' : 'Send SMS to'}

        </p>

        <a 
          href="sms:+526121943286" 
          onClick={(e) => {
            e.preventDefault();
            navigator.clipboard.writeText('+526121943286');
            toast.success(lang === 'es' ? 'Número copiado al portapapeles' : 'Number copied to clipboard');
          }}
          title={lang === 'es' ? 'Haz clic para copiar el número' : 'Click to copy number'}
          className="text-blue-600 font-bold text-lg hover:underline cursor-pointer block"
        >
          +52 612 194 3286
        </a>

      </div>

      <div className="w-24 h-24 flex-shrink-0 ml-4">

        <img 

          src={lang === 'es' ? '/qr-es.png' : '/qr-en.png'} 

          alt="QR Contact" 

          className="w-full h-full object-contain rounded-lg"

        />

      </div>

    </div>

  );

};



const HotelSidebarWidget = ({ hotel, lang, reserva, setReserva, zonas, hoteles, setServicioSeleccionado, setBusquedaHotelPrincipal, setPaso, navigate, handleChange }) => {

  const [localBusqueda, setLocalBusqueda] = useState(hotel.nombre);

  const [mostrarDropdown, setMostrarDropdown] = useState(false);



  useEffect(() => {

    setLocalBusqueda(hotel.nombre);

  }, [hotel.nombre]);



  return (

    <div className="lg:col-span-1 order-first lg:order-last mb-8 lg:mb-0">

      <div className="sticky top-28 z-40">

        <HelpBookingWidget lang={lang} />

        <div className="bg-white border-2 border-blue-900 p-5 rounded-[1.5rem] shadow-2xl">

        <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">

          <h3 className="text-lg font-black text-blue-900 flex items-center gap-2">

            <MapPin className="text-blue-900" size={18} /> {lang === 'es' ? 'Detalles de Reserva' : 'Booking Details'}

          </h3>

          <div className="flex items-center gap-1 text-[9px] font-bold text-gray-500 uppercase tracking-wider">

            <ShieldCheck size={12} className="text-orange-400" /> Secure Payment

          </div>

        </div>



        <div className="space-y-4 mb-5">

          {/* HOTEL EDITABLE */}

          <div className="relative">

            <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1.5">

              {lang === 'es' ? 'Selecciona tu Hotel' : 'Select Your Hotel'}

            </label>

            <input

              type="text"

              value={localBusqueda}

              onChange={(e) => {

                setLocalBusqueda(e.target.value);

                setMostrarDropdown(true);

              }}

              onFocus={() => setMostrarDropdown(true)}

              onBlur={() => setTimeout(() => setMostrarDropdown(false), 200)}

              placeholder={lang === 'es' ? "Escribe para buscar tu hotel..." : "Type to search your hotel..."}

              className="w-full bg-white border-2 border-gray-100 focus:border-blue-900 rounded-lg px-3 py-2 outline-none text-gray-800 font-bold text-xs transition-colors"

            />

            {mostrarDropdown && (

              <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[100%] max-h-56 overflow-y-auto custom-scrollbar">

                {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes(localBusqueda.toLowerCase())).map(h => (

                  <li key={h.id || h.nombre} onMouseDown={() => {

                    const zona = h.zonaId || h.zona || "1";

                    setLocalBusqueda(h.nombre);

                    setReserva(prev => ({ ...prev, hotelId: h.nombre, zonaId: zona }));

                    setBusquedaHotelPrincipal(h.nombre);

                    setMostrarDropdown(false);

                  }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 transition flex justify-between items-center text-xs">

                    <span className="font-bold">{h.nombre}</span>

                    <span className="text-[9px] font-black uppercase text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {h.zonaId || h.zona || 1}</span>

                  </li>

                ))}

                {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes(localBusqueda.toLowerCase())).length === 0 && (

                  <li className="p-3 text-gray-500 text-xs text-center">{lang === 'es' ? 'Hotel no encontrado' : 'Hotel not found'}</li>

                )}

              </ul>

            )}

          </div>



          {/* VEHICLE OPTIONS */}

          <div>

            <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1.5">

              {lang === 'es' ? 'Tipo de Vehículo' : 'Vehicle Type'}

            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">

              <div onClick={() => setReserva(prev => ({ ...prev, vehiculo: 'suburban' }))} className={`cursor-pointer border-2 rounded-lg p-3 transition-all ${reserva.vehiculo === 'suburban' || !reserva.vehiculo ? 'border-blue-900 bg-blue-50/50 shadow-sm' : 'border-gray-100 hover:border-gray-300'}`}>

                <div className="flex justify-between items-center mb-1">

                  <span className={`font-black text-sm ${reserva.vehiculo === 'suburban' || !reserva.vehiculo ? 'text-blue-900' : 'text-gray-700'}`}>Luxury SUV</span>

                  <Car className={reserva.vehiculo === 'suburban' || !reserva.vehiculo ? 'text-blue-900' : 'text-gray-400'} size={14} />

                </div>

                <p className="text-[9px] text-gray-500 mb-2 leading-tight h-6">{lang === 'es' ? 'Familias o pequeños grupos.' : 'Families or small groups.'}</p>

                <div className="flex justify-between items-center mt-auto">

                  <p className="text-[9px] font-bold text-gray-400 flex items-center gap-1"><Users size={10} /> MAX 6 PAX</p>

                  <span className="font-black text-gray-900 text-sm">${(zonas.find(z => z.id === reserva.zonaId) || {}).tarifaSuburban || (zonas.find(z => z.id === hotel.zona) || {}).tarifaSuburban || 80}</span>

                </div>

              </div>

              

              <div onClick={() => setReserva(prev => ({ ...prev, vehiculo: 'sprinter' }))} className={`cursor-pointer border-2 rounded-lg p-3 transition-all ${reserva.vehiculo === 'sprinter' ? 'border-blue-900 bg-blue-50/50 shadow-sm' : 'border-gray-100 hover:border-gray-300'}`}>

                <div className="flex justify-between items-center mb-1">

                  <span className={`font-black text-sm ${reserva.vehiculo === 'sprinter' ? 'text-blue-900' : 'text-gray-700'}`}>Van</span>

                  <Car className={reserva.vehiculo === 'sprinter' ? 'text-blue-900' : 'text-gray-400'} size={14} />

                </div>

                <p className="text-[9px] text-gray-500 mb-2 leading-tight h-6">{lang === 'es' ? 'Lujo para grupos grandes.' : 'Luxury for large groups.'}</p>

                <div className="flex justify-between items-center mt-auto">

                  <p className="text-[9px] font-bold text-gray-400 flex items-center gap-1"><Users size={10} /> MAX 10 PAX</p>

                  <span className="font-black text-gray-900 text-sm">${(zonas.find(z => z.id === reserva.zonaId) || {}).tarifaSprinter || (zonas.find(z => z.id === hotel.zona) || {}).tarifaSprinter || 110}</span>

                </div>

              </div>

            </div>

          </div>



          <div className="grid grid-cols-2 gap-3">

            <div>

              <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1.5">{lang === 'es' ? 'Fecha Llegada' : 'Arrival Date'}</label>

              <input type="date" name="fechaLlegada" value={reserva.fechaLlegada || ''} onChange={handleChange} className="w-full bg-white border-2 border-gray-100 focus:border-blue-900 rounded-lg px-3 py-2 outline-none text-gray-800 font-bold text-xs transition-colors" />

            </div>

            <div>

              <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1.5">{lang === 'es' ? 'Fecha Salida' : 'Departure Date'}</label>

              <input type="date" name="fechaSalida" value={reserva.fechaSalida || ''} onChange={handleChange} className="w-full bg-white border-2 border-gray-100 focus:border-blue-900 rounded-lg px-3 py-2 outline-none text-gray-800 font-bold text-xs transition-colors" />

            </div>

            <div className="col-span-2">

              <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1.5">{lang === 'es' ? 'Pasajeros' : 'Passengers'}</label>

              <div className="relative">

                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">

                  <Users className="text-gray-400" size={14} />

                </div>

                <input type="number" min="1" max="10" name="pasajeros" value={reserva.pasajeros || 1} onChange={handleChange} className="w-full bg-white border-2 border-gray-100 focus:border-blue-900 rounded-lg pl-8 pr-3 py-2 outline-none text-gray-800 font-bold text-xs transition-colors" />

              </div>

            </div>

          </div>

        </div>



        <div className="pt-2">

          <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-3 text-center">

            {lang === 'es' ? 'Elige tu servicio para continuar' : 'Choose service to continue'}

          </label>



          <div className="grid grid-cols-2 gap-2">

            <button onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setBusquedaHotelPrincipal(reserva.hotelId || hotel.nombre); setReserva(prev => ({ ...prev, hotelId: prev.hotelId || hotel.nombre, zonaId: prev.zonaId || hotel.zona, vehiculo: prev.vehiculo || 'suburban' })); setPaso(2); navigate('/'); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-white border-2 border-gray-100 rounded-lg py-3 hover:border-blue-900 hover:bg-blue-50 transition-all group">

              <div className="text-blue-900 mb-1 group-hover:scale-110 transition-transform"><PlaneLanding size={18} strokeWidth={2} /></div>

              <span className="font-bold text-blue-900 text-[10px] text-center uppercase">{lang === 'es' ? 'Aero → Hotel' : 'Airport → Hotel'}</span>

            </button>

            <button onClick={() => { setServicioSeleccionado('hotel_aeropuerto'); setBusquedaHotelPrincipal(reserva.hotelId || hotel.nombre); setReserva(prev => ({ ...prev, hotelId: prev.hotelId || hotel.nombre, zonaId: prev.zonaId || hotel.zona, vehiculo: prev.vehiculo || 'suburban' })); setPaso(2); navigate('/'); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-white border-2 border-gray-100 rounded-lg py-3 hover:border-blue-900 hover:bg-blue-50 transition-all group">

              <div className="text-blue-900 mb-1 group-hover:scale-110 transition-transform"><PlaneTakeoff size={18} strokeWidth={2} /></div>

              <span className="font-bold text-blue-900 text-[10px] text-center uppercase">{lang === 'es' ? 'Hotel → Aero' : 'Hotel → Airport'}</span>

            </button>

            <button onClick={() => { setServicioSeleccionado('redondo'); setBusquedaHotelPrincipal(reserva.hotelId || hotel.nombre); setReserva(prev => ({ ...prev, hotelId: prev.hotelId || hotel.nombre, zonaId: prev.zonaId || hotel.zona, vehiculo: prev.vehiculo || 'suburban' })); setPaso(2); navigate('/'); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-blue-900 border-2 border-blue-900 rounded-lg py-3 hover:bg-blue-800 transition-all group col-span-2 shadow-md shadow-blue-900/30">

              <div className="text-white mb-1 group-hover:scale-110 transition-transform"><RefreshCw size={18} strokeWidth={2} /></div>

              <span className="font-black text-white text-[11px] text-center uppercase tracking-wider">{lang === 'es' ? 'Viaje Redondo (Recomendado)' : 'Round Trip'}</span>

            </button>

          </div>



          {/* CAJA DE BENEFICIOS VERDE */}

          <div className="mt-5 bg-green-50/80 border border-green-100 rounded-xl p-4 shadow-sm">

            <ul className="space-y-3">

              <li className="flex items-start gap-2">

                <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={14} />

                <span className="text-xs text-green-900 font-medium leading-tight">

                  {lang === 'es' ? 'Cancelación gratuita (Hasta 24 horas antes)' : 'Free Cancellation (Up to 24 hours before)'}

                </span>

              </li>

              <li className="flex items-start gap-2">

                <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={14} />

                <span className="text-xs text-green-900 font-medium leading-tight">

                  {lang === 'es' ? 'Reserva ahora, paga después (o paga al llegar)' : 'Book now, pay later (or pay on arrival)'}

                </span>

              </li>

              <li className="flex items-start gap-2">

                <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={14} />

                <span className="text-xs text-green-900 font-medium leading-tight">

                  {lang === 'es' ? 'Monitoreo de vuelo gratis (Te esperamos sin costo extra)' : 'Free flight monitoring (We wait at no extra cost)'}

                </span>

              </li>

              <li className="flex items-start gap-2">

                <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={14} />

                <span className="text-xs text-green-900 font-medium leading-tight">

                  {lang === 'es' ? 'Sin tarifas ocultas (El precio que ves es final)' : 'No hidden fees (The price you see is final)'}

                </span>

              </li>

            </ul>

          </div>



        </div>

      </div>

        </div>

    </div>

  );

};



export default function App() {



  const navigate = useNavigate();



  // 👇 1. Extraemos la ruta actual

  const { pathname } = useLocation();

  const [lang, setLang] = useState(() => {
    if (typeof window !== 'undefined' && /^\/en(\/|$)/i.test(window.location.pathname)) {
      return 'en';
    }
    return 'es';
  });

  // 👇 2. Efecto global: Cada vez que cambie la URL, normaliza prefijos /en o /es y sube el scroll
  useEffect(() => {
    const langMatch = pathname.match(/^\/(en|es)(\/.*|$)/i);
    if (langMatch) {
      const targetLang = langMatch[1].toLowerCase();
      setLang(targetLang);
      let restPath = langMatch[2] || '/';
      if (restPath === '/transfers') restPath = '/transportation';
      if (restPath === '/fleet') restPath = '/flotas';
      navigate(restPath, { replace: true });
      return;
    }
    if (pathname === '/transfers') {
      navigate('/transportation', { replace: true });
      return;
    }
    if (pathname === '/fleet') {
      navigate('/flotas', { replace: true });
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, navigate]);

  const t = translations[lang];

  const [selectedCustomerPhotoIndex, setSelectedCustomerPhotoIndex] = useState(null);

  const customerPhotos = [

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-1.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-2.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-3.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-4.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-5.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-6.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-7.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-8.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-9.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-10.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-11.webp",

    "transportation-private-airport-taxi-ballard-uber-shuttle-los-cabos-sjd-cabo-private-12.webp"

  ];



  /// 1. Mantenemos la sesión activa

  const [currentUser, setCurrentUser] = useState(() => {

    const sesionGuardada = localStorage.getItem('sesionActual');

    return sesionGuardada ? JSON.parse(sesionGuardada) : null;

  });



  // 2. Guardamos la sesión si cambia

  useEffect(() => {

    if (currentUser) {

      localStorage.setItem('sesionActual', JSON.stringify(currentUser));

    } else {

      localStorage.removeItem('sesionActual');

    }

  }, [currentUser]);



  const [showAuthModal, setShowAuthModal] = useState(false);

  const [authMode, setAuthMode] = useState('login'); // 'login' o 'register'

  const [authForm, setAuthForm] = useState({ nombre: '', email: '', password: '' });

  const [authError, setAuthError] = useState('');



  // ESTADO DE CÓDIGOS DE DESCUENTO



  const [showPromoModal, setShowPromoModal] = useState(false);



  const [promoInput, setPromoInput] = useState('');

  const [promoError, setPromoError] = useState('');

  const [appliedPromo, setAppliedPromo] = useState(null);

  const [pendingPromoCode, setPendingPromoCode] = useState('');



  // ESTADOS DEL CARRITO (COMBO) Y CLIENTE

  const [carrito, setCarrito] = useState([]);

  const [verCarrito, setVerCarrito] = useState(false);

  const [upsellTab, setUpsellTab] = useState('tours');

  const upsellScrollRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(media.matches);
    if (media.addEventListener) {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  const [datosCliente, setDatosCliente] = useState({

    clienteNombre: '', clienteApellidos: '', clienteTelefono: '', clienteEmail: '',

    fechaLlegadaEstancia: '', fechaSalidaEstancia: '',

    paymentMethod: 'cash'

  });



  const [zonas] = useState(zonasData);

  const [hoteles] = useState(catalogoHoteles);

  const [tours] = useState(toursData);



  const [paso, setPaso] = useState(1);

  const [imagenTourDestacada, setImagenTourDestacada] = useState('');

  const [lightboxAbierto, setLightboxAbierto] = useState(false);

  const [lightboxIndice, setLightboxIndice] = useState(0);

  const [busquedaHotelPrincipal, setBusquedaHotelPrincipal] = useState('');

  const [mostrarDropdownHotelPrincipal, setMostrarDropdownHotelPrincipal] = useState(false);

  const [servicioSeleccionado, setServicioSeleccionado] = useState('');

  const [subCategoria, setSubCategoria] = useState('');

  const [busquedaHotel, setBusquedaHotel] = useState('');

  const [procesandoPago, setProcesandoPago] = useState(false);

  const [numConfirmacionGlobal, setNumConfirmacionGlobal] = useState('');



  const [vistaEspecial, setVistaEspecial] = useState(null);



  // Estados para Cenas

  const [cenaOrigen, setCenaOrigen] = useState('');

  const [cenaDestino, setCenaDestino] = useState('');

  const [cenaPax, setCenaPax] = useState('1-4');

  const [cenaHora, setCenaHora] = useState('');

  const [cenaHoraReserva, setCenaHoraReserva] = useState('');

  const [cenaHoraRegreso, setCenaHoraRegreso] = useState('');

  const [busquedaCenaOrigen, setBusquedaCenaOrigen] = useState('');

  const [cenaRestauranteNombre, setCenaRestauranteNombre] = useState('');

  const [mostrarDropdownCena, setMostrarDropdownCena] = useState(false);



  // Estados para Traslado Hotel a Hotel

  const [hotelOrigen, setHotelOrigen] = useState('');

  const [hotelDestino, setHotelDestino] = useState('');

  const [hotelPax, setHotelPax] = useState('1-4');

  const [hotelNombre, setHotelNombre] = useState('');

  const [hotelHora, setHotelHora] = useState('');

  const [busquedaHhOrigen, setBusquedaHhOrigen] = useState('');

  const [mostrarDropdownHotelOrigen, setMostrarDropdownHotelOrigen] = useState(false);



  // Estados para Golf

  const [golfOrigen, setGolfOrigen] = useState('');

  const [golfDestino, setGolfDestino] = useState('');

  const [golfPax, setGolfPax] = useState('1-4');

  const [golfNombre, setGolfNombre] = useState('');

  const [golfHora, setGolfHora] = useState('');

  const [golfHoraReserva, setGolfHoraReserva] = useState('');

  const [golfHoraRegreso, setGolfHoraRegreso] = useState('');

  const [busquedaGolfOrigen, setBusquedaGolfOrigen] = useState('');

  const [mostrarDropdownGolfOrigen, setMostrarDropdownGolfOrigen] = useState(false);



  // Estados para Nightlife

  const [nightlifeOrigen, setNightlifeOrigen] = useState('');

  const [nightlifeDestino, setNightlifeDestino] = useState('');

  const [nightlifePax, setNightlifePax] = useState('1-4');

  const [nightlifeHora, setNightlifeHora] = useState('');

  const [nightlifeHoraReserva, setNightlifeHoraReserva] = useState('');

  const [nightlifeHoraRegreso, setNightlifeHoraRegreso] = useState('');

  const [busquedaNightlifeOrigen, setBusquedaNightlifeOrigen] = useState('');

  const [nightlifeLugarNombre, setNightlifeLugarNombre] = useState('');

  const [mostrarDropdownNightlife, setMostrarDropdownNightlife] = useState(false);



  // Estado BORRADOR del servicio que se está configurando actualmente

  const [reserva, setReserva] = useState({

    hotelId: '', zonaId: '', pasajeros: 1, vehiculo: 'suburban', tourId: '',

    fechaLlegada: '', fechaSalida: '', fechaActividad: '', participantes: [{ nombre: '', apellido: '', edad: '' }],

    carSeat: 0, babySeat: 0, boosterSeat: 0, shoppingStop: false,

    rosas: false, vino: false, vinoEspumoso: false, comentarios: '', tipoEspecial: null, precioBaseEspecial: 0

  });



  const limpiarFormularioActivo = () => {

    setServicioSeleccionado('');

    setSubCategoria('');

    setVistaEspecial(null);

    setReserva({

      hotelId: '', zonaId: '', pasajeros: 1, vehiculo: 'suburban', tourId: '',

      fechaLlegada: '', fechaSalida: '', fechaActividad: '', participantes: [{ nombre: '', apellido: '', edad: '' }],

      carSeat: 0, babySeat: 0, boosterSeat: 0, shoppingStop: false,

      rosas: false, vino: false, vinoEspumoso: false, comentarios: '', tipoEspecial: null, precioBaseEspecial: 0

    });

    // Limpiar estados locales de Especiales

    setCenaOrigen(''); setCenaDestino(''); setCenaPax('1-4'); setCenaHora(''); setCenaHoraReserva(''); setCenaHoraRegreso(''); setBusquedaCenaOrigen(''); setCenaRestauranteNombre('');

    setHotelOrigen(''); setHotelDestino(''); setHotelPax('1-4'); setHotelNombre(''); setHotelHora(''); setBusquedaHhOrigen('');

    setGolfOrigen(''); setGolfDestino(''); setGolfPax('1-4'); setGolfNombre(''); setGolfHora(''); setGolfHoraReserva(''); setGolfHoraRegreso(''); setBusquedaGolfOrigen('');

    setNightlifeOrigen(''); setNightlifeDestino(''); setNightlifePax('1-4'); setNightlifeHora(''); setNightlifeHoraReserva(''); setNightlifeHoraRegreso(''); setBusquedaNightlifeOrigen(''); setNightlifeLugarNombre('');

    setBusquedaHotelPrincipal('');

  };



  useEffect(() => {

    if (reserva.hotelId) {

      const hotel = hoteles.find(h => h.nombre === reserva.hotelId || h.id === parseInt(reserva.hotelId));

      if (hotel) setReserva(prev => ({ ...prev, zonaId: hotel.zona }));

    }

  }, [reserva.hotelId, hoteles]);



  useEffect(() => {

    if (servicioSeleccionado === 'tours') {

      setReserva(prev => {

        const actuales = [...prev.participantes];

        const diferencia = prev.pasajeros - actuales.length;

        if (diferencia > 0) {

          for (let i = 0; i < diferencia; i++) actuales.push({ nombre: '', apellido: '', edad: '' });

        } else if (diferencia < 0) {

          actuales.splice(diferencia);

        }

        if (diferencia !== 0) return { ...prev, participantes: actuales };

        return prev;

      });

    }

  }, [reserva.pasajeros, servicioSeleccionado]);



  const handleChange = (e) => setReserva(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleClienteChange = (e) => setDatosCliente(prev => ({ ...prev, [e.target.name]: e.target.value }));



  const handleParticipanteChange = (index, campo, valor) => {

    setReserva(prev => {

      const nuevos = [...prev.participantes];

      nuevos[index] = { ...nuevos[index], [campo]: valor };

      return { ...prev, participantes: nuevos };

    });

  };



  const updateSeat = (e, type, increment) => {

    e.preventDefault();

    setReserva(prev => {

      const current = prev[type] || 0;

      const newVal = increment ? current + 1 : Math.max(0, current - 1);

      return { ...prev, [type]: newVal };

    });

  };



  const detallesPrecio = useMemo(() => {

    let shoppingCost = reserva.shoppingStop ? 30 : 0;

    let subtotalBase = 0;

    let detalle = '';



    if (reserva.tipoEspecial === 'cena') {

      subtotalBase = reserva.precioBaseEspecial || 0;

      detalle = 'Traslado Especial: Cena';

      shoppingCost = 0; // Ya manejado

    }

    else if (reserva.tipoEspecial === 'hotel-hotel') {

      subtotalBase = reserva.precioBaseEspecial || 0;

      detalle = 'Traslado Hotel a Hotel';

      shoppingCost = 0;

    }

    else if (reserva.tipoEspecial === 'golf') {

      subtotalBase = reserva.precioBaseEspecial || 0;

      detalle = 'Traslado a Campo de Golf';

      shoppingCost = 0;

    }

    else if (reserva.tipoEspecial === 'nightlife') {

      subtotalBase = reserva.precioBaseEspecial || 0;

      detalle = 'Traslado Vida Nocturna';

      shoppingCost = 0;

    }

    else if (servicioSeleccionado === 'tours' && reserva.tourId) {

      const tour = tours.find(t => t.id === reserva.tourId);

      const pasajeros = parseInt(reserva?.pasajeros) || 0;



      if (tour?.id === 'camellos') {

        let costoCamellos = 0;

        (reserva?.participantes || []).forEach(p => {

          const edad = parseInt(p?.edad) || 0;

          if (edad > 0 && edad <= 11) {

            costoCamellos += (tour?.precioNino || 120);

          } else {

            costoCamellos += (tour?.precioAdulto || 190);

          }

        });

        subtotalBase = costoCamellos;

      } else if (tour?.id === 'arco') {

        let costoArco = (tour?.precioAdulto || 100) * pasajeros;

        (reserva?.participantes || []).forEach(p => {

          if (p?.edad && p.edad !== '') {

            const edad = parseInt(p.edad);

            if (edad < 4) {

              costoArco -= (tour?.precioAdulto || 100);

            }

          }

        });

        subtotalBase = costoArco;

      } else if (tour?.id === 'artwalk') {

        if (pasajeros >= 1 && pasajeros <= 4) subtotalBase = 180;

        else if (pasajeros >= 5 && pasajeros <= 8) subtotalBase = 220;

        else if (pasajeros >= 9 && pasajeros <= 10) subtotalBase = 240;

        else subtotalBase = 180;

      } else if (tour?.id === 'tiburon_ballena' || tour?.id === 'isla_espiritu_santo') {

        let precioAdulto = 330;

        if (pasajeros === 3) precioAdulto = 310;

        else if (pasajeros === 4) precioAdulto = 290;

        else if (pasajeros === 5) precioAdulto = 270;

        else if (pasajeros === 6) precioAdulto = 250;

        else if (pasajeros >= 7 && pasajeros <= 10) precioAdulto = 220;



        let costoTotal = 0;

        (reserva?.participantes || []).forEach(p => {

          const edad = parseInt(p?.edad) || 0;

          if (edad >= 4 && edad <= 8) {

            costoTotal += 300;

          } else {

            costoTotal += precioAdulto;

          }

        });

        subtotalBase = costoTotal;

      } else {

        // 👇 NUEVO CÁLCULO INTELIGENTE (ADULTOS Y NIÑOS PARA NUEVOS TOURS) 👇

        let costoTotal = 0;

        const tieneTarifaNino = tour?.precioNino !== undefined;



        (reserva?.participantes || []).forEach(p => {

          const edad = parseInt(p?.edad);



          // 1. Si no han puesto la edad en el formulario, cobramos tarifa de adulto por seguridad

          if (isNaN(edad)) {

            costoTotal += (tour?.precioAdulto || tour?.precioPx || 0);

            return;

          }



          // 2. Regla especial: Barco Pirata (0 a 5 años entran GRATIS)

          if (tour?.id === 'pirate_show_cruise' && edad <= 5) {

            costoTotal += 0;

          }

          // 3. Tarifa de niños (6 a 11 años) si el tour la tiene

          else if (edad >= 6 && edad <= 11 && tieneTarifaNino) {

            costoTotal += tour.precioNino;

          }

          // 4. Tarifa de niños para los de 5 años en los Sunset Cruises (que empiezan desde 5 años)

          else if (edad === 5 && tieneTarifaNino) {

            costoTotal += tour.precioNino;

          }

          // 5. De 12 años en adelante, o si el tour no configuró tarifa de niño (Ej. adultos solamente)

          else {

            costoTotal += (tour?.precioAdulto || tour?.precioPx || 0);

          }

        });



        subtotalBase = costoTotal;

        // 👆 FIN DEL NUEVO CÁLCULO 👆

      }

      detalle = `${pasajeros}x ${tour?.nombre ? tour.nombre[lang] : ''}`;

    }

    else if (reserva.zonaId && reserva.vehiculo && servicioSeleccionado !== 'tours') {

      const zona = zonas.find(z => z.id === reserva.zonaId || z.id === parseInt(reserva.zonaId));

      if (!zona) return { total: 0, precioBase: 0, descuento: 0, detalle: '' };

      const tarifaBase = reserva.vehiculo === 'suburban' ? zona.tarifaSuburban : zona.tarifaSprinter;

      const multiplicador = servicioSeleccionado === 'redondo' ? 2 : 1;

      subtotalBase = tarifaBase * multiplicador;

      if (servicioSeleccionado === 'redondo' && reserva.vehiculo === 'suburban') {

        subtotalBase -= 10;

      }

      detalle = `${t.services[servicioSeleccionado]} - ${zona.nombre}`;

    }



    const precioBaseReal = subtotalBase + shoppingCost;

    if (precioBaseReal === 0) return { total: 0, precioBase: 0, descuento: 0, detalle: '' };



    // Aquí se aplica el descuento

    let descuento = 0;

    if (currentUser?.role === 'agency') {

      descuento = precioBaseReal * 0.20;

    } else if (appliedPromo) {

      descuento = precioBaseReal * 0.10;

    }



    const total = precioBaseReal - descuento;



    return { total, precioBase: precioBaseReal, descuento, detalle };

  }, [reserva, servicioSeleccionado, zonas, tours, lang, t, currentUser, appliedPromo]);



  const { carritoSubtotal, carritoDescuento, carritoTotal, discountLabel } = useMemo(() => {

    const sub = carrito.reduce((acc, item) => acc + (item.precioBase || item.precio), 0);

    let desc = 0;

    let label = '';

    if (currentUser?.role === 'agency') {

      desc = sub * 0.20;

      label = t.auth.agency_discount;

    } else if (appliedPromo) {

      desc = sub * 0.10;

      label = `Código ${appliedPromo.code} (-10%)`;

    }

    return { carritoSubtotal: sub, carritoDescuento: desc, carritoTotal: sub - desc, discountLabel: label };

  }, [carrito, currentUser, appliedPromo, t]);



  const agregarAlCombo = (overrideReserva = null) => {
    const r = (overrideReserva && !overrideReserva.nativeEvent && typeof overrideReserva === 'object')
      ? { ...reserva, ...overrideReserva }
      : reserva;

    let titulo = "";

    let subtitulo = "";



    if (r.tipoEspecial) {

      if (r.tipoEspecial === 'cena') { titulo = "Traslado Cena"; subtitulo = `${r.cenaRestaurante || cenaRestauranteNombre} (${cenaPax} pax)`; }

      else if (r.tipoEspecial === 'hotel-hotel') { titulo = "Traslado Hoteles"; subtitulo = `${hotelOrigen?.split('|')[0]} → ${hotelNombre || (hotelDestino === 'sjc' ? 'S.J.C.' : hotelDestino === 'csl' ? 'C.S.L.' : 'Corredor')}`; }

      else if (r.tipoEspecial === 'golf') { titulo = "Traslado Golf"; subtitulo = `${r.golfNombre || golfNombre} (${golfPax} pax)`; }

      else if (r.tipoEspecial === 'nightlife') { titulo = "Traslado Nightlife"; subtitulo = `${r.nightlifeLugarNombre || nightlifeLugarNombre} (${nightlifePax} pax)`; }

    } else if (servicioSeleccionado === 'tours') {

      const tr = tours.find(t => t.id === r.tourId);

      titulo = tr.nombre[lang];

      subtitulo = `${r.pasajeros} pax - ${r.fechaLlegada}`;

    } else {

      titulo = t.services[servicioSeleccionado];

      const hotelName = hoteles.find(h => h.id === parseInt(r.hotelId) || h.nombre === r.hotelId)?.nombre || r.hotelId;

      const vehiculoName = VEHICULOS.find(v => v.id === r.vehiculo)?.nombre;

      subtitulo = `${hotelName} - ${vehiculoName}`;

    }

    const precioTotalItem = r.tipoEspecial
      ? ((currentUser?.role === 'agency' ? r.precioBaseEspecial * 0.8 : (appliedPromo ? r.precioBaseEspecial * 0.9 : r.precioBaseEspecial)) || detallesPrecio.total)
      : detallesPrecio.total;
    const precioBaseItem = r.tipoEspecial
      ? (r.precioBaseEspecial || detallesPrecio.precioBase)
      : detallesPrecio.precioBase;

    const newItem = {

      id: Date.now().toString(36),

      servicio: servicioSeleccionado,

      tipoEspecial: r.tipoEspecial,

      titulo,

      subtitulo,

      precio: precioTotalItem,

      precioBase: precioBaseItem,

      config: { ...r },

      extrasEspeciales: {

        cenaOrigen, cenaDestino, cenaPax, cenaHora, cenaHoraReserva, cenaHoraRegreso, cenaRestauranteNombre,

        hotelOrigen, hotelDestino, hotelPax, hotelNombre, hotelHora,

        golfOrigen, golfDestino, golfPax, golfNombre, golfHora, golfHoraReserva, golfHoraRegreso,

        nightlifeOrigen, nightlifeDestino, nightlifePax, nightlifeHora, nightlifeHoraReserva, nightlifeHoraRegreso, nightlifeLugarNombre

      },

      flightInfo: {

        aerolineaLlegada: '', vueloLlegada: '', horaLlegada: '',

        aerolineaSalida: '', vueloSalida: '', horaSalida: '', horaPickUp: ''

      }

    };



    if (r.fechaLlegada || r.fechaSalida) {
      setDatosCliente(prev => ({
        ...prev,
        fechaLlegadaEstancia: prev.fechaLlegadaEstancia || r.fechaLlegada || '',
        fechaSalidaEstancia: prev.fechaSalidaEstancia || r.fechaSalida || '',
      }));
    }

    setCarrito([...carrito, newItem]);

    limpiarFormularioActivo();

    toast.success('¡Servicio añadido a tu combo!');

    setPaso(1);

    setVerCarrito(true);

  };



  const eliminarDelCombo = (id) => {

    const nuevoCarrito = carrito.filter(item => item.id !== id);

    setCarrito(nuevoCarrito);

    if (nuevoCarrito.length === 0 && paso > 2) {

      setPaso(1);

      setVerCarrito(false);

    }

  };



  const handleVueloChange = (itemId, campo, valor) => {

    setCarrito(prev => prev.map(item =>

      item.id === itemId ? { ...item, flightInfo: { ...item.flightInfo, [campo]: valor } } : item

    ));

  };



  const puedeAvanzarPaso2 = () => {

    if (reserva.tipoEspecial) return true;

    if (servicioSeleccionado === 'tours') {

      const tourActual = tours.find(t => t.id === reserva.tourId);

      if (!tourActual) return false;



      const tieneFecha = reserva.fechaLlegada || reserva.fechaTour;

      // Usamos el minPax del tour o 1 por defecto

      const minimoPasajeros = reserva.pasajeros >= (tourActual.minPax || 1);



      // Verificamos dinámicamente que nadie tenga menos de la edad permitida

      const edadesValidas = reserva.participantes && reserva.participantes.length > 0 &&

        reserva.participantes.every(p => {

          const edadNum = parseInt(p.edad);

          return !isNaN(edadNum) && edadNum >= (tourActual.edadMinima || 0);

        });



      return tieneFecha && minimoPasajeros && edadesValidas;

    } else {

      if (!reserva.hotelId || !reserva.vehiculo || !reserva.fechaLlegada) return false;

      if (servicioSeleccionado === 'redondo' && !reserva.fechaSalida) return false;

      return true;

    }

  };



  const puedeAvanzarPaso3 = () => {

    const basicos = datosCliente.clienteNombre.trim() && datosCliente.clienteApellidos.trim() && datosCliente.clienteTelefono.trim() && datosCliente.clienteEmail.includes('@');

    if (!basicos) return false;



    return carrito.every(item => {

      if (item.servicio === 'aeropuerto_hotel' || item.servicio === 'redondo') {

        if (!item.flightInfo?.aerolineaLlegada || !item.flightInfo?.vueloLlegada || !item.flightInfo?.horaLlegada) return false;

      }

      if (item.servicio === 'hotel_aeropuerto' || item.servicio === 'redondo') {

        if (!item.flightInfo?.aerolineaSalida || !item.flightInfo?.vueloSalida || !item.flightInfo?.horaSalida || !item.flightInfo?.horaPickUp) return false;

      }

      return true;

    });

  };



  const avanzarPaso = () => {

    setPaso(p => p + 1);

    window.scrollTo(0, 0);

  };



  const procederAlPago = () => {

    const prefillLlegada = datosCliente.fechaLlegadaEstancia || carrito.find(i => i.config?.fechaLlegada)?.config?.fechaLlegada || '';
    const prefillSalida = datosCliente.fechaSalidaEstancia || carrito.find(i => i.config?.fechaSalida)?.config?.fechaSalida || '';
    if (prefillLlegada || prefillSalida) {
      setDatosCliente(prev => ({
        ...prev,
        fechaLlegadaEstancia: prev.fechaLlegadaEstancia || prefillLlegada,
        fechaSalidaEstancia: prev.fechaSalidaEstancia || prefillSalida,
      }));
    }

    setVerCarrito(false);

    setPaso(3);

    window.scrollTo(0, 0);

  };


  // Ref sincronizado en cada render para evitar closures congelados dentro de PayPalButtons
  const latestBookingStateRef = useRef({
    datosCliente,
    carrito,
    carritoTotal,
    appliedPromo,
    currentUser
  });
  latestBookingStateRef.current = {
    datosCliente,
    carrito,
    carritoTotal,
    appliedPromo,
    currentUser
  };

  const procesarConfirmacion = async (e = null, detallesPago = null, metodoOverride = null) => {
    if (e && e.preventDefault) e.preventDefault();

    const current = latestBookingStateRef.current;
    const currentDatosCliente = current.datosCliente || datosCliente;
    const currentCarrito = (current.carrito && current.carrito.length > 0) ? current.carrito : carrito;
    const currentCarritoTotal = current.carritoTotal ?? carritoTotal;
    const currentAppliedPromo = current.appliedPromo ?? appliedPromo;
    const currentAuthUser = current.currentUser ?? currentUser;

    // Respaldo automático de datos del pagador desde PayPal (details.payer)
    const paypalOrderId = detallesPago?.id || '';
    const paypalPayerEmail = detallesPago?.payer?.email_address || '';
    const paypalGivenName = detallesPago?.payer?.name?.given_name || '';
    const paypalSurname = detallesPago?.payer?.name?.surname || '';
    const paypalAmount =
      detallesPago?.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value ||
      detallesPago?.purchase_units?.[0]?.amount?.value ||
      '';

    const nombreCliente = (currentDatosCliente.clienteNombre || currentDatosCliente.nombre || '').trim() || paypalGivenName || 'Pasajero';
    const apellidosCliente = (currentDatosCliente.clienteApellidos || currentDatosCliente.apellidos || '').trim() || paypalSurname || '';
    const emailCliente = (currentDatosCliente.clienteEmail || currentDatosCliente.email || '').trim() || paypalPayerEmail;
    const metodoReal = metodoOverride || currentDatosCliente.paymentMethod;

    const fechaLlegadaGlobalFinal =
      currentDatosCliente.fechaLlegadaEstancia ||
      currentCarrito.find(i => i.config?.fechaLlegada)?.config?.fechaLlegada ||
      '';
    const fechaSalidaGlobalFinal =
      currentDatosCliente.fechaSalidaEstancia ||
      currentCarrito.find(i => i.config?.fechaSalida)?.config?.fechaSalida ||
      '';

    const datosFinalesCliente = {
      ...currentDatosCliente,
      clienteNombre: nombreCliente,
      nombre: nombreCliente,
      clienteApellidos: apellidosCliente,
      apellidos: apellidosCliente,
      clienteEmail: emailCliente,
      email: emailCliente,
      fechaLlegadaEstancia: fechaLlegadaGlobalFinal,
      fechaSalidaEstancia: fechaSalidaGlobalFinal,
      paymentMethod: metodoReal,
      ...(paypalOrderId ? { paypalOrderId } : {}),
      ...(paypalPayerEmail ? { paypalPayerEmail } : {}),
      ...(paypalAmount ? { paypalAmount } : {})
    };

    let itemsConfirmados = [...(currentCarrito || [])].map(it => ({
      ...it,
      sitioOrigen: 'BALLARD TOURS (www.ballardtours.com)',
      config: {
        ...(it.config || {}),
        fechaLlegada: it.config?.fechaLlegada || fechaLlegadaGlobalFinal,
        fechaSalida: it.config?.fechaSalida || fechaSalidaGlobalFinal,
      },
    }));
    if (itemsConfirmados.length === 0) {
      itemsConfirmados = [{
        id: `paypal-${Date.now()}`,
        titulo: 'PAGO RECIBIDO VÍA PAYPAL (BallardTours.com)',
        subtitulo: paypalOrderId ? `Transacción PayPal #${paypalOrderId}` : 'Reserva Pagada en Web',
        precio: Number(paypalAmount || currentCarritoTotal || 0),
        config: {},
        flightInfo: {}
      }];
    }

    if (currentAppliedPromo && currentAppliedPromo.codigo && currentAppliedPromo.codigo !== "DESCUENTO_AGENCIA" && currentAuthUser) {
      const emailUsuario = String(currentAuthUser.email || currentAuthUser.correo || "").trim().toLowerCase();
      const codigoLimpio = String(currentAppliedPromo.codigo).trim().toUpperCase();
      const historialRef = collection(db, "cupones_usados");

      addDoc(historialRef, {
        correo: emailUsuario,
        codigo: codigoLimpio
      })
        .then(() => console.log("✅ Código registrado como usado por:", emailUsuario))
        .catch(err => console.error("❌ Error al registrar el código como usado:", err));
    }

    setProcesandoPago(true);

    const nuevoNumConfirmacion = await getNextReservationNumber({
      clientName: `${nombreCliente} ${apellidosCliente}`.trim(),
      service: itemsConfirmados.map(it => it.titulo).join(', '),
    });
    setNumConfirmacionGlobal(nuevoNumConfirmacion);

    try {
      console.log("Enviando correos mediante API Nodemailer (/api/send-email)...");

      // ==========================================
      // 1. PRIORIDAD #1: ENVIAR CORREOS POR NODEMAILER CON AWAIT (ADMIN Y CLIENTE)
      // ==========================================
      let indexItem = 1;
      for (const item of itemsConfirmados) {
        const docIdCliente = `${nuevoNumConfirmacion}_cliente_${indexItem}`;
        const subjectCliente = `[BALLARD TOURS] Reserva #${nuevoNumConfirmacion}: ${item.titulo}`;
        const htmlCliente = generarHtmlCorreoCliente(item, datosFinalesCliente, nuevoNumConfirmacion);

        const docIdAdmin = `${nuevoNumConfirmacion}_admin_${indexItem}`;
        const subjectAdmin = `🚨 [BALLARD TOURS] RESERVA #${nuevoNumConfirmacion} | ${item.titulo} - ${nombreCliente}`;
        const htmlAdmin = generarHtmlCorreoAdmin(item, datosFinalesCliente, nuevoNumConfirmacion);

        // A. Envío inmediato al Administrador (CON AWAIT)
        try {
          await sendEmail({
            to: "reservationballard@gmail.com",
            subject: subjectAdmin,
            html: htmlAdmin
          });
        } catch (errAdminMail) {
          console.error("Error enviando correo admin:", errAdminMail);
        }

        // B. Envío inmediato al Cliente (CON AWAIT)
        if (emailCliente) {
          try {
            await sendEmail({
              to: emailCliente,
              subject: subjectCliente,
              html: htmlCliente
            });
          } catch (errClientMail) {
            console.error("Error enviando correo cliente:", errClientMail);
          }
        }

        // C. Respaldo en colección "correos" de Firebase (protegido con try/catch individual)
        try {
          await setDoc(doc(db, "correos", docIdAdmin), {
            to: "reservationballard@gmail.com",
            message: {
              subject: subjectAdmin,
              html: htmlAdmin
            }
          });
          await setDoc(doc(db, "correos", docIdCliente), {
            to: emailCliente || "reservationballard@gmail.com",
            message: {
              subject: subjectCliente,
              html: htmlCliente
            }
          });
        } catch (errFbCorreo) {
          console.error("Error guardando respaldo de correo en Firebase:", errFbCorreo);
        }

        indexItem++;
      }

      // Guardar también en colección "reservas" de Firebase (sanitizado contra undefined)
      try {
        const reservaPayload = JSON.parse(JSON.stringify({
          numeroConfirmacion: nuevoNumConfirmacion,
          sitio: 'ballardtours.com',
          estado: metodoReal === 'paypal' ? "Pagado (PayPal)" : "Pendiente (Efectivo)",
          cliente: datosFinalesCliente,
          servicios: itemsConfirmados,
          totalPagado: Number(paypalAmount || currentCarritoTotal || 0),
          paypalOrderId: paypalOrderId || null,
          fecha: new Date().toISOString()
        }));
        await setDoc(doc(db, "reservas", nuevoNumConfirmacion), reservaPayload);
      } catch (errFbReserva) {
        console.error("Error guardando reserva en Firebase:", errFbReserva);
      }

      // ==========================================
      // CORREO 3: PARA EL CHOFER (SI USÓ CÓDIGO)
      // ==========================================
      if (currentAppliedPromo && (currentAppliedPromo.CORREO || currentAppliedPromo.correo)) {
        const correoChofer = currentAppliedPromo.CORREO || currentAppliedPromo.correo;
        const nombreChofer = currentAppliedPromo.NOMBRE || currentAppliedPromo.nombre || "Chofer";
        const comision = currentCarritoTotal * 0.10;
        const serviciosResumen = itemsConfirmados.map(item => item.titulo).join(', ');
        const fechaServicio = itemsConfirmados[0]?.config?.fechaActividad || itemsConfirmados[0]?.config?.fechaLlegada || itemsConfirmados[0]?.config?.fechaTour || fechaLlegadaGlobalFinal || 'Fecha en sistema';
        const subjectChofer = `[BALLARD TOURS] ¡Nueva Venta #${nuevoNumConfirmacion}! Comisión Generada`;
        const htmlChofer = `
            <div style="font-family: Arial, sans-serif; background-color: #f1f5f9; padding: 30px; color: #1e293b;">
              <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
                <div style="background-color: #15803d; padding: 25px; text-align: center; color: white;">
                  <h2 style="margin: 0; font-size: 24px;">¡Felicidades ${nombreChofer}! 🎉</h2>
                  <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">Has generado una nueva comisión de venta</p>
                </div>
                <div style="padding: 30px;">
                  <p style="font-size: 16px; color: #334155;">Un cliente acaba de realizar una reserva utilizando tu código de descuento (<strong>${currentAppliedPromo.codigo || 'Tu Código'}</strong>).</p>
                  <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>🌐 Página:</strong> <span style="color: #1e3a8a; font-weight: bold;">BALLARD TOURS (#${nuevoNumConfirmacion})</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>👤 Cliente:</strong> <span style="color: #0f172a;">${nombreCliente}</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>🛬 Llegada / 🛫 Salida:</strong> <span style="color: #0f172a;">${fechaLlegadaGlobalFinal || 'N/A'} → ${fechaSalidaGlobalFinal || 'N/A'}</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>📅 Fecha del producto:</strong> <span style="color: #0f172a;">${fechaServicio}</span></p>
                    <p style="margin: 0; color: #475569;"><strong>🛍️ Producto(s) reservados:</strong> <span style="color: #0f172a;">${serviciosResumen}</span></p>
                  </div>
                  <div style="background-color: #dcfce3; padding: 25px; border-radius: 8px; text-align: center; border: 1px solid #bbf7d0;">
                    <p style="margin: 0; font-size: 14px; color: #166534; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Tu Comisión Generada (10%)</p>
                    <p style="margin: 8px 0 0 0; font-size: 36px; font-weight: 900; color: #15803d;">$${comision.toFixed(2)} USD</p>
                  </div>
                  <div style="margin-top: 25px; background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px;">
                    <p style="margin: 0; font-size: 14px; color: #b45309; font-weight: bold; text-align: center;">
                      ⚠️ La comisión se pagará el día del servicio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          `;

        try {
          await sendEmail({
            to: correoChofer,
            subject: subjectChofer,
            html: htmlChofer
          });
        } catch (errMailChofer) {
          console.error("Error enviando correo a chofer:", errMailChofer);
        }

        try {
          const docIdChofer = `${nuevoNumConfirmacion}_chofer_${currentAppliedPromo.codigo}`;
          await setDoc(doc(db, "correos", docIdChofer), {
            to: correoChofer,
            message: { subject: subjectChofer, html: htmlChofer }
          });
        } catch (errFbChofer) {
          console.error("Error guardando correo chofer en Firebase:", errFbChofer);
        }
      }

      // 👇 REGISTRO DE CUPONES USADOS 👇
      if (currentAppliedPromo && currentAppliedPromo.codigo && currentAppliedPromo.codigo !== "DESCUENTO_AGENCIA" && currentAuthUser) {
        const emailUsuario = String(currentAuthUser.email || currentAuthUser.correo || "").trim().toLowerCase();
        const codigoLimpio = String(currentAppliedPromo.codigo).trim().toUpperCase();
        const docIdCupon = `${emailUsuario}_${codigoLimpio}`;
        setDoc(doc(db, "cupones_usados", docIdCupon), {
          correo: emailUsuario,
          codigo: codigoLimpio
        })
          .then(() => console.log("✅ Código registrado como usado por:", emailUsuario))
          .catch(err => console.error("❌ Error al registrar el código como usado:", err));
      }

      // ==========================================
      // CORREO 4: PARA EL PROMOTOR (RED DE AFILIADOS - 5%)
      // ==========================================
      if (currentAppliedPromo && currentAppliedPromo.correo_promotor) {
        const correoPromotor = currentAppliedPromo.correo_promotor;
        const nombrePromotor = currentAppliedPromo.nombre_promotor || "Promotor";
        const nombreVendedor = currentAppliedPromo.NOMBRE || currentAppliedPromo.nombre || "Un vendedor de tu red";
        const comisionPromotor = currentCarritoTotal * 0.05;
        const serviciosResumen = itemsConfirmados.map(item => item.titulo).join(', ');
        const fechaServicio = itemsConfirmados[0]?.config?.fechaActividad || itemsConfirmados[0]?.config?.fechaLlegada || itemsConfirmados[0]?.config?.fechaTour || fechaLlegadaGlobalFinal || 'Fecha en sistema';
        const subjectPromotor = `[BALLARD TOURS] ¡Ingreso Pasivo! Venta #${nuevoNumConfirmacion} 📈`;
        const htmlPromotor = `
            <div style="font-family: Arial, sans-serif; background-color: #f1f5f9; padding: 30px; color: #1e293b;">
              <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
                <div style="background-color: #0369a1; padding: 25px; text-align: center; color: white;">
                  <h2 style="margin: 0; font-size: 24px;">¡Felicidades ${nombrePromotor}! 📈</h2>
                  <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">Tu red de vendedores acaba de generar ventas</p>
                </div>
                <div style="padding: 30px;">
                  <p style="font-size: 16px; color: #334155;">El vendedor <strong>${nombreVendedor}</strong> (Código: ${currentAppliedPromo.codigo || ''}) acaba de cerrar una venta en la web.</p>
                  <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>🌐 Página:</strong> <span style="color: #1e3a8a; font-weight: bold;">BALLARD TOURS (#${nuevoNumConfirmacion})</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>👤 Cliente:</strong> <span style="color: #0f172a;">${nombreCliente}</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>🛬 Llegada / 🛫 Salida:</strong> <span style="color: #0f172a;">${fechaLlegadaGlobalFinal || 'N/A'} → ${fechaSalidaGlobalFinal || 'N/A'}</span></p>
                    <p style="margin: 0 0 10px 0; color: #475569;"><strong>📅 Fecha del producto:</strong> <span style="color: #0f172a;">${fechaServicio}</span></p>
                    <p style="margin: 0; color: #475569;"><strong>🛍️ Producto(s):</strong> <span style="color: #0f172a;">${serviciosResumen}</span></p>
                  </div>
                  <div style="background-color: #e0f2fe; padding: 25px; border-radius: 8px; text-align: center; border: 1px solid #bae6fd;">
                    <p style="margin: 0; font-size: 14px; color: #0369a1; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Tu Comisión Pasiva (5%)</p>
                    <p style="margin: 8px 0 0 0; font-size: 36px; font-weight: 900; color: #0284c7;">$${comisionPromotor.toFixed(2)} USD</p>
                  </div>
                  <div style="margin-top: 25px; background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px;">
                    <p style="margin: 0; font-size: 14px; color: #b45309; font-weight: bold; text-align: center;">
                      ⚠️ La comisión se pagará el día del servicio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          `;

        try {
          await sendEmail({
            to: correoPromotor,
            subject: subjectPromotor,
            html: htmlPromotor
          });
        } catch (errMailProm) {
          console.error("Error enviando correo a promotor:", errMailProm);
        }

        try {
          const docIdPromotor = `${nuevoNumConfirmacion}_promotor_${currentAppliedPromo.codigo}`;
          await setDoc(doc(db, "correos", docIdPromotor), {
            to: correoPromotor,
            message: { subject: subjectPromotor, html: htmlPromotor }
          });
        } catch (errFbProm) {
          console.error("Error guardando correo promotor en Firebase:", errFbProm);
        }
      }

      console.log("✅ Correos enviados y registrados exitosamente.");
    } catch (error) {
      console.error("❌ Error al procesar los correos:", error);
    } finally {
      setProcesandoPago(false);
      avanzarPaso();
    }
  };



  const regresarPaso = () => {

    if (paso === 2 && servicioSeleccionado === 'tours' && reserva.tourId) {
      setReserva(prev => ({ ...prev, tourId: '' }));
    } else if (paso === 2 && reserva.tipoEspecial) {
      setReserva(prev => ({ ...prev, tipoEspecial: null }));
    } else if (paso === 3) {
      setPaso(1);
      setVerCarrito(true);
      return;
    }

    setPaso(p => p - 1);
    window.scrollTo(0, 0);
  };



  const procesarCodigo = async (codigo, userLogueado = currentUser) => {

    if (!codigo) {
      setPromoError('Ingresa un código por favor.');
      return;
    }



    if (!userLogueado) {
      setPendingPromoCode(codigo);
      setShowPromoModal(false);
      setShowAuthModal(true);
      return;
    }

    setPromoError(''); // Limpiamos errores previos



    try {

      // 👇 REGLA MEJORADA: Limpiamos espacios y mayúsculas para evitar errores
      const emailUsuario = String(userLogueado.email || userLogueado.correo || "").trim().toLowerCase();
      const codigoLimpio = String(codigo).trim().toUpperCase();
      const historialRef = collection(db, "cupones_usados");
      const qHistorial = query(historialRef, where("correo", "==", emailUsuario), where("codigo", "==", codigoLimpio));
      const historialSnap = await getDocs(qHistorial);



      if (!historialSnap.empty) {

        setPromoError('Ya has utilizado este código de descuento anteriormente.');
        setShowPromoModal(true);
        return;
      }

      // 👆 FIN DE LA NUEVA REGLA

      // 1. Apuntamos a la colección 'codigos_descuento'
      const codigosRef = collection(db, "codigos_descuento");

      // 2. Creamos la consulta buscando donde 'codigo' sea exactamente igual al escrito
      const q = query(codigosRef, where("codigo", "==", codigoLimpio));
      const querySnapshot = await getDocs(q);

      // 3. Si la búsqueda regresó vacía, es que el código no existe
      if (querySnapshot.empty) {
        setShowPromoModal(true);
        setPromoError('Código inválido o no existe.');
        return;
      }

      // 4. Si lo encontró, extraemos los datos del primer resultado
      let dataResult = null;
      querySnapshot.forEach((doc) => {
        dataResult = doc.data();
      });



      console.log("¡Código encontrado con éxito en Firebase!", dataResult);

      // 5. Aplicamos el descuento y cerramos la ventana
      setAppliedPromo(dataResult);
      setShowPromoModal(false);
      // 👇 NOTIFICACIÓN ESTILO EMIL KOWALSKI (SONNER) 👇

      toast.success(`¡Código ${codigoLimpio} Activado!`, {
        description: 'El descuento se ha aplicado automáticamente para tu próxima compra.',
        duration: 5000,
      });

    } catch (err) {
      console.error("Error al conectar con Firebase:", err);
      setPromoError('Error de conexión con Firebase. Intenta de nuevo.');
      setShowPromoModal(true);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAppliedPromo(null);
  };



  const calculoHorasCena = useMemo(() => {
    if (!cenaHoraReserva || !cenaHoraRegreso) return { error: false, diffMin: 0 };
    const [sH, sM] = cenaHoraReserva.split(':').map(Number);
    const [eH, eM] = cenaHoraRegreso.split(':').map(Number);
    let startMin = sH * 60 + sM;
    let endMin = eH * 60 + eM;
    if (endMin < startMin) endMin += 24 * 60; // Maneja si cruza la medianoche
    const diff = endMin - startMin;
    return { error: diff > 180, diffMin: diff };
  }, [cenaHoraReserva, cenaHoraRegreso]);



  const calculoHorasGolf = useMemo(() => {
    if (!golfHoraReserva || !golfHoraRegreso) return { error: false, diffMin: 0 };
    const [sH, sM] = golfHoraReserva.split(':').map(Number);
    const [eH, eM] = golfHoraRegreso.split(':').map(Number);
    let startMin = sH * 60 + sM;
    let endMin = eH * 60 + eM;
    if (endMin < startMin) endMin += 24 * 60;
    const diff = endMin - startMin;
    return { error: diff > 180, diffMin: diff };
  }, [golfHoraReserva, golfHoraRegreso]);


  const calculoHorasNightlife = useMemo(() => {
    if (!nightlifeHoraReserva || !nightlifeHoraRegreso) return { error: false, diffMin: 0 };
    const [sH, sM] = nightlifeHoraReserva.split(':').map(Number);
    const [eH, eM] = nightlifeHoraRegreso.split(':').map(Number);
    let startMin = sH * 60 + sM;
    let endMin = eH * 60 + eM;
    if (endMin < startMin) endMin += 24 * 60;
    const diff = endMin - startMin;
    return { error: diff > 240, diffMin: diff }; // 4 horas máximo
  }, [nightlifeHoraReserva, nightlifeHoraRegreso]);



  const seleccionarTourDesdeInicio = (tourId) => {
    const tour = tours.find(t => t.id === tourId);

    // Si el tour tiene un enlace SEO (slug), lo mandamos a su landing page
    if (tour && tour.slug) {
      navigate(`/tours/${tour.slug}`);
      window.scrollTo(0, 0);
    } else {

      // Sistema de respaldo: si no tiene slug, abre el formulario normal
      setServicioSeleccionado('tours');
      setReserva(prev => ({ ...prev, tourId, pasajeros: Math.max(prev.pasajeros, tour.minPax), shoppingStop: false }));
      setImagenTourDestacada(tour?.imagenUrl);
      setPaso(2);
      window.scrollTo(0, 0);
    }
  };



  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'login') {
      // --- INICIO DE SESIÓN CON FIREBASE ---
      const usuariosRef = collection(db, "Usuarios");
      const q = query(usuariosRef,
        where("correo", "==", authForm.email),
        where("contrasena", "==", authForm.password)
      );
      const querySnapshot = await getDocs(q);

      let user = null;

      if (!querySnapshot.empty) {
        querySnapshot.forEach((doc) => {
          user = doc.data();
        });
      } else {
        setAuthError('Usuario no encontrado o correo incorrecto');
        return;
      }

      if (user) {
        // Guardamos los datos del usuario incluyendo si tiene descuento de agencia
        const userData = {
          email: user.correo,
          nombre: user.nombre,
          role: user.descuento_agencia ? 'agency' : 'client',
          descuento: user.descuento_agencia || 0

        };


        setCurrentUser(userData);
        setShowAuthModal(false);
        setDatosCliente(prev => ({ ...prev, clienteNombre: user.nombre.split(' ')[0], clienteEmail: user.correo }));
        setAuthForm({ nombre: '', email: '', password: '' });

        // Si es una agencia con descuento, aplicamos el 20% automáticamente a toda la página
        if (user.descuento_agencia) {
          setAppliedPromo({
            codigo: "DESCUENTO_AGENCIA",
            porcentaje_descuento: user.descuento_agencia
          });

        } else if (pendingPromoCode) {
          procesarCodigo(pendingPromoCode, userData);
          setPendingPromoCode('');
        }
      }
    } else {
      // --- REGISTRO CON FIREBASE ---
      const usuariosRef = collection(db, "Usuarios");
      const q = query(usuariosRef, where("correo", "==", authForm.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setAuthError('Este correo ya está registrado');
        return;
      }

      // Guardamos en la base de datos con ID personalizado (ej. ismaelalvarez28052026)
      const fechaActual = new Date();
      const dia = String(fechaActual.getDate()).padStart(2, '0');
      const mes = String(fechaActual.getMonth() + 1).padStart(2, '0');
      const anio = fechaActual.getFullYear();
      const nombreLimpio = authForm.nombre.replace(/\s+/g, '').toLowerCase(); // Quita espacios y pone minúsculas
      const docIdUsuario = `${nombreLimpio}${dia}${mes}${anio}`;

      await setDoc(doc(db, "Usuarios", docIdUsuario), {
        nombre: authForm.nombre,
        correo: authForm.email,
        contrasena: authForm.password
      });

      // Iniciar sesión automáticamente después de registrarse
      const newUser = { email: authForm.email, nombre: authForm.nombre, role: 'client' };
      setCurrentUser(newUser);
      setShowAuthModal(false);
      setDatosCliente(prev => ({ ...prev, clienteNombre: authForm.nombre.split(' ')[0], clienteEmail: authForm.email }));
      setAuthForm({ nombre: '', email: '', password: '' });

      if (pendingPromoCode) {
        procesarCodigo(pendingPromoCode, newUser);
        setPendingPromoCode('');
      }
    }
  };
  // 💬 WIDGET: WhatsApp Inteligente CRO
  const WhatsAppButton = () => {
    // Reemplaza este número con el tuyo. IMPORTANTE: Debe llevar el código de país, ej. 52 para México, sin el símbolo +
    const numeroWhatsApp = "526121943286";
    const mensajePredefinido = "Hi Ballard Tours! I'm interested in booking private transportation/tours in Los Cabos. Can you help me?";
    const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensajePredefinido)}`;

    return (

      <a

        href={linkWhatsApp}

        target="_blank"

        rel="noopener noreferrer"

        className="fixed bottom-6 right-6 z-[100] bg-green-500 hover:bg-green-400 text-white p-4 rounded-full shadow-[0_10px_25px_-5px_rgba(34,197,94,0.5)] transition-all hover:scale-110 hover:-translate-y-1 group flex items-center justify-center animate-fade-in"

        aria-label="Contact us on WhatsApp"

      >

        {/* Ícono de WhatsApp en SVG para no depender de librerías externas */}

        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="text-white">

          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>

        </svg>

        {/* Tooltip invisible que aparece al pasar el mouse */}

        <span className="absolute right-full mr-4 bg-gray-900 text-white text-xs font-bold px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl">

          Need help? Chat with us!

        </span>

      </a>

    );

  };

  const Header = () => (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setPaso(1); navigate('/'); limpiarFormularioActivo(); window.scrollTo(0, 0); }}>
          <div className="w-16 h-16 flex items-center justify-center overflow-hidden">
            <img
              src={`${process.env.PUBLIC_URL}/LOGO-BALLARD-SIN-FONDO.png`}
              alt="Ballard Tours Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-2xl font-black text-blue-900 leading-none tracking-tight">BALLARD</h1>
            <p className="text-xs font-bold text-gray-500 leading-none tracking-widest mt-1">TOURS</p>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          {/* NAVEGACIÓN PRINCIPAL */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-600">

            <Link
              to="/"
              onClick={() => {
                setPaso(1);
                limpiarFormularioActivo();
                window.scrollTo(0, 0);
              }}
              className="hover:text-blue-900 transition-colors cursor-pointer"
            >
              Inicio
            </Link>

            <Link
              to="/transportation"
              onClick={() => window.scrollTo(0, 0)}
              className="hover:text-blue-900 transition-colors cursor-pointer"
            >
              Tarifas y Zonas
            </Link>

            <Link
              to="/flotas"
              onClick={() => window.scrollTo(0, 0)}
              className="hover:text-blue-900 transition-colors cursor-pointer"
            >
              {lang === 'es' ? 'Flotas' : 'Fleet'}
            </Link>

            <Link
              to="/"
              onClick={() => {
                limpiarFormularioActivo();
                setServicioSeleccionado('tours');
                setPaso(2);
                window.scrollTo(0, 0);
              }}
              className="hover:text-blue-900 transition-colors cursor-pointer"
            >
              Experiencias
            </Link>

          </nav>

          {currentUser ? (
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
              <User size={16} className="text-blue-900" />
              <span className="text-sm font-bold text-gray-700 hidden sm:inline">{currentUser.nombre.split(' ')[0]}</span>
              {currentUser.role === 'agency' && <span className="bg-blue-900 text-white text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider">{t.auth.agency_badge}</span>}
              <button onClick={handleLogout} className="ml-1 text-gray-400 hover:text-red-500 transition-colors" title={t.auth.logout}><LogOut size={16} /></button>
            </div>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="flex items-center gap-2 bg-blue-900 text-white hover:bg-blue-800 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors shadow-sm">
              <LogIn size={16} /> <span className="hidden sm:inline">{t.auth?.login_btn || 'Entrar'}</span>
            </button>
          )}

          <button
            onClick={() => setVerCarrito(true)}
            className="relative p-2 text-gray-700 hover:text-blue-900 transition-colors ml-2"
          >
            <ShoppingCart size={24} />
            {carrito.length > 0 && (
              <span className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                {carrito.length}
              </span>
            )}
          </button>

          <button onClick={() => setLang(l => l === 'es' ? 'en' : 'es')} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-sm font-bold text-gray-700 transition-colors shadow-sm border border-gray-200">
            <Globe size={16} className="text-blue-900" /> <span className="hidden sm:inline">{lang === 'es' ? '🇺🇸 EN' : '🇲🇽 ES'}</span>
          </button>
        </div>
      </div>
    </header>
  );

  const DrawerCombo = () => {
    if (!verCarrito) return null;

    const specialTransfers = [
      { id: 'cenas', title: { es: 'Cenas y Restaurantes', en: 'Dinner Transfers' }, price: '120', img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=500' },
      { id: 'nightlife', title: { es: 'Nightlife', en: 'Nightlife' }, price: '200', img: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=500' },
      { id: 'hotel', title: { es: 'Hotel a Hotel', en: 'Hotel to Hotel' }, price: '50', img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=500' },
      { id: 'golf', title: { es: 'Campos de Golf', en: 'Golf Transfers' }, price: '60', img: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=500' }
    ];

    const scrollUpsell = (dir) => {
      if (upsellScrollRef.current) {
        upsellScrollRef.current.scrollBy({ left: dir * 220, behavior: 'smooth' });
      }
    };

    const getItemIcon = (item) => {
      if (item.tipoEspecial) return <Car size={18} className="text-blue-700" />;
      if (item.servicio === 'tours') return <Palmtree size={18} className="text-emerald-700" />;
      return <PlaneLanding size={18} className="text-blue-900" />;
    };

    return (
      <Drawer.Root open={verCarrito} onOpenChange={setVerCarrito} direction={isDesktop ? 'right' : 'bottom'}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100]" />
          <Drawer.Content
            className={
              isDesktop
                ? 'bg-white flex flex-col fixed top-0 right-0 bottom-0 z-[101] w-full max-w-[460px] lg:max-w-[500px] h-full rounded-l-3xl shadow-2xl outline-none overflow-hidden border-l border-gray-100'
                : 'bg-white flex flex-col rounded-t-[1.75rem] mt-16 h-[88dvh] fixed bottom-0 left-0 right-0 z-[101] w-full max-w-lg mx-auto shadow-2xl outline-none overflow-hidden'
            }
          >
            {/* Manija de arrastre solo en móvil */}
            {!isDesktop && (
              <div className="pt-3 pb-1 bg-white rounded-t-[1.75rem] flex justify-center shrink-0">
                <div className="w-11 h-1.5 bg-gray-300 rounded-full" />
              </div>
            )}

            {/* Header del carrito */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-900">
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-none">
                      {t.cart.title}
                    </h2>
                    {carrito.length > 0 && (
                      <span className="text-[11px] font-bold bg-blue-900 text-white px-2 py-0.5 rounded-full">
                        {carrito.length} {carrito.length === 1 ? (lang === 'es' ? 'servicio' : 'item') : (lang === 'es' ? 'servicios' : 'items')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {carrito.length > 1 && (
                  <button
                    onClick={() => {
                      setCarrito([]);
                      if (paso > 2) setPaso(1);
                    }}
                    className="text-xs font-semibold text-gray-400 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    {lang === 'es' ? 'Vaciar' : 'Clear'}
                  </button>
                )}
                <button
                  onClick={() => setVerCarrito(false)}
                  aria-label={lang === 'es' ? 'Cerrar carrito' : 'Close cart'}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Cuerpo scrollable */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-6 py-5 bg-gray-50/70 custom-scrollbar">
              {carrito.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <ShoppingCart size={36} className="text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-semibold max-w-[240px]">{t.cart.empty}</p>
                  <button
                    onClick={() => setVerCarrito(false)}
                    className="mt-6 px-6 py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 shadow-md transition-all active:scale-95"
                  >
                    {t.cart.build}
                  </button>
                </div>
              ) : (
                <>
                  {/* 🛒 LISTA DE SERVICIOS EN EL COMBO */}
                  <div className="space-y-3">
                    {carrito.map((item) => {
                      const hasDiscount = item.precioBase && item.precioBase > item.precio;
                      const fechaLabel = item.config?.fechaLlegada
                        ? (item.config?.fechaSalida ? `${item.config.fechaLlegada} → ${item.config.fechaSalida}` : item.config.fechaLlegada)
                        : null;
                      const paxCount = !item.tipoEspecial && item.config?.pasajeros ? item.config.pasajeros : null;

                      return (
                        <div
                          key={item.id}
                          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200/80 hover:border-blue-200 transition-colors relative overflow-hidden"
                        >
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-900" />
                          <div className="flex items-start gap-3 pl-1">
                            <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                              {getItemIcon(item)}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-gray-900 text-sm sm:text-base leading-snug">
                                  {item.titulo}
                                </h4>
                                <button
                                  onClick={() => eliminarDelCombo(item.id)}
                                  aria-label={t.cart.remove}
                                  title={t.cart.remove}
                                  className="p-1.5 -mt-1 -mr-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>

                              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.subtitulo}</p>

                              {/* Metadatos útiles (fecha / pasajeros) */}
                              {(fechaLabel || paxCount) && (
                                <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-gray-600">
                                  {fechaLabel && (
                                    <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md font-medium">
                                      <Calendar size={11} className="text-blue-800" />
                                      {fechaLabel}
                                    </span>
                                  )}
                                  {paxCount && (
                                    <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md font-medium">
                                      <Users size={11} className="text-blue-800" />
                                      {paxCount} pax
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* Extras seleccionados */}
                              {(item.config?.carSeat > 0 || item.config?.babySeat > 0 || item.config?.boosterSeat > 0 || item.config?.shoppingStop || item.config?.paradaCompras || item.config?.rosas || item.config?.vino || item.config?.vinoEspumoso) && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {item.config?.carSeat > 0 && <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">+ {item.config.carSeat}x Car Seat</span>}
                                  {item.config?.babySeat > 0 && <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">+ {item.config.babySeat}x Baby Seat</span>}
                                  {item.config?.boosterSeat > 0 && <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">+ {item.config.boosterSeat}x Booster Seat</span>}
                                  {(item.config?.shoppingStop || item.config?.paradaCompras) && <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">+ Shopping Stop (+$30)</span>}
                                  {item.config?.rosas && <span className="text-[10px] font-bold text-pink-700 bg-pink-50 border border-pink-200 px-2 py-0.5 rounded-full">+ 🌹 Rosas</span>}
                                  {item.config?.vino && <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">+ 🍷 Vino</span>}
                                  {item.config?.vinoEspumoso && <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">+ 🥂 Vino Espumoso</span>}
                                </div>
                              )}

                              {/* Precio del servicio */}
                              <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-baseline justify-between">
                                <span className="text-[11px] font-medium text-gray-400">
                                  {lang === 'es' ? 'Subtotal servicio' : 'Item subtotal'}
                                </span>
                                <div className="flex items-baseline gap-2">
                                  {hasDiscount && (
                                    <span className="text-xs text-gray-400 line-through">
                                      ${Number(item.precioBase).toFixed(2)}
                                    </span>
                                  )}
                                  <span className="font-extrabold text-base text-blue-900">
                                    ${Number(item.precio).toFixed(2)} <span className="text-[10px] font-semibold text-gray-400">USD</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* ✨ SECCIÓN COMPACTA DE CROSS-SELLING CON TABS (TOURS / TRANSPORTE ESPECIAL) */}
                  <div className="mt-6 pt-5 border-t border-gray-200/80">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h4 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
                        <Palmtree className="text-blue-600" size={16} />
                        {lang === 'es' ? 'Completa tu experiencia' : 'Enhance your trip'}
                      </h4>

                      {/* Botones de scroll en PC */}
                      <div className="hidden sm:flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => scrollUpsell(-1)}
                          aria-label="Scroll left"
                          className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                          <ChevronLeft size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollUpsell(1)}
                          aria-label="Scroll right"
                          className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Selector de pestaña Tours / Transporte Especial */}
                    <div className="grid grid-cols-2 p-1 bg-gray-200/70 rounded-xl mb-3">
                      <button
                        type="button"
                        onClick={() => {
                          setUpsellTab('tours');
                          if (upsellScrollRef.current) upsellScrollRef.current.scrollLeft = 0;
                        }}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          upsellTab === 'tours'
                            ? 'bg-white text-blue-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Palmtree size={13} />
                        {lang === 'es' ? 'Tours' : 'Tours'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUpsellTab('special');
                          if (upsellScrollRef.current) upsellScrollRef.current.scrollLeft = 0;
                        }}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          upsellTab === 'special'
                            ? 'bg-white text-blue-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Car size={13} />
                        {lang === 'es' ? 'Transporte Especial' : 'Special Transfers'}
                      </button>
                    </div>

                    {/* Carrusel horizontal limpio */}
                    <div
                      ref={upsellScrollRef}
                      className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-5 sm:-mx-6 px-5 sm:px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
                      onWheel={(e) => {
                        if (e.deltaY !== 0) {
                          e.currentTarget.scrollLeft += e.deltaY;
                        }
                      }}
                    >
                      {upsellTab === 'tours'
                        ? tours.filter(tr => tr.activo).map((tr) => (
                            <div
                              key={tr.id}
                              onClick={() => {
                                setVerCarrito(false);
                                setServicioSeleccionado('tours');
                                setSubCategoria('');
                                setReserva(prev => ({
                                  ...prev,
                                  tourId: tr.id,
                                  pasajeros: Math.max(prev.pasajeros || 1, tr.minPax),
                                  shoppingStop: false
                                }));
                                setImagenTourDestacada(tr.imagenUrl || tr.imageUrl);
                                setPaso(2);
                                window.scrollTo(0, 0);
                              }}
                              className="snap-start shrink-0 w-[160px] sm:w-[172px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer group hover:border-blue-400 hover:shadow-md transition-all"
                            >
                              <div className="h-24 relative overflow-hidden">
                                <img
                                  src={tr.imagenUrl || tr.imageUrl}
                                  alt={tr.nombre[lang]}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/20 to-transparent flex items-end p-2.5">
                                  <span className="text-white text-xs font-bold leading-tight line-clamp-2 drop-shadow-md">
                                    {tr.nombre[lang]}
                                  </span>
                                </div>
                              </div>
                              <div className="px-3 py-2.5 flex justify-between items-center bg-white group-hover:bg-blue-50/70 transition-colors">
                                <span className="text-[11px] font-extrabold text-blue-900 flex items-center gap-1 uppercase tracking-wide">
                                  <Plus size={12} strokeWidth={3} /> {lang === 'es' ? 'Añadir' : 'Add'}
                                </span>
                                <span className="text-xs font-black text-gray-900">${tr.precioPx}</span>
                              </div>
                            </div>
                          ))
                        : specialTransfers.map((sp) => (
                            <div
                              key={sp.id}
                              onClick={() => {
                                setVerCarrito(false);
                                setServicioSeleccionado('tours');
                                setSubCategoria('especiales');
                                setVistaEspecial(sp.id);
                                setPaso(2);
                                window.scrollTo(0, 0);
                              }}
                              className="snap-start shrink-0 w-[160px] sm:w-[172px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer group hover:border-blue-400 hover:shadow-md transition-all"
                            >
                              <div className="h-24 relative overflow-hidden">
                                <img
                                  src={sp.img}
                                  alt={sp.title[lang]}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/20 to-transparent flex items-end p-2.5">
                                  <span className="text-white text-xs font-bold leading-tight line-clamp-2 drop-shadow-md">
                                    {sp.title[lang]}
                                  </span>
                                </div>
                              </div>
                              <div className="px-3 py-2.5 flex justify-between items-center bg-white group-hover:bg-blue-50/70 transition-colors">
                                <span className="text-[11px] font-extrabold text-blue-900 flex items-center gap-1 uppercase tracking-wide">
                                  <Plus size={12} strokeWidth={3} /> {lang === 'es' ? 'Añadir' : 'Add'}
                                </span>
                                <span className="text-xs font-black text-gray-900">${sp.price}+</span>
                              </div>
                            </div>
                          ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer fijo con resumen y botones */}
            {carrito.length > 0 && (
              <div className="border-t border-gray-200/80 px-5 sm:px-6 py-4 bg-white shadow-[0_-8px_20px_-6px_rgba(0,0,0,0.06)] shrink-0">
                {carritoDescuento > 0 && (
                  <div className="space-y-1 mb-3 pb-3 border-b border-gray-100 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span className="font-semibold">${carritoSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>{discountLabel || (lang === 'es' ? 'Descuento' : 'Discount')}</span>
                      <span>-${carritoDescuento.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center mb-3.5">
                  <div>
                    <p className="text-sm font-bold text-gray-700">{t.cart.total}</p>
                    <p className="text-[11px] text-gray-400">
                      {lang === 'es' ? 'USD · Impuestos incluidos' : 'USD · Taxes included'}
                    </p>
                  </div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                    ${carritoTotal.toFixed(2)}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={procederAlPago}
                    className="w-full py-3.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                  >
                    {t.cart.checkout} <ChevronRight size={20} />
                  </button>
                  <button
                    onClick={() => setVerCarrito(false)}
                    className="w-full py-2.5 text-xs font-bold text-gray-600 hover:text-blue-900 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    {t.cart.continue_shopping}
                  </button>
                </div>
              </div>
            )}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  };

  const Stepper = () => {
    return (
      <div className="py-8 max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 w-full h-0.5 bg-gray-200 -z-10"></div>
          <div className="absolute left-0 top-1/2 h-0.5 bg-blue-900 transition-all duration-500 -z-10" style={{ width: `${((paso > 4 ? 4 : paso) - 1) * 33.33}%` }}></div>
          {t.steps.map((lbl, idx) => {
            const isCompleted = paso > idx + 1;
            const isCurrent = paso === idx + 1;
            return (
              <div key={idx} className="flex flex-col items-center bg-gray-50 px-2 transition-all">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors duration-300 ${isCompleted ? 'bg-blue-900 border-blue-900 text-white' : isCurrent ? 'bg-white border-blue-900 text-blue-900 scale-110' : 'bg-white border-gray-300 text-gray-400'}`}>
                  {isCompleted ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                </div>
                <span className={`text-xs mt-2 font-bold ${isCurrent ? 'text-blue-900' : 'text-gray-400'}`}>{lbl}</span>
              </div>
            )
          })}
        </div>
      </div>
    );
  };

  const ResumenFlotante = ({ conBoton = true, onContinue = avanzarPaso, disabledBtn = false, btnText = t.step2.continue }) => {
    const hasExtras = reserva.carSeat > 0 || reserva.babySeat > 0 || reserva.boosterSeat > 0;

    if (reserva.tipoEspecial) {
      let titleEspecial = "";
      let detailsBlock = null;

      if (reserva.tipoEspecial === 'cena') {
        titleEspecial = "Traslado Privado (Cena)";
        detailsBlock = (
          <>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Restaurante:</span>
              <span className="text-right font-bold text-white max-w-[60%]">{reserva.cenaRestaurante}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Origen:</span>
              <span className="text-right font-bold text-white max-w-[60%] text-balance">{reserva.cenaOrigen?.split('|')[0]}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Horarios:</span>
              <span className="text-right font-bold text-white max-w-[60%] text-balance text-xs">
                Hotel: {reserva.cenaHora} <br />
                Reserva: {reserva.cenaHoraReserva} <br />
                Regreso: {reserva.cenaHoraRegreso}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Pasajeros:</span>
              <span className="text-right font-bold text-white">{reserva.cenaPax}</span>
            </div>
            {(reserva.rosas || reserva.vino || reserva.vinoEspumoso) && (
              <div className="flex justify-between border-b border-gray-800 pb-2">
                <span className="font-semibold text-gray-400">Extras Cenas:</span>
                <span className="text-right font-bold text-green-400 text-xs">
                  {reserva.rosas && <span className="block">Rosas (+$50)</span>}
                  {reserva.vino && <span className="block">Vino (+$70)</span>}
                  {reserva.vinoEspumoso && <span className="block">Espumoso (+$70)</span>}
                </span>
              </div>
            )}
          </>
        );
      } else if (reserva.tipoEspecial === 'hotel-hotel') {
        titleEspecial = "Traslado Hotel a Hotel";
        detailsBlock = (
          <>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Ruta:</span>
              <span className="text-right font-bold text-white text-xs text-balance max-w-[60%]">{reserva.hhOrigen?.split('|')[0]} <br />→ {reserva.hhDestino === 'sjc' ? 'San José del Cabo' : reserva.hhDestino === 'csl' ? 'Cabo San Lucas' : 'Corredor'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Pasajeros:</span>
              <span className="text-right font-bold text-white">{reserva.hhPax}</span>
            </div>
          </>
        );
      } else if (reserva.tipoEspecial === 'golf') {
        titleEspecial = "Traslado Golf";
        detailsBlock = (
          <>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Campo:</span>
              <span className="text-right font-bold text-white max-w-[60%]">{reserva.golfNombre}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Origen:</span>
              <span className="text-right font-bold text-white max-w-[60%] text-balance">{reserva.golfOrigen?.split('|')[0]}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Horarios:</span>
              <span className="text-right font-bold text-white max-w-[60%] text-balance text-xs">
                Hotel: {reserva.golfHora} <br />
                Tee Time: {reserva.golfHoraReserva} <br />
                Regreso: {reserva.golfHoraRegreso}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Pasajeros:</span>
              <span className="text-right font-bold text-white">{reserva.golfPax}</span>
            </div>
          </>
        );
      } else if (reserva.tipoEspecial === 'nightlife') {
        titleEspecial = "Traslado Nightlife";
        detailsBlock = (
          <>
            <div className="flex justify-between border-b border-gray-800 pb-2">
              <span className="font-semibold text-gray-400">Lugar:</span>
              <span className="text-right font-bold text-white max-w-[60%]">{reserva.nightlifeLugarNombre}</span>
            </div>
            <div className="flex justify-between border-b border-gray-800 pb-2">

              <span className="font-semibold text-gray-400">Origen:</span>

              <span className="text-right font-bold text-white max-w-[60%] text-balance">{reserva.nightlifeOrigen?.split('|')[0]}</span>

            </div>

            <div className="flex justify-between border-b border-gray-800 pb-2">

              <span className="font-semibold text-gray-400">Horarios:</span>

              <span className="text-right font-bold text-white max-w-[60%] text-balance text-xs">

                Hotel: {reserva.nightlifeHora} <br />

                Llegada: {reserva.nightlifeHoraReserva} <br />

                Regreso: {reserva.nightlifeHoraRegreso}

              </span>

            </div>

            <div className="flex justify-between border-b border-gray-800 pb-2">

              <span className="font-semibold text-gray-400">Pasajeros:</span>

              <span className="text-right font-bold text-white">{reserva.nightlifePax}</span>

            </div>

          </>

        );

      }



      return (

        // Añadimos un mb-24 en móvil para que el contenido no quede oculto detrás de la barra flotante

        <div className="w-full lg:w-96 flex-shrink-0 animate-fade-in mb-24 lg:mb-0">

          <div className="bg-gray-900 rounded-2xl shadow-xl p-6 text-white lg:sticky lg:top-28 border border-gray-700">

            <h3 className="text-xl font-bold mb-6 border-b border-gray-700 pb-4">Resumen de Cotización</h3>



            <div className="space-y-4 text-sm mb-6 text-gray-300">

              <div className="flex justify-between border-b border-gray-800 pb-2">

                <span className="font-semibold text-gray-400">Servicio:</span>

                <span className="text-right font-bold text-white">{titleEspecial || t.services[servicioSeleccionado]}</span>

              </div>

              {detailsBlock}

              {reserva.fechaLlegada && (

                <div className="flex justify-between border-b border-gray-800 pb-2">

                  <span className="font-semibold text-gray-400">Fecha:</span>

                  <span className="text-right font-bold text-white">{reserva.fechaLlegada}</span>

                </div>

              )}

            </div>



            <div className="mt-6 pt-4 border-t border-gray-800">

              <p className="text-sm text-gray-400 mb-1">{paso === 4 ? t.step4.total_pay : t.step2.total}</p>

              <p className="text-4xl font-black text-white">${detallesPrecio.total?.toFixed(2)}</p>

              <p className="text-xs text-gray-400 mt-1 flex items-center">

                <CheckCircle size={14} className="mr-1" /> Impuestos incluidos

              </p>

            </div>

          </div>



          {/* 👇 MAGIA UX: BARRA FLOTANTE NATIVA PARA CELULARES 👇 */}

          {conBoton && (

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-gray-200 shadow-[0_-20px_40px_rgba(0,0,0,0.08)] z-50 lg:static lg:bg-transparent lg:border-none lg:p-0 lg:shadow-none lg:mt-6">

              <div className="flex gap-3 max-w-7xl mx-auto">

                <button

                  onClick={regresarPaso}

                  // active:scale-95 da esa sensación de "botón físico" al tocar la pantalla

                  className="px-5 py-4 bg-gray-100 lg:bg-gray-800 text-gray-700 lg:text-white rounded-xl hover:bg-gray-200 lg:hover:bg-gray-700 transition flex items-center font-bold gap-1 active:scale-95"

                >

                  <ChevronLeft size={20} /> <span className="hidden sm:inline">{t.step2.back}</span>

                </button>

                <button

                  disabled={disabledBtn}

                  onClick={onContinue}

                  className={`flex-1 py-4 rounded-xl font-bold flex justify-center items-center transition-all ${disabledBtn ? 'bg-gray-300 lg:bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-900 hover:bg-blue-800 text-white shadow-lg shadow-blue-900/30'}`}

                >

                  <div className="flex items-center justify-between w-full px-4">

                    <span>{btnText}</span>

                    <span className="flex items-center bg-white/20 px-2 py-1 rounded-lg text-sm">

                      ${detallesPrecio.total?.toFixed(2)} {paso === 2 ? <Plus size={16} className="ml-1" /> : <ChevronRight size={16} className="ml-1" />}

                    </span>

                  </div>

                </button>

              </div>

            </div>

          )}

        </div>

      );

    }



    return (

      <div className="w-full lg:w-96 flex-shrink-0 animate-fade-in">

        <div className="bg-gray-900 rounded-2xl shadow-xl p-6 text-white sticky top-28 border border-gray-700">

          <h3 className="text-xl font-bold mb-6 border-b border-gray-700 pb-4">{t.step2.summary}</h3>



          <div className="space-y-4 text-sm mb-6 text-gray-300">

            <div className="flex justify-between border-b border-gray-800 pb-2"><span className="font-semibold text-white uppercase">{t.services[servicioSeleccionado]}</span></div>



            {reserva.hotelId && servicioSeleccionado !== 'tours' && (

              <>

                <div className="flex justify-between"><span>{t.step4.destination}:</span> <span className="font-semibold text-white text-right max-w-[60%]">{hoteles.find(h => h.id === parseInt(reserva.hotelId) || h.nombre === reserva.hotelId)?.nombre || reserva.hotelId}</span></div>

                <div className="flex justify-between"><span>{t.summary.zone}</span> <span className="font-semibold text-blue-300 text-right">{zonas.find(z => z.id === reserva.zonaId || z.id === parseInt(reserva.zonaId))?.nombre}</span></div>

                <div className="flex justify-between"><span>{t.summary.vehicle}</span> <span className="font-semibold text-white capitalize">{VEHICULOS.find(v => v.id === reserva.vehiculo)?.nombre}</span></div>

              </>

            )}



            {servicioSeleccionado === 'tours' && reserva.tourId && (

              <div className="flex justify-between"><span>Tour:</span> <span className="font-semibold text-white text-right max-w-[60%]">{tours.find(tr => tr.id === reserva.tourId)?.nombre[lang]}</span></div>

            )}



            <div className="flex justify-between"><span>{t.step2.pax}:</span> <span className="font-semibold text-white">{reserva.pasajeros}</span></div>



            {(hasExtras || reserva.shoppingStop) && (

              <div className="pt-2 border-t border-gray-800 space-y-2 mt-2">

                {reserva.carSeat > 0 && <div className="flex justify-between text-gray-400"><span>- {t.step2.car_seat}:</span> <span className="text-white">{reserva.carSeat} ({t.step2.free})</span></div>}

                {reserva.babySeat > 0 && <div className="flex justify-between text-gray-400"><span>- {t.step2.baby_seat}:</span> <span className="text-white">{reserva.babySeat} ({t.step2.free})</span></div>}

                {reserva.boosterSeat > 0 && <div className="flex justify-between text-gray-400"><span>- {t.step2.booster_seat}:</span> <span className="text-white">{reserva.boosterSeat} ({t.step2.free})</span></div>}

                {reserva.shoppingStop && <div className="flex justify-between text-blue-300 font-medium"><span>{t.summary.shopping}</span> <span>+$30 USD</span></div>}

              </div>

            )}



            {paso === 4 && (

              <div className="pt-2 border-t border-gray-800 mt-2">

                <div className="flex justify-between text-green-400 font-bold"><span>{t.summary.payment}</span> <span>{datosCliente.paymentMethod === 'paypal' ? 'PayPal' : t.step4.cash}</span></div>

              </div>

            )}

          </div>



          <div className="border-t border-gray-700 pt-6 mb-8">

            <p className="text-gray-400 text-xs mb-1">{paso === 4 ? t.step4.total_pay : t.step2.total}</p>

            {(currentUser?.role === 'agency' || appliedPromo) && (

              <p className="text-sm text-green-400 mb-1 line-through">${detallesPrecio.precioBase?.toFixed(2)}</p>

            )}

            <p className="text-4xl font-bold text-white">${detallesPrecio.total.toFixed(2)}</p>

            {(currentUser?.role === 'agency' || appliedPromo) && (

              <p className="text-xs text-green-400 font-bold mt-2 flex items-center gap-1">

                <CheckCircle size={14} /> {discountLabel} aplicado

              </p>

            )}

            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><CheckCircle size={14} /> {t.step2.includes_tax}</p>

          </div>



          {conBoton && (

            <div className="flex gap-3 mt-6">

              <button onClick={regresarPaso} className="px-5 py-4 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition flex items-center font-bold gap-1"><ChevronLeft size={20} /> <span className="hidden sm:inline">{t.step2.back}</span></button>

              <button onClick={onContinue} disabled={disabledBtn} className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center transition-all ${!disabledBtn ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}>

                {btnText} {paso === 2 ? <Plus size={20} className="ml-1" /> : <ChevronRight size={20} className="ml-1" />}

              </button>

            </div>

          )}

        </div>

      </div>

    );

  };



  const renderPaso1 = () => {

    const hotelesFiltrados = hoteles.filter(h => h.nombre.toLowerCase().includes(busquedaHotel.toLowerCase()));

    const zonasVisibles = zonas.filter(zona => hotelesFiltrados.some(h => h.zona === zona.id));

    const toursActivos = tours.filter(tr => tr.activo);



    return (

      <div className="animate-fade-in w-full">



        {/* 🔥 1. INYECCIÓN DE SCHEMA FAQ PARA GOOGLE RICH SNIPPETS 🔥 */}
        <Helmet>
          <script type="application/ld+json">
            {`
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "How much is transportation from SJD Airport to Cabo San Lucas?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Prices for a private SJD airport transfer to Cabo San Lucas typically range between $80 and $120 USD depending on the exact resort zone and vehicle type (Luxury SUV or Sprinter Van)."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Is Uber available at the Los Cabos Airport?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "While Uber operates in the city, they are legally restricted from picking up passengers directly inside the SJD Airport terminals. Booking private transportation in Cabo guarantees a driver will be waiting for you right outside the arrivals gate."
                    }
                  }
                ]
              }
            `}
          </script>
        </Helmet>



        {/* 🔥 2. HERO SECTION CON VIDEO DE FONDO Y WIDGET 🔥 */}
        <div className="relative bg-gray-900 pb-32 pt-24 px-4 text-center overflow-hidden">
          <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-80 z-0">
            <source src={`${process.env.PUBLIC_URL}/private-luxury-transfers-cabo-san-lucas.mp4`} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/40 to-gray-900/80 z-10"></div>

          <div className="relative z-20 max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight drop-shadow-lg">
              {lang === 'es' ? 'Transporte Privado y Shuttles en Los Cabos' : 'Cabo Airport Shuttle, Taxi & Private Transportation'}

            </h1>
            <HeroReviewsBadge lang={lang} />
            <p className="text-gray-200 text-lg md:text-xl font-medium max-w-2xl mx-auto drop-shadow-md">
              {lang === 'es' ? 'Reserva tu traslado seguro, sin filas y puerta a puerta en el Aeropuerto SJD.' : 'Book reliable, skip-the-line, door-to-door SJD airport transportation.'}
            </p>
          </div>
        </div>

        {/* 🚀 WIDGET DE RESERVA 🚀 */}
        <div className="relative z-30 max-w-4xl mx-auto px-4 -mt-24 mb-16">
          <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-6 md:p-8 border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-4 mb-6 gap-6">
              <div className="flex flex-col gap-3">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <MapPin className="text-blue-900" size={24} /> {lang === 'es' ? 'Detalles de tu Reserva' : 'Booking Details'}
                </h3>
                <img src={`${process.env.PUBLIC_URL}/pago-tarjetas.png`} alt="Métodos de Pago Aceptados" className="h-6 md:h-8 object-contain object-left" />
              </div>
              
              <div className="border border-gray-200 rounded-[1.5rem] p-4 flex items-center gap-4 bg-white w-full md:w-auto shadow-sm self-stretch md:self-auto">
                <div className="flex-1 md:flex-none">
                  <h4 className="text-blue-900 font-black text-[15px] md:text-base leading-tight mb-1">
                    {lang === 'es' ? (
                      <>¿Necesitas ayuda con<br />tu reserva?</>
                    ) : (
                      <>Need help with<br />your booking?</>
                    )}
                  </h4>
                  <p className="text-gray-500 text-xs md:text-sm">{lang === 'es' ? 'Envía SMS al' : 'Send SMS to'}</p>
                  <a 
                    href="sms:+526121943286" 
                    onClick={(e) => {
                      e.preventDefault();
                      navigator.clipboard.writeText('+526121943286');
                      toast.success(lang === 'es' ? 'Número copiado al portapapeles' : 'Number copied to clipboard');
                    }}
                    title={lang === 'es' ? 'Haz clic para copiar el número' : 'Click to copy number'}
                    className="text-blue-600 font-bold text-sm md:text-base hover:underline cursor-pointer transition-colors hover:text-blue-800 inline-block"
                  >
                    +52 612 194 3286
                  </a>
                </div>
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://wa.me/526121943286" 
                  alt="QR Contact" 
                  className="w-20 h-20 rounded-md object-contain shrink-0" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

              <div className="md:col-span-2 relative">

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">

                  {lang === 'es' ? 'Selecciona tu hotel' : 'Select your hotel'}

                </label>

                <input

                  type="text"

                  placeholder={lang === 'es' ? "Escribe para buscar tu hotel..." : "Type to search your hotel..."}

                  value={busquedaHotelPrincipal}

                  onChange={(e) => {

                    setBusquedaHotelPrincipal(e.target.value);

                    setMostrarDropdownHotelPrincipal(true);

                  }}

                  onFocus={() => setMostrarDropdownHotelPrincipal(true)}

                  onBlur={() => setTimeout(() => setMostrarDropdownHotelPrincipal(false), 200)}

                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 text-gray-800 font-medium"

                />

                {mostrarDropdownHotelPrincipal && (

                  <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl shadow-xl mt-1 top-[70px] max-h-56 overflow-y-auto custom-scrollbar">

                    {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes((busquedaHotelPrincipal || '').toLowerCase())).map(hotel => (

                      <li key={hotel.id || hotel.nombre} onMouseDown={() => {

                        const zona = hotel.zonaId || hotel.zona || "1";

                        setReserva({ ...reserva, hotelId: hotel.nombre, zonaId: zona });

                        setBusquedaHotelPrincipal(hotel.nombre);

                        setMostrarDropdownHotelPrincipal(false);

                      }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 transition flex justify-between items-center">

                        <span className="font-bold">{hotel.nombre}</span>

                        <span className="text-[10px] font-black uppercase text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zonaId || hotel.zona || 1}</span>

                      </li>

                    ))}

                    {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes((busquedaHotelPrincipal || '').toLowerCase())).length === 0 && (

                      <li className="p-4 text-gray-500 text-sm text-center">Hotel no encontrado / Hotel not found</li>

                    )}

                  </ul>

                )}

              </div>



              <div className="md:col-span-2">

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">

                  {lang === 'es' ? 'Tipo de Vehículo' : 'Vehicle Type'}

                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {VEHICULOS.map(v => (

                    <div key={v.id} onClick={() => setReserva(prev => ({ ...prev, vehiculo: v.id }))} className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${reserva.vehiculo === v.id ? 'border-blue-900 bg-blue-50 shadow-sm' : 'border-gray-200 hover:border-blue-300'}`}>

                      <div className="flex justify-between items-center mb-1">

                        <span className="font-black text-gray-900">{v.nombre}</span>

                        <Car className={reserva.vehiculo === v.id ? 'text-blue-900' : 'text-gray-400'} size={20} />

                      </div>

                      <p className="text-xs text-gray-500 mb-2 leading-tight h-8">{v.descripcion[lang]}</p>

                      <p className="text-[10px] font-bold text-gray-600 flex items-center gap-1"><Users size={12} /> Máx {v.maxPax} pasajeros</p>

                    </div>

                  ))}

                </div>

              </div>



              <div>

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{lang === 'es' ? 'Fecha de Llegada' : 'Arrival Date'}</label>

                <input type="date" name="fechaLlegada" value={reserva.fechaLlegada} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 text-gray-800 font-medium" />

              </div>

              <div>

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{lang === 'es' ? 'Fecha de Salida / Regreso' : 'Departure Date'}</label>

                <input type="date" name="fechaSalida" value={reserva.fechaSalida} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 text-gray-800 font-medium" />

              </div>

              <div className="md:col-span-2">

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{lang === 'es' ? 'Pasajeros' : 'Passengers'}</label>

                <input type="number" min="1" max="10" name="pasajeros" value={reserva.pasajeros} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 text-gray-800 font-medium" />

              </div>

            </div>



            <div className="border-t border-gray-100 pt-6 mt-4">

              <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-4 text-center">

                {lang === 'es' ? 'Elige un servicio para continuar' : 'Select a service to continue'}

              </label>



              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

                <button onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); avanzarPaso(); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-white border-2 border-gray-100 rounded-2xl p-4 hover:border-blue-900 hover:bg-blue-50 hover:shadow-md transition-all group">

                  <div className="bg-gray-100 text-blue-900 p-3 rounded-xl mb-3 group-hover:bg-blue-900 group-hover:text-white transition-colors"><PlaneLanding size={24} /></div>

                  <span className="font-bold text-gray-900 text-xs sm:text-sm text-center leading-tight">{lang === 'es' ? 'Aeropuerto → Hotel' : 'Airport → Hotel'}</span>

                </button>

                <button onClick={() => { setServicioSeleccionado('hotel_aeropuerto'); avanzarPaso(); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-white border-2 border-gray-100 rounded-2xl p-4 hover:border-blue-900 hover:bg-blue-50 hover:shadow-md transition-all group">

                  <div className="bg-gray-100 text-blue-900 p-3 rounded-xl mb-3 group-hover:bg-blue-900 group-hover:text-white transition-colors"><PlaneTakeoff size={24} /></div>

                  <span className="font-bold text-gray-900 text-xs sm:text-sm text-center leading-tight">{lang === 'es' ? 'Hotel → Aeropuerto' : 'Hotel → Airport'}</span>

                </button>

                <button onClick={() => { setServicioSeleccionado('redondo'); avanzarPaso(); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-white border-2 border-gray-100 rounded-2xl p-4 hover:border-blue-900 hover:bg-blue-50 hover:shadow-md transition-all group relative overflow-hidden">

                  <div className="bg-gray-100 text-blue-900 p-3 rounded-xl mb-3 group-hover:bg-blue-900 group-hover:text-white transition-colors"><RefreshCw size={24} /></div>

                  <span className="font-bold text-gray-900 text-xs sm:text-sm text-center leading-tight">{lang === 'es' ? 'Viaje Redondo' : 'Round Trip'}</span>

                </button>

                <button onClick={() => { setServicioSeleccionado('tours'); avanzarPaso(); window.scrollTo(0, 0); }} className="flex flex-col items-center justify-center bg-blue-900 border-2 border-blue-900 rounded-2xl p-4 hover:bg-blue-800 transition-all group shadow-lg shadow-blue-900/30">

                  <div className="bg-white text-blue-900 p-3 rounded-xl mb-3 group-hover:scale-110 transition-transform"><Compass size={24} /></div>

                  <span className="font-bold text-white text-xs sm:text-sm text-center leading-tight">{lang === 'es' ? 'Tours y Especiales' : 'Tours & Specials'}</span>

                </button>

              </div>

            </div>

          </div>

        </div>



        {/* 🌟 KEY TAKEAWAYS (NUEVA SECCIÓN DE CONFIANZA) 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="bg-blue-50 rounded-3xl p-6 md:p-8 border border-blue-100 flex flex-wrap lg:flex-nowrap items-center justify-between gap-6">

            <div className="w-full lg:w-1/4 text-center lg:text-left border-b lg:border-b-0 lg:border-r border-blue-200 pb-4 lg:pb-0 lg:pr-6">

              <h3 className="text-2xl font-black text-blue-900">

                {lang === 'es' ? '¿Por qué elegir Ballard Tours?' : 'Key Takeaways for Cabo Travel'}

              </h3>

            </div>

            <div className="w-full lg:w-3/4 grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="flex items-start gap-3">

                <CheckCircle className="text-green-600 shrink-0 mt-1" size={20} />

                <p className="text-sm text-gray-700"><strong>{lang === 'es' ? 'Experiencia Comprobada:' : 'Proven Experience:'}</strong> {lang === 'es' ? 'Más de 350,000 servicios realizados en 24 años resaltan nuestro compromiso con la excelencia.' : 'Over 350,000 services performed in 24 years highlight our commitment to excellence.'}</p>

              </div>

              <div className="flex items-start gap-3">

                <CheckCircle className="text-green-600 shrink-0 mt-1" size={20} />

                <p className="text-sm text-gray-700"><strong>{lang === 'es' ? 'Lujo Exclusivo:' : 'Exclusive Luxury:'}</strong> {lang === 'es' ? 'Choferes bilingües, bebidas de cortesía y paradas al supermercado (con reserva previa).' : 'Bilingual private chauffeurs, welcome beverages, and grocery stops (with advance reservation).'}</p>

              </div>

              <div className="flex items-start gap-3">

                <CheckCircle className="text-green-600 shrink-0 mt-1" size={20} />

                <p className="text-sm text-gray-700"><strong>{lang === 'es' ? 'Reserva Online o por Teléfono:' : 'Book Online or Call:'}</strong> {lang === 'es' ? 'Reserva en www.ballardtours.com, llama gratis o envía WhatsApp al +52 612 194 3286.' : 'Pre-book online, call toll-free, or WhatsApp +52 612 194 3286 for peace of mind.'}</p>

              </div>

              <div className="flex items-start gap-3">

                <CheckCircle className="text-green-600 shrink-0 mt-1" size={20} />

                <p className="text-sm text-gray-700"><strong>{lang === 'es' ? 'Viaja a tu Medida:' : 'Tailored to You:'}</strong> {lang === 'es' ? 'Desde Shuttles económicos con espacio extra hasta SUVs VIP sin tiempos de espera.' : 'From cost-effective shuttles with extra luggage room to VIP SUVs with zero wait times.'}</p>

              </div>

            </div>

          </div>

        </div>



        {/* 🌟 MULTIPLATAFORMA DE RESEÑAS (MOVIDO AQUÍ) 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">

            <div>

              <div className="flex items-center gap-3 mb-3">

                <div className="w-8 h-8 bg-white rounded-full border-2 border-white shadow-sm flex items-center justify-center">

                  <svg viewBox="0 0 24 24" width="14" height="14"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>

                </div>

                <div className="flex text-yellow-400 text-sm">★★★★★</div>

                <span className="font-bold text-gray-700 text-sm ml-1">5.0 / 5</span>

              </div>

              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">

                {lang === 'es' ? 'Lo que dicen nuestros clientes' : 'What Our Clients Say'}

              </h2>

            </div>

            <div className="flex items-center gap-4">

              <div className="hidden md:flex gap-2">

                <button onClick={() => { const c = document.getElementById('reviews-carousel'); if (c) c.scrollBy({ left: -340, behavior: 'smooth' }); }} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">

                  <ChevronLeft size={20} />

                </button>

                <button onClick={() => { const c = document.getElementById('reviews-carousel'); if (c) c.scrollBy({ left: 340, behavior: 'smooth' }); }} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">

                  <ChevronRight size={20} />

                </button>

              </div>

              <a href="https://g.page/r/CYogd8iYqsEMEAE/review" target="_blank" rel="noopener noreferrer" className="text-[#34A853] font-bold hover:bg-[#34A853] hover:text-white border border-[#34A853] transition-all duration-300 flex items-center gap-2 text-sm px-5 py-2.5 rounded-xl shadow-sm">

                {lang === 'es' ? 'Ver Comentarios de Google' : 'Read Google Reviews'} <ChevronRight size={16} />

              </a>

            </div>

          </div>



          <div id="reviews-carousel" className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-6 -mx-4 px-4 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">

            {[

              { platform: 'google', name: "Karina Delgadillo", date: "Hace 2 semanas", text: { es: "Outstanding service! Everyone was always on time, friendly, and professional. Thank you for a wonderful experience! 😊", en: "Outstanding service! Everyone was always on time, friendly, and professional. Thank you for a wonderful experience! 😊" } },

              { platform: 'google', name: "Jani O", title: "Servicio y comunicación impecables", date: "oct 2024", text: { es: "Reservé dos viajes de ida y vuelta separados para la familia para dos días diferentes. Tuve que hacer algunos cambios cerca de las fechas de recogida y todos se manejaron profesional y fácilmente. La comunicación por WhatsApp fue casi instantánea.", en: "Booked two separate round trips for the family for two different days. Had to make some changes close to the pickup dates and all were handled professionally and easily. WhatsApp communication was almost instantaneous." } },

              { platform: 'google', name: "Andy B", date: "20 ago 2024", text: { es: "Our driver Martin was waiting for us upon arrival at the airport in Los Cabos, he was very friendly and helpful and professional. He quickly got us into our resort and helped unload all of our luggage... I strongly recommend this company.", en: "Our driver Martin was waiting for us upon arrival at the airport in Los Cabos, he was very friendly and helpful and professional. He quickly got us into our resort and helped unload all of our luggage... I strongly recommend this company." } },

              { platform: 'google', name: "Telesfira Aguilar", date: "30 de mayo", text: { es: "magnífico servicio atención esmerada, conducción responsable es por eso que lo seguiré eligiendo...", en: "magnificent service, careful attention, responsible driving is why I will continue to choose it..." } },

              { platform: 'google', name: "Kathleen", title: "Fácil y agradable", text: { es: "Antonio era un gran comunicador antes de aterrizar y era súper profesional todo el camino a playa grande. gracias Antonio, recomiendo encarecidamente.", en: "Antonio was a great communicator before landing and was super professional all the way to playa grande. thanks Antonio, highly recommend." } },

              { platform: 'google', name: "José Romero", date: "7 de febrero de 2023", text: { es: "El traslado a mi hotel fue muy cómodo, el chófer Ismael siempre amable y atento, lo recomiendo", en: "The transfer to my hotel was very comfortable, the driver Ismael always friendly and attentive, I recommend it" } },

              { platform: 'google', name: "Monika Abos", date: "Hace 34 semanas", text: { es: "Booked through Viator- Excellent transfer service! Communications (whatsapp) was great, punctuality was off by 15 mins at arrival, but right on the way back. We were a group of 10- comfy and quick way from airport to hotel and reverse. Gracias!", en: "Booked through Viator- Excellent transfer service! Communications (whatsapp) was great, punctuality was off by 15 mins at arrival, but right on the way back. We were a group of 10- comfy and quick way from airport to hotel and reverse. Gracias!" } },

              { platform: 'google', name: "Ana Palacio Rhi", date: "7 de febrero de 2023", text: { es: "Muy agradable el servicio, la camioneta limpia y segura, nos dieron de regalo aguas y cervezas", en: "Very pleasant service, clean and safe van, they gave us water and beers as a gift" } },

              { platform: 'google', name: "Usuario de TripAdvisor", title: "Muy fiable", text: { es: "Nos recogieron a su llegada por Martin y él ya estaba afuera esperándonos cuando salimos del aeropuerto, era muy servicial, amable y profesional.", en: "We were picked up upon arrival by Martin and he was already outside waiting for us... he was very helpful, friendly and professional." } },

              { platform: 'google', name: "Diana V", date: "Hace 1 mes", text: { es: "Excelente servicio de transporte. El conductor fue muy amable y nos dio mucha información útil sobre Los Cabos en el camino. ¡Definitivamente los volveremos a usar!", en: "Excellent transportation service. The driver was very friendly and gave us a lot of useful information about Los Cabos on the way. We will definitely use them again!" } },

              { platform: 'google', name: "Robert M", date: "Hace 2 meses", text: { es: "Nuestra experiencia con Ballard Tours fue fantástica. La camioneta estaba impecable, el aire acondicionado funcionaba perfecto y las bebidas de cortesía fueron un gran detalle tras el vuelo.", en: "Our experience with Ballard Tours was fantastic. The van was spotless, the AC worked perfectly, and the complimentary drinks were a great touch after the flight." } },

              { platform: 'google', name: "Ignacio R", date: "Hace 3 meses", text: { es: "Puntuales y muy profesionales. Reservar fue muy fácil por WhatsApp y siempre estuvieron atentos a los cambios de nuestro vuelo. 100% recomendados.", en: "Punctual and very professional. Booking was very easy via WhatsApp and they were always attentive to our flight changes. 100% recommended." } }

            ].map((review, idx) => {

              const isFB = review.platform === 'facebook';

              const isTA = review.platform === 'tripadvisor';

              const isGoogle = review.platform === 'google';



              const cardClasses = "snap-center shrink-0 w-[85vw] sm:w-[320px] lg:w-[360px] bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between";

              const cardContent = (

                <>

                  <div>

                    <div className="flex items-center gap-3 mb-4">

                      {isFB && <img src={`${process.env.PUBLIC_URL}/facebook.png`} alt="Facebook" className="w-6 h-6 object-contain" alt="Private Cabo Airport Shuttle Service" />}

                      {isTA && <img src={`${process.env.PUBLIC_URL}/tripadvisor.png`} alt="TripAdvisor" className="w-6 h-6 object-contain" alt="Private Cabo Airport Shuttle Service" />}

                      {isGoogle && (

                        <div className="w-6 h-6 flex items-center justify-center">

                          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>

                        </div>

                      )}

                      {isTA ? <div className="flex text-[#34E0A1] text-[18px] leading-none tracking-tighter">●●●●●</div> : <div className="flex text-yellow-400 text-sm">★★★★★</div>}

                    </div>

                    {review.title && <p className="font-bold text-gray-900 text-sm mb-2">{review.title}</p>}

                    <p className="text-gray-600 text-sm md:text-base leading-relaxed">"{review.text[lang]}"</p>

                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">

                    <div className="flex flex-col">

                      <span className="font-bold text-gray-900 text-sm">{review.name}</span>

                      {review.date && <span className="text-xs text-gray-500 font-medium">{review.date}</span>}

                    </div>

                    <span className={`text-[11px] font-bold flex items-center gap-1 uppercase tracking-wider ${isTA ? 'text-[#00aa6c]' : isGoogle ? 'text-[#34A853]' : 'text-[#1877F2]'}`}>

                      <CheckCircle size={14} /> {lang === 'es' ? 'Verificado' : 'Verified'}

                    </span>

                  </div>

                </>

              );



              return <a key={idx} href="https://g.page/r/CYogd8iYqsEMEAE/review" target="_blank" rel="noopener noreferrer" className={`${cardClasses} cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-transform`}>{cardContent}</a>;

            })}

          </div>

        </div>



        {/* 🌟 FOTOS DE CLIENTES 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">

            <div>

              <div className="flex items-center gap-3 mb-3">

                <div className="w-8 h-8 bg-white rounded-full border-2 border-white shadow-sm flex items-center justify-center">

                  <ImageIcon size={14} className="text-[#4285F4]" />

                </div>

              </div>

              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">

                {lang === 'es' ? 'Fotos que han dejado nuestros clientes' : 'Photos left by our customers'}

              </h2>

            </div>

            <div className="flex items-center gap-4">

              <div className="hidden md:flex gap-2">

                <button onClick={() => { const c = document.getElementById('photos-carousel-home'); if (c) c.scrollBy({ left: -340, behavior: 'smooth' }); }} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">

                  <ChevronLeft size={20} />

                </button>

                <button onClick={() => { const c = document.getElementById('photos-carousel-home'); if (c) c.scrollBy({ left: 340, behavior: 'smooth' }); }} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">

                  <ChevronRight size={20} />

                </button>

              </div>

            </div>

          </div>

          <div id="photos-carousel-home" className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-6 -mx-4 px-4 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">

            {customerPhotos.map((photo, i) => (

              <div 

                key={i} 

                onClick={() => setSelectedCustomerPhotoIndex(i)}

                className="snap-center shrink-0 w-[85vw] sm:w-[320px] lg:w-[360px] h-[250px] md:h-[300px] bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer overflow-hidden group"

              >

                <img 

                  src={`/${photo}`} 

                  alt={`Customer photo ${i+1}`} 

                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 

                />

              </div>

            ))}

          </div>

        </div>



        {/* 🌟 TOURS DESTACADOS (MOVIDO AQUÍ DEBAJO DE LAS RESEÑAS) 🌟 */}

        <div className="max-w-7xl mx-auto px-4">

          {toursActivos.length > 0 && (

            <div id="tours" className="mb-24 scroll-mt-24">

              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 px-4 lg:px-0">

                <div>

                  <h2 className="text-3xl font-extrabold text-gray-900">{t.step1.featured_title}</h2>

                  <p className="text-gray-500 mt-2">{t.step1.featured_sub}</p>

                </div>

              </div>

              <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 -mx-4 px-4 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">

                {toursActivos.slice(0, 6).map((tr) => (

                  <div key={tr.id} onClick={() => seleccionarTourDesdeInicio(tr.id)} className="snap-center shrink-0 w-[85vw] sm:w-[350px] lg:w-auto group cursor-pointer rounded-3xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col min-h-[400px]">

                    <div className="relative h-56 overflow-hidden shrink-0">

                      <div className="absolute inset-0 bg-gray-900/20 group-hover:bg-transparent transition-colors z-10"></div>

                      <div className="relative w-full h-full group cursor-pointer" onClick={(e) => {

                        e.stopPropagation();

                        const fotoActual = imagenTourDestacada || tr.imagenUrl;

                        let index = tr.galeria ? tr.galeria.indexOf(fotoActual) : 0;

                        if (index === -1) index = 0;

                        setLightboxIndice(index);

                        setLightboxAbierto(true);

                      }}>

                        <img src={tr.imagenUrl} alt={tr.nombre[lang]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Private Cabo Airport Shuttle Service" />

                      </div>

                      <div className="absolute bottom-4 left-4 z-20 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-900 flex items-center gap-1 shadow-lg">

                        <Clock size={12} /> {tr.duracion[lang]}

                      </div>

                    </div>

                    <div className="p-6 flex flex-col flex-grow bg-white">

                      <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight">{tr.nombre[lang]}</h3>

                      <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">{tr.descripcion[lang]}</p>

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">

                        <div>

                          <p className="text-xs text-gray-400 font-medium">{t.step1.price_from}</p>

                          <p className="text-lg font-extrabold text-blue-900">${tr.precioPx} <span className="text-xs font-normal">USD</span></p>

                        </div>

                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-900 flex items-center justify-center group-hover:bg-blue-900 group-hover:text-white transition-colors">

                          <ChevronRight size={20} />

                        </div>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            </div>

          )}

        </div>



        {/* 🌟 SECCIÓN SEO 1: TEXTO + IMAGEN DERECHA 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">

            <div className="flex flex-col lg:flex-row gap-12 items-center">

              <div className="flex-1 space-y-6">

                <h2 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight">

                  {lang === 'es' ? 'Transporte al Aeropuerto de Cabo San Lucas' : 'Cabo Airport Shuttle & Private Transfers'}

                </h2>

                <div className="text-gray-600 text-base md:text-lg leading-relaxed space-y-4">

                  <p>

                    {lang === 'es'

                      ? 'El transporte desde el Aeropuerto de Cabo puede ser una experiencia abrumadora para quienes nos visitan por primera vez. Con tantas opciones disponibles, elegir la correcta es crucial para empezar bien tu viaje.'

                      : 'Cabo Airport transportation can be a daunting experience for first-time visitors. With so many options available, choosing the right one is crucial.'}

                  </p>

                  <p>

                    {lang === 'es'

                      ? <>Ya sea que te dirijas a <Link to="/destinations/sjd-to-nobu-hotel" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Nobu Hotel</Link>, <Link to="/destinations/sjd-to-grand-solmar" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Grand Solmar</Link>, o <Link to="/destinations/sjd-to-hard-rock" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Hard Rock Hotel</Link>, planificar con anticipación es la clave.</>

                      : <>Whether you’re heading to <Link to="/destinations/sjd-to-nobu-hotel" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Nobu Hotel</Link>, <Link to="/destinations/sjd-to-grand-solmar" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Grand Solmar</Link>, or <Link to="/destinations/sjd-to-hard-rock" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Hard Rock Hotel</Link>, planning ahead is key.</>}

                  </p>

                  <p>

                    {lang === 'es'

                      ? <>Cuando viajes, confía en <strong>Ballard Tours</strong> para un traslado profesional puerta a puerta. Reservar en línea o llamar al <strong>+52 612 194 3286</strong> te garantiza un viaje sin estrés y total tranquilidad desde que aterrizas.</>

                      : <>When you travel, consider <strong>Ballard Tours</strong> and the convenience of a professional door-to-door service. Pre-booking online or calling toll-free at <strong>+52 612 194 3286</strong> ensures a smooth journey and absolute peace of mind.</>}

                  </p>

                </div>

              </div>

              <div className="w-full lg:w-5/12 h-64 md:h-96 rounded-2xl overflow-hidden shadow-lg shrink-0 relative group">

                <img src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`} alt="Cabo Airport Shuttle" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Private Cabo Airport Shuttle Service" />

              </div>

            </div>

          </div>

        </div>



        {/* 🌟 SECCIÓN SEO 2: OPCIONES DE TRANSPORTE (2 COLUMNAS) 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="text-center mb-10">

            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">

              {lang === 'es' ? 'Tipos de Transporte Terrestre en Cabo' : 'Types of Cabo Ground Transportation'}

            </h2>

            <p className="text-gray-600 text-lg max-w-2xl mx-auto">

              {lang === 'es' ? 'Navegar por el aeropuerto puede ser muy sencillo con la información correcta. Ya sea que busques una opción económica o un servicio altamente personalizado, tenemos la opción perfecta para ti.' : 'Navigating Cabo Airport transportation can be a breeze with the right information. Whether you’re seeking a budget-friendly option or a highly personalized service, we have the perfect fit.'}

            </p>

          </div>



          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Tarjeta 1: Vans / Shuttles */}

            <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col">

              <div className="h-64 overflow-hidden relative">

                <img src={`${process.env.PUBLIC_URL}/private-airport-transfer-sjd-pueblo-bonito-sunset-cabo.webp`} alt="Cabo Shuttle Services" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" alt="Private Cabo Airport Shuttle Service" />

              </div>

              <div className="p-8 flex flex-col flex-grow">

                <h3 className="text-2xl font-bold text-gray-900 mb-4">Cabo Shuttle Services</h3>

                <p className="text-gray-600 mb-6 flex-grow">

                  {lang === 'es' ? 'Un servicio de transporte rentable ideal para viajeros y grupos que desean llegar a su destino sin gastar de más. Al compartir los costos, ahorras dinero mientras disfrutas de comodidad.' : 'A cost-effective transportation option for travelers who want to get to their destination without breaking the bank. Shared shuttles offer great value for budget-conscious explorers.'}

                </p>

                <ul className="space-y-3 mb-8">

                  <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-green-500" size={18} /> {lang === 'es' ? 'Ahorra entre 40% y 50% vs taxis.' : 'Cheap Cabo Shuttle Saves 40/50%.'}</li>

                  <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-green-500" size={18} /> {lang === 'es' ? 'Más espacio, asientos y lugar para equipaje.' : 'More Space, Seats, and Luggage Space.'}</li>

                  <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-green-500" size={18} /> {lang === 'es' ? 'Ideal para Viajes Grupales (Spring Breakers, Bodas).' : 'Ideal for Group Travel (Spring Breakers, Weddings).'}</li>

                </ul>

                <button onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); window.scrollTo(0, 0); }} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors">

                  {lang === 'es' ? 'Reservar Shuttle / Van' : 'Book Sprinter Van'}

                </button>

              </div>

            </div>



            {/* Tarjeta 2: Luxury SUV */}

            <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col">

              <div className="h-64 overflow-hidden relative">

                <img src={`${process.env.PUBLIC_URL}/private-transportation-nobu-hotel-los-cabos.webp`} alt="Cabo Private Airport Transfers" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" alt="Private Cabo Airport Shuttle Service" />

              </div>

              <div className="p-8 flex flex-col flex-grow">

                <h3 className="text-2xl font-bold text-gray-900 mb-4">Cabo Airport Transportation (Private VIP)</h3>

                <p className="text-gray-600 mb-6 flex-grow">

                  {lang === 'es' ? 'Nuestro servicio insignia ofrece una experiencia de transporte personalizada y conveniente, con rutas directas desde la terminal hasta el lobby de tu resort.' : 'Our flagship Private airport transfers offer a personalized and convenient transportation experience with direct routes from the terminal to your hotel lobby.'}

                </p>

                <ul className="space-y-3 mb-8">

                  <li className="flex items-start gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-blue-600 shrink-0 mt-0.5" size={18} /> <span><strong>{lang === 'es' ? 'Cero Esperas:' : 'No Waiting:'}</strong> {lang === 'es' ? 'Salta las filas y ve directo a tu resort.' : 'Skip the lines and go direct to your resort.'}</span></li>

                  <li className="flex items-start gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-blue-600 shrink-0 mt-0.5" size={18} /> <span><strong>{lang === 'es' ? 'Parada de Compras:' : 'Grocery Stop:'}</strong> {lang === 'es' ? 'Permitidas con reserva previa.' : 'Are permitted, please reserve in advance.'}</span></li>

                  <li className="flex items-start gap-3 text-sm text-gray-700 font-medium"><CheckCircle className="text-blue-600 shrink-0 mt-0.5" size={18} /> <span><strong>{lang === 'es' ? 'Lujo Exclusivo:' : 'Exclusive Luxury:'}</strong> {lang === 'es' ? 'Chofer bilingüe y bebidas de bienvenida.' : 'Bilingual private chauffeur & welcome beverages.'}</span></li>

                </ul>

                <button onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); window.scrollTo(0, 0); }} className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 rounded-xl transition-colors">

                  {lang === 'es' ? 'Reservar Transporte VIP' : 'Book Luxury SUV'}

                </button>

              </div>

            </div>

          </div>

        </div>



        {/* 🌟 SECCIÓN SEO 3: GUÍA DE RESERVAS Y COMPARACIÓN 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-24 animate-fade-in">

          <div className="bg-gray-50 border border-gray-200 rounded-[2rem] p-8 md:p-12 shadow-sm">

            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-6 border-b border-gray-200 pb-4">

              {lang === 'es' ? 'Consejos para Reservar tu Transporte en Los Cabos' : 'Tips for Booking the Best Transportation from Cabo Airport'}

            </h2>



            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

              <div>

                <h3 className="text-xl font-bold text-blue-900 mb-3">{lang === 'es' ? '¿Por qué reservar online vs. en el sitio?' : 'Online vs. On-Site Booking'}</h3>

                <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-6">

                  {lang === 'es'

                    ? 'Reservar el transporte puede parecer abrumador, pero reservar online con anticipación ahorra tiempo, asegura tarifas más bajas y garantiza disponibilidad en temporadas altas. Al comparar opciones y leer reseñas, aseguras elegir proveedores recomendados que destacan por su puntualidad.'

                    : 'Booking transportation can feel overwhelming. However, booking online in advance saves time, secures lower prices, and guarantees availability during peak times. Compare services and check reviews to ensure reliability.'}

                </p>



                <h3 className="text-xl font-bold text-blue-900 mb-3">{lang === 'es' ? 'Elegir el Transporte Adecuado' : 'Choosing Your Cabo Airport Transportation'}</h3>

                <ul className="space-y-3 text-gray-600 text-sm md:text-base">

                  <li><strong>{lang === 'es' ? 'Comparación de Costos:' : 'Cost Comparison:'}</strong> {lang === 'es' ? 'Revisa tarifas fijas para evitar cargos sorpresa.' : 'Compare rates to find fixed prices and avoid unexpected charges.'}</li>

                  <li><strong>{lang === 'es' ? 'Eficiencia de Tiempo:' : 'Time Efficiency:'}</strong> {lang === 'es' ? 'Los traslados privados ofrecen rutas directas, reduciendo drásticamente los tiempos.' : 'Private transfers provide direct routes, reducing travel time significantly.'}</li>

                  <li><strong>{lang === 'es' ? 'Necesidades del Grupo:' : 'Group Needs:'}</strong> {lang === 'es' ? 'Identifica si priorizas privacidad (SUVs) o interacciones sociales (Shuttles compartidos).' : 'Identify your group’s requirements for space and privacy.'}</li>

                </ul>

              </div>



              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">

                <img src={`${process.env.PUBLIC_URL}/Cabo-San-Lucas-Snorkel-Tour-3.webp`} alt="Cabo Tours and Activities" className="w-full h-48 object-cover rounded-xl mb-6" alt="Private Cabo Airport Shuttle Service" />

                <h4 className="font-bold text-lg text-gray-900 mb-2">{lang === 'es' ? 'Aprovecha al máximo tu visita' : 'Make the most of your visit'}</h4>

                <p className="text-gray-600 text-sm mb-4">

                  {lang === 'es' ? 'Además de tu transporte al hotel, no olvides planificar tus actividades. Ya sea un tour de snorkel o un paseo en barco al atardecer, tener todo listo te asegura unas vacaciones perfectas.' : 'Besides your airport transfer, do not forget to plan your activities. Check out our guided tours to complete your Cabo adventure.'}

                </p>

                <div className="flex flex-col gap-2">

                  <Link to="/transportation" className="text-blue-600 font-bold hover:underline text-sm flex items-center gap-1"><ChevronRight size={16} /> {lang === 'es' ? 'Ver Servicios de Transporte' : 'View Transportation Services'}</Link>

                  <Link to="/blog/uber-vs-private-transportation-cabo" className="text-blue-600 font-bold hover:underline text-sm flex items-center gap-1"><ChevronRight size={16} /> {lang === 'es' ? 'Guía: Uber vs Transporte Privado' : 'Read Guide: Uber vs Private Transportation'}</Link>

                </div>

              </div>

            </div>

          </div>

        </div>



        {/* 🌟 SECCIÓN SEO 4: DIRECTORIO DE LINKS A HOTELES Y TOURS 🌟 */}

        <div className="bg-gray-100 border-y border-gray-200 py-16 mb-16">

          <div className="max-w-7xl mx-auto px-4">

            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-8 text-center">

              {lang === 'es' ? 'Rutas Populares y Actividades en Cabo San Lucas' : 'Popular Routes & Things to Do in Cabo San Lucas'}

            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">



              {/* Columna 1: Hoteles Principales */}

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">

                <h3 className="font-bold text-lg text-blue-900 mb-4 flex items-center gap-2"><MapPin size={20} /> {lang === 'es' ? 'Traslados a Hoteles (A-M)' : 'Transportation to Key Hotels'}</h3>

                <p className="text-sm text-gray-600 mb-4">

                  {lang === 'es' ? 'Ofrecemos servicio seguro y de puerta a puerta hacia:' : 'We offer safe door-to-door airport transfers to:'}

                </p>

                <ul className="space-y-2 text-sm">

                  <li>• <Link to="/transportation/airport-shuttle-sjd" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline font-medium">SJD Airport Shuttle Overview</Link></li>

                  <li>• <Link to="/destinations/sjd-to-breathless" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Breathless Cabo San Lucas</Link></li>

                  <li>• <Link to="/destinations/sjd-to-grand-solmar" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Grand Solmar</Link></li>

                  <li>• <Link to="/destinations/sjd-to-hacienda-del-mar" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Hacienda del Mar</Link></li>

                  <li>• <Link to="/destinations/sjd-to-hard-rock" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Hard Rock Hotel Los Cabos</Link></li>

                  <li>• <Link to="/destinations/sjd-to-jw-marriott" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to JW Marriott</Link></li>

                  <li>• <Link to="/destinations/sjd-to-montage" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Montage Los Cabos</Link></li>

                </ul>

              </div>



              {/* Columna 2: Hoteles Secundarios y Blog */}

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">

                <h3 className="font-bold text-lg text-blue-900 mb-4 flex items-center gap-2"><MapPin size={20} /> {lang === 'es' ? 'Traslados a Hoteles (N-Z)' : 'More Resort Transfers'}</h3>

                <ul className="space-y-2 text-sm mb-6">

                  <li>• <Link to="/destinations/sjd-to-nobu-hotel" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Nobu Hotel</Link></li>

                  <li>• <Link to="/destinations/sjd-to-secrets-puerto-los-cabos" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Secrets Puerto Los Cabos</Link></li>

                  <li>• <Link to="/destinations/sjd-to-hyatt-ziva" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Hyatt Ziva Los Cabos</Link></li>

                  <li>• <Link to="/destinations/sjd-to-la-pacifica" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to La Pacifica by Hilton</Link></li>

                  <li>• <Link to="/destinations/sjd-to-playa-grande" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Playa Grande Resort</Link></li>

                  <li>• <Link to="/destinations/sjd-to-pueblo-bonito-sunset" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Pueblo Bonito Sunset Beach</Link></li>

                  <li>• <Link to="/destinations/sjd-to-riu-palace" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 hover:underline">SJD to Riu Palace Cabo San Lucas</Link></li>

                </ul>

                <h4 className="font-bold text-md text-gray-900 mb-2">{lang === 'es' ? 'Recursos de Viaje' : 'Travel Resources'}</h4>

                <ul className="space-y-2 text-sm">

                  <li>• <Link to="/blog" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold hover:underline">Ballard Tours Blog</Link></li>

                </ul>

              </div>



              {/* Columna 3: Tours */}

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">

                <h3 className="font-bold text-lg text-orange-600 mb-4 flex items-center gap-2"><Compass size={20} /> {lang === 'es' ? 'Tours y Excursiones' : 'Best Cabo Tours'}</h3>

                <p className="text-sm text-gray-600 mb-4">

                  {lang === 'es' ? 'Descubre qué hacer en Cabo y explora nuestros tours:' : 'Looking for '}

                  <Link to="/things-to-do-in-cabo-san-lucas" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 font-bold hover:underline">

                    {lang === 'es' ? 'guías de viaje' : 'Things to do in Cabo San Lucas'}

                  </Link>?

                </p>

                <ul className="space-y-2 text-sm">

                  <li>• <Link to="/tours/atv-off-road-adventure-cabo" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">ATV Off-Road Adventure</Link></li>

                  <li>• <Link to="/tours/cabo-san-lucas-snorkel-tour" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Cabo San Lucas Snorkel Tour</Link></li>

                  <li>• <Link to="/tours/camel-safari-tour-cabo-san-lucas" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Camel Safari Tour</Link></li>

                  <li>• <Link to="/tours/clear-boat-tour-cabo-arch" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Clear Boat Tour to the Arch</Link></li>

                  <li>• <Link to="/tours/espiritu-santo-island-tour-from-la-paz" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Espiritu Santo Island Tour</Link></li>

                  <li>• <Link to="/tours/pirate-ship-sunset-tour-cabo" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Pirate Ship Sunset Tour</Link></li>

                  <li>• <Link to="/tours/san-jose-del-cabo-art-walk-tour" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">San Jose del Cabo Art Walk</Link></li>

                  <li>• <Link to="/tours/sunset-fajita-cruise-cabo" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Sunset Fajita Cruise</Link></li>

                  <li>• <Link to="/tours/sunset-sessions-cabo-cruise" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Sunset Sessions Cruise</Link></li>

                  <li>• <Link to="/tours/swim-with-whale-sharks-la-paz-cabo" onClick={() => window.scrollTo(0, 0)} className="text-orange-600 hover:underline">Swim with Whale Sharks</Link></li>

                </ul>

              </div>



            </div>

          </div>

        </div>



        {/* 🌟 NUEVA SECCIÓN SEO 5: SJD TAXI Y TRASLADOS 🌟 */}

        <div className="max-w-7xl mx-auto px-4 mb-16 animate-fade-in">

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 text-center md:text-left">

            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6">

              {lang === 'es' ? '¿Necesitas un Taxi en el Aeropuerto SJD? Conoce tus Opciones' : 'Looking for an SJD Airport Taxi? Know Your Transfer Options'}

            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-gray-600 leading-relaxed">

              <p>

                {lang === 'es'

                  ? 'Al llegar a Los Cabos, muchos viajeros buscan un "taxi de aeropuerto en SJD" (SJD airport taxi) para llegar rápidamente a su hotel. Aunque los taxis locales están disponibles afuera de la terminal, optar por un traslado privado pre-reservado desde el aeropuerto ofrece ventajas incomparables tanto en costo como en seguridad.'

                  : 'Upon arriving in Los Cabos, many travelers look for an "SJD airport taxi" to quickly reach their resort. While local taxis are available right outside the terminal, choosing a pre-booked airport transfer offers unmatched advantages in both cost and safety.'}

              </p>

              <p>

                {lang === 'es'

                  ? 'A diferencia de un taxi regular, nuestros servicios garantizan una tarifa fija sin taxímetros sorpresa, vehículos de lujo totalmente climatizados y un chofer esperándote directamente en tu llegada. Evita las largas filas bajo el sol, evita el estrés de negociar precios y asegura tu transporte privado con Ballard Tours hoy mismo.'

                  : 'Unlike a regular taxi, our private transfer service guarantees a flat rate with no hidden meter fees, fully air-conditioned luxury vehicles, and a bilingual chauffeur waiting for you at arrivals. Skip the long taxi lines in the sun, avoid the stress of haggling prices, and secure your SJD airport transportation with Ballard Tours today.'}

              </p>

            </div>

          </div>

        </div>



        {/* SEÑALES E-E-A-T PARA GOOGLE SGE */}
        <section className="relative overflow-hidden bg-[#0f172a] text-white rounded-[2.5rem] p-8 md:p-14 mb-16 max-w-6xl mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-slate-800">
          <div className="absolute top-8 right-8 w-24 h-24 opacity-20 hidden md:block">
            <img src="/logo-sello-dorado.png" className="w-full h-full object-contain filter brightness-110" alt="Seal of Trust" alt="Private Cabo Airport Shuttle Service" alt="Private Cabo Airport Shuttle Service" />
          </div>
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
            <div className="lg:col-span-1">
              <h2 className="text-4xl md:text-5xl font-serif font-medium mb-6 text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 italic">
                Why Trust Ballard Tours?
              </h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-8 font-light">
                Ballard Tours is an exclusively licensed and premium transportation company, specializing in luxury travel across Los Cabos.
              </p>
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-b from-slate-700 to-slate-900 border border-slate-500 rounded-xl shadow-inner group hover:border-amber-400 transition-all duration-500">
                <CheckCircle className="text-amber-400 group-hover:scale-110 transition-transform" size={22} />
                <span className="text-sm font-bold tracking-widest uppercase text-slate-100">Federal SCT Licensed</span>
              </div>
            </div>
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950/50 p-8 rounded-3xl border border-amber-900/30 hover:border-amber-500/50 transition-all duration-700 group shadow-2xl">
                <div className="mb-6 text-blue-400 group-hover:text-amber-400 transition-colors"><Users size={40} strokeWidth={1.5} /></div>
                <h3 className="text-xl font-bold mb-4 text-slate-100">Certified Local Experts</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-light">Our certified local experts maintain our excellence, advocating for safety and premier service at all locations.</p>
              </div>

              <div className="bg-slate-950/50 p-8 rounded-3xl border border-amber-900/30 hover:border-amber-500/50 transition-all duration-700 group shadow-2xl">
                <div className="mb-6 text-blue-400 group-hover:text-amber-400 transition-colors"><Car size={40} strokeWidth={1.5} /></div>
                <h3 className="text-xl font-bold mb-4 text-slate-100">Immaculate Luxury Fleet</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-light">Immaculate luxury fleet, featuring top-tier vehicles daily inspected to ensure the highest comfort and safety standards.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 🔥 SECCIÓN DE ARTÍCULO DESTACADO (ESTILO BLOG) 🔥 */}
        <div className="max-w-7xl mx-auto px-4 mb-24 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
            <div className="flex flex-col lg:flex-row">

              {/* Columna de Texto */}
              <div className="flex-1 p-8 md:p-12 lg:p-16">
                <div className="inline-block bg-blue-100 text-blue-900 text-xs font-black px-4 py-1.5 rounded-full mb-6 uppercase tracking-widest">
                  Featured Guide
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6 leading-tight">
                  Skip the Stress, Arrive in Style! <br />
                  <span className="text-blue-600">Your Ultimate Guide to Los Cabos Private Transportation</span>
                </h2>

                <div className="text-gray-600 space-y-5 text-sm md:text-base leading-relaxed mb-8">
                  <p>
                    Planning your dream getaway to Baja California Sur this year? Then you probably already know that figuring out airport logistics can be a bit overwhelming. Between navigating the terminal and dodging aggressive timeshare pitches inside the "Shark Tank," landing at SJD International Airport can quickly drain your vacation energy.
                  </p>
                  <p>
                    That’s where Ballard Tours steps in. We don’t just offer a ride; we provide a premium, seamless private chauffeur experience from the moment you step outside the terminal. No shared shuttles, no waiting on strangers, and absolutely NO hidden fees or surprise toll charges. Just you, a pristine air-conditioned luxury SUV or spacious van, complimentary cold drinks, and the open road.
                  </p>
                  <p className="font-bold text-gray-800">
                    We specialize in direct, VIP private airport transfers to the most exclusive, high-end resorts on the peninsula. Heading to one of Cabo’s legendary luxury enclaves? We’ve got you covered:
                  </p>

                  <ul className="space-y-4 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <li>
                      🎸 <Link to="/destinations/sjd-to-hard-rock" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">SJD Airport to Hard Rock Hotel Los Cabos</Link>
                      <p className="mt-1 text-sm">Rock your arrival! Avoid the headache of dynamic taxi rates. Our certified professional drivers will take you directly via the toll highway to the Pacific Zone so you can start enjoying the legendary Hard Rock amenities in no time.</p>
                    </li>
                    <li>
                      🍣🎋 <Link to="/destinations/sjd-to-nobu-hotel" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">SJD Airport to Nobu Hotel Los Cabos</Link>
                      <p className="mt-1 text-sm">Unmatched minimalist luxury deserves an equally flawless arrival. Since rideshare apps like Uber are heavily restricted or outright banned from entering the secure gates of ultra-exclusive resorts like Nobu, pre-booking your private federal-licensed transport with us is the safest and smartest way to guarantee a smooth check-in.</p>
                    </li>
                    <li>
                      🌊⛰️ <Link to="/destinations/sjd-to-waldorf-astoria" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">SJD Airport to Waldorf Astoria Los Cabos Pedregal</Link>
                      <p className="mt-1 text-sm">Traverse the famous private tunnel in absolute elegance. Whether you choose one of our late-model Chevrolet Suburbans or a spacious Mercedes Sprinter for your group, we ensure your journey to Pedregal is private, secure, and deeply sophisticated.</p>
                    </li>
                  </ul>

                  <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">Why choose the Ballard Tours Experience?</h3>
                  <ul className="space-y-2 list-none">
                    <li className="flex items-start gap-2"><CheckCircle size={18} className="text-green-500 mt-1 shrink-0" /> <span><strong>Real-Time Flight Tracking:</strong> Delayed or early flight? Our system monitors your tail number automatically. Your driver will be there exactly when you land.</span></li>
                    <li className="flex items-start gap-2"><CheckCircle size={18} className="text-green-500 mt-1 shrink-0" /> <span><strong>Family First:</strong> Traveling with little ones? We offer complimentary baby seats, car seats, and booster seats securely pre-installed upon request.</span></li>
                    <li className="flex items-start gap-2"><CheckCircle size={18} className="text-green-500 mt-1 shrink-0" /> <span><strong>Pre-Arranged Grocery Stops:</strong> Want to stock up at Costco or Walmart before reaching your resort? Add an optional 1-hour shopping stop to your booking!</span></li>
                    <li className="flex items-start gap-2"><CheckCircle size={18} className="text-green-500 mt-1 shrink-0" /> <span><strong>Flexible Payment:</strong> Lock in your flat rate online via PayPal or enjoy the flexibility of paying in cash directly to your chauffeur upon arrival.</span></li>
                  </ul>

                  <p className="pt-4 border-t border-gray-100">
                    Don’t risk your vacation comfort with unregulated rideshares or unpredictable airport taxis. Experience the pinnacle of Cabo logistics with a locally-owned, fully licensed, and trusted provider.
                  </p>
                  <p className="font-black text-gray-900">Ready to secure your 5-star private shuttle?</p>
                  <p>Click the link below to view our flat rates, check hotel zones, and book your private SUV in less than 2 minutes!</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                  <button onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); window.scrollTo(0, 0); }} className="bg-blue-900 hover:bg-blue-800 text-white font-black py-4 px-8 rounded-xl shadow-lg transition-all text-center">
                    Book Now
                  </button>
                  <Link to="/blog" className="bg-white hover:bg-gray-50 text-blue-900 border-2 border-gray-200 font-bold py-4 px-8 rounded-xl transition-all text-center flex items-center justify-center gap-2">
                    Ver más artículos <ChevronRight size={18} />
                  </Link>
                </div>
              </div>

              {/* Columna de Imagen */}
              <div className="w-full lg:w-5/12 min-h-[400px] lg:min-h-full relative overflow-hidden bg-gray-100">
                <img
                  src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`}
                  alt="Luxury SUV Cabo Transportation"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent lg:bg-gradient-to-l"></div>
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg inline-block border border-white/50">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Premium Fleet</p>
                    <p className="font-black text-blue-900 text-lg">Chevrolet Suburban & Escalade</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* DIRECTORIO DE ZONAS */}
        <div id="zonas" className="bg-white border border-gray-200 rounded-[2rem] p-6 md:p-10 shadow-lg scroll-mt-24 mb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <MapIcon className="w-12 h-12 text-blue-900 mx-auto mb-4" />
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{t.step1.directory_title}</h2>
            <div className="relative max-w-md mx-auto mt-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input type="text" placeholder={t.step1.search_placeholder} value={busquedaHotel} onChange={(e) => setBusquedaHotel(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-200 rounded-2xl pl-12 pr-4 py-4 font-medium text-gray-900 focus:border-blue-900 focus:ring-0 outline-none transition-colors" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {zonasVisibles.length > 0 ? (
              zonasVisibles.map(zona => (
                <div key={zona.id} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 h-full flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-4 mb-4 gap-4">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2"><MapPin className="text-blue-600" size={24} /> {zona.nombre}</h3>
                    <div className="flex gap-3 text-sm text-right">
                      <div className="bg-white px-3 py-1 rounded-lg border shadow-sm"><p className="text-[10px] font-bold text-gray-400 uppercase">Suburban (1-6)</p><p className="font-bold text-blue-900">${zona.tarifaSuburban} <span className="font-normal text-xs">USD</span></p></div>
                      <div className="bg-white px-3 py-1 rounded-lg border shadow-sm"><p className="text-[10px] font-bold text-gray-400 uppercase">Sprinter (1-10)</p><p className="font-bold text-blue-900">${zona.tarifaSprinter} <span className="font-normal text-xs">USD</span></p></div>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-3">{t.step1.hotels_in_zone}:</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600">
                      {hotelesFiltrados.filter(h => h.zona === zona.id).map(hotel => (
                        <li key={hotel.id} className="flex items-start gap-2">
                          <Check size={14} className="text-green-500 mt-0.5 shrink-0" />
                          <span className={busquedaHotel && hotel.nombre.toLowerCase().includes(busquedaHotel.toLowerCase()) ? 'font-bold text-gray-900 bg-yellow-100 px-1 rounded' : ''}>{hotel.nombre}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-300"><p className="text-gray-500 font-medium">{t.step1.not_found}</p></div>
            )}
          </div>
        </div>

        {/* 🔥 4 BENEFICIOS (ENTRE ZONAS Y FAQ) 🔥 */}
        <div className="max-w-5xl mx-auto mb-16 bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="space-y-8 md:space-y-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Clock size={32} className="text-blue-900" /></div>
              <div>
                <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Soporte en Línea 24/7' : '24 / 7 Online Support'}</h3>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Nos esforzamos por responder lo más rápido posible. Contáctanos por WhatsApp al +52 612 194 3286 en cualquier momento.' : 'We strive to respond as quickly as possible. Reach out via WhatsApp at +52 612 194 3286 anytime for immediate assistance.'}</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Calendar size={32} className="text-blue-900" /></div>
              <div>
                <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Asistencia de Itinerario Personalizada' : 'Personalized Itinerary Assistance'}</h3>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Si necesitas ajustar un horario o hacer una cancelación, nuestro equipo local te asistirá de inmediato.' : 'We have personalized assistance because sometimes you need to move a schedule or make a cancellation, our team will assist you.'}</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Baby size={32} className="text-blue-900" /></div>
              <div>
                <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Sillas de Seguridad Disponibles' : 'Child Safety Seats Available'}</h3>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'La seguridad de tu familia es nuestra prioridad. Proveemos sillas para bebés y asientos elevados sin costo adicional al reservar.' : 'Family safety is our priority. We provide infant car seats and booster seats completely free of charge upon request.'}</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Banknote size={32} className="text-blue-900" /></div>
              <div>
                <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Tarifas Accesibles y Transparentes' : 'Affordable Rates on Airport Transfers'}</h3>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Ofrecemos tarifas fijas y claras. Reserva con confianza sin preocuparte de cargos ocultos de última hora.' : 'With our efficient logistics, we offer transparent flat-rate pricing without any unexpected fees or hidden charges.'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 🔥 AQUÍ LLAMAS AL COMPONENTE FAQ QUE CREASTE 🔥 */}
        <FAQSection lang={lang} />

        {/* LOGOS DE PAGO Y TEXTO BILINGÜE AL FINAL */}
        <div className="w-full flex flex-col items-center pb-12 pt-6 px-4 max-w-4xl mx-auto text-center">
          <img src={`${process.env.PUBLIC_URL}/pago-tarjetas.png`} alt="Métodos de Pago" className="h-10 md:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity mb-6" alt="Private Cabo Airport Shuttle Service" />
          <h3 className="text-lg md:text-xl font-black text-gray-900 mb-3">
            {lang === 'es' ? 'Reserva en Línea Fácil y Opciones de Pago Flexibles' : 'Easy Online Booking and Flexible Payment Options'}
          </h3>
          <p className="text-sm md:text-base text-gray-500 leading-relaxed max-w-3xl">
            {lang === 'es'
              ? 'Sitio web de reservación fácil en tres clics en Ballard Tours. Simplemente ingrese su destino o lugar de recogida, elija su tipo de transporte y haga clic en enviar. Al final del formulario, encontrará la sección de pago, donde puede seleccionar entre las siguientes opciones: pagar con tarjeta de crédito, optar por el pago a la llegada o usar PayPal para mayor comodidad.'
              : 'Three-click easy reservation website. Simply enter your destination or pickup location, choose your shuttle type, and click submit. At the end of the form, you will find the payment section, where you can select from the following options: pay with a credit card, opt for payment on arrival, or use PayPal for convenience.'}
          </p>
        </div>

      </div>
    );
  };

  const renderPaso2 = () => {
    // VISTA DETALLADA DE TOUR
    if (servicioSeleccionado === 'tours' && reserva.tourId) {
      const tr = tours.find(t => t.id === reserva.tourId);
      return (
        <>
          <div className="animate-fade-in max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
            <div className="flex-1 bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="relative h-64 md:h-80 w-full group cursor-pointer" onClick={() => {
                const fotoActual = imagenTourDestacada || tr.imagenUrl;
                let index = tr.galeria ? tr.galeria.indexOf(fotoActual) : 0;
                if (index === -1) index = 0;
                setLightboxIndice(index);
                setLightboxAbierto(true);
              }}>
                <img src={imagenTourDestacada || tr.imagenUrl} alt={tr.nombre[lang]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Private Cabo Airport Shuttle Service" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/30 to-transparent pointer-events-none"></div>

                <button onClick={(e) => {
                  e.stopPropagation();
                  setReserva(prev => ({ ...prev, tourId: '' }));
                  setImagenTourDestacada('');
                }} className="absolute top-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-xl text-sm font-bold text-gray-800 flex items-center hover:bg-white transition-colors shadow-lg z-10"><ArrowLeft size={16} className="mr-2" /> {t.step2.choose_another}</button>

                <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none z-10">
                  <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">{tr.nombre[lang]}</h2>
                </div>
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <ImageIcon size={16} /> Ver fotos en grande
                </div>
              </div>

              <div className="p-6 md:p-8">
                <p className="text-gray-600 text-lg leading-relaxed mb-8">{tr.descripcion[lang]}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-green-50/50 border border-green-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <h4 className="font-bold text-green-800 mb-4 flex items-center gap-2"><CheckCircle size={20} /> {t.step2.includes || '¿Qué Incluye?'}</h4>
                    <ul className="space-y-3">
                      {tr.incluye[lang].map((item, idx) => (<li key={idx} className="flex items-start text-gray-700 text-sm gap-2"><Check size={16} className="text-green-500 shrink-0 mt-0.5" /> {item}</li>))}
                    </ul>
                  </div>
                  <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <h4 className="font-bold text-orange-800 mb-4 flex items-center gap-2"><Info size={20} /> {tr.id === 'arco' ? (lang === 'es' ? 'Recomendaciones' : 'Recommendations') : (t.step2.reqs || 'Antes de Reservar / Seguridad')}</h4>
                    <ul className="space-y-3">
                      {Array.isArray(tr.requisitos[lang])
                        ? tr.requisitos[lang].map((item, idx) => (<li key={idx} className="flex items-start text-gray-700 text-sm gap-2"><span className="text-orange-500 font-bold mt-0.5">•</span> {item}</li>))
                        : <p className="text-gray-700 text-sm">{tr.requisitos[lang]}</p>
                      }
                    </ul>
                  </div>
                  {tr.cargosExtra && (
                    <div className="bg-red-50/50 border border-red-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <h4 className="font-bold text-red-800 mb-4 flex items-center gap-2"><Banknote size={20} /> Cargos Extra / Opcionales</h4>
                      <ul className="space-y-3">
                        {tr.cargosExtra[lang].map((item, idx) => (<li key={idx} className="flex items-start text-gray-700 text-sm gap-2"><span className="text-red-500 font-bold mt-0.5">+</span> {item}</li>))}
                      </ul>
                    </div>
                  )}
                  {tr.recomendaciones && (
                    <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <h4 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><ShieldCheck size={20} /> Recomendaciones</h4>
                      <ul className="space-y-3">
                        {tr.recomendaciones[lang].map((item, idx) => (<li key={idx} className="flex items-start text-gray-700 text-sm gap-2"><span className="text-blue-500 font-bold mt-0.5">✓</span> {item}</li>))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-100">
                  <p className="text-gray-800 font-bold flex items-center gap-2"><Clock size={20} className="text-blue-900" /> {tr.duracion[lang]}</p>
                  {tr.especial && <p className="text-sm text-blue-900 font-medium">Nota: Mínimo {tr.minPax} personas.</p>}
                </div>

                {tr.galeria && tr.galeria.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><ImageIcon size={20} className="text-blue-900" /> Galería de Imágenes</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {tr.galeria.map((foto, idx) => (
                        <img key={idx} src={foto} alt={`${tr.nombre[lang]} foto ${idx + 1}`} onClick={() => setImagenTourDestacada(foto)} className="w-full h-32 object-cover rounded-xl shadow-sm hover:scale-110 transition-transform duration-300 cursor-pointer" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full lg:w-[400px] flex-shrink-0 animate-fade-in">
              <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 p-6 md:p-8 sticky top-28">
                <h3 className="font-bold text-gray-800 mb-4">
                  Participantes
                  {tr.edadMinima > 0 && (
                    <span className="text-sm text-red-500 font-normal ml-2">
                      (Edad mínima: {tr.edadMinima} años)
                    </span>
                  )}
                </h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step2.tour_date}</label>
                    <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} /><input type="date" name="fechaActividad" value={reserva.fechaActividad || reserva.fechaLlegada} onChange={(e) => setReserva(prev => ({ ...prev, fechaActividad: e.target.value, fechaLlegada: prev.fechaLlegada || e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-blue-900 outline-none" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">{lang === 'es' ? 'Llegada a Cabo' : 'Arrival in Cabo'}</label>
                      <input type="date" name="fechaLlegada" value={reserva.fechaLlegada} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-blue-900 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">{lang === 'es' ? 'Salida de Cabo' : 'Departure from Cabo'}</label>
                      <input type="date" name="fechaSalida" value={reserva.fechaSalida} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-blue-900 outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step2.pax} <span className="text-xs text-gray-400 font-normal">{t.step2.pax_min.replace('{n}', tr.minPax)}</span></label>
                    <div className="relative"><Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} /><input type="number" min={tr.minPax} max="20" name="pasajeros" value={reserva.pasajeros} onChange={handleChange} className={`w-full bg-white border rounded-lg pl-10 p-3 text-gray-800 outline-none transition-all ${servicioSeleccionado === 'tours' && reserva.pasajeros < 2 ? 'bg-red-50 border-red-500 text-red-700' : 'border-gray-300'}`} /></div>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mt-4">
                    <h4 className="text-sm font-bold text-gray-900 mb-3">{t.step2.participants}</h4>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                      {reserva.participantes.map((part, index) => (
                        <div key={index} className="grid grid-cols-6 gap-2">
                          <div className="col-span-1 flex items-center justify-center bg-blue-900 text-white rounded-lg text-xs font-bold">{index + 1}</div>
                          <input type="text" placeholder={t.step2.name} value={part.nombre} onChange={(e) => handleParticipanteChange(index, 'nombre', e.target.value)} className="col-span-3 bg-white border border-gray-200 rounded-lg px-2 py-2 text-xs focus:ring-2 focus:ring-blue-900 outline-none" />
                          <input
                            type="number"
                            placeholder={t.step2.age}
                            min="1"
                            value={part.edad}
                            onChange={(e) => handleParticipanteChange(index, 'edad', e.target.value)}
                            className={`col-span-2 bg-white border rounded-lg p-2 text-sm outline-none transition-all ${part.edad && parseInt(part.edad) < (tr.edadMinima || 0)
                              ? 'bg-red-50 border-red-500 text-red-700 font-bold'
                              : 'border-gray-200 text-gray-800'
                              }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="text-gray-700 text-sm font-bold mb-2 block">¿Dónde te recogemos? / Comentarios</label>
                    <textarea className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800" rows="3" placeholder="Ej: Hotel Riu Palace, Airbnb en el centro, etc..." value={reserva.comentarios || ''} onChange={(e) => setReserva({ ...reserva, comentarios: e.target.value })}></textarea>
                  </div>
                  <div className="border-t border-gray-100 pt-6 mt-6">
                    {reserva.tourId === 'camellos' && (
                      <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs font-semibold mb-4 leading-relaxed animate-fade-in">
                        ⚠️ Importante: El costo de entrada al parque es de $25 USD por persona, el cual se pagará directamente en las taquillas el día de tu actividad.
                      </div>
                    )}
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <p className="text-gray-500 font-medium">{t.step2.summary}</p>
                        {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-xs text-green-600 font-bold mt-1">{discountLabel}</p>}

                      </div>

                      <div className="text-right">

                        {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-sm text-gray-400 line-through">${detallesPrecio.precioBase.toFixed(2)}</p>}

                        <p className="text-3xl font-extrabold text-blue-900">${detallesPrecio.total.toFixed(2)} <span className="text-sm text-gray-500 font-normal">USD</span></p>

                      </div>

                    </div>

                    <button onClick={agregarAlCombo} disabled={!puedeAvanzarPaso2()} className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all text-lg ${puedeAvanzarPaso2() ? 'bg-blue-900 hover:bg-blue-800 text-white shadow-lg shadow-blue-900/30' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>

                      <Plus size={20} className="mr-2" /> {t.cart?.add || 'Añadir a mi combo'}

                    </button>

                  </div>

                </div>

              </div>

            </div>

          </div>



          {lightboxAbierto && (

            <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setLightboxAbierto(false)}>

              <button className="absolute top-6 right-6 md:top-10 md:right-10 text-white/70 hover:text-white p-2 z-[10000] text-5xl md:text-6xl leading-none transition-colors" onClick={() => setLightboxAbierto(false)}>&times;</button>

              <div className="relative w-full max-w-7xl h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>

                {tr.galeria && tr.galeria.length > 1 && (

                  <>

                    <button className="absolute left-2 md:left-8 text-white/60 hover:text-white p-2 text-6xl md:text-8xl leading-none transition-colors z-[10000] bg-black/40 hover:bg-black/80 rounded-full w-14 h-14 md:w-20 md:h-20 flex items-center justify-center pb-3" onClick={() => setLightboxIndice((prev) => (prev - 1 + tr.galeria.length) % tr.galeria.length)}>&#8249;</button>

                    <button className="absolute right-2 md:right-8 text-white/60 hover:text-white p-2 text-6xl md:text-8xl leading-none transition-colors z-[10000] bg-black/40 hover:bg-black/80 rounded-full w-14 h-14 md:w-20 md:h-20 flex items-center justify-center pb-3" onClick={() => setLightboxIndice((prev) => (prev + 1) % tr.galeria.length)}>&#8250;</button>

                  </>

                )}

                <img src={tr.galeria ? tr.galeria[lightboxIndice] : (imagenTourDestacada || tr.imagenUrl)} alt="Zoom Tour" className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl animate-fade-in" alt="Private Cabo Airport Shuttle Service" />
              </div>
              {tr.galeria && tr.galeria.length > 1 && (
                <div className="absolute bottom-6 md:bottom-10 text-white/80 font-bold text-lg md:text-xl tracking-widest bg-black/50 px-6 py-2 rounded-full z-[10000]">
                  {lightboxIndice + 1} / {tr.galeria.length}
                </div>
              )}
            </div>
          )}
        </>
      );
    }

    // VISTA FORMULARIO GENERAL
    return (
      <div className="animate-fade-in flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            {servicioSeleccionado === 'tours' ? <Compass className="text-blue-900" /> : <MapPin className="text-blue-900" />}
            {servicioSeleccionado === 'tours' ? t.step2.select_exp : t.step2.details}
          </h3>
          <div className="space-y-6">

            {servicioSeleccionado !== 'tours' && (
              <>
                <div className="w-full mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
                  <button onClick={() => { setServicioSeleccionado(''); setBusquedaHotelPrincipal(''); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition group">
                    <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span> {lang === 'es' ? 'Volver a las opciones' : 'Back to options'}
                  </button>
                  <button onClick={() => {
                    setPaso(1); limpiarFormularioActivo(); window.scrollTo(0, 0);
                  }}
                    className="text-gray-500 font-semibold flex items-center hover:text-gray-800 transition bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-lg"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                    {lang === 'es' ? 'Ir al inicio' : 'Start over'}
                  </button>
                </div>

                <div className="flex flex-col relative mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2">Selecciona tu hotel</label>
                  <input type="text" placeholder="Escribe para buscar tu hotel..." value={busquedaHotelPrincipal} onChange={(e) => { setBusquedaHotelPrincipal(e.target.value); setMostrarDropdownHotelPrincipal(true); }} onFocus={() => setMostrarDropdownHotelPrincipal(true)} onBlur={() => setTimeout(() => setMostrarDropdownHotelPrincipal(false), 200)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-blue-900 outline-none transition bg-white text-gray-700" />
                  {mostrarDropdownHotelPrincipal && (
                    <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[76px] max-h-60 overflow-y-auto">
                      {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes((busquedaHotelPrincipal || '').toLowerCase())).map(hotel => (
                        <li key={hotel.id || hotel.nombre} onMouseDown={() => {
                          const zona = hotel.zonaId || hotel.zona || "1";
                          setReserva({ ...reserva, hotelId: hotel.nombre, zonaId: zona });
                          setBusquedaHotelPrincipal(`${hotel.nombre}`);
                          setMostrarDropdownHotelPrincipal(false);
                        }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 last:border-0 transition flex justify-between items-center"
                        >
                          <span>{hotel.nombre}</span><span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zonaId || hotel.zona || 1}</span>
                        </li>
                      ))
                      }
                      {hoteles.filter(h => h.nombre && h.nombre.toLowerCase().includes((busquedaHotelPrincipal || '').toLowerCase())).length === 0 && (
                        <li className="p-4 text-gray-500 text-sm text-center">No encontramos un hotel con ese nombre.</li>
                      )}
                    </ul>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step2.vehicle_type}</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {VEHICULOS.map(v => (
                      <div key={v.id} onClick={() => setReserva(prev => ({ ...prev, vehiculo: v.id }))} className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${reserva.vehiculo === v.id ? 'border-blue-900 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>
                        <div className="flex justify-between items-center mb-2"><span className="font-bold text-gray-900">{v.nombre}</span><Car className={reserva.vehiculo === v.id ? 'text-blue-900' : 'text-gray-400'} size={20} /></div>
                        <p className="text-xs text-gray-500">{v.descripcion[lang]}</p>
                        <p className="text-xs font-semibold text-gray-700 mt-2 flex items-center gap-1"><Users size={14} /> {t.step2.max_pax.replace('{n}', v.maxPax)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-6">
                  <div><label className="block text-sm font-semibold text-gray-700 mb-2">{lang === 'es' ? 'Fecha de Llegada' : 'Arrival Date'}</label><input type="date" name="fechaLlegada" value={reserva.fechaLlegada} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-2">{lang === 'es' ? 'Fecha de Salida / Regreso' : 'Departure / Return Date'}</label><input type="date" name="fechaSalida" value={reserva.fechaSalida} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" /></div>
                  <div className="md:col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">{t.step2.pax}</label><input
                    type="number" name="pasajeros" min="1" max="10" value={reserva.pasajeros}
                    onChange={(e) => {
                      let numPasajeros = parseInt(e.target.value);
                      if (isNaN(numPasajeros) || numPasajeros < 1) numPasajeros = '';
                      if (numPasajeros > 10) numPasajeros = 10;
                      let nuevoVehiculo = reserva.vehiculo;
                      if (numPasajeros > 6) nuevoVehiculo = 'van';
                      setReserva({ ...reserva, pasajeros: numPasajeros, vehiculo: nuevoVehiculo });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 outline-none focus:border-blue-900 transition text-gray-700"
                  /></div>
                </div>

                <div className="border-t border-gray-100 pt-6 mt-6">
                  <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><Baby className="text-blue-900" /> {t.step2.extras_title}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">
                      <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.car_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>
                      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <button onClick={(e) => updateSeat(e, 'carSeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>
                        <span className="text-sm font-bold">{reserva.carSeat}</span>
                        <button onClick={(e) => updateSeat(e, 'carSeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">
                      <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.baby_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>
                      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">

                        <button onClick={(e) => updateSeat(e, 'babySeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>

                        <span className="text-sm font-bold">{reserva.babySeat}</span>

                        <button onClick={(e) => updateSeat(e, 'babySeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>

                      </div>

                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">

                      <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.booster_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>

                      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">

                        <button onClick={(e) => updateSeat(e, 'boosterSeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>

                        <span className="text-sm font-bold">{reserva.boosterSeat}</span>

                        <button onClick={(e) => updateSeat(e, 'boosterSeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>

                      </div>

                    </div>

                  </div>



                  <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${reserva.shoppingStop ? 'border-blue-900 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>

                    <input type="checkbox" name="shoppingStop" checked={reserva.shoppingStop} onChange={(e) => setReserva({ ...reserva, shoppingStop: e.target.checked })} className="w-5 h-5 accent-blue-900" />

                    <ShoppingBag className={reserva.shoppingStop ? 'text-blue-900' : 'text-gray-400'} size={24} />

                    <div className="flex-1">

                      <p className="font-bold text-gray-900">{t.step2.shopping_stop} <span className="text-blue-600 ml-2 font-extrabold">+$30 USD</span></p>

                      <p className="text-xs text-gray-500">{t.step2.shopping_stop_desc}</p>

                    </div>

                  </label>

                </div>

              </>

            )}



            {/* 1. MENÚ BIFURCADO (TOURS O ESPECIALES) */}
            {servicioSeleccionado === 'tours' && !reserva.tourId && !subCategoria && (
              <div className="max-w-4xl mx-auto mb-12 animate-fade-in">
                <div className="w-full mb-6 flex justify-start">
                  <button onClick={() => { setServicioSeleccionado(''); setPaso(1); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">
                    <span className="mr-2">←</span> {t.step2.back_home}
                  </button>
                </div>

                <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-8">{t.step2.select_category}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button onClick={() => setSubCategoria('tours')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition text-left w-full cursor-pointer flex flex-col group">
                    <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition"><Compass size={24} /></div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition">{t.step2.tours_only}</h3>
                    <p className="text-sm text-gray-500 mt-2">{t.step1.tours_desc}</p>
                  </button>
                  <button onClick={() => setSubCategoria('especiales')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition text-left w-full cursor-pointer flex flex-col group">
                    <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition"><Car size={24} /></div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition">{t.step2.special_title}</h3>
                    <p className="text-sm text-gray-500 mt-2">{t.step2.special_desc}</p>
                  </button>
                </div>
              </div>
            )}



            {/* 2. CATÁLOGO DE SERVICIOS ESPECIALES */}
            {servicioSeleccionado === 'tours' && !reserva.tourId && subCategoria === 'especiales' && (
              <div className="max-w-4xl mx-auto mb-12 animate-fade-in">

                {/* VISTA A: LAS 4 TARJETAS */}
                {!vistaEspecial && (
                  <div className="w-full">
                    <div className="w-full mb-6 flex justify-start">
                      <button onClick={() => setSubCategoria('')} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">
                        <span className="mr-2">←</span> {lang === 'es' ? 'Volver a Categorías' : 'Back to categories'}
                      </button>
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-8">
                      {lang === 'es' ? 'Servicios Especiales' : 'Special Services'}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div onClick={() => setVistaEspecial('cenas')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition cursor-pointer text-left group flex flex-col h-full">
                        <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">

                            <path d="M6 3 C 4.5 3, 4 5, 4 7 C 4 9, 4.5 10, 6 10 C 7.5 10, 8 9, 8 7 C 8 5, 7.5 3, 6 3 Z" />
                            <path d="M6 10 V 21" />
                            <path d="M10 3 V 7 C 10 8.5, 11 9.5, 12 9.5 C 13 9.5, 14 8.5, 14 7 V 3" />
                            <path d="M12 3 V 21" />
                            <path d="M18 3 H 19.5 C 20.5 3, 21 4, 21 6 V 9 C 21 10, 20.5 10.5, 19.5 10.5 H 18" />
                            <path d="M18 3 V 21" />
                          </svg>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition-colors">Cenas y Restaurantes</h3>
                        <p className="text-sm text-gray-500 mt-2 flex-grow">Disfruta tu velada sin preocuparte por el volante.</p>
                        <div className="mt-auto pt-4 inline-flex items-center text-sm font-bold text-blue-900 group-hover:translate-x-1 transition-transform">
                          Configurar Traslado <span className="ml-1">›</span>
                        </div>
                      </div>



                      <div onClick={() => setVistaEspecial('nightlife')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition cursor-pointer text-left group flex flex-col h-full">
                        <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors text-2xl">🍸</div>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition-colors">Nightlife</h3>
                        <p className="text-sm text-gray-500 mt-2 flex-grow">Transporte seguro para disfrutar la vida nocturna de Los Cabos.</p>
                        <div className="mt-auto pt-4 inline-flex items-center text-sm font-bold text-blue-900 group-hover:translate-x-1 transition-transform">
                          Configurar Traslado <span className="ml-1">›</span>
                        </div>
                      </div>

                      <div onClick={() => setVistaEspecial('hotel')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition cursor-pointer text-left group flex flex-col h-full">
                        <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors"><Car size={24} /></div>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition-colors">Traslado de Hotel a Hotel</h3>
                        <p className="text-sm text-gray-500 mt-2 flex-grow">Cambia de resort con total comodidad y espacio para tu equipaje.</p>
                        <div className="mt-auto pt-4 inline-flex items-center text-sm font-bold text-blue-900 group-hover:translate-x-1 transition-transform">
                          Configurar Traslado <span className="ml-1">›</span>
                        </div>
                      </div>

                      <div onClick={() => setVistaEspecial('golf')} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition cursor-pointer text-left group flex flex-col h-full">
                        <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="8" r="6" />
                            <path d="M11.5 6 v .01" />
                            <path d="M14 7.5 v .01" />
                            <path d="M13 10 v .01" />
                            <path d="M10 8.5 v .01" />
                            <path d="M9 13.8 Q 11 15 11 18 V 21" />
                            <path d="M15 13.8 Q 13 15 13 18 V 21" />
                            <path d="M8 21 H 16" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-900 transition-colors">Campos de Golf</h3>
                        <p className="text-sm text-gray-500 mt-2 flex-grow">Transporte ida y vuelta a los mejores campos de Los Cabos.</p>
                        <div className="mt-auto pt-4 inline-flex items-center text-sm font-bold text-blue-900 group-hover:translate-x-1 transition-transform">
                          Configurar Traslado <span className="ml-1">›</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}



                {/* VISTA B: FORMULARIO DE CENAS */}
                {vistaEspecial === 'cenas' && (
                  <div className="animate-fade-in">
                    <div className="w-full mb-6 flex justify-start">
                      <button onClick={() => { setVistaEspecial(null); setCenaOrigen(''); setCenaDestino(''); setCenaPax('1-4'); setCenaRestauranteNombre(''); setCenaHoraReserva(''); setCenaHoraRegreso(''); setCenaHora(''); setBusquedaCenaOrigen(''); setReserva(prev => ({ ...prev, rosas: false, vino: false, vinoEspumoso: false })); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">
                        <span className="mr-2">←</span> {lang === 'es' ? 'Volver a Servicios Especiales' : 'Back to Special Services'}
                      </button>
                    </div>

                    {(() => {

                      const matrizPreciosCenas = {
                        'sjc': { '1': 120, '2': 150, '3': 170, '4': 250 },
                        'corredor': { '1': 140, '2': 120, '3': 150, '4': 200 },
                        'csl': { '1': 170, '2': 150, '3': 140, '4': 220 },
                        'pacifico': { '1': 250, '2': 230, '3': 220, '4': 220 }
                      };

                      const recargoCenas = { '1-4': 0, '5-8': 30, '9-10': 45 };

                      let totalPrecioCena = 0;
                      if (vistaEspecial === 'cenas' && cenaOrigen && cenaDestino) {
                        const zonaSeleccionada = String(cenaOrigen.split('|')[1]) || "1";
                        const precioBase = Number(matrizPreciosCenas[cenaDestino]?.[zonaSeleccionada] || 0);
                        totalPrecioCena = precioBase + Number(recargoCenas[cenaPax] || 0);
                      }



                      const costoExtras = (reserva.rosas ? 50 : 0) + (reserva.vino ? 70 : 0) + (reserva.vinoEspumoso ? 70 : 0);
                      const granTotalCena = totalPrecioCena > 0 ? totalPrecioCena + costoExtras : 0;

                      return (

                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8">
                          <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-4 text-sm font-semibold mb-6 flex items-start gap-3">
                            <Info size={20} className="shrink-0 mt-0.5" />
                            <p>El servicio de traslado para cenas contempla un <strong>máximo de 3 horas</strong> de espera en el restaurante. Por favor, organiza tus horarios de regreso tomando esto en cuenta.</p>
                          </div>

                          <div className="mb-8">
                            <h2 className="text-2xl font-extrabold text-gray-900">Reserva de Transporte para Cenas</h2>
                            <p className="text-sm text-gray-500">Completa los datos para calcular tu tarifa y asegurar tu traslado.</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col relative">
                              <label className="text-sm font-semibold text-gray-700 mb-2">¿De dónde sales?</label>
                              <input type="text" placeholder="Escribe para buscar tu hotel..." value={busquedaCenaOrigen} onChange={(e) => { setBusquedaCenaOrigen(e.target.value); setMostrarDropdownCena(true); if (e.target.value === '') setCenaOrigen(''); }} onFocus={() => setMostrarDropdownCena(true)} onBlur={() => setTimeout(() => setMostrarDropdownCena(false), 200)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none transition text-gray-700" />
                              {mostrarDropdownCena && (

                                <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[76px] max-h-60 overflow-y-auto">
                                  {hoteles.filter(h => h.nombre.toLowerCase().includes((busquedaCenaOrigen || '').toLowerCase())).map(hotel => (
                                    <li key={hotel.id} onMouseDown={() => { const zona = hotel.zonaId || hotel.zona || "1"; setCenaOrigen(`${hotel.nombre}|${zona}`); setBusquedaCenaOrigen(`${hotel.nombre} (Zona ${zona})`); setMostrarDropdownCena(false); }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 last:border-0 transition flex justify-between" >
                                      <span>{hotel.nombre}</span><span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zona}</span>
                                    </li>
                                  ))
                                  }
                                </ul>
                              )}
                            </div>
                            <div className="flex flex-col">
                              <label className="text-sm font-semibold text-gray-700 mb-2">¿En qué área está el restaurante?</label>
                              <select value={cenaDestino} onChange={(e) => setCenaDestino(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">
                                <option value="" disabled>Selecciona una opción...</option>
                                <option value="sjc">San José del Cabo</option>
                                <option value="corredor">Corredor Turístico</option>
                                <option value="csl">Cabo San Lucas</option>
                                <option value="pacifico">Sitio Pacífico</option>
                              </select>
                            </div>

                            <div className="flex flex-col">
                              <label className="text-sm font-semibold text-gray-700 mb-2">Nombre exacto del Restaurante</label>
                              <input type="text" placeholder="Ej. Flora Farms, Acre, etc." value={cenaRestauranteNombre} onChange={(e) => setCenaRestauranteNombre(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />
                            </div>

                            <div className="flex flex-col">
                              <label className="text-sm font-semibold text-gray-700 mb-2">Número de Pasajeros</label>
                              <select value={cenaPax} onChange={(e) => setCenaPax(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">
                                <option value="1-4">1 a 4 Pasajeros</option>
                                <option value="5-8">5 a 8 Pasajeros</option>
                                <option value="9-10">9 a 10 Pasajeros</option>
                              </select>
                            </div>

                            <div className="flex flex-col md:col-span-2">
                              <label className="text-sm font-semibold text-gray-700 mb-2">Fecha de la Cena</label>
                              <input type="date" name="fechaActividad" value={reserva.fechaActividad} onChange={handleChange} className="w-full md:w-1/2 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />
                            </div>

                            <div className="flex flex-col md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="flex flex-col">
                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de recolección (Hotel)</label>
                                <input type="time" value={cenaHora} onChange={(e) => setCenaHora(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de reserva (Restaurante)</label>
                                <input type="time" value={cenaHoraReserva} onChange={(e) => setCenaHoraReserva(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />
                              </div>

                              <div className="flex flex-col">
                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de regreso (Restaurante)</label>
                                <input type="time" value={cenaHoraRegreso} onChange={(e) => setCenaHoraRegreso(e.target.value)} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700 ${calculoHorasCena.error ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} />
                              </div>

                              {calculoHorasCena.error && (
                                <div className="md:col-span-3">
                                  <p className="text-xs text-red-500 font-bold">⚠️ Estás programando {Math.floor(calculoHorasCena.diffMin / 60)}h {calculoHorasCena.diffMin % 60}m de espera. El máximo incluido es de 3 horas.</p>
                                </div>
                              )}
                            </div>

                            <div className="border-t border-gray-100 pt-6 mt-2 md:col-span-2">
                              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">✨ Hazlo Especial</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${reserva.rosas ? 'border-pink-500 bg-pink-50' : 'border-gray-200 hover:border-pink-200'}`}>
                                  <input type="checkbox" checked={reserva.rosas} onChange={(e) => setReserva({ ...reserva, rosas: e.target.checked })} className="w-5 h-5 accent-pink-600" />
                                  <div className="text-2xl">🌹</div>
                                  <div className="flex-1">
                                    <p className="font-bold text-gray-900 text-sm leading-tight">Rosas <span className="text-pink-600 block font-extrabold mt-1">+$50 USD</span></p>
                                  </div>
                                </label>
                                <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${reserva.vino ? 'border-purple-800 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}>
                                  <input type="checkbox" checked={reserva.vino} onChange={(e) => setReserva({ ...reserva, vino: e.target.checked })} className="w-5 h-5 accent-purple-800" />
                                  <div className="text-2xl">🍷</div>
                                  <div className="flex-1">
                                    <p className="font-bold text-gray-900 text-sm leading-tight">Botella de Vino <span className="text-purple-800 block font-extrabold mt-1">+$70 USD</span></p>
                                  </div>
                                </label>
                                <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${reserva.vinoEspumoso ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}>
                                  <input type="checkbox" checked={reserva.vinoEspumoso} onChange={(e) => setReserva({ ...reserva, vinoEspumoso: e.target.checked })} className="w-5 h-5 accent-amber-600" />
                                  <div className="text-2xl">🥂</div>

                                  <div className="flex-1">
                                    <p className="font-bold text-gray-900 text-sm leading-tight">Vino Espumoso <span className="text-amber-600 block font-extrabold mt-1">+$70 USD</span></p>
                                  </div>
                                </label>
                              </div>
                            </div>

                            <div className="md:col-span-2 mt-4 bg-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-md">
                              <div className="mb-4 md:mb-0 text-center md:text-left">
                                <p className="text-sm text-gray-400 font-medium mb-1">Costo de este servicio (USD)</p>
                                {(currentUser?.role === 'agency' || appliedPromo) && granTotalCena > 0 && (
                                  <p className="text-sm text-green-400 mb-1 line-through">${granTotalCena.toFixed(2)}</p>
                                )}
                                <h3 className="text-4xl md:text-5xl font-bold tracking-tight">
                                  {granTotalCena > 0 ? `$${(currentUser?.role === 'agency' ? granTotalCena * 0.8 : (appliedPromo ? granTotalCena * 0.9 : granTotalCena)).toFixed(2)}` : '---'}
                                </h3>
                                {granTotalCena === 0 ? (
                                  <p className="text-xs text-yellow-400 mt-2 font-medium">Selecciona área del restaurante para calcular</p>
                                ) : (
                                  <div className="mt-2">
                                    {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-xs text-green-400 font-bold mb-1">✓ {discountLabel}</p>}
                                    <p className="text-xs text-gray-400 flex items-center justify-center md:justify-start"><CheckCircle size={14} className="mr-1" /> Impuestos incluidos</p>
                                  </div>
                                )}
                              </div>
                              <button
                                disabled={!cenaOrigen || !cenaDestino || !cenaRestauranteNombre || !cenaHora || !cenaHoraReserva || !cenaHoraRegreso || calculoHorasCena.error}
                                onClick={() => {
                                  const nueva = { ...reserva, tipoEspecial: 'cena', precioBaseEspecial: granTotalCena, cenaRestaurante: cenaRestauranteNombre, cenaOrigen, cenaPax, cenaHora, cenaHoraReserva, cenaHoraRegreso };
                                  setReserva(nueva);
                                  agregarAlCombo(nueva);
                                }}
                                className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                                <Plus size={20} className="mr-2" /> Añadir a mi Combo
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* --- VISTA C: FORMULARIO TRASLADO HOTEL A HOTEL --- */}

                {vistaEspecial === 'hotel' && (

                  <div className="animate-fade-in">

                    <div className="w-full mb-6 flex justify-start">

                      <button onClick={() => { setVistaEspecial(null); setHotelOrigen(''); setHotelDestino(''); setHotelPax('1-4'); setBusquedaHhOrigen(''); setHotelHora(''); setHotelNombre(''); setReserva(prev => ({ ...prev, shoppingStop: false, carSeat: 0, babySeat: 0, boosterSeat: 0 })); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">

                        <span className="mr-2">←</span> {lang === 'es' ? 'Volver a Servicios Especiales' : 'Back to Special Services'}

                      </button>

                    </div>



                    {(() => {

                      const matrizPreciosHotel = {
                        'sjc': { '1': 50, '2': 80, '3': 110, '4': 140 },
                        'csl': { '1': 110, '2': 90, '3': 60, '4': 50 },
                        'corredor': { '1': 80, '2': 60, '3': 70, '4': 90 },
                        'pacifico': { '1': 200, '2': 180, '3': 160, '4': 160 }
                      };

                      const recargoHotel = { '1-4': 0, '5-8': 20, '9-10': 30 };



                      let totalPrecioHotel = 0;

                      if (hotelOrigen && hotelDestino) {

                        const zonaSeleccionada = hotelOrigen.split('|')[1] || "1";

                        const precioBase = Number(matrizPreciosHotel[hotelDestino]?.[zonaSeleccionada] || 0);

                        totalPrecioHotel = precioBase + Number(recargoHotel[hotelPax] || 0);

                      }



                      return (

                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8">

                          <div className="mb-8">

                            <h2 className="text-2xl font-extrabold text-gray-900">Traslado entre Hoteles</h2>

                            <p className="text-sm text-gray-500">Dinos en qué hotel te encuentras y a cuál te mudas para asegurar tu transporte.</p>

                          </div>



                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div className="flex flex-col relative">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Hotel de Origen (Check-out)</label>

                              <input type="text" placeholder="Escribe para buscar tu hotel actual..." value={busquedaHhOrigen} onChange={(e) => { setBusquedaHhOrigen(e.target.value); setMostrarDropdownHotelOrigen(true); if (e.target.value === '') setHotelOrigen(''); }} onFocus={() => setMostrarDropdownHotelOrigen(true)} onBlur={() => setTimeout(() => setMostrarDropdownHotelOrigen(false), 200)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none transition bg-white text-gray-700" />

                              {mostrarDropdownHotelOrigen && (

                                <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[76px] max-h-60 overflow-y-auto">

                                  {hoteles.filter(h => h.nombre.toLowerCase().includes((busquedaHhOrigen || '').toLowerCase())).map(hotel => (

                                    <li key={hotel.id} onMouseDown={() => { const zona = hotel.zonaId || hotel.zona || "1"; setHotelOrigen(`${hotel.nombre}|${zona}`); setBusquedaHhOrigen(`${hotel.nombre} (Zona ${zona})`); setMostrarDropdownHotelOrigen(false); }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 last:border-0 transition flex justify-between" >

                                      <span>{hotel.nombre}</span><span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zona}</span>

                                    </li>

                                  ))}

                                </ul>

                              )}

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Zona del nuevo Hotel</label>

                              <select value={hotelDestino} onChange={(e) => setHotelDestino(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="" disabled>Selecciona la zona...</option>

                                <option value="sjc">San José del Cabo</option>

                                <option value="csl">Cabo San Lucas</option>

                                <option value="corredor">Corredor Turístico</option>

                                <option value="pacifico">Zona del Pacífico</option>

                              </select>

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Nombre exacto del nuevo Hotel</label>

                              <input type="text" value={hotelNombre} onChange={(e) => setHotelNombre(e.target.value)} placeholder="Ej. Hard Rock Hotel, Riu Palace..." className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Número de Pasajeros</label>

                              <select value={hotelPax} onChange={(e) => setHotelPax(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="1-4">1 a 4 Pasajeros</option>

                                <option value="5-8">5 a 8 Pasajeros</option>

                                <option value="9-10">9 a 10 Pasajeros</option>

                              </select>

                            </div>



                            <div className="flex flex-col md:col-span-2">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Fecha del Traslado</label>

                              <input type="date" name="fechaActividad" value={reserva.fechaActividad} onChange={handleChange} className="w-full md:w-1/2 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>

                            <div className="flex flex-col md:col-span-2">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Hora de Pick-up</label>

                              <input type="time" value={hotelHora} onChange={(e) => setHotelHora(e.target.value)} className="w-full md:w-1/2 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                              <p className="text-xs text-blue-600 mt-2 font-medium">Sugerencia: Revisa los horarios de check-out en tu hotel actual y check-in en tu destino para programar tu traslado sin inconvenientes.</p>

                            </div>



                            <div className="border-t border-gray-100 pt-6 mt-2 md:col-span-2">

                              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><Baby className="text-blue-900" /> {t.step2.extras_title}</h4>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">

                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">

                                  <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.car_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>

                                  <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">

                                    <button onClick={(e) => updateSeat(e, 'carSeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>

                                    <span className="text-sm font-bold">{reserva.carSeat}</span>

                                    <button onClick={(e) => updateSeat(e, 'carSeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>

                                  </div>

                                </div>

                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">

                                  <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.baby_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>

                                  <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">

                                    <button onClick={(e) => updateSeat(e, 'babySeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>

                                    <span className="text-sm font-bold">{reserva.babySeat}</span>

                                    <button onClick={(e) => updateSeat(e, 'babySeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>

                                  </div>

                                </div>

                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-between">

                                  <div className="mb-3"><p className="font-bold text-gray-800 text-sm">{t.step2.booster_seat}</p><p className="text-xs text-green-600 font-bold">{t.step2.free}</p></div>

                                  <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg overflow-hidden">

                                    <button onClick={(e) => updateSeat(e, 'boosterSeat', false)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 font-bold">-</button>

                                    <span className="text-sm font-bold">{reserva.boosterSeat}</span>

                                    <button onClick={(e) => updateSeat(e, 'boosterSeat', true)} className="w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold">+</button>

                                  </div>

                                </div>

                              </div>

                              <label className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${reserva.shoppingStop ? 'border-blue-900 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>

                                <input type="checkbox" name="shoppingStop" checked={reserva.shoppingStop} onChange={(e) => setReserva({ ...reserva, shoppingStop: e.target.checked })} className="w-5 h-5 accent-blue-900" />

                                <ShoppingBag className={reserva.shoppingStop ? 'text-blue-900' : 'text-gray-400'} size={24} />

                                <div className="flex-1">

                                  <p className="font-bold text-gray-900">{t.step2.shopping_stop} <span className="text-blue-600 ml-2 font-extrabold">+$30 USD</span></p>

                                  <p className="text-xs text-gray-500">{t.step2.shopping_stop_desc}</p>

                                </div>

                              </label>

                            </div>



                            <div className="md:col-span-2 mt-4 bg-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-md">

                              <div className="mb-4 md:mb-0 text-center md:text-left">

                                <p className="text-sm text-gray-400 font-medium mb-1">Costo de este servicio (USD)</p>

                                {(currentUser?.role === 'agency' || appliedPromo) && totalPrecioHotel > 0 && (

                                  <p className="text-sm text-green-400 mb-1 line-through">${(totalPrecioHotel + (reserva.shoppingStop ? 30 : 0)).toFixed(2)}</p>

                                )}

                                <h3 className="text-4xl md:text-5xl font-bold tracking-tight">

                                  {totalPrecioHotel > 0 ? `$${(currentUser?.role === 'agency' ? (totalPrecioHotel + (reserva.shoppingStop ? 30 : 0)) * 0.8 : (appliedPromo ? (totalPrecioHotel + (reserva.shoppingStop ? 30 : 0)) * 0.9 : (totalPrecioHotel + (reserva.shoppingStop ? 30 : 0)))).toFixed(2)}` : '---'}

                                </h3>

                                {totalPrecioHotel === 0 ? (

                                  <p className="text-xs text-yellow-400 mt-2 font-medium">Selecciona origen y destino para calcular</p>

                                ) : (

                                  <div className="mt-2">

                                    {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-xs text-green-400 font-bold mb-1">✓ {discountLabel}</p>}

                                    <p className="text-xs text-gray-400 flex items-center justify-center md:justify-start"><CheckCircle size={14} className="mr-1" /> Impuestos incluidos</p>

                                  </div>

                                )}

                              </div>

                              <button

                                disabled={!hotelOrigen || !hotelDestino || !hotelNombre || !hotelHora}

                                onClick={() => {

                                  const nueva = { ...reserva, tipoEspecial: 'hotel-hotel', precioBaseEspecial: totalPrecioHotel + (reserva.shoppingStop ? 30 : 0), hhOrigen: hotelOrigen, hhDestino: hotelDestino, hhPax: hotelPax, hhHora: hotelHora };
                                  setReserva(nueva);
                                  agregarAlCombo(nueva);

                                }}

                                className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">

                                <Plus size={20} className="mr-2" /> Añadir a mi Combo

                              </button>

                            </div>

                          </div>

                        </div>

                      );

                    })()}

                  </div>

                )}



                {/* --- VISTA D: FORMULARIO DE GOLF --- */}

                {vistaEspecial === 'golf' && (

                  <div className="animate-fade-in">

                    <div className="w-full mb-6 flex justify-start">

                      <button onClick={() => { setVistaEspecial(null); setGolfOrigen(''); setGolfDestino(''); setGolfPax('1-4'); setGolfNombre(''); setGolfHora(''); setGolfHoraReserva(''); setGolfHoraRegreso(''); setBusquedaGolfOrigen(''); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">

                        <span className="mr-2">←</span> {lang === 'es' ? 'Volver a Servicios Especiales' : 'Back to Special Services'}

                      </button>

                    </div>



                    {(() => {

                      const matrizPreciosGolf = {
                        'sjc': { '1': 60, '2': 90, '3': 120, '4': 150 },
                        'csl': { '1': 110, '2': 85, '3': 65, '4': 50 },
                        'corredor': { '1': 80, '2': 60, '3': 70, '4': 95 },
                        'pacifico': { '1': 160, '2': 140, '3': 120, '4': 80 }
                      };

                      const recargoGolf = { '1-4': 0, '5-8': 40, '9-10': 60 };



                      let totalPrecioGolf = 0;

                      if (golfOrigen && golfDestino) {

                        const zonaSeleccionada = golfOrigen.split('|')[1] || "1";

                        const precioBase = Number(matrizPreciosGolf[golfDestino]?.[zonaSeleccionada] || 0);

                        totalPrecioGolf = precioBase + Number(recargoGolf[golfPax] || 0);

                      }



                      return (

                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8">

                          <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-4 text-sm font-semibold mb-6 flex items-start gap-3">

                            <Info size={20} className="shrink-0 mt-0.5" />

                            <p>El servicio de traslado para golf contempla un <strong>máximo de 3 horas</strong> de espera en el campo. Por favor, organiza tus horarios de regreso tomando esto en cuenta.</p>

                          </div>



                          <div className="mb-8">

                            <h2 className="text-2xl font-extrabold text-gray-900">Traslado a Campo de Golf</h2>

                            <p className="text-sm text-gray-500">Llega a tiempo a tu Tee Time. Contamos con vehículos espaciosos para tus palos de golf.</p>

                          </div>



                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div className="flex flex-col relative">

                              <label className="text-sm font-semibold text-gray-700 mb-2">¿En qué hotel te hospedas?</label>

                              <input type="text" placeholder="Escribe para buscar tu hotel..." value={busquedaGolfOrigen} onChange={(e) => { setBusquedaGolfOrigen(e.target.value); setMostrarDropdownGolfOrigen(true); if (e.target.value === '') setGolfOrigen(''); }} onFocus={() => setMostrarDropdownGolfOrigen(true)} onBlur={() => setTimeout(() => setMostrarDropdownGolfOrigen(false), 200)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none transition text-gray-700" />

                              {mostrarDropdownGolfOrigen && (

                                <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[76px] max-h-60 overflow-y-auto">

                                  {hoteles.filter(h => h.nombre.toLowerCase().includes((busquedaGolfOrigen || '').toLowerCase())).map(hotel => (

                                    <li key={hotel.id} onMouseDown={() => { const zona = hotel.zonaId || hotel.zona || "1"; setGolfOrigen(`${hotel.nombre}|${zona}`); setBusquedaGolfOrigen(`${hotel.nombre} (Zona ${zona})`); setMostrarDropdownGolfOrigen(false); }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 last:border-0 transition flex justify-between" >

                                      <span>{hotel.nombre}</span><span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zona}</span>

                                    </li>

                                  ))

                                  }

                                </ul>

                              )}

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Zona del Campo de Golf</label>

                              <select value={golfDestino} onChange={(e) => setGolfDestino(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="" disabled>Selecciona la zona...</option>

                                <option value="sjc">San José del Cabo</option>

                                <option value="csl">Cabo San Lucas</option>

                                <option value="corredor">Corredor Turístico</option>

                                <option value="pacifico">Sitio Pacífico</option>

                              </select>

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Nombre exacto del Campo</label>

                              <input type="text" value={golfNombre} onChange={(e) => setGolfNombre(e.target.value)} placeholder="Ej. Quivira, Cabo del Sol, Palmilla..." className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Número de Pasajeros</label>

                              <select value={golfPax} onChange={(e) => setGolfPax(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="1-4">1 a 4 Pasajeros</option>

                                <option value="5-8">5 a 8 Pasajeros</option>

                                <option value="9-10">9 a 10 Pasajeros</option>

                              </select>

                            </div>



                            <div className="flex flex-col md:col-span-2">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Fecha del Golf</label>

                              <input type="date" name="fechaActividad" value={reserva.fechaActividad} onChange={handleChange} className="w-full md:w-1/2 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>

                            <div className="flex flex-col md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de recolección (Hotel)</label>

                                <input type="time" value={golfHora} onChange={(e) => setGolfHora(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                              </div>

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de Tee Time (Campo)</label>

                                <input type="time" value={golfHoraReserva} onChange={(e) => setGolfHoraReserva(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                              </div>

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de regreso (Campo)</label>

                                <input type="time" value={golfHoraRegreso} onChange={(e) => setGolfHoraRegreso(e.target.value)} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700 ${calculoHorasGolf.error ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} />

                              </div>

                              {calculoHorasGolf.error && (

                                <div className="md:col-span-3">

                                  <p className="text-xs text-red-500 font-bold">⚠️ Estás programando {Math.floor(calculoHorasGolf.diffMin / 60)}h {calculoHorasGolf.diffMin % 60}m de espera. El máximo incluido es de 3 horas.</p>

                                </div>

                              )}

                            </div>



                            <div className="md:col-span-2 mt-4 bg-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-md">

                              <div className="mb-4 md:mb-0 text-center md:text-left">

                                <p className="text-sm text-gray-400 font-medium mb-1">Costo de este servicio (USD)</p>

                                {(currentUser?.role === 'agency' || appliedPromo) && totalPrecioGolf > 0 && (

                                  <p className="text-sm text-green-400 mb-1 line-through">${totalPrecioGolf.toFixed(2)}</p>

                                )}

                                <h3 className="text-4xl md:text-5xl font-bold tracking-tight">

                                  {totalPrecioGolf > 0 ? `$${(currentUser?.role === 'agency' ? totalPrecioGolf * 0.8 : (appliedPromo ? totalPrecioGolf * 0.9 : totalPrecioGolf)).toFixed(2)}` : '---'}

                                </h3>

                                {totalPrecioGolf === 0 ? (

                                  <p className="text-xs text-yellow-400 mt-2 font-medium">Selecciona hotel y campo para calcular</p>

                                ) : (

                                  <div className="mt-2">

                                    {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-xs text-green-400 font-bold mb-1">✓ {discountLabel}</p>}

                                    <p className="text-xs text-gray-400 flex items-center justify-center md:justify-start"><CheckCircle size={14} className="mr-1" /> Impuestos incluidos</p>

                                  </div>

                                )}

                              </div>

                              <button

                                disabled={!golfOrigen || !golfDestino || !golfNombre || !golfHora || !golfHoraReserva || !golfHoraRegreso || calculoHorasGolf.error}

                                onClick={() => {

                                  const nueva = { ...reserva, tipoEspecial: 'golf', precioBaseEspecial: totalPrecioGolf, golfOrigen, golfDestino, golfPax, golfNombre, golfHora, golfHoraReserva, golfHoraRegreso };
                                  setReserva(nueva);
                                  agregarAlCombo(nueva);

                                }}

                                className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">

                                <Plus size={20} className="mr-2" /> Añadir a mi Combo

                              </button>

                            </div>

                          </div>

                        </div>

                      );

                    })()}

                  </div>

                )}



                {/* --- VISTA E: FORMULARIO DE NIGHTLIFE --- */}

                {vistaEspecial === 'nightlife' && (

                  <div className="animate-fade-in">

                    <div className="w-full mb-6 flex justify-start">

                      <button onClick={() => { setVistaEspecial(null); setNightlifeOrigen(''); setNightlifeDestino(''); setNightlifePax('1-4'); setNightlifeLugarNombre(''); setNightlifeHora(''); setNightlifeHoraReserva(''); setNightlifeHoraRegreso(''); setBusquedaNightlifeOrigen(''); }} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">

                        <span className="mr-2">←</span> {lang === 'es' ? 'Volver a Servicios Especiales' : 'Back to Special Services'}

                      </button>

                    </div>



                    {(() => {

                      // Matriz con los precios exactos que pediste para Zona 1. Las demás zonas tienen un estimado para evitar errores si las seleccionan.

                      const matrizPreciosNightlife = {
                        'sjc': { '1': 200, '2': 250, '3': 300, '4': 350 },
                        'corredor': { '1': 250, '2': 200, '3': 250, '4': 300 },
                        'csl': { '1': 300, '2': 250, '3': 200, '4': 250 },
                        'pacifico': { '1': 380, '2': 330, '3': 280, '4': 200 }

                      };

                      const recargoNightlife = { '1-4': 0, '5-8': 40, '9-10': 50 };



                      let totalPrecioNightlife = 0;

                      if (nightlifeOrigen && nightlifeDestino) {

                        const zonaSeleccionada = String(nightlifeOrigen.split('|')[1]) || "1";

                        const precioBase = Number(matrizPreciosNightlife[nightlifeDestino]?.[zonaSeleccionada] || 0);

                        totalPrecioNightlife = precioBase + Number(recargoNightlife[nightlifePax] || 0);

                      }



                      return (

                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8">

                          <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-4 text-sm font-semibold mb-6 flex items-start gap-3">

                            <Info size={20} className="shrink-0 mt-0.5" />

                            <p>El servicio de traslado de vida nocturna contempla un <strong>máximo de 4 horas</strong> de espera. Por favor, organiza tus horarios de regreso tomando esto en cuenta.</p>

                          </div>



                          <div className="mb-8">

                            <h2 className="text-2xl font-extrabold text-gray-900">Reserva de Transporte Nightlife</h2>

                            <p className="text-sm text-gray-500">Completa los datos para calcular tu tarifa y asegurar tu traslado.</p>

                          </div>



                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div className="flex flex-col relative">

                              <label className="text-sm font-semibold text-gray-700 mb-2">¿De dónde sales?</label>

                              <input type="text" placeholder="Escribe para buscar tu hotel..." value={busquedaNightlifeOrigen} onChange={(e) => { setBusquedaNightlifeOrigen(e.target.value); setMostrarDropdownNightlife(true); if (e.target.value === '') setNightlifeOrigen(''); }} onFocus={() => setMostrarDropdownNightlife(true)} onBlur={() => setTimeout(() => setMostrarDropdownNightlife(false), 200)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none transition text-gray-700" />

                              {mostrarDropdownNightlife && (

                                <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 top-[76px] max-h-60 overflow-y-auto">

                                  {hoteles.filter(h => h.nombre.toLowerCase().includes((busquedaNightlifeOrigen || '').toLowerCase())).map(hotel => (

                                    <li key={hotel.id} onMouseDown={() => { const zona = hotel.zonaId || hotel.zona || "1"; setNightlifeOrigen(`${hotel.nombre}|${zona}`); setBusquedaNightlifeOrigen(`${hotel.nombre} (Zona ${zona})`); setMostrarDropdownNightlife(false); }} className="p-3 hover:bg-blue-50 cursor-pointer text-gray-700 border-b border-gray-100 last:border-0 transition flex justify-between" >

                                      <span>{hotel.nombre}</span><span className="text-xs font-bold text-blue-900 bg-blue-100 px-2 py-1 rounded-md">Zona {hotel.zona}</span>

                                    </li>

                                  ))

                                  }

                                </ul>

                              )}

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">¿En qué área está el lugar?</label>

                              <select value={nightlifeDestino} onChange={(e) => setNightlifeDestino(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="" disabled>Selecciona una opción...</option>

                                <option value="sjc">San José del Cabo</option>

                                <option value="corredor">Corredor Turístico</option>

                                <option value="csl">Cabo San Lucas</option>

                                <option value="pacifico">Sitio Pacífico</option>

                              </select>

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Nombre exacto del lugar</label>

                              <input type="text" placeholder="Ej. El Squid Roe, Mandala, etc." value={nightlifeLugarNombre} onChange={(e) => setNightlifeLugarNombre(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>



                            <div className="flex flex-col">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Número de Pasajeros</label>

                              <select value={nightlifePax} onChange={(e) => setNightlifePax(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700">

                                <option value="1-4">1 a 4 Pasajeros</option>

                                <option value="5-8">5 a 8 Pasajeros</option>

                                <option value="9-10">9 a 10 Pasajeros</option>

                              </select>

                            </div>



                            <div className="flex flex-col md:col-span-2">

                              <label className="text-sm font-semibold text-gray-700 mb-2">Fecha de Salida Nocturna</label>

                              <input type="date" name="fechaActividad" value={reserva.fechaActividad} onChange={handleChange} className="w-full md:w-1/2 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                            </div>

                            <div className="flex flex-col md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de recolección (Hotel)</label>

                                <input type="time" value={nightlifeHora} onChange={(e) => setNightlifeHora(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                              </div>

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de llegada (Lugar)</label>

                                <input type="time" value={nightlifeHoraReserva} onChange={(e) => setNightlifeHoraReserva(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700" />

                              </div>

                              <div className="flex flex-col">

                                <label className="text-sm font-semibold text-gray-700 mb-2">Hora de regreso (Lugar)</label>

                                <input type="time" value={nightlifeHoraRegreso} onChange={(e) => setNightlifeHoraRegreso(e.target.value)} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 outline-none text-gray-700 ${calculoHorasNightlife.error ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} />

                              </div>

                              {calculoHorasNightlife.error && (

                                <div className="md:col-span-3">

                                  <p className="text-xs text-red-500 font-bold">⚠️ Estás programando {Math.floor(calculoHorasNightlife.diffMin / 60)}h {calculoHorasNightlife.diffMin % 60}m de espera. El máximo incluido es de 4 horas.</p>

                                </div>

                              )}

                            </div>



                            <div className="md:col-span-2 mt-4 bg-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-md">

                              <div className="mb-4 md:mb-0 text-center md:text-left">

                                <p className="text-sm text-gray-400 font-medium mb-1">Costo de este servicio (USD)</p>

                                {(currentUser?.role === 'agency' || appliedPromo) && totalPrecioNightlife > 0 && (

                                  <p className="text-sm text-green-400 mb-1 line-through">${totalPrecioNightlife.toFixed(2)}</p>

                                )}

                                <h3 className="text-4xl md:text-5xl font-bold tracking-tight">

                                  {totalPrecioNightlife > 0 ? `$${(currentUser?.role === 'agency' ? totalPrecioNightlife * 0.8 : (appliedPromo ? totalPrecioNightlife * 0.9 : totalPrecioNightlife)).toFixed(2)}` : '---'}

                                </h3>

                                {totalPrecioNightlife === 0 ? (

                                  <p className="text-xs text-yellow-400 mt-2 font-medium">Selecciona área del lugar para calcular</p>

                                ) : (

                                  <div className="mt-2">

                                    {(currentUser?.role === 'agency' || appliedPromo) && <p className="text-xs text-green-400 font-bold mb-1">✓ {discountLabel}</p>}

                                    <p className="text-xs text-gray-400 flex items-center justify-center md:justify-start"><CheckCircle size={14} className="mr-1" /> Impuestos incluidos</p>

                                  </div>

                                )}

                              </div>

                              <button

                                disabled={!nightlifeOrigen || !nightlifeDestino || !nightlifeLugarNombre || !nightlifeHora || !nightlifeHoraReserva || !nightlifeHoraRegreso || calculoHorasNightlife.error}

                                onClick={() => {

                                  const nueva = { ...reserva, tipoEspecial: 'nightlife', precioBaseEspecial: totalPrecioNightlife, nightlifeLugarNombre: nightlifeLugarNombre, nightlifeOrigen, nightlifePax, nightlifeHora, nightlifeHoraReserva, nightlifeHoraRegreso };
                                  setReserva(nueva);
                                  agregarAlCombo(nueva);

                                }}

                                className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">

                                <Plus size={20} className="mr-2" /> Añadir a mi Combo

                              </button>

                            </div>

                          </div>

                        </div>

                      );

                    })()}

                  </div>

                )}

              </div>

            )}



            {/* 3. BOTÓN DE REGRESAR PARA TOURS ORIGINALES */}

            {servicioSeleccionado === 'tours' && !reserva.tourId && subCategoria === 'tours' && (

              <div className="w-full mb-4 animate-fade-in">

                <button onClick={() => setSubCategoria('')} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition">

                  <span className="mr-2">←</span> {t.step2.back_categories}

                </button>

              </div>

            )}



            {/* CATALOGO DE TOURS SI NO HAY UNO SELECCIONADO */}

            {servicioSeleccionado === 'tours' && !reserva.tourId && subCategoria === 'tours' && (

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {tours.filter(tr => tr.activo).map(tr => (

                  <div key={tr.id} onClick={() => {

                    // Redirigir a la URL SEO si existe

                    if (tr.slug) {

                      navigate(`/tours/${tr.slug}`);

                      window.scrollTo(0, 0);

                    } else {

                      setReserva(prev => ({ ...prev, tourId: tr.id, pasajeros: Math.max(prev.pasajeros, tr.minPax) }));

                      setImagenTourDestacada(tr.imagenUrl);

                    }

                  }} className="group cursor-pointer border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-900 hover:shadow-lg transition-all">

                    <div className="h-32 overflow-hidden relative"><img src={tr.imageUrl || tr.imagenUrl} alt={tr.nombre[lang]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /><div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent flex items-end p-3"><span className="text-white font-bold text-lg">{tr.nombre[lang]}</span></div></div>

                    <div className="p-3 flex justify-between items-center bg-white"><span className="text-sm font-bold text-blue-900">${tr.precioPx} USD</span></div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>



        {/* WIDGET DE RESUMEN A LA DERECHA */}

        {!reserva.tipoEspecial && (!vistaEspecial) && (

          <ResumenFlotante conBoton={true} onContinue={agregarAlCombo} disabledBtn={!puedeAvanzarPaso2()} btnText={t.cart?.add || 'Añadir a mi combo'} />

        )}

      </div>

    );

  };



  const renderCartSummaryWidget = (showPaymentSelection = false) => {

    return (

      <div className="w-full lg:w-96 flex-shrink-0 animate-fade-in">

        <div className="bg-gray-900 rounded-2xl shadow-xl p-6 text-white sticky top-28 border border-gray-700">

          <h3 className="text-xl font-bold mb-6 border-b border-gray-700 pb-4 flex items-center gap-2">

            <ShoppingBag size={20} className="text-blue-400" /> {t.cart.total}

          </h3>



          <div className="space-y-4 text-sm mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">

            {carrito.map(item => (

              <div key={item.id} className="border-b border-gray-800 pb-3">

                <div className="flex justify-between items-start mb-1">

                  <span className="font-semibold text-white max-w-[70%]">{item.titulo}</span>

                  <span className="text-right font-bold text-blue-300">${item.precio.toFixed(2)}</span>

                </div>

                <p className="text-xs text-gray-400">{item.subtitulo}</p>
                {(item.config?.carSeat > 0 || item.config?.babySeat > 0 || item.config?.boosterSeat > 0 || item.config?.shoppingStop || item.config?.paradaCompras || item.config?.rosas || item.config?.vino || item.config?.vinoEspumoso) && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {item.config?.carSeat > 0 && <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-800 px-2 py-0.5 rounded">+ {item.config.carSeat}x Car Seat</span>}
                    {item.config?.babySeat > 0 && <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-800 px-2 py-0.5 rounded">+ {item.config.babySeat}x Baby Seat</span>}
                    {item.config?.boosterSeat > 0 && <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-800 px-2 py-0.5 rounded">+ {item.config.boosterSeat}x Booster Seat</span>}
                    {(item.config?.shoppingStop || item.config?.paradaCompras) && <span className="text-[10px] font-bold text-blue-300 bg-blue-950/70 border border-blue-800 px-2 py-0.5 rounded">+ Shopping Stop (+$30 USD)</span>}
                    {item.config?.rosas && <span className="text-[10px] font-bold text-pink-300 bg-pink-950/70 border border-pink-800 px-2 py-0.5 rounded">+ 🌹 Rosas</span>}
                    {item.config?.vino && <span className="text-[10px] font-bold text-purple-300 bg-purple-950/70 border border-purple-800 px-2 py-0.5 rounded">+ 🍷 Vino</span>}
                    {item.config?.vinoEspumoso && <span className="text-[10px] font-bold text-amber-300 bg-amber-950/70 border border-amber-800 px-2 py-0.5 rounded">+ 🥂 Vino Espumoso</span>}
                  </div>
                )}

              </div>

            ))}

          </div>



          <div className="mt-6 pt-4 border-t border-gray-800">

            <div className="flex justify-between items-end mb-2">

              <span className="text-gray-400 text-sm">Subtotal:</span>

              <span className="text-white font-semibold">${carritoSubtotal.toFixed(2)}</span>

            </div>



            {carritoDescuento > 0 && (

              <div className="flex justify-between items-end mb-4 text-green-400">

                <span className="text-xs font-bold">{discountLabel}</span>

                <span className="font-bold">-${carritoDescuento.toFixed(2)}</span>

              </div>

            )}



            <div className="flex justify-between items-end mt-4">

              <span className="text-gray-400 text-sm">{t.step4.total_pay}</span>

              <div className="text-right">

                <span className="text-4xl font-black text-white">${carritoTotal.toFixed(2)}</span>

                <span className="block text-xs text-gray-500 mt-1">{t.step2.includes_tax}</span>

              </div>

            </div>

          </div>



          {showPaymentSelection && (

            <div className="mt-6 pt-6 border-t border-gray-800">

              <h4 className="font-bold text-white mb-4 text-sm">{t.step4.payment_method}</h4>

              <div className="space-y-3">

                <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${datosCliente.paymentMethod === 'paypal' ? 'bg-blue-900/50 border-blue-500' : 'bg-gray-800 border-gray-700 hover:border-gray-500'}`}>

                  <input type="radio" name="paymentMethod" value="paypal" checked={datosCliente.paymentMethod === 'paypal'} onChange={handleClienteChange} className="w-4 h-4 accent-blue-500" />

                  <CreditCard size={20} className={datosCliente.paymentMethod === 'paypal' ? 'text-blue-400' : 'text-gray-400'} />

                  <span className="font-semibold text-sm">PayPal</span>

                </label>

                {/* OPCIÓN 2: EFECTIVO (Esta es la que te falta agregar) */}

                <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${datosCliente.paymentMethod === 'cash' ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700 bg-transparent'}`}>

                  <input

                    type="radio"

                    name="payment"

                    checked={datosCliente.paymentMethod === 'cash'}

                    onChange={() => setDatosCliente({ ...datosCliente, paymentMethod: 'cash' })}

                    className="text-blue-500 focus:ring-0"

                  />

                  <span className="font-medium text-sm flex items-center gap-2">💵 Pagar en Efectivo al Llegar</span>

                </label>

              </div>

            </div>

          )}



          <div className="flex gap-3 mt-6">

            <button onClick={regresarPaso} className="px-4 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition flex items-center justify-center font-bold">

              <ChevronLeft size={20} />

            </button>

            {showPaymentSelection ? (

              <>

                {datosCliente.paymentMethod === 'cash' && (

                  <button

                    onClick={procesarConfirmacion}

                    disabled={procesandoPago}

                    className="flex-1 py-4 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-bold flex justify-center items-center transition-all shadow-xl shadow-blue-900/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"

                  >

                    {procesandoPago ? (

                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">

                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>

                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>

                      </svg>

                    ) : (

                      t.step4.confirm_cash

                    )}

                  </button>

                )}

              </>

            ) : (

              <button

                onClick={avanzarPaso}

                disabled={!puedeAvanzarPaso3()}

                className={`flex-1 py-3 rounded-xl font-bold flex justify-center items-center transition ${!puedeAvanzarPaso3() ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'}`}

              >

                {t.step3.review} <ChevronRight size={20} className="ml-1" />

              </button>

            )}

          </div>

        </div>

      </div>

    );

  };



  const renderPaso3 = () => {

    return (

      <div className="animate-fade-in max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">

        <div className="flex-1 space-y-8">



          {/* Información del Cliente */}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">

            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">

              <User className="text-blue-900" /> {t.step3.client_info}

            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step3.names}</label>

                <input type="text" name="clienteNombre" value={datosCliente.clienteNombre} onChange={handleClienteChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

              </div>

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step3.lastnames}</label>

                <input type="text" name="clienteApellidos" value={datosCliente.clienteApellidos} onChange={handleClienteChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

              </div>

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">{t.auth.email}</label>

                <div className="relative">

                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

                  <input type="email" name="clienteEmail" value={datosCliente.clienteEmail} onChange={handleClienteChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

                </div>

              </div>

                <div>

                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.step3.phone}</label>

                  <PhoneInputWithCountry
                    value={datosCliente.clienteTelefono}
                    onChange={(val) => setDatosCliente(prev => ({ ...prev, clienteTelefono: val }))}
                    lang={lang}
                    theme="light"
                  />

                </div>

              </div>

            </div>



          {/* Información de Vuelos (Por cada servicio en el carrito que lo requiera) */}

          {carrito.filter(item => ['aeropuerto_hotel', 'hotel_aeropuerto', 'redondo'].includes(item.servicio)).map(item => (

            <div key={`flight-${item.id}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">

              <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">

                <PlaneLanding className="text-blue-900" /> {t.step3.flight_info}

              </h3>

              <p className="text-sm text-gray-500 mb-6 font-semibold bg-gray-50 p-2 rounded-lg inline-block">{item.titulo} - {item.subtitulo}</p>



              <div className="space-y-8">

                {(item.servicio === 'aeropuerto_hotel' || item.servicio === 'redondo') && (

                  <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100">

                    <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2"><PlaneLanding size={18} /> {t.step3.arrival_flight}</h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.airline}</label>

                        <input type="text" value={item.flightInfo.aerolineaLlegada} onChange={(e) => handleVueloChange(item.id, 'aerolineaLlegada', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-900" placeholder="Ej. American Airlines" />

                      </div>

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.flight_num}</label>

                        <input type="text" value={item.flightInfo.vueloLlegada} onChange={(e) => handleVueloChange(item.id, 'vueloLlegada', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-900" placeholder="Ej. AA1234" />

                      </div>

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.arrival_time}</label>

                        <input type="time" value={item.flightInfo.horaLlegada} onChange={(e) => handleVueloChange(item.id, 'horaLlegada', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-900" />

                      </div>

                    </div>

                  </div>

                )}



                {(item.servicio === 'hotel_aeropuerto' || item.servicio === 'redondo') && (

                  <div className="bg-orange-50/50 p-5 rounded-2xl border border-orange-100">

                    <h4 className="font-bold text-orange-900 mb-4 flex items-center gap-2"><PlaneTakeoff size={18} /> {t.step3.departure_flight}</h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.airline}</label>

                        <input type="text" value={item.flightInfo.aerolineaSalida} onChange={(e) => handleVueloChange(item.id, 'aerolineaSalida', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500" placeholder="Ej. Delta" />

                      </div>

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.flight_num}</label>

                        <input type="text" value={item.flightInfo.vueloSalida} onChange={(e) => handleVueloChange(item.id, 'vueloSalida', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500" placeholder="Ej. DL5678" />

                      </div>

                      <div>

                        <label className="block text-xs font-semibold text-gray-700 mb-1">{t.step3.departure_time}</label>

                        <input type="time" value={item.flightInfo.horaSalida} onChange={(e) => handleVueloChange(item.id, 'horaSalida', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500" />

                      </div>

                    </div>

                    <div className="bg-white p-3 rounded-lg border border-orange-200 flex flex-col sm:flex-row sm:items-center gap-4">

                      <div className="flex-1">

                        <p className="text-sm font-bold text-gray-800">Hora de Pick-up sugerida</p>

                        <p className="text-xs text-gray-500">{t.step3.pickup_note}</p>

                      </div>

                      <input type="time" value={item.flightInfo.horaPickUp} onChange={(e) => handleVueloChange(item.id, 'horaPickUp', e.target.value)} className="w-full sm:w-auto bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500 font-bold" />

                    </div>

                  </div>

                )}

              </div>

            </div>

          ))}

        </div>



        {renderCartSummaryWidget(false)}

      </div>

    );

  };



  const renderPaso4 = () => {      // <-- ESTO ES LO QUE FALTA

    return (

      <div className="flex flex-col lg:flex-row gap-8 animate-fade-in max-w-7xl mx-auto px-4">



        {/* COLUMNA IZQUIERDA: DETALLES Y PAGO */}

        <div className="flex-1 space-y-6">

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">

            <h3 className="text-xl font-black mb-6 text-gray-800 border-b pb-4 uppercase">

              Confirmación de Reserva

            </h3>



            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

              <div>

                <p className="text-gray-400 uppercase font-bold text-[10px] tracking-widest">Pasajero</p>

                <p className="font-bold text-gray-900 text-lg">{`${datosCliente.clienteNombre || ''} ${datosCliente.clienteApellidos || ''}`.trim() || datosCliente.nombre}</p>

                <p className="text-gray-600">{datosCliente.clienteEmail || datosCliente.email}</p>

                {datosCliente.clienteTelefono && <p className="text-gray-500 text-sm">{datosCliente.clienteTelefono}</p>}

              </div>

              <div>

                <p className="text-gray-400 uppercase font-bold text-[10px] tracking-widest">Detalles</p>

                <p className="font-bold text-gray-900">{carrito[0]?.config?.pasajeros || reserva.pasajeros} Personas</p>

                <p className="text-gray-600">{carrito[0]?.config?.fechaLlegada || reserva.fechaLlegada}</p>

              </div>

            </div>



            {/* 🔥 AQUÍ PEGAS TU CÓDIGO DE PAYPAL 🔥 */}

            {datosCliente.paymentMethod === 'paypal' && (

              <div className="mt-8">

                <PayPalButtons

                  style={{ layout: "vertical", shape: "rect" }}

                  forceReRender={[carritoTotal, datosCliente, carrito]}

                  createOrder={(data, actions) => {
                    const montoActual = (latestBookingStateRef.current?.carritoTotal ?? carritoTotal) || 0;
                    const resumenServicios = carrito.map(i => `${i.titulo} (${i.subtitulo || ''})`).join(' + ');
                    const infoVueloFecha = carrito.map(i => {
                      const f = i.config?.fechaLlegada || i.config?.fechaTour || '';
                      const v = i.flightInfo?.vueloLlegada || i.flightInfo?.vueloSalida || '';
                      const h = i.flightInfo?.horaLlegada || i.flightInfo?.horaPickUp || '';
                      return `${f} ${v} ${h}`.trim();
                    }).join(', ');
                    const descPayPal = `${resumenServicios} | Tel:${datosCliente.clienteTelefono || 'N/A'}`.slice(0, 127);
                    const customPayPal = `${datosCliente.clienteNombre || ''} ${datosCliente.clienteApellidos || ''} | ${infoVueloFecha}`.trim().slice(0, 127);
                    return actions.order.create({
                      purchase_units: [
                        {
                          description: descPayPal,
                          custom_id: customPayPal,
                          amount: {
                            value: montoActual.toFixed(2),
                          },
                        },
                      ],
                    });
                  }}

                  onApprove={(data, actions) => {
                    return actions.order.capture().then((details) => {
                      // Cuando el pago sea exitoso, pasamos los detalles de PayPal a la función de confirmación y esperamos el envío de correos
                      return procesarConfirmacion(null, details, 'paypal');
                    });
                  }}
                  onError={(err) => {
                    console.error("PayPal Checkout Error:", err);
                  }}

                />

              </div>

            )}



          </div>

        </div>



        {/* COLUMNA DERECHA: RESUMEN (No tocar) */}

        <div className="w-full lg:w-96 flex-shrink-0">

          <div className="sticky top-28">

            {renderCartSummaryWidget(true)}

          </div>

        </div>



      </div>

    );

  };



  // =========================================================

  // ✏️ NUEVA PANTALLA: MODIFICAR DATOS DESDE EL CORREO

  // =========================================================



  const [idModificar, setIdModificar] = useState('');
  const [cargandoModificar, setCargandoModificar] = useState(false);
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);



  // 👇 ESTADOS DEL BUSCADOR INTEGRADOS CORRECTAMENTE 👇
  const [sugerencias, setSugerencias] = useState([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

  const [datosModificar, setDatosModificar] = useState({

    nombre: '',
    hotel: '',
    zonaOriginal: 1,
    zonaNueva: 1,
    metodoPagoExtra: '',
    fechaLlegada: '',
    aerolineaLlegada: '',
    vueloLlegada: '',
    horaLlegada: '',
    fechaSalida: '',
    aerolineaSalida: '',
    vueloSalida: '',
    horaSalida: '',
    horaPickUp: ''
  });



  // Fórmula matemática para el cobro extra (Puedes cambiar el 25 por tu tarifa)

  const costoDiferencia = datosModificar.zonaNueva > datosModificar.zonaOriginal

    ? (datosModificar.zonaNueva - datosModificar.zonaOriginal) * 30

    : 0;



  useEffect(() => {

    const params = new URLSearchParams(window.location.search);

    const idReserva = params.get('id');

    if (idReserva) {

      setIdModificar(idReserva);

      setPaso(99);

      buscarReservaEnFirebase(idReserva);

    }

  }, []);



  const buscarReservaEnFirebase = async (id) => {

    setCargandoModificar(true);

    setTimeout(() => {

      setDatosModificar(prev => ({ ...prev, zonaOriginal: 1 }));

      setCargandoModificar(false);

    }, 800);

  };



  // 👇 FUNCIONES DEL BUSCADOR INTEGRADAS CORRECTAMENTE 👇

  const manejarBusquedaHotel = (e) => {

    const texto = e.target.value;

    setBusquedaHotel(texto);

    if (texto.length > 1) {

      const filtrados = catalogoHoteles.filter(h => h.nombre.toLowerCase().includes(texto.toLowerCase()));

      setSugerencias(filtrados);

      setMostrarSugerencias(true);

    } else {

      setMostrarSugerencias(false);

    }

  };



  const seleccionarHotel = (hotelObj) => {

    setBusquedaHotel(hotelObj.nombre);

    setDatosModificar({ ...datosModificar, hotel: hotelObj.nombre, zonaNueva: hotelObj.zona });

    setMostrarSugerencias(false);

  };



  const guardarModificaciones = async () => {

    setCargandoModificar(true);

    try {

      let avisoPagoExtra = "";

      if (costoDiferencia > 0) {

        avisoPagoExtra = `<tr style="background-color: #fef08a;"><td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #b45309;">⚠️ CAMBIO A ZONA MÁS CARA:</td><td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #b45309;">Cambió a Zona ${datosModificar.zonaNueva}. Diferencia: $${costoDiferencia} USD. El cliente eligió pagar con: <b>${datosModificar.metodoPagoExtra === 'paypal' ? 'PayPal' : 'Efectivo al llegar'}</b>.</td></tr>`;

      }



      const subjectMod = `⚠️ [BALLARD TOURS] MODIFICACIÓN DE RESERVA #${idModificar}`;
      const htmlMod = generarHtmlModificacionAdmin(idModificar, datosModificar, costoDiferencia);

      // 1. Envío directo inmediato por Nodemailer (API /api/send-email)
      await sendEmail({
        to: "reservationballard@gmail.com",
        subject: subjectMod,
        html: htmlMod
      });

      // 2. Respaldo en Firebase
      try {
        const correosRef = collection(db, "correos");
        await addDoc(correosRef, {
          to: "reservationballard@gmail.com",
          message: {
            subject: subjectMod,
            html: htmlMod
          }
        });
      } catch (errFbMod) {
        console.error("Error guardando modificación en Firebase:", errFbMod);
      }



      setGuardadoExitoso(true);



    } catch (e) {

      console.error("Error al preparar cambios de correo:", e);

    }

    setCargandoModificar(false);

  };



  const renderModificarReserva = () => {

    if (cargandoModificar) return <div className="text-center py-20 text-xl font-bold">🔍 Buscando tu reservación...</div>;

    if (guardadoExitoso) return (

      <div className="max-w-xl mx-auto mt-12 bg-white p-8 rounded-[2rem] shadow-xl text-center border-t-8 border-green-500">

        <div className="text-6xl mb-4">✅</div>

        <h2 className="text-2xl font-black mb-2">¡Cambios Guardados!</h2>

        <p className="text-gray-600 mb-6">Hemos actualizado tu información y enviado una alerta a Ballard Tours.</p>

        <button onClick={() => window.location.href = '/'} className="bg-gray-900 text-white font-bold py-3 px-6 rounded-xl">Ir al Inicio</button>

      </div>

    );



    return (

      <div className="max-w-2xl mx-auto mt-8 bg-white p-6 md:p-10 rounded-[2rem] shadow-xl border border-gray-200">

        <h2 className="text-3xl font-black text-gray-900 mb-2">✏️ Modificar mis Datos</h2>

        <p className="text-gray-500 mb-6">Reserva: <strong className="text-blue-900 font-mono text-lg">{idModificar}</strong></p>



        <div className="space-y-5">

          <div>

            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Cambiar Nombre de la Reserva</label>

            <input type="text" placeholder="Ej. Carlos Slim" value={datosModificar.nombre} onChange={(e) => setDatosModificar({ ...datosModificar, nombre: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 font-bold" />

          </div>



          <div className="relative">

            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Hotel o Punto de Recogida</label>

            <input

              type="text"

              placeholder="Escribe para buscar tu hotel..."

              value={busquedaHotel}

              onChange={manejarBusquedaHotel}

              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900 font-bold"

            />

            {mostrarSugerencias && sugerencias.length > 0 && (

              <ul className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-xl shadow-2xl max-h-48 overflow-y-auto">

                {sugerencias.map((h, i) => (

                  <li key={i} onClick={() => seleccionarHotel(h)} className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 flex justify-between items-center">

                    <span className="font-bold text-gray-700">{h.nombre}</span>

                    <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">Zona {h.zona}</span>

                  </li>

                ))}

              </ul>

            )}

          </div>



          {costoDiferencia > 0 && (

            <div className="bg-amber-50 border-2 border-amber-400 p-5 rounded-xl mt-4 animate-pulse">

              <h4 className="font-black text-amber-800 mb-2">⚠️ Cambio de Zona Detectado</h4>

              <p className="text-sm text-amber-700 mb-4">El nuevo hotel se encuentra en la <b>Zona {datosModificar.zonaNueva}</b>. Hay una diferencia de <strong className="text-lg bg-amber-200 px-2 py-1 rounded">${costoDiferencia} USD</strong> aplicable por la distancia extra.</p>

              <div className="space-y-2">

                <label className="flex items-center space-x-3 cursor-pointer">

                  <input type="radio" name="pago" value="efectivo" onChange={(e) => setDatosModificar({ ...datosModificar, metodoPagoExtra: e.target.value })} className="w-5 h-5 text-blue-600" />

                  <span className="font-bold text-gray-800">Pagar diferencia en efectivo al chofer</span>

                </label>

              </div>

            </div>

          )}



          <div className="border-t border-gray-100 pt-4"><h4 className="font-bold text-blue-900 mb-3">🛬 Datos de Llegada:</h4></div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

            <input type="date" value={datosModificar.fechaLlegada} onChange={(e) => setDatosModificar({ ...datosModificar, fechaLlegada: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

            <input type="text" placeholder="Aerolínea" value={datosModificar.aerolineaLlegada} onChange={(e) => setDatosModificar({ ...datosModificar, aerolineaLlegada: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

            <input type="text" placeholder="N° Vuelo" value={datosModificar.vueloLlegada} onChange={(e) => setDatosModificar({ ...datosModificar, vueloLlegada: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

            <input type="time" value={datosModificar.horaLlegada} onChange={(e) => setDatosModificar({ ...datosModificar, horaLlegada: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

          </div>



          <div className="border-t border-gray-100 pt-4"><h4 className="font-bold text-blue-900 mb-3">🛫 Datos de Salida / Regreso:</h4></div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

            <input type="date" value={datosModificar.fechaSalida} onChange={(e) => setDatosModificar({ ...datosModificar, fechaSalida: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

            <input type="text" placeholder="Aerolínea" value={datosModificar.aerolineaSalida} onChange={(e) => setDatosModificar({ ...datosModificar, aerolineaSalida: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

            <input type="text" placeholder="N° Vuelo" value={datosModificar.vueloSalida} onChange={(e) => setDatosModificar({ ...datosModificar, vueloSalida: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

            <input type="time" value={datosModificar.horaSalida} onChange={(e) => setDatosModificar({ ...datosModificar, horaSalida: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none" />

          </div>



          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl mt-4">

            <label className="block text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">⏰ Hora de Recogida solicitada (Pick-up)</label>

            <input type="time" value={datosModificar.horaPickUp} onChange={(e) => setDatosModificar({ ...datosModificar, horaPickUp: e.target.value })} className="w-full bg-white border border-amber-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 font-bold" />

          </div>



          <button

            onClick={guardarModificaciones}

            disabled={costoDiferencia > 0 && !datosModificar.metodoPagoExtra}

            className={`w-full font-bold py-4 rounded-xl transition-all shadow-lg mt-6 text-white ${costoDiferencia > 0 && !datosModificar.metodoPagoExtra ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-900 hover:bg-blue-800'}`}>

            Guardar Cambios y Notificar

          </button>

        </div>

      </div>

    );

  };



  // 🚀 BASE DE DATOS SEO: LANDING PAGES DE HOTELES TOP





  // 🌵 BASE DE DATOS SEO ACTUALIZADA: INCLUYE SLASH INICIAL EN IMÁGENES





  const renderPaso5 = () => {

    return (

      <div className="animate-fade-in max-w-4xl mx-auto space-y-8">



        {/* Banner de Éxito */}

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-[2rem] p-8 md:p-12 text-white text-center shadow-xl relative overflow-hidden">

          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>

          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>



          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg relative z-10">

            <CheckCircle size={40} className="text-green-500" />

          </div>

          <h2 className="text-3xl md:text-5xl font-black mb-4 relative z-10">{t.step5.success}</h2>

          <p className="text-lg text-green-50 max-w-2xl mx-auto relative z-10">{t.step5.success_desc}</p>

          <div className="mt-8 inline-block bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl px-6 py-4 relative z-10">

            <p className="text-sm text-green-100 uppercase tracking-widest font-bold mb-1">{t.step5.conf_num}</p>

            <p className="text-3xl font-mono font-black tracking-widest">{numConfirmacionGlobal}</p>

          </div>

        </div>



        <div className="flex flex-col items-center">

          {/* Simulación del Correo al Cliente */}

          <div className="w-full max-w-4xl bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col mt-8">

            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-3">

              <Mail className="text-gray-400" size={20} />

              <div className="flex-1">

                <p className="text-xs text-gray-500"><span className="font-semibold">{t.step5.email_to}</span> {datosCliente.clienteEmail}</p>

                <p className="text-sm text-gray-900 font-semibold truncate"><span className="text-gray-500 font-normal">{t.step5.subject}</span> {t.step5.subject_text}</p>

              </div>

            </div>

            <div className="p-6 md:p-8 prose prose-sm max-w-none flex-grow">

              <p>{t.step5.hello} <strong>{datosCliente.clienteNombre}</strong>,</p>

              <p>{t.step5.email_p1} <strong>Ballard Tours</strong> {t.step5.email_p2}</p>



              <div className="bg-blue-50 border-l-4 border-blue-900 p-4 my-6 rounded-r-lg">

                <p className="font-bold text-blue-900 mb-1">{t.step5.conf_num} {numConfirmacionGlobal}</p>

                <p className="text-blue-800 mb-2">{t.step5.service}</p>

                <ul className="list-disc pl-5 mt-2 space-y-1 text-blue-800/80">

                  {carrito.map(item => (

                    <li key={item.id}><strong>{item.titulo}</strong> ({item.subtitulo})</li>

                  ))}

                </ul>

              </div>



              <p className="text-gray-600">{t.step5.instructions}</p>

              <p className="text-gray-600 mt-4">{t.step5.help} <a href="mailto:reservationballard@gmail.com " className="text-blue-600 font-bold">reservationballard@gmail.com</a></p>

            </div>

          </div>





        </div>



        <div className="text-center pt-8">

          <button

            onClick={() => {

              setCarrito([]);

              setDatosCliente({ clienteNombre: '', clienteApellidos: '', clienteTelefono: '', clienteEmail: '', fechaLlegadaEstancia: '', fechaSalidaEstancia: '', paymentMethod: 'cash' });

              setNumConfirmacionGlobal('');

              setPaso(1);

              window.scrollTo(0, 0);

            }}

            className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg inline-flex items-center gap-2"

          >

            <ArrowLeft size={20} /> {t.step5.back_home}

          </button>

        </div>



      </div>

    );

  };



  // --- MODALES Y OVERLAYS ---

  const PromoModal = () => {

    return (

      <Drawer.Root open={showPromoModal} onOpenChange={setShowPromoModal}>

        <Drawer.Portal>

          <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" />

          <Drawer.Content className="bg-white flex flex-col rounded-t-[2rem] fixed bottom-0 left-0 right-0 z-[101] max-w-md mx-auto shadow-2xl outline-none">

            <div className="p-4 flex justify-center shrink-0">

              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />

            </div>

            <div className="p-8 pt-0 text-center overflow-y-auto">

              <div className="w-16 h-16 bg-blue-100 text-blue-900 rounded-2xl flex items-center justify-center mx-auto mb-6 transform -rotate-12"><Gift size={32} /></div>

              <h3 className="text-2xl font-black text-gray-900 mb-2">¿Tienes un Código?</h3>

              <p className="text-gray-500 text-sm mb-6">Ingresa el código proporcionado por tu chofer para obtener un <strong className="text-blue-900">10% de descuento</strong>.</p>



              <input

                type="text"

                value={promoInput}

                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}

                placeholder="Ej. CHOFER10"

                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-900 focus:border-blue-900 focus:ring-0 outline-none text-center tracking-widest"

              />

              {promoError && <p className="text-red-500 text-xs font-bold mt-2 text-left">{promoError}</p>}



              <button onClick={() => procesarCodigo(promoInput)} className="w-full mt-4 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors">

                Aplicar Código

              </button>

            </div>

          </Drawer.Content>

        </Drawer.Portal>

      </Drawer.Root>

    );

  };



  const AuthModal = () => {

    return (

      <Drawer.Root open={showAuthModal} onOpenChange={setShowAuthModal}>

        <Drawer.Portal>

          <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" />

          <Drawer.Content className="bg-white flex flex-col rounded-t-[2rem] fixed bottom-0 left-0 right-0 z-[101] max-w-md mx-auto shadow-2xl outline-none max-h-[90vh]">

            <div className="p-4 flex justify-center shrink-0">

              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />

            </div>

            <div className="p-8 pt-0 overflow-y-auto custom-scrollbar">

              <div className="text-center mb-8">

                <div className="w-12 h-12 bg-blue-900 text-white flex items-center justify-center rounded-xl mx-auto mb-4"><User size={24} /></div>

                <h3 className="text-2xl font-black text-gray-900">{authMode === 'login' ? t.auth.login_title : t.auth.register_title}</h3>

              </div>



              <form onSubmit={handleAuthSubmit} className="space-y-4">

                {authMode === 'register' && (

                  <div>

                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t.auth.name}</label>

                    <input type="text" required value={authForm.nombre} onChange={(e) => setAuthForm({ ...authForm, nombre: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

                  </div>

                )}

                <div>

                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t.auth.email}</label>

                  <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

                </div>

                <div>

                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t.auth.pass}</label>

                  <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-900" />

                </div>



                {authError && <p className="text-red-500 text-xs font-bold text-center">{authError}</p>}



                <button type="submit" className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl mt-6">

                  {authMode === 'login' ? t.auth.login_btn : t.auth.register_btn}

                </button>

              </form>



              <div className="text-center mt-6 border-t border-gray-100 pt-6">

                <p className="text-sm text-gray-500">

                  {authMode === 'login' ? t.auth.no_account : t.auth.has_account}{' '}

                  <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }} className="text-blue-600 font-bold hover:underline">

                    {authMode === 'login' ? t.auth.register_title : t.auth.login_title}

                  </button>

                </p>

              </div>

            </div>

          </Drawer.Content>

        </Drawer.Portal>

      </Drawer.Root>

    );

  };



  return (

    <PayPalScriptProvider options={{ "client-id": "Af_QMaiYhnkVGklhDJbI7gdNcNsgSTCyQG5GfsR0uxD3QEs-XSDIX7tBw3M6TWDkxljqn8jLfpS2CyxF", currency: "USD" }}>





      <HelmetProvider>

        {/* 👇 1. CASCO GLOBAL (Aplica para toda la página, nunca cambia) 👇 */}

        <Helmet htmlAttributes={{ lang: lang === 'es' ? 'es-MX' : 'en-US' }}>
          <meta property="og:site_name" content="Ballard Tours Los Cabos" />
          <meta property="og:locale" content={lang === 'es' ? 'es_MX' : 'en_US'} />
          <meta property="og:locale:alternate" content={lang === 'es' ? 'en_US' : 'es_MX'} />

          {/* SCHEMA DE EMPRESA Y SITIO WEB (E-E-A-T) */}
          <script type="application/ld+json">
            {`
        {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": "https://www.ballardtours.com/#website",
              "url": "https://www.ballardtours.com/",
              "name": "Ballard Tours Los Cabos",
              "description": "Los Cabos Private Transportation and Luxury Tours",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://www.ballardtours.com/?search={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            },
            {
              "@type": "TravelAgency",
              "@id": "https://www.ballardtours.com/#organization",
              "name": "Ballard Tours",
              "url": "https://www.ballardtours.com/",
              "logo": "https://www.ballardtours.com/LOGO-BALLARD-SIN-FONDO.png",
              "image": "https://www.ballardtours.com/LOGO-BALLARD-SIN-FONDO.png",
              "description": "Cabo Airport Transportation & Shuttle  Private Taxi SJD in Los Cabos, Mexico.",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Cabo San Lucas",
                "addressRegion": "Baja California Sur",
                "addressCountry": "MX"
              },
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+52-612-194-3286",
                "contactType": "customer service",
                "areaServed": "MX",
                "availableLanguage": ["en", "es"]
              }
            }
          ]
        }
      `}
          </script>
        </Helmet>



        {/* 👇 TU DISEÑO Y RUTAS CONTINÚAN AQUÍ 👇 */}

        {/* AÑADE ESTA LÍNEA AQUÍ */}

        <Toaster position="top-center" richColors />

        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20 selection:bg-blue-200 selection:text-blue-900">

          <Header />

          <DrawerCombo />

          {PromoModal()}

          {AuthModal()}



          <main>

            {paso > 1 && paso <= 4 && <Stepper />}

            <Routes>

              {/* 🏠 URL 1: INICIO */}

              <Route path="/" element={

                <>

                  {/* 👇 2. CASCO LOCAL (Solo sobreescribe el Título y Meta de esta página) 👇 */}

                  <Helmet>

                    <title>Cabo Airport Transportation | Private Transfers Los Cabos | Ballard Tours</title>

                    <meta name="description" content="Book premium Los Cabos private transportation, luxury airport transfers, and the best Cabo San Lucas tours. VIP service to Nobu, Hard Rock & Cabo resorts." />



                    {/* Etiquetas Canónicas */}

                    <link rel="canonical" href="https://www.ballardtours.com/" />



                    {/* Open Graph (Facebook/WhatsApp) */}

                    <meta property="og:title" content="Cabo Airport Transportation | Private Transfers Los Cabos | Ballard Tours" />

                    <meta property="og:description" content="Book premium Los Cabos private transportation, luxury airport transfers, and the best Cabo San Lucas tours. VIP service to Nobu, Hard Rock & Cabo resorts." />

                    <meta property="og:image" content="https://www.ballardtours.com/LOGO-BALLARD-SIN-FONDO.png" />

                    <meta property="og:url" content="https://www.ballardtours.com/" />

                    <meta property="og:type" content="website" />



                    {/* Twitter Cards */}

                    <meta name="twitter:card" content="summary_large_image" />

                    <meta name="twitter:title" content="Cabo Airport Transportation | Private Transfers Los Cabos | Ballard Tours" />

                    <meta name="twitter:description" content="Book premium Los Cabos private transportation, luxury airport transfers, and the best Cabo San Lucas tours." />

                    <meta name="twitter:image" content="https://www.ballardtours.com/LOGO-BALLARD-SIN-FONDO.png" />

                  </Helmet>



                  <div className="px-4">

                    {/* Si paso es 1, muestra el inicio normal. Si es mayor, muestra el flujo de reserva */}

                    {paso === 1 && renderPaso1()}

                    {paso === 2 && renderPaso2()}

                    {paso === 3 && renderPaso3()}

                    {paso === 4 && renderPaso4()}

                    {paso === 5 && renderPaso5()}

                    {paso === 99 && renderModificarReserva()}

                  </div>

                </>

              } />



              {/* 🚐 URL 2: TRANSPORTE (tudominio.com/transportation) */}

              <Route path="/transportation" element={<TransportationPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} />} />
              <Route path="/transportacion" element={<TransportationPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} />} />



              {/* ✈️ URL 3: SJD AIRPORT SHUTTLE - REPORTAJE PERIODÍSTICO EXTENSO BILINGÜE */}

              <Route path="/transportation/airport-shuttle-sjd" element={

                <div className="animate-fade-in pb-10 bg-white">

                  <Helmet>

                    <title>Cabo Airport Transportation | Private Transfers Los Cabos | Ballard Tours</title>

                    <meta name="description" content="Exclusive reporter guide to Cabo airport transportation. Best private airport to hotel taxi & shuttles to Hyatt Ziva, Hard Rock, Cabo Azul, Paradisus & more." />

                    <link rel="canonical" href="https://www.ballardtours.com/transportation/airport-shuttle-sjd" />

                    <meta property="og:title" content="Cabo Airport Transportation | Private Transfers Los Cabos | Ballard Tours" />

                    <meta property="og:description" content="Exclusive reporter guide to Cabo airport transportation. Best private airport to hotel taxi & shuttles to Hyatt Ziva, Hard Rock, Cabo Azul, Paradisus & more." />

                    <meta property="og:url" content="https://www.ballardtours.com/transportation/airport-shuttle-sjd" />

                    <meta property="og:image" content="https://www.ballardtours.com/private-transportation-sjd-airport-los-cabos-luxury.webp" />

                  </Helmet>



                  {/* HEADER DEL REPORTAJE (Imagen nítida con opacidad del 60% y capa azul suave) */}

                  <div className="relative bg-gray-900 text-white py-28 md:py-36 px-4 overflow-hidden shadow-xl rounded-b-[3rem] mb-12">

                    <div className="absolute inset-0 z-0">

                      <img

                        src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`}

                        alt="Cabo Airport Transportation Report"

                        className="w-full h-full object-cover opacity-60"

                      />

                    </div>

                    <div className="absolute inset-0 bg-blue-950/40 z-10"></div>



                    <div className="relative max-w-4xl mx-auto text-center z-20">

                      <div className="inline-flex items-center gap-2 bg-red-600 text-white text-xs font-black px-4 py-2 rounded-full mb-6 uppercase tracking-widest shadow-lg">

                        <span className="animate-pulse">🔴</span> {lang === 'es' ? 'Reporte Especial de Viajes' : 'Special Travel Report'}

                      </div>

                      <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight leading-tight drop-shadow-xl">

                        {lang === 'es'

                          ? 'Reporte de Viajes de Los Cabos: Transporte, Clima y Experiencia vacacional'

                          : 'Los Cabos Travel Report: Airport Transportation, Weather, and Resorts'}

                      </h1>

                      <HeroReviewsBadge lang={lang} />

                      <p className="text-lg md:text-xl text-gray-200 font-medium italic drop-shadow-md">

                        {lang === 'es' ? 'Un informe detallado por el equipo editorial de Ballard Tours' : 'An in-depth report by the Ballard Tours travel editorial team'}

                      </p>

                    </div>

                  </div>



                  <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-12">



                    {/* COLUMNA PRINCIPAL DEL REPORTAJE (TEXTO COMPLETO) */}

                    <div className="lg:col-span-2 space-y-10 text-gray-700 text-lg leading-relaxed font-serif">



                      {lang === 'en' ? (

                        /* ==========================================

                           CÓDIGO EN INGLÉS (TEXTO EXACTO DEL USUARIO)

                           ========================================== */

                        <>

                          <p className="text-2xl font-sans font-medium text-gray-900 leading-snug">

                            As thousands of travelers continue arriving in Los Cabos every week from cities across the United States and Canada, local tourism professionals are reporting strong visitor satisfaction, excellent weather conditions, and continued demand for reliable airport transportation services.

                          </p>



                          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 font-sans text-base space-y-2 text-gray-800">

                            <p className="font-bold text-gray-900">For many first-time visitors, the biggest questions begin before the vacation truly starts:</p>

                            <p>• How do I get out of the airport?</p>

                            <p>• What transportation should I use?</p>

                            <p>• What is the weather like?</p>

                            <p>• How far is my resort?</p>

                            <p>• Should I book airport transportation in advance?</p>

                          </div>



                          <p>
                            These are common concerns for travelers arriving at Los Cabos International Airport, and tourism experts recommend planning transportation before arrival to ensure a smooth and stress-free experience. Today, we take an in-depth look at transportation, weather, major resort destinations, and what visitors can expect during their stay in one of Mexico's most famous beach destinations.
                          </p>
                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Los Cabos Welcomes Visitors from Across the United States</h2>
                          <p>
                            Los Cabos remains one of the most popular international destinations for American travelers. Located at the southern tip of the Baja California Peninsula, Los Cabos combines luxury resorts, world-class golf courses, beautiful beaches, ocean adventures, sport fishing, fine dining, and breathtaking desert landscapes. The destination includes two main areas: Cabo San Lucas and San José del Cabo, connected by a scenic tourist corridor hosting prestigous resorts like <strong>Hyatt Ziva Los Cabos</strong>, <strong>Cabo Azul Resort</strong>, and <strong>Paradisus Los Cabos</strong>.
                          </p>

                          {/* FOTO 1: PRIVADA EN AEROPUERTO */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`} alt="Ballard Tours Luxury Transfer" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Exiting Los Cabos International Airport</h2>
                          <p>
                            One of the first things visitors notice after landing is the process of exiting the airport. After clearing immigration and collecting luggage, travelers pass through customs and then enter an area where various representatives offer vacation packages, timeshare presentations, excursions, and transportation options. Experienced travelers often recommend proceeding directly toward the transportation exit if airport transportation has already been arranged.
                          </p>
                          <p>
                            Having a confirmed airport transportation reservation can significantly reduce stress after a long flight. Companies such as <strong>Ballard Tours</strong> have become increasingly popular among visitors seeking pre-arranged transportation from the airport directly to their resorts. Many travelers appreciate knowing that a professional driver will already be waiting upon arrival rather than searching for an unregulated ride after landing.
                          </p>


                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Airport Taxi Hotel Transportation Remains a Popular Choice</h2>
                          <p>
                            One of the most searched travel services in Los Cabos is <strong>airport taxi hotel</strong> transportation. Visitors frequently search online for an <strong>airport taxi hotel</strong> service or direct private airport transfer. <strong>Airport taxi hotel</strong> transportation remains one of the fastest ways to reach accommodations throughout the region. Families, couples, business travelers, wedding guests, and golf enthusiasts often prefer direct transportation that eliminates multiple stops. A dedicated <strong>airport taxi hotel</strong> service allows visitors to travel directly from the airport to their destination without waiting for additional passengers. This convenience is especially appreciated after long flights.
                          </p>

                          {/* FOTO 2: HYATT ZIVA */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/hyatt-ziva-los-cabos-airport-sjd.webp`} alt="Hyatt Ziva Los Cabos Destination" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Weather Conditions Continue to Attract Travelers</h2>
                          <p>
                            Another major reason travelers choose Los Cabos is the weather. Los Cabos enjoys a desert climate that provides sunshine throughout much of the year. Typical conditions include winter (mid-70s to low-80s Fahrenheit), spring (warm temperatures and clear skies), summer (hotter conditions reaching the 90s Fahrenheit), and fall (excellent weather with warm temperatures and reduced humidity). Because of this consistent climate, outdoor activities remain available throughout much of the year.
                          </p>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Transportation to Premium Resorts: Hyatt Ziva, Cabo Azul, and Paradisus</h2>
                          <p>
                            One of the most requested transportation destinations is <strong>Hyatt Ziva Los Cabos</strong>. Located in San José del Cabo, <strong>Hyatt Ziva Los Cabos</strong> attracts families, couples, and groups seeking an all-inclusive beachfront experience. Airport transportation to <strong>Hyatt Ziva Los Cabos</strong> remains in high demand throughout the year. Travelers frequently book an <strong>airport taxi hotel</strong> service directly to <strong>Hyatt Ziva Los Cabos</strong> because they want to begin enjoying the resort immediately after arrival.
                          </p>
                          <p>
                            Another favorite destination among travelers is <strong>Cabo Azul Resort</strong>. Known for its dramatic architecture, pools, and beachfront setting, <strong>Cabo Azul Resort</strong> attracts visitors seeking luxury accommodations. An <strong>airport taxi hotel</strong> service to <strong>Cabo Azul Resort</strong> remains extremely popular. Likewise, luxury travelers continue choosing <strong>Paradisus Los Cabos</strong> as one of the region's premier all-inclusive resorts. Transportation to <strong>Paradisus Los Cabos</strong> is frequently requested by visitors eager to reach the resort quickly via an <strong>airport taxi hotel</strong> transfer, avoiding additional stops.
                          </p>

                          {/* FOTO 3: NOBU FLOTA */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/nobu-los-cabos-airport-sjd-ballard.webp`} alt="Nobu Hotel Route Fleet" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Transportation to Fiesta Americana, Hard Rock, and Playa Grande</h2>
                          <p>
                            Another highly recognized destination is <strong>Fiesta Americana Los Cabos</strong>, welcoming travelers seeking beautiful ocean views and golf experiences. The location of <strong>Fiesta Americana Los Cabos</strong> along the Tourist Corridor makes reliable <strong>airport taxi hotel</strong> transportation especially important. Among family travelers and entertainment enthusiasts, <strong>Hard Rock Hotel Los Cabos</strong> remains a standout destination. Airport transportation demand to <strong>Hard Rock Hotel Los Cabos</strong> continues growing, and professional <strong>airport taxi hotel</strong> services help guests arrive comfortably to the Pacific zone.
                          </p>

                          <p>
                            Located near Cabo San Lucas Marina, <strong>Playa Grande Resort</strong> continues attracting travelers looking for convenient access to downtown attractions. Airport transportation to <strong>Playa Grande Resort</strong> remains among the most frequently requested services. Many travelers appreciate arranging <strong>airport taxi hotel</strong> transfers before arrival to ensure a seamless journey to <strong>Playa Grande Resort</strong>.
                          </p>

                          {/* FOTO 4: NOBU TRANSFER */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/private-transportation-nobu-hotel-los-cabos.webp`} alt="Private Premium Transfers" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Round-Trip Transportation Is Becoming the Standard</h2>
                          <p>
                            Industry professionals report increasing demand for round-trip transportation services. Rather than arranging transportation separately, many visitors now reserve arrival and departure transfers at the same time for peace of mind. Companies like <strong>Ballard Tours</strong> frequently assist travelers with both arrival and departure transits. Hotel-to-airport transportation is particularly important because visitors must arrive at the airport with sufficient time.
                          </p>
                          <p>
                            Whether you are traveling to <strong>Hyatt Ziva Los Cabos</strong>, <strong>Cabo Azul Resort</strong>, <strong>Paradisus Los Cabos</strong>, <strong>Fiesta Americana Los Cabos</strong>, <strong>Hard Rock Hotel Los Cabos</strong>, or <strong>Playa Grande Resort</strong>, planning ahead with <strong>Ballard Tours</strong> guarantees fixed pricing, reduced airport stress, and professional drivers for a bright vacation experience.
                          </p>
                        </>
                      ) : (
                        /* ==========================================
                           CÓDIGO EN ESPAÑOL (TRADUCCIÓN ADAPTADA)
                           ========================================== */
                        <>
                          <p className="text-2xl font-sans font-medium text-gray-900 leading-snug">
                            A medida que miles de viajeros continúan llegando a Los Cabos cada semana desde ciudades de los Estados Unidos y Canadá, los profesionales del turismo local reportan una alta satisfacción de los visitantes, excelentes condiciones climáticas y una demanda continua de servicios confiables de transporte aeropuerto-hotel.
                          </p>

                          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 font-sans text-base space-y-2 text-gray-800">
                            <p className="font-bold text-gray-900">Para muchos visitantes de primera vez, las preguntas más importantes comienzan antes de que la vacación verdaderamente empiece:</p>
                            <p>• ¿Cómo salgo del aeropuerto?</p>
                            <p>• ¿Qué transporte debería utilizar?</p>
                            <p>• ¿Cómo está el clima?</p>
                            <p>• ¿Qué tan lejos está mi resort?</p>
                            <p>• ¿Debería reservar el transporte del aeropuerto con anticipación?</p>
                          </div>

                          <p>
                            Estas son preocupaciones comunes para los viajeros que arriban al Aeropuerto Internacional de Los Cabos, y los expertos en turismo recomiendan planificar el transporte antes de la llegada para garantizar una experiencia fluida y sin estrés. Hoy, analizamos a fondo el transporte, el clima, los principales destinos turísticos y qué pueden esperar los visitantes durante su estadía en uno de los destinos de playa más famosos de México.
                          </p>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Los Cabos Continúa Recibiendo Visitantes de Todo el Mundo</h2>
                          <p>
                            Los Cabos sigue siendo uno de los destinos internacionales más populares. Ubicado en el extremo sur de la Península de Baja California, combina resorts de lujo, campos de golf de clase mundial, hermosas playas, aventuras oceánicas, pesca deportiva, alta cocina y paisajes desérticos impresionantes. El destino incluye dos áreas principales: Cabo San Lucas y San José del Cabo, conectadas por un corredor turístico escénico que alberga prestigiosos resorts como el <strong>Hyatt Ziva Los Cabos</strong>, <strong>Cabo Azul Resort</strong> y <strong>Paradisus Los Cabos</strong>.
                          </p>

                          {/* FOTO 1: PRIVADA EN AEROPUERTO */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`} alt="Ballard Tours Traslado de Lujo" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Saliendo del Aeropuerto Internacional de Los Cabos</h2>
                          <p>
                            Una de las primeras cosas que los visitantes notan después de aterrizar es el proceso de salida del aeropuerto. Tras pasar por inmigración y recoger el equipaje, los viajeros pasan por aduanas y entran a un área donde varios representantes ofrecen paquetes vacacionales, presentaciones de tiempo compartido, excursiones y opciones de transporte. Los viajeros experimentados a menudo recomiendan proceder directamente hacia la salida si el transporte ya ha sido organizado.
                          </p>
                          <p>
                            Tener una reservación confirmada de transporte puede reducir significativamente el estrés después de un largo vuelo. Empresas como <strong>Ballard Tours</strong> se han vuelto cada vez más populares entre los visitantes que buscan un transporte preorganizado desde el aeropuerto directamente hacia sus resorts, sabiendo que un conductor profesional ya los estará esperando afuera.
                          </p>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">El Servicio de Taxi Aeropuerto Hotel Sigue Siendo una Opción Preferida</h2>
                          <p>
                            Uno de los servicios de viaje más buscados en la región es el <strong>taxi de aeropuerto a hotel</strong>. Los visitantes buscan con frecuencia en línea un <strong>taxi de aeropuerto a hotel</strong> privado o un traslado directo. El servicio de <strong>taxi de aeropuerto a hotel</strong> sigue siendo una de las formas más rápidas de llegar a los alojamientos. Las familias, parejas, grupos de bodas y entusiastas del golf prefieren un transporte directo que elimine múltiples paradas. Un servicio dedicado de <strong>taxi de aeropuerto a hotel</strong> permite a los visitantes viajar directamente sin esperar a pasajeros adicionales, una conveniencia muy apreciada después de vuelos largos.
                          </p>

                          {/* FOTO 2: HYATT ZIVA */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/hyatt-ziva-los-cabos-airport-sjd.webp`} alt="Destino Hyatt Ziva Los Cabos" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Condiciones Climáticas que Atraen a los Viajeros</h2>
                          <p>
                            Otra razón principal para elegir Los Cabos es el clima. Disfruta de un clima desértico que proporciona sol durante gran parte del año. Las condiciones típicas incluyen invierno (temperaturas cómodas de mediados de los 70 a los 80 grados Fahrenheit), primavera (clima cálido y cielos despejados), verano (condiciones más calurosas que alcanzan los 90 grados Fahrenheit) y otoño (excelente clima con temperaturas cálidas y humedad reducida). Debido a este clima constante, las actividades al aire libre siguen disponibles todo el año.
                          </p>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Transporte a Resorts Premium: Hyatt Ziva, Cabo Azul y Paradisus</h2>
                          <p>
                            Uno de los destinos de transporte más solicitados es el <strong>Hyatt Ziva Los Cabos</strong>. Ubicado en San José del Cabo, <strong>Hyatt Ziva Los Cabos</strong> atrae a familias y grupos que buscan una experiencia de playa todo incluido. El transporte desde el aeropuerto hacia el <strong>Hyatt Ziva Los Cabos</strong> mantiene una alta demanda. Los viajeros reservan con frecuencia su servicio de <strong>taxi de aeropuerto a hotel</strong> directamente al <strong>Hyatt Ziva Los Cabos</strong> para comenzar a disfrutar de inmediato.
                          </p>
                          <p>
                            Otro destino favorito es <strong>Cabo Azul Resort</strong>. Conocido por su espectacular arquitectura y albercas, <strong>Cabo Azul Resort</strong> atrae a quienes buscan lujo. Un traslado en <strong>taxi de aeropuerto a hotel</strong> hacia <strong>Cabo Azul Resort</strong> es extremadamente popular. Asimismo, los viajeros de lujo eligen el <strong>Paradisus Los Cabos</strong> como uno de los resorts todo incluido más importantes, solicitando traslados directos en <strong>taxi de aeropuerto a hotel</strong> para llegar a <strong>Paradisus Los Cabos</strong> rápidamente y sin escalas.
                          </p>

                          {/* FOTO 3: NOBU FLOTA */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/nobu-los-cabos-airport-sjd-ballard.webp`} alt="Ruta Nobu Flota" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">Transporte a Fiesta Americana, Hard Rock y Playa Grande</h2>
                          <p>
                            Otro destino muy reconocido es <strong>Fiesta Americana Los Cabos</strong>, que da la bienvenida a viajeros que buscan hermosas vistas al mar y experiencias de golf. La ubicación de <strong>Fiesta Americana Los Cabos</strong> en el Corredor Turístico hace que un servicio confiable de <strong>taxi de aeropuerto a hotel</strong> sea primordial. Por otro lado, el <strong>Hard Rock Hotel Los Cabos</strong> sigue siendo un destino destacado para entusiastas del entretenimiento. La demanda hacia el <strong>Hard Rock Hotel Los Cabos</strong> continúa creciendo, y nuestros servicios de <strong>taxi de aeropuerto a hotel</strong> ayudan a los huéspedes a llegar con total comodidad a la zona del Pacífico.
                          </p>
                          <p>
                            Ubicado cerca de la Marina de Cabo San Lucas, el <strong>Playa Grande Resort</strong> atrae a viajeros que buscan un acceso conveniente a las atracciones del centro. El transporte hacia <strong>Playa Grande Resort</strong> es sumamente solicitado, y muchos huéspedes aprecian organizar sus traslados en <strong>taxi de aeropuerto a hotel</strong> antes de su llegada para asegurar un viaje sin complicaciones a <strong>Playa Grande Resort</strong>.
                          </p>

                          {/* FOTO 4: NOBU TRANSFER */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/private-transportation-nobu-hotel-los-cabos.webp`} alt="Traslados Privados Premium" className="w-full h-auto object-cover max-h-[400px]" alt="Private Cabo Airport Shuttle Service" />
                          </div>

                          <h2 className="text-3xl font-black font-sans text-gray-900 mt-10 mb-4">El Traslado de Regreso: Hotel al Aeropuerto</h2>
                          <p>
                            Eventualmente, las vacaciones deben terminar. Si bien llegar es emocionante, la salida puede generar ansiedad si no se planifica. Perder un vuelo por no encontrar transporte es una pesadilla; por eso los traslados de **hotel al aeropuerto** son tan críticos como la llegada. Intentar conseguir un taxi público desde las puertas del <strong>Hard Rock</strong> o pedir un Uber que no puede ingresar a resorts como <strong>Paradisus</strong>, <strong>Fiesta Americana</strong>, <strong>Hyatt Ziva</strong>, <strong>Cabo Azul</strong> o <strong>Playa Grande</strong> es un riesgo innecesario.
                          </p>
                          <p>
                            Reservar tus traslados de **hotel al aeropuerto** ida y vuelta con <strong>Ballard Tours</strong> garantiza tarifas fijas, conductores profesionales y total puntualidad desde el lobby de tu resort (ya sea <strong>Hyatt Ziva Los Cabos</strong>, <strong>Cabo Azul Resort</strong>, <strong>Paradisus Los Cabos</strong>, <strong>Fiesta Americana Los Cabos</strong>, <strong>Hard Rock Hotel Los Cabos</strong> o <strong>Playa Grande Resort</strong>) de regreso seguro hacia el Aeropuerto SJD.
                          </p>
                        </>
                      )}

                      {/* MAPA DINÁMICO GRATUITO HACIA EL ENTORNO DE SJD */}
                      <section className="bg-gray-50 border border-gray-200 rounded-[2rem] p-8 shadow-sm my-10">
                        <h3 className="text-2xl font-black font-sans text-gray-900 mb-6">
                          {lang === 'es' ? 'Ubicación y Entorno del Aeropuerto SJD' : 'SJD Airport Location & Surroundings'}
                        </h3>
                        <div className="w-full h-96 rounded-2xl overflow-hidden shadow-md border border-gray-200 bg-gray-200">
                          <iframe
                            title="Mapa de ubicación"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            src={`https://maps.google.com/maps?q=${encodeURIComponent('San Jose del Cabo International Airport SJD')}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
                          ></iframe>
                        </div>
                      </section>
                    </div>

                    {/* WIDGET LATERAL DE RESERVA FIJO */}
                    <div className="lg:col-span-1">
                      <div className="bg-white border-2 border-blue-900 p-8 rounded-[2rem] shadow-2xl sticky top-28 font-sans">
                        <h3 className="text-2xl font-black text-gray-900 mb-2">
                          {lang === 'es' ? 'Reserva tu Ruta' : 'Book Your Transfer'}
                        </h3>
                        <p className="text-gray-500 mb-6 text-sm">
                          {lang === 'es' ? 'Asegura tu tarifa fija hoy mismo.' : 'Secure your flat rate pricing today.'}
                        </p>
                        <div className="space-y-4 mb-8">
                          <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                            <CheckCircle size={20} className="text-green-500 shrink-0" />
                            {lang === 'es' ? 'Evita el Tanque de Tiburones' : 'Bypass airport sales corridors'}
                          </div>
                          <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                            <CheckCircle size={20} className="text-green-500 shrink-0" />
                            {lang === 'es' ? 'Bebidas refrescantes incluidas' : 'Complimentary cold drinks'}
                          </div>
                          <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                            <CheckCircle size={20} className="text-green-500 shrink-0" />
                            {lang === 'es' ? 'Monitoreo de vuelos en vivo' : 'Live flight status tracking'}
                          </div>
                        </div>
                        <button
                          onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}
                          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-black py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 uppercase tracking-wider"
                        >
                          {lang === 'es' ? 'Iniciar Reserva' : 'Book Private Ride'} <ChevronRight size={20} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ========================================================= */}
                  {/* 🟢 SECCIÓN INYECTADA DE LAS TRES IMÁGENES REQUERIDAS 🟢 */}
                  {/* ========================================================= */}
                  <div className="bg-gray-50 border-t border-gray-200">
                    <div className="max-w-6xl mx-auto px-4 py-16">

                      {/* 1. SECCIÓN DE BENEFICIOS (Imagen image_bfe903.png) */}
                      <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-lg border border-gray-100 mb-16 font-sans">
                        <div className="space-y-8 md:space-y-10">
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Clock size={32} className="text-blue-900" /></div>
                            <div>
                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Soporte en Línea 24/7' : '24 / 7 Online Support'}</h3>
                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Nos esforzamos por responder lo más rápido posible. Contáctanos por WhatsApp al +52 612 194 3286 en cualquier momento.' : 'We strive to respond as quickly as possible. Reach out via WhatsApp at +52 612 194 3286 anytime for immediate assistance.'}</p>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Calendar size={32} className="text-blue-900" /></div>
                            <div>
                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Asistencia de Itinerario Personalizada' : 'Personalized Itinerary Assistance'}</h3>
                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Si necesitas ajustar un horario o hacer una cancelación, nuestro equipo local te asistirá de inmediato.' : 'We have personalized assistance because sometimes you need to move a schedule or make a cancellation, our team will assist you.'}</p>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Baby size={32} className="text-blue-900" /></div>
                            <div>
                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Sillas de Seguridad Disponibles' : 'Child Safety Seats Available'}</h3>
                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'La seguridad de tu familia es nuestra prioridad. Proveemos sillas para bebés y asientos elevados sin costo adicional al reservar.' : 'Family safety is our priority. We provide infant car seats and booster seats completely free of charge upon request.'}</p>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Banknote size={32} className="text-blue-900" /></div>
                            <div>
                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Tarifas Accesibles y Transparentes' : 'Affordable Rates on Airport Transfers'}</h3>
                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Ofrecemos tarifas fijas y claras. Reserva con confianza sin preocuparte de cargos ocultos de última hora.' : 'With our efficient logistics, we offer transparent flat-rate pricing without any unexpected fees or hidden charges.'}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 2. COMPONENTE FAQ ORIGINAL (Imagen image_bfe8e5.png) */}
                      <FAQSection lang={lang} />

                      {/* 3. MÉTODOS DE PAGO (Imagen image_bfe8dd.png) */}
                      <div className="w-full flex flex-col items-center pt-16 pb-8 px-4 text-center font-sans">
                        <img src={`${process.env.PUBLIC_URL}/pago-tarjetas.png`} alt="Métodos de Pago" className="h-10 md:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity mb-6" alt="Private Cabo Airport Shuttle Service" />
                        <h3 className="text-xl md:text-2xl font-black text-gray-900 mb-4">
                          {lang === 'es' ? 'Reserva en Línea Fácil y Opciones de Pago Flexibles' : 'Easy Online Booking and Flexible Payment Options'}
                        </h3>
                        <p className="text-base text-gray-500 leading-relaxed max-w-4xl mx-auto">
                          {lang === 'es'
                            ? 'Sitio web de reservación fácil en tres clics en Ballard Tours. Simplemente ingrese su destino o lugar de recogida, elija su tipo de transporte y haga clic en enviar. Al final del formulario, encontrará la sección de pago, donde puede seleccionar entre las siguientes opciones: pagar con tarjeta de crédito, optar por el pago a la llegada o usar PayPal para mayor comodidad.'
                            : 'Three-click easy reservation website. Simply enter your destination or pickup location, choose your shuttle type, and click submit. At the end of the form, you will find the payment section, where you can select from the following options: pay with a credit card, opt for payment on arrival, or use PayPal for convenience.'}
                        </p>
                      </div>

                    </div>
                  </div>
                </div>
              } />

              {/* 🏨 GENERADOR DINÁMICO DE RUTAS SEO PARA LOS HOTELES TOP */}
              {allDestinationsRoutes.map((hotel) => (
                <Route key={hotel.slug} path={`/destinations/${hotel.slug}`} element={
                  <div className="animate-fade-in pb-10 bg-white">
                    <Helmet>
                      <title>Private Transportation from SJD Airport to {hotel.nombre}</title>
                      <meta name="description" content={`Book your private luxury transportation from SJD Airport to ${hotel.nombre}. Flat rates, bilingual drivers, and 100% private VIP service.`} />
                      <link rel="canonical" href={`https://www.ballardtours.com/destinations/${hotel.slug}`} />
                      <meta property="og:title" content={`Private Transportation from SJD Airport to ${hotel.nombre} | Ballard Tours`} />
                      <meta property="og:description" content={`Book your private luxury transportation from SJD Airport to ${hotel.nombre}. Flat rates, bilingual drivers, and 100% private VIP service.`} />
                      <meta property="og:url" content={`https://www.ballardtours.com/destinations/${hotel.slug}`} />
                      <meta property="og:type" content="website" />
                      <script type="application/ld+json">
                        {`
                          {
                            "@context": "https://schema.org",
                            "@type": "Service",
                            "name": "Private Transportation to ${hotel.nombre}",
                            "provider": {
                              "@type": "LocalBusiness",
                              "name": "Ballard Tours"
                            },
                            "areaServed": "Los Cabos, Baja California Sur",
                            "description": "Premium private airport transfer from SJD to ${hotel.nombre}."
                          }
                        `}
                      </script>
                    </Helmet>

                    {/* HERO DE RUTA ESPECÍFICA (Con imagen en la tira azul y opacidad baja) */}
                    <div className="relative bg-gray-900 text-white py-28 md:py-36 px-4 overflow-hidden shadow-xl rounded-b-[3rem] mb-12">
                      <div className="absolute inset-0 z-0">
                        <img src={`${process.env.PUBLIC_URL}/suburban-airport-los-cabos-ballard-sjd.webp`} className="w-full h-full object-cover opacity-80" alt={`Airport transfer to ${hotel.nombre}`} />
                      </div>
                      <div className="absolute inset-0 bg-blue-950/40 z-10"></div>

                      <div className="relative max-w-4xl mx-auto text-center z-20">
                        <div className="flex justify-center items-center gap-4 mb-6 text-blue-300">
                          <PlaneLanding size={28} />
                          <span className="border-t-2 border-dashed border-blue-400 w-16"></span>
                          <MapPin size={28} />
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight leading-tight">
                          {lang === 'es' ? `Transporte Privado de SJD a ${hotel.nombre}` : `SJD Airport Transportation to ${hotel.nombre}`}
                        </h1>
                        <HeroReviewsBadge lang={lang} />
                        <p className="text-lg md:text-xl text-gray-300 font-medium">
                          {lang === 'es' ? 'Servicio Exclusivo en Luxury SUV y Sprinter' : 'Exclusive Private Transportation & Luxury SUV Service'}
                        </p>
                      </div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-12">

                      {/* CONTENIDO PRINCIPAL DE LA RUTA ADAPTADO Y EXTENSO */}
                      <div className="lg:col-span-2 space-y-10 text-gray-700 text-lg leading-relaxed">

                        <section>
                          <h2 className="text-3xl font-black text-gray-900 mb-6 border-b pb-4">
                            {lang === 'es' ? `Transporte al Aeropuerto hacia ${hotel.nombre}` : `Cabo airport transportation to ${hotel.nombre}`}
                          </h2>
                          <p className="mb-4">
                            {lang === 'es'
                              ? `¿Planeando un viaje a Cabo San Lucas o San José del Cabo? Asegurar un traslado sin contratiempos desde el Aeropuerto Internacional SJD hasta tu hotel es crucial. Cuando consideras el transporte hacia ${hotel.nombre}, un resort de primer nivel, no puedes dejar las cosas al azar. Tu lujosa estadía y ${hotel.desc} esperan por ti.`
                              : `Planning a trip to Cabo San Lucas or San Jose del Cabo? Ensuring smooth airport transportation from Cabo Airport to your hotel is crucial. When considering Cabo Airport transportation to ${hotel.nombre}, a top resort, you shouldn't leave logistics to chance. Your luxurious stay and ${hotel.desc} awaits your arrival.`}
                          </p>
                        </section>

                        {/* MINI REVIEWS SECTION */}
                        <section className="my-8">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                               <div className="w-6 h-6 flex items-center justify-center bg-white rounded-full border border-gray-100 shadow-sm">
                                  <svg viewBox="0 0 24 24" width="12" height="12"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                               </div>
                               {lang === 'es' ? 'Lo que dicen nuestros clientes' : 'What our clients are saying'}
                            </h3>
                            <div className="hidden md:flex gap-2">
                              <button onClick={() => { const c = document.getElementById(`mini-reviews-carousel-${hotel.slug}`); if (c) c.scrollBy({ left: -300, behavior: 'smooth' }); }} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">
                                <ChevronLeft size={16} />
                              </button>
                              <button onClick={() => { const c = document.getElementById(`mini-reviews-carousel-${hotel.slug}`); if (c) c.scrollBy({ left: 300, behavior: 'smooth' }); }} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                          <div id={`mini-reviews-carousel-${hotel.slug}`} className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                            {[
                              { platform: 'google', name: "Karina Delgadillo", date: "Hace 2 semanas", text: { es: "Outstanding service! Everyone was always on time, friendly, and professional. Thank you for a wonderful experience! 😊", en: "Outstanding service! Everyone was always on time, friendly, and professional. Thank you for a wonderful experience! 😊" } },
                              { platform: 'google', name: "Jani O", title: "Servicio y comunicación impecables", date: "oct 2024", text: { es: "Reservé dos viajes de ida y vuelta separados para la familia para dos días diferentes. Tuve que hacer algunos cambios cerca de las fechas de recogida y todos se manejaron profesional y fácilmente. La comunicación por WhatsApp fue casi instantánea.", en: "Booked two separate round trips for the family for two different days. Had to make some changes close to the pickup dates and all were handled professionally and easily. WhatsApp communication was almost instantaneous." } },
                              { platform: 'google', name: "Andy B", date: "20 ago 2024", text: { es: "Our driver Martin was waiting for us upon arrival at the airport in Los Cabos, he was very friendly and helpful and professional. He quickly got us into our resort and helped unload all of our luggage... I strongly recommend this company.", en: "Our driver Martin was waiting for us upon arrival at the airport in Los Cabos, he was very friendly and helpful and professional. He quickly got us into our resort and helped unload all of our luggage... I strongly recommend this company." } },
                              { platform: 'google', name: "Telesfira Aguilar", date: "30 de mayo", text: { es: "magnífico servicio atención esmerada, conducción responsable es por eso que lo seguiré eligiendo...", en: "magnificent service, careful attention, responsible driving is why I will continue to choose it..." } },
                              { platform: 'google', name: "Kathleen", title: "Fácil y agradable", text: { es: "Antonio era un gran comunicador antes de aterrizar y era súper profesional todo el camino a playa grande. gracias Antonio, recomiendo encarecidamente.", en: "Antonio was a great communicator before landing and was super professional all the way to playa grande. thanks Antonio, highly recommend." } },
                              { platform: 'google', name: "José Romero", date: "7 de febrero de 2023", text: { es: "El traslado a mi hotel fue muy cómodo, el chófer Ismael siempre amable y atento, lo recomiendo", en: "The transfer to my hotel was very comfortable, the driver Ismael always friendly and attentive, I recommend it" } },
                              { platform: 'google', name: "Monika Abos", date: "Hace 34 semanas", text: { es: "Booked through Viator- Excellent transfer service! Communications (whatsapp) was great, punctuality was off by 15 mins at arrival, but right on the way back. We were a group of 10- comfy and quick way from airport to hotel and reverse. Gracias!", en: "Booked through Viator- Excellent transfer service! Communications (whatsapp) was great, punctuality was off by 15 mins at arrival, but right on the way back. We were a group of 10- comfy and quick way from airport to hotel and reverse. Gracias!" } },
                              { platform: 'google', name: "Ana Palacio Rhi", date: "7 de febrero de 2023", text: { es: "Muy agradable el servicio, la camioneta limpia y segura, nos dieron de regalo aguas y cervezas", en: "Very pleasant service, clean and safe van, they gave us water and beers as a gift" } },
                              { platform: 'google', name: "Usuario de TripAdvisor", title: "Muy fiable", text: { es: "Nos recogieron a su llegada por Martin y él ya estaba afuera esperándonos cuando salimos del aeropuerto, era muy servicial, amable y profesional.", en: "We were picked up upon arrival by Martin and he was already outside waiting for us... he was very helpful, friendly and professional." } },
                              { platform: 'google', name: "Diana V", date: "Hace 1 mes", text: { es: "Excelente servicio de transporte. El conductor fue muy amable y nos dio mucha información útil sobre Los Cabos en el camino. ¡Definitivamente los volveremos a usar!", en: "Excellent transportation service. The driver was very friendly and gave us a lot of useful information about Los Cabos on the way. We will definitely use them again!" } },
                              { platform: 'google', name: "Robert M", date: "Hace 2 meses", text: { es: "Nuestra experiencia con Ballard Tours fue fantástica. La camioneta estaba impecable, el aire acondicionado funcionaba perfecto y las bebidas de cortesía fueron un gran detalle tras el vuelo.", en: "Our experience with Ballard Tours was fantastic. The van was spotless, the AC worked perfectly, and the complimentary drinks were a great touch after the flight." } },
                              { platform: 'google', name: "Ignacio R", date: "Hace 3 meses", text: { es: "Puntuales y muy profesionales. Reservar fue muy fácil por WhatsApp y siempre estuvieron atentos a los cambios de nuestro vuelo. 100% recomendados.", en: "Punctual and very professional. Booking was very easy via WhatsApp and they were always attentive to our flight changes. 100% recommended." } }
                            ].map((review, i) => (
                              <a key={i} href="https://g.page/r/CYogd8iYqsEMEAE/review" target="_blank" rel="noopener noreferrer" className="snap-center shrink-0 w-[260px] md:w-[280px] bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group">
                                <div>
                                  <div className="flex items-center gap-1 mb-2">
                                    <div className="flex text-yellow-400 text-xs">★★★★★</div>
                                  </div>
                                  <p className="text-gray-600 text-[13px] leading-relaxed italic line-clamp-4 group-hover:text-gray-800 transition-colors">"{review.text[lang]}"</p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                                  <div className="flex flex-col">
                                    <span className="font-bold text-gray-900 text-[11px]">{review.name}</span>
                                    <span className="text-[10px] text-gray-500">{review.date}</span>
                                  </div>
                                  <span className="text-[9px] font-bold flex items-center gap-1 uppercase tracking-wider text-[#34A853]">
                                    <CheckCircle size={10} /> {lang === 'es' ? 'Verificado' : 'Verified'}
                                  </span>
                                </div>
                              </a>
                            ))}
                          </div>
                        </section>

                        {/* CUSTOMER PHOTOS CAROUSEL */}
                        <section className="my-8">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                               <div className="w-6 h-6 flex items-center justify-center bg-white rounded-full border border-gray-100 shadow-sm">
                                  <ImageIcon size={12} className="text-[#4285F4]" />
                               </div>
                               {lang === 'es' ? 'Fotos que han dejado nuestros clientes' : 'Photos left by our customers'}
                            </h3>
                            <div className="hidden md:flex gap-2">
                              <button onClick={() => { const c = document.getElementById(`photos-carousel-${hotel.slug}`); if (c) c.scrollBy({ left: -300, behavior: 'smooth' }); }} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">
                                <ChevronLeft size={16} />
                              </button>
                              <button onClick={() => { const c = document.getElementById(`photos-carousel-${hotel.slug}`); if (c) c.scrollBy({ left: 300, behavior: 'smooth' }); }} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm">
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                          <div id={`photos-carousel-${hotel.slug}`} className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                            {customerPhotos.map((photo, i) => (
                              <div 
                                key={i} 
                                onClick={() => setSelectedCustomerPhotoIndex(i)}
                                className="snap-center shrink-0 w-[260px] md:w-[280px] h-[200px] md:h-[220px] bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group"
                              >
                                <img 
                                  src={`/${photo}`} 
                                  alt={`Customer photo ${i+1}`} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                />
                              </div>
                            ))}
                          </div>
                        </section>

                        {/* CAJA DE BENEFICIOS KEY TAKEAWAYS */}
                        <section className="bg-blue-50 border-l-4 border-blue-900 p-8 rounded-r-3xl my-10 shadow-sm">
                          <h3 className="text-2xl font-black text-blue-900 mb-6">{lang === 'es' ? 'Puntos Clave' : 'Key Takeaways'}</h3>
                          <ul className="space-y-4 text-blue-900 text-base font-medium">
                            <li className="flex items-start gap-3">
                              <CheckCircle size={22} className="shrink-0 mt-0.5 text-blue-600" />
                              <span>{lang === 'es' ? `El servicio de transporte desde el Aeropuerto de Los Cabos a ${hotel.nombre} ofrece viajes 100% privados desde $${(zonas.find(z => z.id === hotel.zona) || {}).tarifaSuburban || 80} USD.` : `Shuttle service from Los Cabos Airport to ${hotel.nombre} offers 100% private rides starting at $${(zonas.find(z => z.id === hotel.zona) || {}).tarifaSuburban || 80} USD.`}</span>
                            </li>
                            <li className="flex items-start gap-3">
                              <CheckCircle size={22} className="shrink-0 mt-0.5 text-blue-600" />
                              <span>{lang === 'es' ? `Reservar con anticipación en Ballard Tours garantiza un servicio puntual, bebidas incluidas y traslados sin esperas.` : `Pre-booking at Ballard Tours guarantees your ${hotel.nombre} shuttle with timely service, complimentary beverages, and smooth transfers.`}</span>
                            </li>
                            <li className="flex items-start gap-3">
                              <CheckCircle size={22} className="shrink-0 mt-0.5 text-blue-600" />
                              <span>{lang === 'es' ? `Las opciones de transporte incluyen SUVs de Lujo Privadas y Sprinter Vans (Evita el transporte compartido).` : `Transportation options focus on Private Transfers, including Luxury SUVs and Sprinter Vans, catering to comfort and VIP needs.`}</span>
                            </li>
                            <li className="flex items-start gap-3">
                              <CheckCircle size={22} className="shrink-0 mt-0.5 text-blue-600" />
                              <span>{lang === 'es' ? `Consejos de reserva: pre-reserva para mayor seguridad, revisa las opiniones reales y verifica que sea un servicio con placas federales.` : `Booking tips: pre-book for assurance, check reviews, and verify Federal SCT service credentials for reliability.`}</span>
                            </li>
                          </ul>
                        </section>

                        <section>
                          <h2 className="text-3xl font-black text-gray-900 mb-6 border-b pb-4">
                            {lang === 'es' ? `Traslados Privados desde SJD a ${hotel.nombre} – Tarifas y Reserva` : `Exclusive Private Airport Transfers from SJD International to ${hotel.nombre}`}
                          </h2>
                          <ul className="list-disc pl-5 space-y-3 mb-8 text-gray-700">
                            <li>{lang === 'es' ? `Traslado exclusivo y directo desde el aeropuerto SJD a ${hotel.nombre} servicio puerta a puerta profesional.` : `Exclusive, non‑stop transfer directly from SJD airport to ${hotel.nombre} door to door professional service.`}</li>
                            <li>{lang === 'es' ? 'Salida flexible—tu horario, tu traslado.' : 'Flexible departure—your schedule, your transfer.'}</li>
                            <li>{lang === 'es' ? 'Vehículos modernos con choferes bilingües y bebidas de cortesía incluidas.' : 'Modern, comfortable vehicles with licensed bilingual drivers, beverages included.'}</li>
                            <li>{lang === 'es' ? 'Viaja en vehículos lujosos, espaciosos y desinfectados.' : 'Travel in spacious, sanitized, and air-conditioned luxury vehicles.'}</li>
                            <li>{lang === 'es' ? 'Precio garantizado—sin tarifas ocultas ni tarifas dinámicas.' : 'Guaranteed pricing—no hidden fees, toll charges, or surge rates.'}</li>
                          </ul>

                          {/* IMAGEN DE LA CAMIONETA DENTRO DEL TEXTO */}
                          <div className="my-10 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">
                            <img src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`} className="w-full h-auto object-cover max-h-[400px]" alt="Luxury Cabo Transportation" />
                          </div>

                          <p className="mb-4">
                            {lang === 'es'
                              ? `Una de las mejores partes de organizar un traslado desde el Aeropuerto de Cabo a ${hotel.nombre} con anticipación es asegurar una tarifa accesible. Nuestro servicio de transporte privado ofrece una tarifa fija de $${(zonas.find(z => z.id === hotel.zona) || {}).tarifaSuburban || 80} USD por un viaje sencillo. (Esta tarifa cubre un vehículo tipo SUV para hasta 6 pasajeros).`
                              : `One of the best parts of organizing a shuttle from Cabo Airport to ${hotel.nombre} in advance is locking in an affordable rate. Our private service offers a flat rate of $${(zonas.find(z => z.id === hotel.zona) || {}).tarifaSuburban || 80} USD for a one-way trip. (This vehicle rate covers a Luxury SUV for up to 6 passengers).`}
                          </p>
                          <p className="mb-8">
                            {lang === 'es'
                              ? `Si reservas un viaje redondo, ahorras dinero en tu viaje de regreso y te aseguras de que tu traslado al aeropuerto al final de tu estadía esté preorganizado. ¡Reserva hoy en nuestra plataforma en línea o envíanos un WhatsApp!`
                              : `If you book a round-trip transfer, you save money on your return journey and ensure your ride back to the airport at the end of your stay is pre-arranged. Reserve today through our online platform or send us a WhatsApp!`}
                          </p>
                        </section>

                        {/* SECCIÓN ESPECÍFICA DE HACIENDA DEL MAR */}
                        {hotel.slug === 'sjd-to-hacienda-del-mar' && (
                          <section className="bg-white border border-gray-200 rounded-[2rem] p-8 shadow-lg my-10">
                            <h3 className="text-2xl font-black text-gray-900 mb-6 border-b pb-4">
                              {lang === 'es' ? 'Información y Reservas: Hacienda del Mar' : 'Information & Booking: Hacienda del Mar'}
                            </h3>
                            <div className="flex flex-wrap gap-4 mb-8">
                              <a href="https://www.haciendadelmar.com.mx/es" target="_blank" rel="noopener noreferrer" className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-slate-800 transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                <Globe size={18} /> Sitio Oficial
                              </a>
                              <a href="https://www.booking.com/hotel/mx/hacienda-del-mar-vacation-club.es-mx.html?chal_t=1784846669258&force_referer=https%3A%2F%2Fwww.google.com%2F" target="_blank" rel="noopener noreferrer" className="bg-[#003580] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#002255] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                Booking.com
                              </a>
                              <a href="https://www.kayak.com.mx/Cabo-San-Lucas-Hoteles-Hacienda-del-Mar-Los-Cabos.420442.ksp" target="_blank" rel="noopener noreferrer" className="bg-[#ff690f] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#e65c00] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                Kayak
                              </a>
                              <a href="https://www.hoteles.com/ho462332/hacienda-del-mar-los-cabos-resort-villas-golf-los-cabos-mexico/?locale=es_MX&siteid=300400003" target="_blank" rel="noopener noreferrer" className="bg-[#d32f2f] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#b71c1c] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                Hoteles.com
                              </a>
                            </div>

                            <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                              <div className="w-8 h-8 flex items-center justify-center bg-blue-50 rounded-full border border-blue-100 text-blue-600">
                                <span className="font-bold">★</span>
                              </div>
                              {lang === 'es' ? 'Comentarios Destacados de Huéspedes' : 'Featured Guest Reviews'}
                            </h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {[
                                { name: "Rodger Perry", date: "Hace un mes (Google)", rating: "5/5", type: "Vacaciones | Familiar", text: "We stayed at Hacienda Del Mar for the first time in late May...what a magnificent experience! The property is beautiful and the location is perfect whether you like the beach, the pool, or going out on excursions to boat, hike or golf." },
                                { name: "Michael Nader Musleh", date: "Hace 4 meses (Google)", rating: "5/5", text: "Comfortable stay overall. The place was clean and the food was fresh, the tacos are great, definitely stick to those. Most restaurants had good service and the Tomato breakfast buffet was a hit every morning." },
                                { name: "Claudia Garduño Vilchis", date: "Hace un mes (Google)", rating: "5/5", type: "Vacaciones | Familiar", text: "From the moment we arrived, the service was exceptional. Every staff member we encountered was friendly, attentive, and welcoming. Our room offered a beautiful view of the Sea of Cortez and was cleaned daily." },
                                { name: "Patrick Andy Cross", date: "2 semanas atrás (Google)", rating: "5/5", type: "Vacaciones | Amigos", text: "Absolutely fantastic visit! We’ve been to Cabo 7 or 8 times and this was our first time doing all inclusive and it was fantastic! Tons of food options and all delicious! Tons of fresh food and Mexican specialties!" },
                                { name: "Eva Dahm", date: "Hace 4 meses (Google)", rating: "5/5", type: "Vacaciones | Familiar", text: "Lovely two bedroom suite with three bathrooms! Great full kitchen so we ate some meals and leftovers in our room. Pull-out couch could handle two more quests for a total of six. We stay here every year..." },
                                { name: "Ben Quinto", date: "Hace 4 meses (Google)", rating: "5/5", text: "I really can’t understand how this place gets anything but a 5 star review. We just returned after a 7 night stay with our 4 and 2 year olds, and we left saying we would 100% come back." },
                                { name: "Sarah Kosari", date: "Hace 6 meses (Google)", rating: "5/5", type: "Vacaciones | Familiar", text: "We had an amazing 5-day stay at this all-inclusive resort in Los Cabos and couldn’t have asked for a better experience. The staff were super friendly, always smiling, welcoming, and going out of their way to make sure we were comfortable and well taken care of." },
                                { name: "Traveler567246", date: "Hace un mes (Tripadvisor)", rating: "5/5", text: "Amazing stay at a beautiful Mexican resort. First of all, the service is unbeatable. Pool, room, and restaurants. The entire staff were available to make our stay incredible." },
                                { name: "alexisdS3643FR", date: "Hace 2 meses (Tripadvisor)", rating: "5/5", text: "After spending a beautiful week in Los Cabos Mexico, my family and I are beyond impressed with the exceptional service we received throughout our stay. …" }
                              ].map((review, i) => (
                                <div key={i} className="bg-gray-50 border border-gray-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-start mb-3">
                                    <div>
                                      <p className="font-bold text-gray-900 text-sm">{review.name}</p>
                                      <p className="text-xs text-gray-500">{review.date} • {review.rating}</p>
                                    </div>
                                    {review.type && <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">{review.type}</span>}
                                  </div>
                                  <p className="text-gray-600 text-sm italic leading-relaxed">"{review.text}"</p>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

                        {/* SECCIÓN ESPECÍFICA DE PARK ROYAL */}
                        {hotel.slug === 'sjd-to-park-royal' && (
                          <section className="bg-white border border-gray-200 rounded-[2rem] p-8 shadow-lg my-10 font-sans">
                            <h3 className="text-2xl font-black text-gray-900 mb-6 border-b pb-4">
                              {lang === 'es' ? 'Información y Reservas: Park Royal Homestay Los Cabos' : 'Information & Booking: Park Royal Homestay Los Cabos'}
                            </h3>
                            <div className="flex flex-wrap gap-4 mb-8">
                              <a href="https://www.park-royalhotels.com/" target="_blank" rel="noopener noreferrer" className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-slate-800 transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                <Globe size={18} /> Sitio Oficial
                              </a>
                              <a href="https://www.booking.com/hotel/mx/park-royal-los-cabos.es-mx.html" target="_blank" rel="noopener noreferrer" className="bg-[#003580] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#002255] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                Booking.com
                              </a>
                              <a href="https://www.hoteles.com/ho170939/park-royal-homestay-los-cabos-san-jose-del-cabo-mexico/" target="_blank" rel="noopener noreferrer" className="bg-[#d32f2f] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#b71c1c] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                Hoteles.com
                              </a>
                              <a href="https://www.pricetravel.com/es/hotel/park-royal-homestay-los-cabos_a102196" target="_blank" rel="noopener noreferrer" className="bg-[#0033a0] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-[#002266] transition-all flex items-center gap-2 text-sm uppercase tracking-wider">
                                PriceTravel
                              </a>
                            </div>

                            <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                              {lang === 'es' ? 'Lo que más les gustó a los huéspedes:' : 'What guests loved most:'}
                            </h4>
                            
                            <div className="relative group">
                              <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                                {[
                                  { initial: "G", color: "bg-gray-800", name: "Garcia", country: "México", text: "exelente servicio, el personal muy atento en todo momento cuando estuvimos arreglandonos para la boda de mi hija" },
                                  { initial: "E", color: "bg-[#795548]", name: "Ely", country: "México", text: "Las instalaciones súper bien, tienen cocina,refri, horno en perfecto estado y las habitaciones muy limpias y amplias, el personal atento y muy lindo en todo momento! Una estancia muy genial!" },
                                  { initial: "E", color: "bg-[#1b5e20]", name: "Edmundo", country: "México", text: "El personal es muy amable. El hotel es pequeño y muy tranquilo, las instalaciones son muy bonitas y muy limpias. El restaurante es independiente y con buenos platillos." },
                                  { initial: "M", color: "bg-blue-600", name: "Michel Karina Gonzàlez", country: "México", text: "Es un lugar muy agradable. Las albercas están limpias y frescas. Las habitaciones son amplias aunque un poco viejitas. El servicio es excelente. Me la pasé increíble. Muy cerca del centro y cerca de la playa." },
                                  { initial: "T", color: "bg-purple-600", name: "Trip.com Member", country: "USA", text: "Everything and everyone was great. From check in with Lilianas beautiful smile, to Dante, Jose and Rosalinas assistance when needed. Close to 2 great supermarkets, a Oxxo , a Starbucks, and even a McDonald's." },
                                  { initial: "M", color: "bg-pink-600", name: "marysolcuan", country: "México", text: "Fui con toda mi familia y nos la pasamos muy bien, todo el personal amable, las instalaciones que si bien tienen algunos detalles de remodelacion en general todo bien y limpio..." },
                                  { initial: "A", color: "bg-teal-600", name: "alelar", country: "Argentina", text: "Buen hotel. Tranquilo, junto a un campo de golf. Pocos vecinos en una calle poco transitada. Cerca de buenos restaurantes y supermercados. La habitación tenía heladera y cocina." },
                                  { initial: "E", color: "bg-indigo-600", name: "Enrique Martinez", country: "México", text: "Nos tocó estar en temporada baja, inicios de junio,,, y hay muy poca gente, las albercas con poca gente, el personal de aseo es muy amable, a media hora Cabo San Lucas y a 2 horas La Paz..." },
                                  { initial: "B", color: "bg-red-500", name: "Brian Speck", country: "Canadá", text: "We had a 21 day stay in suite 311... Check-in was easy and Manuel & Ricardo made it an professional and quick process. The wifi was top notch in the rooms and workable poolside." },
                                  { initial: "M", color: "bg-cyan-600", name: "MichelleH3860", country: "USA", text: "I suspect Park Royal has been around for a couple of decades as it does show its age. …" },
                                  { initial: "J", color: "bg-rose-500", name: "Jade Kovacs", country: "USA", text: "Everyone was really nice here, cute spot to stay at and chill. Complimentary iguanas having daily poolside hangs and hello to Marina, thanks for being kind to my mom and I! ❤️" },
                                  { initial: "Y", color: "bg-orange-500", name: "Yadira Mendez Ramirez", country: "México", text: "Las habitaciones son muy amplias, bonitas y limpias, tiene cocina, mesa con sillas, sofá, cama cómoda, baño agradable, tocador y closet, plancha, caja de seguridad." },
                                  { initial: "H", color: "bg-emerald-600", name: "Hugo Camacho", country: "México", text: "El hotel es sumamente tranquilo Y las instalaciones muy bonitas, nos relajamos bastante y disfrutamos mucho de las albercas" }
                                ].map((review, i) => (
                                  <div key={i} className="snap-center shrink-0 w-[280px] md:w-[320px] bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                                    <div>
                                      <div className="flex items-center gap-3 mb-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg ${review.color}`}>
                                          {review.initial}
                                        </div>
                                        <div>
                                          <p className="font-bold text-gray-900 text-sm">{review.name}</p>
                                          <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <span>🇲🇽</span> <span>{review.country}</span>
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-gray-700 text-[13px] leading-relaxed mb-4 line-clamp-4">"{review.text}"</p>
                                    </div>
                                    <a href="#" className="text-blue-600 text-sm font-medium hover:underline">Más info</a>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </section>
                        )}

                        {/* MAPA DINÁMICO CON API DIRECTIONS */}
                        <section className="bg-gray-50 border border-gray-200 rounded-[2rem] p-8 shadow-sm my-10">
                          <h3 className="text-2xl font-black text-gray-900 mb-6">
                            {lang === 'es' ? `Ruta de Viaje: Aeropuerto a ${hotel.nombre}` : `Travel Route: SJD Airport to ${hotel.nombre}`}
                          </h3>
                          <div className="w-full h-96 rounded-2xl overflow-hidden shadow-md border border-gray-200 bg-gray-200">
                            {/* Reemplaza TU_API_KEY_DE_GOOGLE por tu clave real de Google Maps Embed API para mostrar la ruta exacta. Si no tienes, usa el iframe básico de búsqueda de lugares. */}
                            {/* MAPA DINÁMICO GRATUITO (Sin API Key) */}
                            {navigator.userAgent !== 'ReactSnap' ? (
                              <iframe
                                title="Mapa de ubicación"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                loading="lazy"
                                allowFullScreen
                                referrerPolicy="no-referrer-when-downgrade"
                                src={`https://maps.google.com/maps?saddr=${encodeURIComponent('Aeropuerto Internacional de Los Cabos')}&daddr=${encodeURIComponent(hotel.nombre + ' Los Cabos Baja California Sur')}&output=embed`}
                              ></iframe>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-500 bg-gray-200">
                                Mapa Interactivo
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                            <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
                              <Clock className="mx-auto text-blue-600 mb-2" size={24} />
                              <p className="font-bold text-gray-900 text-xs uppercase tracking-widest">{lang === 'es' ? 'Tiempo' : 'Time'}</p>
                              <p className="text-gray-600 text-sm">{hotel.tiempo}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
                              <MapPin className="mx-auto text-blue-600 mb-2" size={24} />
                              <p className="font-bold text-gray-900 text-xs uppercase tracking-widest">{lang === 'es' ? 'Distancia' : 'Distance'}</p>
                              <p className="text-gray-600 text-sm">{hotel.dist}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
                              <MapIcon className="mx-auto text-blue-600 mb-2" size={24} />
                              <p className="font-bold text-gray-900 text-xs uppercase tracking-widest">{lang === 'es' ? 'Zona' : 'Zone'}</p>
                              <p className="text-gray-600 text-sm">{hotel.zonaText}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
                              <ShieldCheck className="mx-auto text-green-500 mb-2" size={24} />
                              <p className="font-bold text-gray-900 text-xs uppercase tracking-widest">{lang === 'es' ? 'Servicio' : 'Service'}</p>
                              <p className="text-gray-600 text-sm">{lang === 'es' ? '100% Privado' : '100% Private'}</p>
                            </div>
                          </div>
                        </section>

                        <section>

                          <h2 className="text-3xl font-black text-gray-900 mb-6 border-b pb-4">

                            {lang === 'es' ? 'Comparando Opciones de Transporte en Cabo' : 'Overview of Cabo Airport Transportation Options'}

                          </h2>

                          <p className="mb-6">

                            {lang === 'es'

                              ? `El Aeropuerto de Los Cabos ofrece varias opciones de transporte. Entender estas opciones asegura que elijas la mejor alternativa para tu viaje hacia ${hotel.nombre}.`

                              : `Cabo Airport offers several transportation options, catering to diverse preferences. Understanding these choices ensures you pick the best fit for your journey to ${hotel.nombre}.`}

                          </p>

                          <div className="space-y-6">

                            <div className="bg-white p-6 rounded-2xl border-2 border-blue-900 shadow-md relative overflow-hidden">

                              <div className="absolute top-0 right-0 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">{lang === 'es' ? 'Recomendado' : 'Recommended'}</div>

                              <h4 className="text-xl font-black text-blue-900 flex items-center gap-2 mb-3"><Car size={24} /> {lang === 'es' ? 'Traslados Privados VIP (SUVs)' : 'Private Transfers (SUVs)'}</h4>
                              <p className="text-base text-gray-600">{lang === 'es' ? 'Proporcionan servicio directo y personalizado hasta el lobby de tu hotel. Sin filas de espera, con flexibilidad de tiempo, bebidas frías y privacidad total.' : 'Provide direct, personalized service to your hotel lobby. No wait times, complete flexibility, complimentary cold drinks, and ultimate privacy.'}</p>
                            </div>
                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                              <h4 className="text-xl font-bold text-gray-700 flex items-center gap-2 mb-3"><Users size={24} /> {lang === 'es' ? 'Shuttles Compartidos' : 'Shared Shuttles'}</h4>
                              <p className="text-base text-gray-600">{lang === 'es' ? 'Económicos para viajeros solos. Sin embargo, requieren esperar en el aeropuerto hasta que la van se llene, y hacer múltiples paradas en otros hoteles antes de llegar al tuyo.' : 'Budget-friendly for solo travelers. However, they require waiting at the airport for other passengers and making multiple stops before reaching your destination.'}</p>
                            </div>
                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                              <h4 className="text-xl font-bold text-gray-700 flex items-center gap-2 mb-3"><Banknote size={24} /> {lang === 'es' ? 'Taxis de Aeropuerto' : 'Airport Taxis'}</h4>
                              <p className="text-base text-gray-600">{lang === 'es' ? 'Disponibles al momento, pero las tarifas son impredecibles y suelen ser más costosas que los servicios pre-reservados. No garantizan un vehículo de lujo.' : 'Readily available, but fares can be unpredictable, dynamic, and potentially much higher than pre-booked services. No guarantee of a luxury vehicle.'}</p>

                            </div>

                          </div>

                        </section>



                        <section>

                          <h2 className="text-3xl font-black text-gray-900 mb-6 border-b pb-4 mt-12">

                            {lang === 'es' ? 'Consejos para Reservar y Reseñas de Viajeros' : 'Tips for Booking and Traveler Reviews'}

                          </h2>

                          <p className="mb-6">

                            {lang === 'es'

                              ? `Reservar el transporte desde el Aeropuerto de Cabo a ${hotel.nombre} es muy fácil si tomas el enfoque correcto. Se aconseja reservar en línea, especialmente en temporada alta, para evitar estrés.`

                              : `Booking transportation from Cabo Airport to ${hotel.nombre} can be simple with the right approach. Pre-booking online is highly advised, especially in peak seasons.`}

                          </p>



                          {/* IMAGEN DEL HOTEL DENTRO DEL TEXTO */}

                          <div className="my-8 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100">

                            <img src={`${process.env.PUBLIC_URL}/suburban-airport-los-cabos-ballard-sjd.webp`} alt={hotel.nombre} className="w-full h-auto object-cover max-h-[400px]" />

                          </div>



                          <ul className="list-disc pl-5 space-y-3 text-gray-700 text-lg mb-8">

                            <li><strong>{lang === 'es' ? 'Credenciales:' : 'Credentials:'}</strong> {lang === 'es' ? 'Asegúrate de que la compañía tenga licencia federal, lo que les permite cargar dentro del aeropuerto.' : 'Ensure the company is federally licensed, which allows them to pick up inside the airport terminal.'}</li>

                            <li><strong>{lang === 'es' ? 'Reseñas:' : 'Reviews:'}</strong> {lang === 'es' ? 'Busca opiniones de transporte en Cabo para ver la fiabilidad.' : 'Search for Cabo airport transportation reviews to see real traveler feedback before you book.'}</li>

                            <li><strong>{lang === 'es' ? 'Solicitudes Especiales:' : 'Special Requests:'}</strong> {lang === 'es' ? 'Solicita sillas de bebé (gratis con nosotros) o añade una parada de compras al supermercado antes de llegar.' : 'Ask for infant car seats (free with us) or add a grocery shopping stop before reaching the resort.'}</li>

                          </ul>

                          <div className="bg-amber-50 p-6 rounded-2xl border-l-4 border-amber-500">

                            <p className="text-lg text-amber-900 italic">

                              {lang === 'es'

                                ? `Los huéspedes que se alojan en ${hotel.nombre} también pueden estar interesados en transporte privado hacia otros resorts populares en Los Cabos para cenar, o incluso reservar excursiones y tours. Ballard Tours ofrece traslados confiables y cómodos a todas partes.`

                                : `Guests staying at ${hotel.nombre} may also be interested in private transportation to other popular resorts in Los Cabos for dinner reservations, or booking exciting excursions. Ballard Tours offers reliable, door-to-door transfers anywhere you need to go.`}

                            </p>

                          </div>

                        </section>

                        {/* NUEVO CONTENIDO SEO DE TRANSPORTE PRIVADO AL HOTEL */}
                        {lang === 'es' && (
                          <section className="mt-12">
                            <h2 className="text-3xl font-black text-gray-900 mb-6 border-b pb-4">
                              ¿Por qué elegir transporte privado hacia {hotel.nombre}?
                            </h2>
                            <div className="space-y-4">
                              <p>
                                Comenzar tus vacaciones de la mejor manera significa evitar largas filas, esperas innecesarias y transporte compartido. Nuestro servicio de transporte privado desde el Aeropuerto Internacional de Los Cabos (SJD) hasta {hotel.nombre} está diseñado para ofrecer una experiencia cómoda, segura y completamente personalizada desde el momento en que aterrizas.
                              </p>
                              <p>
                                Al reservar tu transporte privado hacia {hotel.nombre}, uno de nuestros conductores monitorea el estado de tu vuelo en tiempo real para asegurarse de recibirte incluso si tu vuelo presenta retrasos o llega antes de lo previsto. Esto significa que nunca tendrás que preocuparte por buscar transporte al llegar al aeropuerto.
                              </p>
                              <p className="font-bold">
                                Nuestro objetivo es que el trayecto hacia {hotel.nombre} sea parte de tus vacaciones y no simplemente un traslado.
                              </p>
                              
                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Transporte directo del Aeropuerto de Los Cabos a {hotel.nombre}</h3>
                              <p>Después de un vuelo largo, lo último que deseas es esperar a otros pasajeros o realizar múltiples paradas antes de llegar a tu alojamiento.</p>
                              <p>Con Ballard Tours disfrutarás de un traslado completamente privado hacia {hotel.nombre}, sin compartir el vehículo con otros viajeros.</p>
                              <p>Tu conductor te estará esperando en el aeropuerto con instrucciones claras de encuentro y te llevará directamente hasta la recepción de {hotel.nombre}.</p>
                              <p>No existen rutas compartidas, cambios de vehículo ni tiempos de espera adicionales.</p>
                              
                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Servicio personalizado para llegar a {hotel.nombre}</h3>
                              <p>Cada reserva incluye atención personalizada desde el momento en que confirmas tu traslado.</p>
                              <p>Nuestro equipo permanece disponible por WhatsApp para responder cualquier duda relacionada con tu llegada a {hotel.nombre}, cambios de vuelo, modificaciones de horario o solicitudes especiales.</p>
                              <p>Si necesitas agregar una parada para comprar bebidas, alimentos, medicamentos o cualquier otro artículo antes de llegar a {hotel.nombre}, podemos incluirla durante tu recorrido.</p>
                              
                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Vehículos de lujo para tu traslado a {hotel.nombre}</h3>
                              <p>Disponemos de vehículos modernos y perfectamente mantenidos para brindar el mejor servicio de transporte hacia {hotel.nombre}.</p>
                              <p>Nuestra flotilla incluye:</p>
                              <ul className="list-disc pl-5 space-y-2">
                                <li>Luxury SUVs para hasta 6 pasajeros.</li>
                                <li>Mercedes Sprinter para grupos grandes.</li>
                                <li>Vehículos con aire acondicionado.</li>
                                <li>Espacio amplio para equipaje.</li>
                                <li>Asientos cómodos.</li>
                                <li>Agua embotellada.</li>
                                <li>Cervezas de cortesía.</li>
                                <li>Sillas para bebé sin costo adicional.</li>
                              </ul>
                              <p>Todos nuestros vehículos son limpiados y desinfectados constantemente para garantizar un viaje seguro hasta {hotel.nombre}.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Conductores profesionales</h3>
                              <p>Todos nuestros operadores cuentan con amplia experiencia transportando visitantes hacia {hotel.nombre} y otros hoteles de Los Cabos.</p>
                              <p>Nuestros choferes son:</p>
                              <ul className="list-disc pl-5 space-y-2">
                                <li>Bilingües.</li>
                                <li>Puntuales.</li>
                                <li>Uniformados.</li>
                                <li>Amables.</li>
                                <li>Con licencia federal.</li>
                                <li>Con amplio conocimiento turístico.</li>
                              </ul>
                              <p>Durante el trayecto hacia {hotel.nombre} podrán responder preguntas sobre restaurantes, playas, actividades, tours y recomendaciones para disfrutar al máximo tu estancia.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Ventajas del transporte privado a {hotel.nombre}</h3>
                              <p>Reservar un transporte privado hacia {hotel.nombre} ofrece numerosos beneficios:</p>
                              <ul className="grid grid-cols-2 md:grid-cols-3 gap-2 list-disc pl-5 mt-2">
                                <li>Sin esperas.</li>
                                <li>Sin compartir vehículo.</li>
                                <li>Atención personalizada.</li>
                                <li>Tarifas fijas.</li>
                                <li>Sin cargos ocultos.</li>
                                <li>Seguimiento de vuelo.</li>
                                <li>Atención por WhatsApp.</li>
                                <li>Servicio puerta a puerta.</li>
                                <li>Vehículos de lujo.</li>
                                <li>Máxima comodidad.</li>
                                <li>Mayor privacidad.</li>
                                <li>Chofer profesional.</li>
                                <li>Viaje seguro.</li>
                                <li>Llegada directa a {hotel.nombre}.</li>
                              </ul>
                              <p className="mt-4">Miles de viajeros prefieren reservar con anticipación su transporte hacia {hotel.nombre} para evitar inconvenientes durante su llegada.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">¿Qué sucede cuando aterrizas en Los Cabos?</h3>
                              <p>Una vez que aterrices en el Aeropuerto Internacional de Los Cabos, solo tendrás que seguir nuestras sencillas instrucciones de encuentro.</p>
                              <p>Nuestro conductor estará listo para recibirte y ayudarte con tu equipaje antes de iniciar el viaje hacia {hotel.nombre}.</p>
                              <p>No tendrás que negociar tarifas con taxis ni buscar transporte disponible.</p>
                              <p>Todo estará previamente organizado para que llegues a {hotel.nombre} de forma rápida y cómoda.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Servicio disponible los 365 días del año</h3>
                              <p>Operamos todos los días del año, incluyendo fines de semana y días festivos.</p>
                              <p>Sin importar si tu vuelo llega temprano por la mañana o durante la noche, siempre tendrás un conductor disponible para llevarte hasta {hotel.nombre}.</p>
                              <p>Nuestro servicio funciona las 24 horas.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Transporte para familias que visitan {hotel.nombre}</h3>
                              <p>Si viajas con niños pequeños, ofrecemos sillas para bebé y booster seats sin costo adicional.</p>
                              <p>Las familias que se hospedan en {hotel.nombre} suelen elegir nuestro servicio por la comodidad de viajar directamente al hotel sin interrupciones.</p>
                              <p>Además, nuestros vehículos cuentan con espacio suficiente para carriolas, maletas y equipaje adicional.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Transporte para grupos</h3>
                              <p>Si viajas con amigos, familiares o compañeros de trabajo, nuestras Mercedes Sprinter permiten transportar grupos completos hacia {hotel.nombre}.</p>
                              <p>Viajar todos juntos hace que el traslado sea mucho más cómodo y económico que dividirse en varios taxis.</p>
                              <p>También ofrecemos transporte para bodas, convenciones y eventos especiales realizados en {hotel.nombre}.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Transporte de regreso desde {hotel.nombre} al aeropuerto</h3>
                              <p>No solo realizamos traslados desde el aeropuerto hacia {hotel.nombre}, también organizamos tu regreso al Aeropuerto Internacional de Los Cabos.</p>
                              <p>Al reservar viaje redondo, tu transporte desde {hotel.nombre} queda programado desde el primer día.</p>
                              <p>Monitoreamos el tráfico y las condiciones de tu vuelo para salir con suficiente anticipación y asegurar tu llegada puntual al aeropuerto.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Más que un traslado</h3>
                              <p>Además del transporte hacia {hotel.nombre}, Ballard Tours ofrece servicios adicionales para que aproveches al máximo tu visita a Los Cabos.</p>
                              <p>Entre ellos encontrarás:</p>
                              <ul className="grid grid-cols-2 list-disc pl-5 mt-2 mb-4">
                                <li>Tours al Arco.</li>
                                <li>Paseos en camello.</li>
                                <li>Aventuras en ATV.</li>
                                <li>Paseos en barco.</li>
                                <li>Snorkel.</li>
                                <li>Pesca deportiva.</li>
                                <li>Transporte a restaurantes.</li>
                                <li>Traslados privados entre hoteles.</li>
                                <li>Excursiones de día completo.</li>
                                <li>Transporte para bodas.</li>
                              </ul>
                              <p>Muchos huéspedes de {hotel.nombre} aprovechan nuestros servicios para desplazarse cómodamente por Los Cabos durante toda su estancia.</p>

                              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Reserva hoy tu transporte hacia {hotel.nombre}</h3>
                              <p>Reservar tu transporte privado hacia {hotel.nombre} es rápido, sencillo y completamente seguro.</p>
                              <p>Solo necesitas indicar:</p>
                              <ul className="list-disc pl-5 mt-2 mb-4">
                                <li>Fecha de llegada.</li>
                                <li>Número de vuelo.</li>
                                <li>Hora estimada.</li>
                                <li>Número de pasajeros.</li>
                                <li>Cantidad de equipaje.</li>
                                <li>Solicitudes especiales.</li>
                              </ul>
                              <p>Nuestro equipo confirmará tu reserva y permanecerá disponible antes, durante y después de tu traslado hacia {hotel.nombre}.</p>
                              <p>Miles de viajeros nacionales e internacionales ya han confiado en Ballard Tours para su transporte privado hacia {hotel.nombre}, disfrutando de un servicio confiable, puntual y con la comodidad que merecen desde el primer minuto de sus vacaciones.</p>
                            </div>
                          </section>
                        )}



                      </div>



                      {/* WIDGET DE RESERVA LATERAL (FIJO) AHORA EXTRAÍDO A UN COMPONENTE */}
                      <HotelSidebarWidget 
                        hotel={hotel}
                        lang={lang}
                        reserva={reserva}
                        setReserva={setReserva}
                        zonas={zonas}
                        hoteles={hoteles}
                        setServicioSeleccionado={setServicioSeleccionado}
                        setBusquedaHotelPrincipal={setBusquedaHotelPrincipal}
                        setPaso={setPaso}
                        navigate={navigate}
                        handleChange={handleChange}
                      />

                    </div>



                    {/* 🟢 SECCIÓN FINAL: BENEFICIOS, FAQ Y PAGOS (Requerido por las imágenes proporcionadas) 🟢 */}

                    <div className="max-w-6xl mx-auto px-4 pb-16">



                      {/* 1. BENEFICIOS (Como en tu segunda imagen) */}

                      <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-lg border border-gray-100 mb-16">

                        <div className="space-y-8 md:space-y-10">

                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">

                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Clock size={32} className="text-blue-900" /></div>

                            <div>

                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Soporte en Línea 24/7' : '24 / 7 Online Support'}</h3>

                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Nos esforzamos por responder lo más rápido posible. Contáctanos por WhatsApp al +52 612 194 3286 en cualquier momento.' : 'We strive to respond as quickly as possible. Reach out via WhatsApp at +52 612 194 3286 anytime for immediate assistance.'}</p>

                            </div>

                          </div>

                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">

                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Calendar size={32} className="text-blue-900" /></div>

                            <div>

                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Asistencia de Itinerario Personalizada' : 'Personalized Itinerary Assistance'}</h3>

                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Si necesitas ajustar un horario o hacer una cancelación, nuestro equipo local te asistirá de inmediato.' : 'We have personalized assistance because sometimes you need to move a schedule or make a cancellation, our team will assist you.'}</p>

                            </div>

                          </div>

                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">

                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Baby size={32} className="text-blue-900" /></div>

                            <div>

                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Sillas de Seguridad Disponibles' : 'Child Safety Seats Available'}</h3>

                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'La seguridad de tu familia es nuestra prioridad. Proveemos sillas para bebés y asientos elevados sin costo adicional al reservar.' : 'Family safety is our priority. We provide infant car seats and booster seats completely free of charge upon request.'}</p>

                            </div>

                          </div>

                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">

                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-blue-50 rounded-full flex items-center justify-center shadow-inner border border-blue-100"><Banknote size={32} className="text-blue-900" /></div>

                            <div>

                              <h3 className="text-xl font-black text-gray-900 mb-2">{lang === 'es' ? 'Tarifas Accesibles y Transparentes' : 'Affordable Rates on Airport Transfers'}</h3>

                              <p className="text-gray-600 leading-relaxed text-sm md:text-base">{lang === 'es' ? 'Ofrecemos tarifas fijas y claras. Reserva con confianza sin preocuparte de cargos ocultos de última hora.' : 'With our efficient logistics, we offer transparent flat-rate pricing without any unexpected fees or hidden charges.'}</p>

                            </div>

                          </div>

                        </div>

                      </div>



                      {/* 2. COMPONENTE FAQ ORIGINAL (Como en tu primera imagen) */}

                      <FAQSection lang={lang} hotelName={hotel.nombre} />



                      {/* 3. MÉTODOS DE PAGO (Como en tu tercera imagen) */}

                      <div className="w-full flex flex-col items-center pt-16 pb-8 px-4 text-center">

                        <img src={`${process.env.PUBLIC_URL}/pago-tarjetas.png`} alt="Métodos de Pago" className="h-10 md:h-16 object-contain opacity-80 hover:opacity-100 transition-opacity mb-6" />

                        <h3 className="text-xl md:text-2xl font-black text-gray-900 mb-4">

                          {lang === 'es' ? 'Reserva en Línea Fácil y Opciones de Pago Flexibles' : 'Easy Online Booking and Flexible Payment Options'}

                        </h3>

                        <p className="text-base text-gray-500 leading-relaxed max-w-4xl mx-auto">

                          {lang === 'es'

                            ? 'Sitio web de reservación fácil en tres clics en Ballard Tours. Simplemente ingrese su destino o lugar de recogida, elija su tipo de transporte y haga clic en enviar. Al final del formulario, encontrará la sección de pago, donde puede seleccionar entre las siguientes opciones: pagar con tarjeta de crédito, optar por el pago a la llegada o usar PayPal para mayor comodidad.'

                            : 'Three-click easy reservation website. Simply enter your destination or pickup location, choose your shuttle type, and click submit. At the end of the form, you will find the payment section, where you can select from the following options: pay with a credit card, opt for payment on arrival, or use PayPal for convenience.'}

                        </p>

                      </div>



                    </div>

                  </div>

                } />

              ))}



              {/* 📚 URL DEL HUB DE POSTS / ARTÍCULOS */}

              <Route path="/blog" element={

                <div className="animate-fade-in bg-gray-50 min-h-screen pb-24">

                  <Helmet>

                    <title>Los Cabos Travel Blog & Guides | Ballard Tours</title>

                    <meta name="description" content="Discover the best tips, transportation guides, and luxury excursions in Los Cabos. Read our latest articles and plan your perfect vacation." />

                    <link rel="canonical" href="https://www.ballardtours.com/blog" />

                    <meta property="og:title" content="Los Cabos Travel Blog & Guides | Ballard Tours" />

                    <meta property="og:description" content="Discover the best tips, transportation guides, and luxury excursions in Los Cabos. Read our latest articles and plan your perfect vacation." />

                    <meta property="og:url" content="https://www.ballardtours.com/blog" />

                    <meta property="og:type" content="website" />

                  </Helmet>

                  {/* Header del Hub de Posts */}

                  <div className="bg-blue-900 text-white pt-32 pb-20 px-4 text-center rounded-b-[3rem] shadow-xl relative overflow-hidden">

                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1549558549-415fe4c37b60?q=80&w=2000')] bg-cover bg-center opacity-10"></div>

                    <div className="relative z-10 max-w-4xl mx-auto">

                      <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">Los Cabos Insider Guides</h1>

                      <HeroReviewsBadge lang={lang} />

                      <p className="text-lg md:text-xl text-blue-100 font-medium max-w-2xl mx-auto">

                        Your ultimate resource for transportation tips, resort guides, and unforgettable local experiences.

                      </p>

                    </div>

                  </div>

                  {/* Grid de Tarjetas de Posts */}

                  <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                      {/* Tarjeta del Post 1 */}

                      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col">

                        <div className="h-56 relative overflow-hidden">

                          <img

                            src={`${process.env.PUBLIC_URL}/private-transportation-sjd-airport-los-cabos-luxury.webp`}

                            alt="Los Cabos Private Transportation Guide"

                            className="w-full h-full object-cover"

                          />

                          <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md">

                            Featured Guide

                          </div>

                        </div>

                        <div className="p-8 flex flex-col flex-grow">

                          <h2 className="text-xl font-black text-gray-900 mb-3 leading-snug">

                            Skip the Stress, Arrive in Style! Your Ultimate Guide to Cabo Transportation

                          </h2>

                          <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">

                            Planning your dream getaway to Baja California Sur this year? Then you probably already know that figuring out airport logistics can be a bit overwhelming. Between navigating the terminal and dodging...

                          </p>

                          <div className="mt-auto pt-4 border-t border-gray-100">

                            <Link to="/cabo-airport-transportation" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition-colors">

                              Read Full Article <ChevronRight size={18} className="ml-1" />

                            </Link>

                          </div>

                        </div>

                      </div>

                      {/* Tarjeta del Post 2 */}

                      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col">

                        <div className="h-56 relative overflow-hidden bg-gray-200">

                          <img

                            src="https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?q=80&w=800"

                            alt="Cabo Excursions"

                            className="w-full h-full object-cover"

                          />

                          <div className="absolute top-4 left-4 bg-amber-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md">

                            Tours

                          </div>

                        </div>

                        <div className="p-8 flex flex-col flex-grow">

                          <h2 className="text-xl font-black text-gray-900 mb-3 leading-snug">

                            Top 10 Luxury Experiences & Things to Do in Cabo San Lucas

                          </h2>

                          <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">

                            From private transparent boat tours to the iconic Arch, to serene camel rides on secluded Pacific beaches. Discover the absolute best activities to elevate your Baja vacation.

                          </p>

                          <div className="mt-auto pt-4 border-t border-gray-100">

                            <Link to="/things-to-do-in-cabo-san-lucas" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition-colors">

                              Read Full Article <ChevronRight size={18} className="ml-1" />

                            </Link>

                          </div>

                        </div>

                      </div>

                      {/* Tarjeta del Post 3 */}

                      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col">

                        <div className="h-56 relative overflow-hidden bg-gray-200">

                          <img

                            src="https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800"

                            alt="Uber vs Taxi Cabo"

                            className="w-full h-full object-cover"

                          />

                          <div className="absolute top-4 left-4 bg-green-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md">

                            Tips

                          </div>

                        </div>

                        <div className="p-8 flex flex-col flex-grow">

                          <h2 className="text-xl font-black text-gray-900 mb-3 leading-snug">

                            Uber vs. Private Transportation at SJD Airport (2026 Update)

                          </h2>

                          <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">

                            Wondering if you can just order an Uber when you land? We break down the legal restrictions, safety concerns, and why booking a private SUV in advance is the smartest choice for travelers.

                          </p>

                          <div className="mt-auto pt-4 border-t border-gray-100">

                            <Link to="/blog/uber-vs-private-transportation-cabo" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition-colors">

                              Read Full Article <ChevronRight size={18} className="ml-1" />

                            </Link>

                          </div>

                        </div>

                      </div>

                      {/* Tarjeta del Post 4 */}

                      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col">

                        <div className="h-56 relative overflow-hidden bg-gray-200">

                          <img

                            src={`${process.env.PUBLIC_URL}/suburban-airport-los-cabos-ballard-sjd.webp`}

                            alt="Cabo Airport Transportation Prices"

                            className="w-full h-full object-cover"

                          />

                          <div className="absolute top-4 left-4 bg-blue-900 text-amber-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md">

                            Pricing Guide

                          </div>

                        </div>

                        <div className="p-8 flex flex-col flex-grow">

                          <h2 className="text-xl font-black text-gray-900 mb-3 leading-snug">

                            Cabo Airport Transportation Prices & Rates (2026 Guide)

                          </h2>

                          <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">

                            Budgeting for your Los Cabos vacation shouldn't involve guessing games at the airport taxi stand. Discover exact flat-rate zone pricing for San Jose del Cabo, the Corridor, and Cabo San Lucas.

                          </p>

                          <div className="mt-auto pt-4 border-t border-gray-100">

                            <Link to="/blog/cabo-airport-transportation-prices" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition-colors">

                              Read Full Article <ChevronRight size={18} className="ml-1" />

                            </Link>

                          </div>

                        </div>

                      </div>

                      {/* Tarjeta del Post 5 */}

                      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col">

                        <div className="h-56 relative overflow-hidden bg-gray-200">

                          <img

                            src={`${process.env.PUBLIC_URL}/private-transportation-nobu-hotel-los-cabos.webp`}

                            alt="How to Get from SJD Airport to Cabo San Lucas"

                            className="w-full h-full object-cover"

                          />

                          <div className="absolute top-4 left-4 bg-orange-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md">

                            Route Logistics

                          </div>

                        </div>

                        <div className="p-8 flex flex-col flex-grow">

                          <h2 className="text-xl font-black text-gray-900 mb-3 leading-snug">

                            How to Get from SJD Airport to Cabo San Lucas (Best Options)

                          </h2>

                          <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">

                            Landed at SJD International Airport and heading to Cabo San Lucas? Compare distance, highway travel times, private SUVs, and shuttles to make your arrival effortless.

                          </p>

                          <div className="mt-auto pt-4 border-t border-gray-100">

                            <Link to="/blog/how-to-get-from-sjd-airport-to-cabo-san-lucas" onClick={() => window.scrollTo(0, 0)} className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition-colors">

                              Read Full Article <ChevronRight size={18} className="ml-1" />

                            </Link>

                          </div>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              } />



              {/* 📝 URL 6: ARTÍCULO ESTRELLA (SEO Y CONVERSIÓN) */}

              <Route path="/blog/uber-vs-private-transportation-cabo" element={

                <div className="animate-fade-in bg-white pb-20">

                  <Helmet>

                    {/* Básicos */}

                    <title>Uber vs. Private Transportation in Los Cabos: What You Need to Know (2026)</title>

                    <meta name="description" content="Wondering if you can use Uber at the Cabo Airport? Compare prices, safety, and reliability between Uber and private transportation in Los Cabos." />

                    {/* Canonical */}

                    <link rel="canonical" href="https://www.ballardtours.com/blog/uber-vs-private-transportation-cabo" />

                    {/* Open Graph (Facebook/WhatsApp) */}

                    <meta property="og:title" content="Uber vs. Private Transportation in Los Cabos: What You Need to Know (2026)" />

                    <meta property="og:description" content="Wondering if you can use Uber at the Cabo Airport? Compare prices, safety, and reliability between Uber and private transportation in Los Cabos." />

                    <meta property="og:image" content="https://www.ballardtours.com/uber-vs-private-transportation-los-cabos.webp" />

                    <meta property="og:url" content="https://www.ballardtours.com/blog/uber-vs-private-transportation-cabo" />

                    <meta property="og:type" content="article" />

                    {/* Idioma y Región */}

                    <meta property="og:locale" content="en_US" />

                    <meta property="og:locale:alternate" content="es_MX" />



                    {/* Twitter / X Cards */}

                    <meta name="twitter:card" content="summary_large_image" />

                    <meta name="twitter:title" content="Uber vs. Private Transportation in Los Cabos: What You Need to Know (2026)" />

                    <meta name="twitter:description" content="Wondering if you can use Uber at the Cabo Airport? Compare prices, safety, and reliability between Uber and private transportation in Los Cabos." />

                    <meta name="twitter:image" content="https://www.ballardtours.com/uber-vs-private-transportation-los-cabos.webp" />

                  </Helmet>



                  {/* Header del Artículo */}

                  <div className="max-w-4xl mx-auto px-4 pt-20 pb-10 border-b border-gray-100">

                    <Link to="/blog" className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition mb-6 text-sm">

                      <ChevronLeft size={16} className="mr-1" /> Back to Blog

                    </Link>

                    <div className="inline-block bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full mb-4">Transportation Guide • 5 Min Read</div>

                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">Uber vs. Private Transportation in Los Cabos: The Ultimate 2026 Guide</h1>

                    <p className="text-gray-500">Updated: May 2026 • By Ballard Tours Expert Team</p>

                  </div>



                  {/* Cuerpo del Artículo (Estructura SEO Semántica H2/H3) */}

                  <article className="max-w-3xl mx-auto px-4 py-10 text-gray-700 text-lg leading-relaxed space-y-8">



                    <p className="text-xl font-medium text-gray-800">

                      Planning a trip to Baja California Sur? One of the first questions travelers ask is: <em>"Can I just use Uber at the Cabo Airport?"</em> While rideshare apps do operate in the region, airport regulations and luxury resort policies make it a tricky situation. Here is everything you need to know for a stress-free arrival.

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Is there Uber at SJD Cabo Airport? (The Legal Catch)</h2>

                    <p>

                      Yes, Uber exists in Los Cabos. <strong>However, Uber and other rideshare drivers are strictly prohibited from picking up passengers inside the SJD International Airport terminals.</strong> Due to federal transportation laws, only authorized vehicles with specific federal plates can operate in the arrival zones.

                    </p>

                    <p>

                      If you order an Uber, you will have to carry all your luggage and walk outside the airport's federal zone (which can take 15-20 minutes under the intense Baja sun) just to find your driver.

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">The "Timeshare Shark Tank" at SJD Airport</h2>

                    <p>

                      If you arrive without a pre-booked transportation service, you will have to walk through an area known by locals as the "Shark Tank." This is a hallway filled with timeshare salespeople pretending to be taxi dispatchers or your hotel representatives.

                    </p>

                    <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-xl my-6">

                      <p className="text-orange-900 font-bold mb-2">Pro Travel Tip:</p>

                      <p className="text-orange-800 text-base">By booking a private chauffeur in advance, you can ignore everyone inside the terminal, walk straight outside under the umbrellas, and look for a representative holding a sign with your name.</p>

                    </div>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Price & Safety Comparison: Uber vs. Taxis vs. Private SUV</h2>



                    <h3 className="text-2xl font-bold text-gray-800 mt-8 mb-3">1. Cabo Airport Taxis</h3>

                    <p>Taxis are available at the airport, but they are often expensive and run on dynamic meters. A simple trip to Cabo San Lucas can easily exceed $100 USD in a standard, older vehicle.</p>



                    <h3 className="text-2xl font-bold text-gray-800 mt-8 mb-3">2. Uber Services</h3>

                    <p>While cheaper for short trips around downtown, Uber is unreliable for airport arrivals and is outright banned from entering the gates of many ultra-luxury resorts like Waldorf Astoria or Nobu Hotel.</p>



                    <h3 className="text-2xl font-bold text-gray-800 mt-8 mb-3">3. Private VIP Transportation</h3>

                    <p>For travelers seeking comfort and safety, booking a private SUV is the ultimate solution. You get a modern, air-conditioned vehicle (like a Chevrolet Suburban), a bilingual driver, flight tracking, and a fixed rate with no hidden tolls or taxes.</p>



                    {/* 🔥 EL INTERLINKING MÁGICO (Pasa Autoridad a tus páginas de venta) */}

                    <div className="bg-blue-50 p-8 rounded-3xl mt-12 border border-blue-100 text-center shadow-sm">

                      <h3 className="text-2xl font-black text-blue-900 mb-4">Ready for a VIP Arrival?</h3>

                      <p className="text-blue-800 mb-6">Don't risk your vacation experience. Skip the long lines and the heat by booking our <strong><Link to="/transportation/airport-shuttle-sjd" className="underline font-extrabold hover:text-blue-600 transition">private transportation from SJD Airport</Link></strong>.</p>

                      <p className="text-sm text-blue-700 mb-6">Staying at an exclusive resort? Check our flat rates for <strong><Link to="/destinations/sjd-to-nobu-hotel" className="underline font-bold hover:text-blue-500">transportation to Nobu Hotel</Link></strong> or <strong><Link to="/destinations/sjd-to-hard-rock" className="underline font-bold hover:text-blue-500">Hard Rock Hotel transfers</Link></strong>.</p>



                      <Link to="/" onClick={() => { window.scrollTo(0, 0); }} className="inline-block bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg">

                        Check Rates & Book Now

                      </Link>

                    </div>



                  </article>

                </div>

              } />



              {/* 📝 ARTÍCULO 2: PRECIOS Y TARIFAS (Intención de búsqueda de costo) */}

              <Route path="/blog/cabo-airport-transportation-prices" element={

                <div className="animate-fade-in bg-white pb-20">

                  <Helmet>

                    <title>Cabo Airport Transportation Prices & Rates (2026 Guide)</title>

                    <meta name="description" content="Discover exact Cabo airport transportation prices for 2026. Compare private shuttles, luxury SUVs, and taxis to find the best rates without hidden fees." />

                    <link rel="canonical" href="https://www.ballardtours.com/blog/cabo-airport-transportation-prices" />



                    <meta property="og:title" content="Cabo Airport Transportation Prices & Rates (2026)" />

                    <meta property="og:description" content="Avoid hidden fees! See exact pricing for SJD airport transfers to all major Los Cabos resort zones." />

                    <meta property="og:type" content="article" />

                    <meta property="og:url" content="https://www.ballardtours.com/blog/cabo-airport-transportation-prices" />



                    <script type="application/ld+json">

                      {`

                        {

                          "@context": "https://schema.org",

                          "@type": "Article",

                          "headline": "Cabo Airport Transportation Prices & Rates (2026 Guide)",

                          "publisher": {

                            "@type": "Organization",

                            "name": "Ballard Tours"

                          }

                        }

                      `}

                    </script>

                  </Helmet>



                  <div className="max-w-4xl mx-auto px-4 pt-20 pb-10 border-b border-gray-100">

                    <Link to="/blog" className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition mb-6 text-sm">

                      <ChevronLeft size={16} className="mr-1" /> Back to Blog

                    </Link>

                    <div className="inline-block bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full mb-4">Pricing Guide • 4 Min Read</div>

                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">Cabo Airport Transportation Prices: What to Expect in 2026</h1>

                  </div>



                  <article className="max-w-3xl mx-auto px-4 py-10 text-gray-700 text-lg leading-relaxed space-y-8">

                    <p className="text-xl font-medium text-gray-800">

                      Budgeting for your Los Cabos vacation shouldn't involve guessing games at the airport taxi stand. Knowing exact <strong>Cabo airport transportation prices</strong> ensures you avoid tourist traps and hidden fees.

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Average Flat Rates by Zone</h2>

                    <p>Prices generally depend on the distance from San Jose del Cabo International Airport (SJD) to your resort. Here are the standard rates for private, luxury SUV transportation (up to 6 passengers):</p>



                    <ul className="space-y-4 bg-gray-50 p-6 rounded-2xl border border-gray-200 my-6">

                      <li className="flex justify-between border-b pb-2"><strong>Zone 1: San Jose del Cabo</strong> <span>~$80 USD</span></li>

                      <li className="flex justify-between border-b pb-2"><strong>Zone 2: Tourist Corridor</strong> <span>~$90 - $100 USD</span></li>

                      <li className="flex justify-between border-b pb-2"><strong>Zone 3: Cabo San Lucas</strong> <span>~$110 USD</span></li>

                      <li className="flex justify-between"><strong>Zone 4: Pacific/Diamante (Nobu, Hard Rock)</strong> <span>~$140 - $160 USD</span></li>

                    </ul>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Beware of "Per Person" Pricing</h2>

                    <p>

                      Many shared shuttles advertise a low price of $25 USD. However, this is usually <em>per person</em>. If you are a family of four, that's $100 USD—the exact same price you would pay for a <strong>100% private Luxury SUV</strong> with Ballard Tours, without the hassle of waiting for 10 other strangers to get dropped off first.

                    </p>



                    <div className="bg-blue-50 p-8 rounded-3xl mt-12 border border-blue-100 text-center shadow-sm">

                      <h3 className="text-2xl font-black text-blue-900 mb-4">Lock In Your Fixed Rate</h3>

                      <p className="text-blue-800 mb-6">Our prices include all taxes, airport fees, and toll roads. Zero hidden charges.</p>

                      <Link to="/" onClick={() => window.scrollTo(0, 0)} className="inline-block bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg">

                        Get an Exact Quote for Your Hotel

                      </Link>

                    </div>

                  </article>

                </div>

              } />



              {/* 📝 ARTÍCULO 3: CÓMO LLEGAR (Intención de búsqueda de logística/rutas) */}

              <Route path="/blog/how-to-get-from-sjd-airport-to-cabo-san-lucas" element={

                <div className="animate-fade-in bg-white pb-20">

                  <Helmet>

                    <title>How to Get from SJD Airport to Cabo San Lucas (Best Options)</title>

                    <meta name="description" content="Discover the best ways to get from SJD Airport to Cabo San Lucas. Compare distance, travel times, shuttles, and private transportation options." />

                    <link rel="canonical" href="https://www.ballardtours.com/blog/how-to-get-from-sjd-airport-to-cabo-san-lucas" />



                    <meta property="og:title" content="How to Get from SJD Airport to Cabo San Lucas" />

                    <meta property="og:type" content="article" />

                    <meta property="og:url" content="https://www.ballardtours.com/blog/how-to-get-from-sjd-airport-to-cabo-san-lucas" />

                  </Helmet>



                  <div className="max-w-4xl mx-auto px-4 pt-20 pb-10 border-b border-gray-100">

                    <Link to="/blog" className="text-blue-600 font-bold flex items-center hover:text-blue-800 transition mb-6 text-sm">

                      <ChevronLeft size={16} className="mr-1" /> Back to Blog

                    </Link>

                    <div className="inline-block bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full mb-4">Travel Tips • 5 Min Read</div>

                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">How to Get from SJD Airport to Cabo San Lucas: The 2026 Guide</h1>

                  </div>



                  <article className="max-w-3xl mx-auto px-4 py-10 text-gray-700 text-lg leading-relaxed space-y-8">

                    <p className="text-xl font-medium text-gray-800">

                      So, you've landed at SJD International Airport, and your resort is in the heart of Cabo San Lucas. The distance is roughly <strong>45 kilometers (28 miles)</strong>, taking about 40-45 minutes on the toll road. Here is exactly how to make that journey smoothly.

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Option 1: Pre-Booked Private Transportation (Recommended)</h2>

                    <p>

                      This is the choice for 90% of luxury travelers. A bilingual driver meets you outside Terminal 2 holding a sign. You step into a climate-controlled SUV, grab a cold water, and head straight to your hotel via the fast toll road. No stops, no timeshare pitches, just pure vacation mode.

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Option 2: Airport Taxis</h2>

                    <p>

                      Official airport taxis are available, but they are notoriously the most expensive option. You might pay upwards of $120 to $150 USD for a standard van, and you'll often have to wait in line during peak arrival times (usually between 1:00 PM and 4:00 PM).

                    </p>



                    <h2 className="text-3xl font-bold text-gray-900 mt-12 mb-4">Option 3: Shared Shuttles</h2>

                    <p>

                      Shared shuttles are budget-friendly if you are traveling completely alone. However, be prepared for delays. The shuttle won't leave until it's full, and you might be the 5th stop on the highway, turning a 45-minute drive into a 2-hour ordeal.

                    </p>



                    <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-xl my-6">

                      <p className="text-orange-900 font-bold mb-2">The Golden Rule of Cabo Airports:</p>

                      <p className="text-orange-800 text-base">Never stop inside the terminal. Walk straight outside past the sliding glass doors to find your pre-arranged driver.</p>

                    </div>



                    <div className="bg-blue-50 p-8 rounded-3xl mt-12 border border-blue-100 text-center shadow-sm">

                      <h3 className="text-2xl font-black text-blue-900 mb-4">Book Your Direct Transfer</h3>

                      <Link to="/" onClick={() => window.scrollTo(0, 0)} className="inline-block bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg">

                        Reserve Your Private SUV to Cabo San Lucas

                      </Link>

                    </div>

                  </article>

                </div>

              } />





              {/* 🚀 URL 7: PACIENCIA SEO - LANDING DE ALTA DENSIDAD (tudominio.com/cabo-airport-transportation) */}

              <Route path="/cabo-airport-transportation" element={

                <div className="animate-fade-in bg-white pb-20 text-gray-700">

                  <Helmet>

                    {/* Básicos */}

                    <title>Cabo Airport Transportation | Private Airport Transfer Los Cabos</title>

                    <meta name="description" content="Looking for reliable Cabo airport transportation? Book a premium private airport transfer los cabos or experience luxury transportation cabo san lucas with flat rates." />



                    {/* Canonical - Ajusta la URL según la ruta exacta de esta landing page */}

                    <link rel="canonical" href="https://www.ballardtours.com/cabo-airport-transportation" />

                    {/* Open Graph (Facebook/WhatsApp) */}

                    <meta property="og:title" content="Cabo Airport Transportation | Private Airport Transfer Los Cabos" />

                    <meta property="og:description" content="Looking for reliable Cabo airport transportation? Book a premium private airport transfer los cabos or experience luxury transportation cabo san lucas with flat rates." />

                    <meta property="og:image" content="https://www.ballardtours.com/private-transportation-sjd-airport-los-cabos-luxury.webp" />

                    <meta property="og:url" content="https://www.ballardtours.com/cabo-airport-transportation" />

                    <meta property="og:type" content="website" />

                    {/* Idioma y Región */}

                    <meta property="og:locale" content="en_US" />

                    <meta property="og:locale:alternate" content="es_MX" />



                    {/* Twitter / X Cards */}

                    <meta name="twitter:card" content="summary_large_image" />

                    <meta name="twitter:title" content="Cabo Airport Transportation | Private Airport Transfer Los Cabos" />

                    <meta name="twitter:description" content="Looking for reliable Cabo airport transportation? Book a premium private airport transfer los cabos or experience luxury transportation cabo san lucas with flat rates." />

                    <meta name="twitter:image" content="https://www.ballardtours.com/private-transportation-sjd-airport-los-cabos-luxury.webp" />

                  </Helmet>



                  {/* HERO SECTION */}

                  <header className="relative bg-gray-900 text-white py-28 md:py-36 px-4 text-center overflow-hidden">

                    <div className="absolute inset-0 bg-gradient-to-b from-blue-950/70 to-gray-900 z-10"></div>

                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1549558549-415fe4c37b60?q=80&w=2000')] bg-cover bg-center opacity-40"></div>



                    <div className="relative max-w-5xl mx-auto z-20">

                      <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-tight">

                        Cabo Airport Transportation & Premium Chauffeur Services

                      </h1>

                      <HeroReviewsBadge lang={lang} />

                      <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 font-light">

                        The ultimate guide to booking a seamless private airport transfer los cabos and enjoying unmatched luxury transportation cabo san lucas.

                      </p>



                      {/* BOTONES INTERACTIVOS HACIA EL HOME */}

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-xl mx-auto">

                        <button

                          onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 px-8 rounded-xl transition-all shadow-xl text-lg uppercase tracking-wide"

                        >

                          Cabo Airport Transportation

                        </button>

                        <button

                          onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-white text-gray-900 font-black py-5 px-8 rounded-xl hover:bg-gray-100 transition-all shadow-xl text-lg uppercase border-2 border-gray-200"

                        >

                          Book Here

                        </button>

                      </div>

                    </div>

                  </header>



                  {/* CUERPO DEL TEXTO DE LARGA EXTENSIÓN (SEO ULTRA DENSE) */}

                  <main className="max-w-4xl mx-auto px-4 py-16 text-lg leading-relaxed space-y-12">



                    <section>

                      <h2 className="text-3xl font-black text-gray-900 mb-6">Introduction to Los Cabos Logistics: Arriving in Baja Paradise</h2>

                      <p>

                        Traveling to the edge of the Baja California peninsula is an extraordinary experience. Where the sapphire waters of the Sea of Cortez meet the deep blue Pacific Ocean, Los Cabos stands as a beacon of international luxury. However, maximizing your time in this desert paradise requires careful logistical preparation, starting the exact moment your plane touches down at the San Jose del Cabo International Airport (SJD). Securing reliable <strong>cabo airport transportation</strong> is not merely a convenience—it is an absolute necessity to safeguard your peace of mind, your schedule, and your overall travel experience.

                      </p>

                      <p>

                        When it comes to transitioning from the airport terminals to your high-end resort, a pre-arranged <strong>private airport transfer los cabos</strong> offers a seamless buffer against the chaotic atmosphere of local arrival halls. Navigating an unfamiliar airport can induce unwanted travel fatigue, but knowing that a dedicated, professional bilingual chauffeur is waiting for you outside allows you to step off the aircraft and straight into a world of comfort. For those checking into iconic, world-renowned properties along the coast, arranging premium <strong>luxury transportation cabo san lucas</strong> guarantees that your vacation begins with the prestige, privacy, and sophistication you rightly expect.

                      </p>

                    </section>

                    <section>

                      <h2 className="text-2xl font-bold text-gray-900">Why Pre-Booked Transfers Triumph Over On-Arrival Options</h2>

                      <p>

                        Stepping out of the baggage claim area at SJD Airport without a concrete logistical plan can immediately disrupt your holiday mindset. The airport ground transportation area is frequently crowded, chaotic, and filled with aggressive sales pitches. Relying on airport public taxis on a whim often results in unpredictable pricing, dynamic hidden fees, and long waiting lines in the intense Mexican sun. By locking in your <strong>cabo airport transportation</strong> beforehand, you bypass the friction entirely and gain absolute price transparency.

                      </p>

                      <p>

                        Furthermore, the benefits of scheduling a professional <strong>private airport transfer los cabos</strong> extend far beyond basic financial clarity. Shared shuttle vans force you to share cramped spaces with strangers and endure multiple time-consuming drop-offs at various hotels along the highway. A private ride ensures immediate departure, personalized climate controls, complimentary cold refreshments, and route optimization tailored exclusively to your resort’s location. Elevating this experience through dedicated <strong>luxury transportation cabo san lucas</strong> gives you access to late-model premium SUVs, immaculate leather interiors, and specialized flight tracking technology that ensures your vehicle is ready even if your flight faces unexpected schedule delays.

                      </p>

                    </section>



                    {/* INTERMEDIATE CALL TO ACTION BLOCK */}

                    <div className="bg-blue-50 border border-blue-100 p-8 rounded-3xl text-center space-y-6">

                      <h3 className="text-2xl font-extrabold text-blue-900">Skip the Lines & Ride with Chauffeur Experts</h3>

                      <p className="text-blue-800 max-w-2xl mx-auto">

                        Don't let the airport confusion delay your arrival at paradise. Our immaculate fleet of luxury SUVs is fully licensed and tracked in real-time to guarantee 5-star service.

                      </p>

                      <button

                        onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                        className="w-full sm:w-auto mx-auto bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold py-4 px-8 rounded-xl shadow-[0_4px_15px_rgba(249,115,22,0.4)] hover:shadow-[0_6px_20px_rgba(249,115,22,0.6)] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 animate-[pulse_2s_ease-in-out_infinite] group"

                      >

                        <span>Book Your Private SUV Transfer Now</span>

                        <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />

                        </svg>

                      </button>

                    </div>



                    <section>

                      <h2 className="text-3xl font-black text-gray-900 mb-6">The Realities of Rideshare Applications at the Airport</h2>

                      <p>

                        A very common question among modern tourists planning their itinerary is whether rideshare applications like Uber or Lyft operate reliably at the local airport. While these mobile applications are highly convenient and legal to use for short trips within downtown urban districts, the federal status of airport property creates severe restrictions. Local federal laws prohibit rideshare drivers from entering the official airport pick-up lanes without heavy fines and vehicle impoundments.

                      </p>

                      <p>

                        Attempting to use an app for your <strong>cabo airport transportation</strong> means you will be forced to drag your heavy luggage past the official gates, across busy exterior roads, and into unshaded public dirt zones outside the federal perimeter. This process can be highly exhausting, stressful, and entirely unsafe for families or premium travelers. To avoid this unnecessary discomfort, pre-arranging a certified <strong>private airport transfer los cabos</strong> is the recommended protocol. Certified transport companies possess the mandatory federal permits to park inside the official terminal VIP spaces, allowing you to walk right out to an immaculate vehicle. Choosing <strong>luxury transportation cabo san lucas</strong> guarantees a pristine, air-conditioned cabin, a bilingual driver who knows the highway systems inside out, and a smooth journey to your destination.

                      </p>

                    </section>



                    <section>

                      <h2 className="text-3xl font-black text-gray-900 mb-6">A Regional Breakdown: Understanding Your Transfer Route</h2>

                      <p>

                        The destination region is structurally divided into four distinct zones, each requiring different travel times and highway considerations. Understanding where your hotel sits helps clarify the value of reliable <strong>cabo airport transportation</strong>:

                      </p>

                      <div className="space-y-4 mt-4">

                        <p><strong>1. San Jose del Cabo:</strong> Located closest to the airport (approximately 15 to 20 minutes away). This historic town offers a relaxed atmosphere, a vibrant arts district, and luxurious beachfront properties. A swift <strong>private airport transfer los cabos</strong> gets you to these resorts in minutes using the direct hotel zone bypass roads.</p>

                        <p><strong>2. The Tourist Corridor:</strong> This is a scenic 30-kilometer four-lane highway linking the two main towns. It is home to iconic golf courses and legendary master-planned oceanfront resorts. Booking high-end <strong>luxury transportation cabo san lucas</strong> ensures an incredibly smooth cruise along this breathtaking coastline with zero intermediate stops.</p>

                        <p><strong>3. Cabo San Lucas Downtown & Marina:</strong> The pulsating heart of the nightlife, fishing charters, and luxury shopping, roughly 45 minutes from SJD Airport. Navigating this busy corridor requires seasoned drivers who know how to manage city traffic efficiently.</p>

                        <p><strong>4. The Pacific Zone & Diamante:</strong> Located past the downtown arch area on the rough Pacific coastline (properties like Nobu Hotel, Hard Rock, and Sunset Beach). This exclusive sector is secluded and requires driving on specialized toll highways. Having premium <strong>cabo airport transportation</strong> with prepaid toll tracking ensures you reach these remote luxury enclaves quickly and securely.</p>

                      </div>

                    </section>



                    <section className="border-t border-gray-200 pt-10">

                      <h2 className="text-3xl font-black text-gray-900 mb-6">Frequently Asked Questions (FAQ)</h2>

                      <div className="space-y-6 text-base">

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">What happens if my incoming flight to SJD Airport is delayed?</h4>

                          <p className="text-gray-600 mt-1">When you book a professional <strong>private airport transfer los cabos</strong>, your flight number is integrated into our real-time arrival tracking dashboard. We monitor your tail number constantly, meaning your driver will adjust their arrival time automatically. Your vehicle will be waiting for you regardless of whether your flight is early, late, or heavily delayed, with zero extra fees.</p>

                        </div>

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">Are child car seats included in luxury transportation cabo san lucas services?</h4>

                          <p className="text-gray-600 mt-1">Yes, family safety is a top priority for premium operators. When configuring your <strong>cabo airport transportation</strong> on our platform, you can specify the number of car seats, baby seats, or booster seats required. These essential safety features are provided entirely complimentary and will be pre-installed securely in your SUV before pickup.</p>

                        </div>

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">Can we request a brief stop at a grocery store or Costco on our way to the resort?</h4>

                          <p className="text-gray-600 mt-1">Absolutely. One of the greatest advantages of an exclusive <strong>private airport transfer los cabos</strong> over standard airport taxis is flexibility. We offer optional pre-arranged grocery stops (up to 60 minutes) at major retailers like Costco, Walmart, or La Comer, allowing you to stock up on premium supplies before arriving at your resort.</p>

                        </div>

                      </div>

                    </section>



                    {/* FINAL CALL TO ACTION BLOCK */}

                    <footer className="bg-gray-900 text-white p-8 md:p-12 rounded-[2rem] text-center space-y-6 shadow-2xl">

                      <h3 className="text-2xl md:text-3xl font-black">Experience the Pinnacle of Baja Chauffeur Luxury</h3>

                      <p className="text-gray-400 max-w-2xl mx-auto text-sm">

                        From solo executive travelers to massive corporate groups, our immaculate fleet of luxury SUVs and Mercedes Sprinter vans is standing by to deliver premium logistics.

                      </p>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-4">

                        <button

                          onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 px-6 rounded-xl transition-all shadow-lg text-base uppercase"

                        >

                          Cabo Airport Transportation

                        </button>

                        <button

                          onClick={() => { setServicioSeleccionado('aeropuerto_hotel'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-white text-gray-900 font-black py-4 px-6 rounded-xl hover:bg-gray-100 transition-all shadow-lg text-base uppercase border border-gray-300"

                        >

                          Book Here

                        </button>

                      </div>

                    </footer>



                  </main>

                </div>

              } />

              {/* 🌊 GENERADOR DINÁMICO DE TOURS ESTRELLA */}

              {allToursLandingRoutes.map((tour) => (

                <Route key={tour.slug} path={`/tours/${tour.slug}`} element={

                  <div className="animate-fade-in bg-white pb-20 text-gray-700">

                    <Helmet>

                      <title>{tour.nombre} in Los Cabos | Ballard Tours</title>

                      <meta name="description" content={`Book the best ${tour.nombre} in Los Cabos. ${tour.desc} VIP service, certified guides, and best rates guaranteed.`} />



                      {/* URL Absoluta Canónica */}

                      <link rel="canonical" href={`https://www.ballardtours.com/tours/${tour.canonicalSlug || tour.slug}`} />



                      {/* Tarjetas Visuales para Facebook y WhatsApp */}

                      <meta property="og:title" content={`${tour.nombre} in Los Cabos | Ballard Tours`} />

                      <meta property="og:description" content={tour.desc} />

                      <meta property="og:image" content={tour.imageUrl || tour.imagenUrl} />

                      <meta property="og:url" content={`https://www.ballardtours.com/tours/${tour.canonicalSlug || tour.slug}`} />

                      <meta property="og:type" content="article" />

                      {/* Idioma y Región */}

                      <meta property="og:locale" content="en_US" />

                      <meta property="og:locale:alternate" content="es_MX" />



                      {/* Twitter Cards */}

                      <meta name="twitter:card" content="summary_large_image" />

                      <meta name="twitter:title" content={`${tour.nombre} in Los Cabos`} />

                      <meta name="twitter:description" content={tour.desc} />

                      <meta name="twitter:image" content={tour.imageUrl || tour.imagenUrl} />



                      {/* Datos Estructurados (Punto 7 de la auditoría) */}

                      <script type="application/ld+json">

                        {`

                          {

                            "@context": "https://schema.org",

                            "@type": "TouristAttraction",

                            "name": "${tour.nombre}",

                            "description": "${tour.desc}",

                            "image": "${tour.imageUrl || tour.imagenUrl}",

                            "url": "https://www.ballardtours.com/tours/${tour.slug}",

                            "provider": {

                              "@type": "LocalBusiness",

                              "name": "Ballard Tours Los Cabos"

                            }

                          }

                        `}

                      </script>



                      {/* Schema de Breadcrumb (Fase 3) */}

                      <script type="application/ld+json">

                        {`

                          {

                            "@context": "https://schema.org",

                            "@type": "BreadcrumbList",

                            "itemListElement": [

                              {

                                "@type": "ListItem",

                                "position": 1,

                                "name": "Home",

                                "item": "https://www.ballardtours.com/"

                              },

                              {

                                "@type": "ListItem",

                                "position": 2,

                                "name": "Tours",

                                "item": "https://www.ballardtours.com/tours"

                              },

                              {

                                "@type": "ListItem",

                                "position": 3,

                                "name": "${tour.nombre}"

                              }

                            ]

                          }

                        `}

                      </script>

                    </Helmet>



                    {/* 👇 HEADER BLINDADO CON ETIQUETA IMG 👇 */}

                    <header className="relative bg-gray-900 text-white py-28 md:py-36 px-4 text-center overflow-hidden">

                      {/* 1. IMAGEN BLINDADA */}

                      <div className="absolute inset-0 z-0">

                        <img

                          src={tour.imageUrl || tour.imagenUrl || 'https://images.unsplash.com/photo-1549558549-415fe4c37b60?q=80&w=2000'}

                          alt={tour.nombre}

                          className="w-full h-full object-cover opacity-60"

                        />

                      </div>



                      {/* 2. OVERLAY AZUL */}

                      <div className="absolute inset-0 bg-blue-950/60 z-10"></div>



                      {/* 3. CONTENIDO DEL HERO */}

                      <div className="relative max-w-4xl mx-auto z-20">

                        <span className="inline-block bg-blue-600/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-blue-400/30">

                          {tour.tipo}

                        </span>

                        <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-tight drop-shadow-xl">

                          {tour.nombre}

                        </h1>

                        <HeroReviewsBadge lang={lang} />

                        <p className="text-xl text-gray-100 max-w-2xl mx-auto font-medium drop-shadow-md">

                          {tour.desc}

                        </p>

                      </div>

                    </header>



                    {/* CONTENIDO Y CONVERSIÓN */}

                    <main className="max-w-5xl mx-auto px-4 py-16 grid grid-cols-1 lg:grid-cols-3 gap-12">

                      <div className="lg:col-span-2 space-y-8 text-lg leading-relaxed text-gray-600">

                        <h2 className="text-3xl font-black text-gray-900 border-b pb-4">Tour Overview</h2>

                        <p>{tour.detalle}</p>



                        <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 mt-8">

                          <h3 className="text-xl font-bold text-gray-900 mb-4">Why Book This Experience With Us?</h3>

                          <ul className="space-y-3">

                            <li className="flex items-start gap-3"><CheckCircle className="text-green-500 shrink-0 mt-1" size={20} /> <span><strong>Private & VIP Focus:</strong> Avoid massive, crowded buses. We focus on small groups and personalized attention.</span></li>

                            <li className="flex items-start gap-3"><CheckCircle className="text-green-500 shrink-0 mt-1" size={20} /> <span><strong>Certified Guides:</strong> Bilingual experts who prioritize your safety and deliver unmatched local knowledge.</span></li>

                            <li className="flex items-start gap-3"><CheckCircle className="text-green-500 shrink-0 mt-1" size={20} /> <span><strong>Round-Trip Transportation:</strong> Hotel pick-up and drop-off included to the activity location.</span></li>

                          </ul>

                        </div>

                      </div>



                      {/* WIDGET DE RESERVA FLOTANTE */}

                      <div className="lg:col-span-1">

                        <div className="bg-white border-2 border-blue-900 p-8 rounded-[2rem] shadow-2xl sticky top-28">

                          <h3 className="text-2xl font-black text-gray-900 mb-2">Reserve Your Spot</h3>

                          <p className="text-gray-500 mb-6 text-sm">High demand for 2026 season. Secure your date now.</p>



                          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between items-center mb-8">

                            <span className="font-bold text-blue-900">Starting at</span>

                            <span className="font-black text-blue-900 text-2xl">${tour.precio} <span className="text-sm font-normal">USD</span></span>

                          </div>



                          <button

                            onClick={() => {

                              setServicioSeleccionado('tours');

                              const matchedTour = tours.find(t => t.slug === tour.slug);

                              if (matchedTour) {

                                setReserva(prev => ({ ...prev, tourId: matchedTour.id, pasajeros: Math.max(prev.pasajeros || 1, matchedTour.minPax), shoppingStop: false }));

                                setImagenTourDestacada(matchedTour.imagenUrl || matchedTour.imageUrl);

                              }

                              setPaso(2);

                              navigate("/");

                              window.scrollTo(0, 0);

                            }}

                            className="w-full bg-blue-900 hover:bg-blue-800 text-white font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-900/20 uppercase tracking-wide"

                          >

                            Book This Tour <ChevronRight size={20} />

                          </button>



                          <p className="text-center text-xs text-gray-400 mt-4 font-bold flex justify-center items-center gap-1">

                            <CheckCircle size={14} className="text-green-500" /> Instant Confirmation

                          </p>

                        </div>

                      </div>

                    </main>



                    {/* ========================================================================= */}

                    {/* 🦈 CONDICIONAL 1: GUÍA DE TEXTO EXCLUSIVA PARA EL TIBURÓN BALLENA 🦈 */}

                    {/* ========================================================================= */}

                    {tour.slug === 'swim-with-whale-sharks-la-paz-cabo' && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          The Ultimate Guide to Private Whale Shark Tours in La Paz: <span className="text-blue-600">A VIP Experience</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For travelers seeking the extraordinary, few marine encounters match the sheer majesty of swimming alongside the largest fish in the ocean. A private whale shark excursion from Cabo San Lucas to the tranquil waters of La Paz is more than a simple day trip—it is a bucket-list journey into a pristine marine sanctuary.</p>

                          <p>When you book a premium experience, you bypass the crowded commercial boats and strict constraints of standard group travel. At <strong>Ballard Tours</strong>, we transform this ecological marvel into a seamlessly coordinated, luxury excursion. From your private resort pick-up in a late-model luxury SUV to stepping aboard a certified private vessel, every detail is engineered for safety, comfort, and absolute exclusivity.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Experience Overview</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              The Sea of Cortez is internationally recognized as the "Aquarium of the World." Within this rich ecosystem, the Bay of La Paz serves as a critical feeding ground for juvenile whale sharks. Choosing a private tour ensures that your encounter with these magnificent filter-feeders is intimate and respectful of local conservation laws.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">The Encounter Step-by-Step</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Once a whale shark is sighted, your marine biologist guide coordinates a controlled, soft water entry. Slipping into the calm, emerald water, you will find yourself swimming alongside a creature the size of a school bus. Following your aquatic session, your driver will escort you to a hand-picked restaurant along the historic Malecón.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Best Time for Whale Shark Tours La Paz</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Peak Season</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">November to April</span>

                            </div>

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Early Season</span>

                              <span className="text-gray-400">October</span>

                            </div>

                            <div className="flex justify-between items-center text-red-400">

                              <span className="font-bold">Off-Season</span>

                              <span className="italic">May to September (Closed for Regeneration)</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">How much does a private tour cost?</h4>

                                <p className="text-sm text-gray-500">Excursions vary by group size. We provide transparent flat rates covering luxury private transport, park fees, boat charters, and premium gear.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can children participate?</h4>

                                <p className="text-sm text-gray-500">Yes. Children aged 4 and older who are comfortable in open water can safely participate under the close supervision of our expert guides.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Is it safe to swim next to them?</h4>

                                <p className="text-sm text-gray-500">Absolutely. Despite being sharks, whale sharks are entirely harmless filter-feeders. They have no sharp teeth, move at peaceful speeds, and display a calm nature.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can I combine tours?</h4>

                                <p className="text-sm text-gray-500">Yes, pairing your whale shark swim with an Isla Espiritu Santo Private Tour is the ultimate way to maximize a single-day expedition into Baja's sanctuaries.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* 🏝️ CONDICIONAL 2: GUÍA DE TEXTO EXCLUSIVA PARA ISLA ESPÍRITU SANTO 🏝️ */}

                    {/* ========================================================================= */}

                    {(tour.slug === 'espiritu-santo-island-tour-from-cabo' || tour.slug === 'espiritu-santo-island-tour-from-la-paz') && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          Isla Espiritu Santo Private Tour: <span className="text-blue-600">The Ultimate Luxury Day Trip from Cabo</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For discerning travelers seeking an untouched marine paradise, a journey to Espiritu Santo Island is the crown jewel of Baja California Sur. Located in the Sea of Cortez, this UNESCO World Heritage bio-reserve is a majestic sanctuary of dramatic red volcanic cliffs, turquoise waters, and thriving marine life.</p>

                          <p>An Isla Espiritu Santo private tour from Cabo San Lucas is not just an excursion—it is an exclusive luxury day trip designed for those who demand privacy, premium comfort, and world-class eco-adventure. At <strong>Ballard Tours</strong>, we handle the entire day's logistics seamlessly.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Experience Overview</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Espiritu Santo Island is widely considered the most beautiful island in the Sea of Cortez. Choosing a private tour instead of a crowded public boat is critical for a high-end experience. A private boat charter grants you absolute freedom to swim at your own pace and enjoy a secluded gourmet beach picnic.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">Luxury Private Transport</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Your expedition begins with a morning pick-up directly at your hotel's motor lobby. A professional, bilingual private driver from Ballard Tours will arrive in a late-model, climate-controlled luxury SUV, ensuring gate clearance at high-end resorts like Nobu or Hard Rock Hotel.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Best Time for an Isla Espiritu Santo Day Trip</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Summer & Autumn (July to October)</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Pristine clarity & Warm waters (85°F)</span>

                            </div>

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Winter & Spring (November to May)</span>

                              <span className="text-gray-400">Pleasant weather (Wetsuits provided)</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Sea Lion Nursery Note</span>

                              <span className="italic">Closed for swimming June/July (Island stays open)</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can I combine it with a whale shark swim?</h4>

                                <p className="text-sm text-gray-500">Absolutely. Many clients choose to pair this island cruise with our Whale Shark Tours La Paz into a custom multi-activity private day trip.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">How long is the boat ride?</h4>

                                <p className="text-sm text-gray-500">It takes approximately 45 to 60 minutes to reach the island from La Paz marina. The entire charter portion lasts between 5 to 6 hours.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Is this tour suitable for families?</h4>

                                <p className="text-sm text-gray-500">Yes. Because our tours are 100% private, we customize the pace. Shallow, wave-free waters like Ensenada Grande act as a safe natural pool.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What is included in the excursion?</h4>

                                <p className="text-sm text-gray-500">Round-trip private transport in a premium SUV, certified marine guide, private boat charter, park permits, snorkeling gear, and gourmet lunch.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* 🎨 CONDICIONAL 3: GUÍA DE TEXTO EXCLUSIVA PARA EL ART WALK 🎨 */}

                    {/* ========================================================================= */}

                    {(tour.slug === 'san-jose-del-cabo-art-walk' || tour.slug === 'san-jose-del-cabo-art-walk-tour') && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          San Jose del Cabo Art Walk Guide: <span className="text-blue-600">The Ultimate Private Cultural Tour</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For luxury travelers seeking an elegant escape from the high-energy marina of Cabo San Lucas, the historic Gallery District of San Jose del Cabo offers a sophisticated cultural sanctuary. Every Thursday evening between November and May, the cobblestone streets behind the town’s iconic 18th-century mission church come alive with world-class artists, sculptors, and musicians.</p>

                          <p>Experiencing the famous San Jose del Cabo Art Walk via a private cultural tour is the definitive way to immerse yourself in Baja’s elite art scene. At Ballard Tours, we elevate this evening stroll into a flawlessly curated VIP experience. From private door-to-door luxury transportation in a pristine SUV to having a dedicated local guide who connects you with gallery owners and master artists, we ensure your cultural evening is intimate, safe, and deeply inspiring.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Experience Overview</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              The San Jose del Cabo Art Walk is recognized as the premier cultural event in Baja California Sur. The Gallery District serves as a vibrant hub for high-end contemporary art, traditional Mexican folk art, fine jewelry, and large-scale sculptures. During this weekly event, vehicular traffic is completely closed on the main streets, transforming the neighborhood into an open-air pedestrian gallery.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">Luxury Logistics</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Our private door-to-door service is highly valued by guests staying at exclusive luxury resorts in the Pacific Zone, such as Nobu Hotel Los Cabos or Hard Rock Hotel Los Cabos. Having a dedicated private driver completely eliminates travel fatigue, ensuring gate clearance and a relaxing ride back to your hotel at midnight.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Official Art Walk Calendar</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Official Art Walk Season</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Thursday Nights (5:00 PM - 9:00 PM) From November to May</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Summer Off-Season Note</span>

                              <span className="italic">June to October (Galleries open inside for private viewings)</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can I combine it with an adventure tour?</h4>

                                <p className="text-sm text-gray-500">Yes. Many guests spend their morning experiencing a high-octane Off-Road ATV Tour, return to their resort to refresh, and then have our private driver pick them up for an elegant evening at the Art Walk.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Is it suitable for families?</h4>

                                <p className="text-sm text-gray-500">Absolutely. The pedestrian-only streets create a safe, welcoming family environment. Children thoroughly enjoy the colorful street performers, live musicians, and ice cream shops.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What happens if I buy a large artwork?</h4>

                                <p className="text-sm text-gray-500">The high-end galleries handle professional packing, customs paperwork, and secure international shipping directly to your home. Our vehicles also have ample cargo space.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">How long is the private cultural excursion?</h4>

                                <p className="text-sm text-gray-500">The typical private Art Walk experience lasts between 4 to 6 hours, covering round-trip private transit, gallery exploration, and fine dining time.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* ⛵ CONDICIONAL 4: GUÍA DE TEXTO EXCLUSIVA PARA EL BOTE TRANSPARENTE ⛵ */}

                    {/* ========================================================================= */}

                    {(tour.slug === 'clear-boat-tour-cabo-san-lucas-arch' || tour.slug === 'clear-boat-tour-cabo-arch') && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          Cabo San Lucas Arch Boat Tour: <span className="text-blue-600">The Ultimate Private Clear Boat Experience</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>No journey to the edge of the Baja Peninsula is truly complete without witnessing the majestic stone monolithic arch where the Sea of Cortez officially meets the Pacific Ocean. Known globally as Land's End, this dramatic geographical marvel is the undisputed icon of Los Cabos.</p>

                          <p>While there are countless standard water taxis crowding the marina, experiencing a Cabo San Lucas Arch boat tour via an exclusive, 100% private clear boat tour is the definitive way to elevate this landmark excursion into a luxury adventure. At Ballard Tours, we remove the friction of public crowds. From private door-to-door transportation in a late-model luxury SUV to stepping onto a cutting-edge vessel completely crafted from transparent military-grade crystal polymers, we ensure your voyage to El Arco is intimate, sophisticated, and visually stunning.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Experience Overview</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Unlike traditional glass-bottom boats that only offer a small window beneath your feet, our premium vessels are entirely transparent, offering a true 360-degree panoramic view of both the surrounding rock formations and the rich marine world bustling directly beneath your seat.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">Pristine Sightlines</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Instead of fighting for a viewing angle on a packed public boat, you have exclusive access to the vessel's deck. Your expert captain can position the boat smoothly to catch the perfect lighting, pausing at each landmark so you can absorb the raw energy at an unhurried pace.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Best Light & Ocean Conditions</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Morning Charters (8:00 AM - 11:00 AM)</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Optimal visibility & Calmer sea conditions</span>

                            </div>

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Sunset Cruises (4:30 PM - 6:30 PM)</span>

                              <span className="text-gray-400">Ideal for romance & dramatic photography</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Winter Whale Bonus</span>

                              <span className="italic">December to April (Humpback whales frequently breach outside the bay)</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can I get off at Lovers Beach?</h4>

                                <p className="text-sm text-gray-500">Federal regulations restrict transparent clear boats from beach landings to protect the hull from sand scratching. Our tour is a smooth, continuous private cruise providing panoramic views safely from the vessel.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can we combine it with snorkeling?</h4>

                                <p className="text-sm text-gray-500">Absolutely. You can view the iconic Land's End landmark from our transparent clear boat and then proceed directly to swimmable bays like Chileno or Santa Maria for a guided underwater exploration.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Is it safe for passengers prone to seasickness?</h4>

                                <p className="text-sm text-gray-500">Yes. The waters inside Cabo San Lucas bay are generally calm. Our experienced captains monitor local conditions constantly and keep the vessel in stable, secure waters throughout the tour.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">How long does the tour last?</h4>

                                <p className="text-sm text-gray-500">The boat cruise itself lasts approximately 45 to 60 minutes. Including the round-trip private transport from your luxury resort, the entire door-to-door excursion spans roughly 2 to 3 hours.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* 🤿 CONDICIONAL 5: GUÍA DE TEXTO EXCLUSIVA PARA SNORKEL 🤿 */}

                    {/* ========================================================================= */}

                    {(tour.slug === 'vip-snorkeling-sea-scooter-cabo-san-lucas' || tour.slug === 'cabo-san-lucas-snorkel-tour') && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          Best Snorkeling in Los Cabos: <span className="text-blue-600">The Ultimate Private Snorkel Charter Guide</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For travelers wanting to immerse themselves in the pristine marine life of Baja California Sur, exploring the calm, azure bays of the Sea of Cortez is an absolute must. Dubbed the "Aquarium of the World" by legendary oceanographer Jacques Cousteau, the coastal waters of Los Cabos boast an incredible biodiversity, home to hundreds of species of tropical fish, sea fans, and bright coral reefs.</p>

                          <p>While public catamaran tours pack dozens of tourists onto a single deck, experiencing the best snorkeling in Los Cabos via an exclusive, private snorkel charter ensures unmatched comfort, privacy, and flexibility. At Ballard Tours, we remove the stress of rigid commercial scheduling. From round-trip transportation to having a certified private marine guide custom-tailor the aquatic session to your swimming level, we guarantee a sophisticated 5-star ocean safari.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Protected Marine Sanctuaries</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              The destination features two world-renowned coves: Santa Maria Bay and Chileno Bay. Both are certified with international Blue Flag status, meaning they boast crystal-clear water conditions, immaculate white sand, and strict ecological protections.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">Private vs Public</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              On a public vessel, water entries are often rushed and noisy, scaring away wildlife. A private Ballard Tours excursion grants your party exclusive attention from our bilingual marine naturalists, ensuring non-swimmers or children feel completely secure with top-tier flotation equipment.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Optimizing for Water Clarity</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Autumn Peak (September to November)</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Ocean hit 80°F to 85°F & Visibility exceeds 100 feet</span>

                            </div>

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Winter & Spring (December to April)</span>

                              <span className="text-gray-400">Cooler waters (wetsuits provided) with humpback whale songs echoing underwater</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Summer Transition (May to August)</span>

                              <span className="italic">High air temperatures and incredibly calm bays, perfect for families</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can non-swimmers participate?</h4>

                                <p className="text-sm text-gray-500">Absolutely. We move completely at your family's pace and provide specialized high-buoyancy vests, snorkel belts, and clear-bottom floating boogie boards for small children.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Chileno Bay or Santa Maria Bay?</h4>

                                <p className="text-sm text-gray-500">Santa Maria features dramatic rocky walls attracting massive schools of fish, while Chileno features a shallow reef bed famous for sea turtles. Our charter safely covers both bays.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What is the difference with public tours?</h4>

                                <p className="text-sm text-gray-500">Public tours operate with 50+ passengers and strict time limits. A Ballard Tours excursion provides round-trip transport, zero waiting lines, a dedicated guide, and full control over your swim time.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can we combine it with the Arch?</h4>

                                <p className="text-sm text-gray-500">Yes, it is highly popular. You can view the iconic Land's End landmark from our transparent clear boat and then proceed directly to the swimmable bays for a guided underwater exploration.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* 🐫 CONDICIONAL 6: GUÍA DE TEXTO EXCLUSIVA PARA CAMELLOS 🐫 */}

                    {/* ========================================================================= */}

                    {tour.slug === 'camel-safari-tour-cabo-san-lucas' && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          Cabo Camel Ride Desert Safari: <span className="text-blue-600">The Ultimate Private Eco-Adventure</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For luxury travelers seeking an extraordinary contrast to the typical beach resort lifestyle, venturing deep into the Baja outback presents a captivating opportunity. Where towering cacti and desert canyons dramatically roll into the rolling swells of the Pacific Ocean, Los Cabos offers a breathtaking desert landscape found nowhere else in the world.</p>

                          <p>While standard group tours crowd dozens of tourists onto large buses, experiencing a Cabo camel ride desert safari via an exclusive, private charter ensures pristine comfort, privacy, and full schedule flexibility. At Ballard Tours, we remove the friction of commercial crowds. From round-trip transportation to a dedicated bilingual guide who orchestrates an intimate desert exploration paired with premium tequila tastings, we guarantee a sophisticated 5-star safari.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Unique Ecological Journey</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              A camel beach ride in Cabo San Lucas stands out as one of the most unique excursions in North America. These gentle dromedaries are perfectly adapted to the desert climate, offering a serene, elevated vantage point along the pristine sand dunes of the Pacific shoreline.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">The Desert Safari Step-by-Step</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Mount your assigned dromedary for a peaceful caravan trail ride, traverse magnificent desert paths lined with cacti, and open directly onto an isolated Pacific beach. Conclude your safari with an expert-led tasting of ultra-premium artisanal tequilas beautifully paired with a gourmet buffet.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Capitalizing on Perfect Desert Breezes</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Winter & Spring Peak (November to April)</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Crisp & pleasantly cool desert air (Whale tracking bonus from saddle)</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Summer & Autumn (May to October)</span>

                              <span className="italic">Morning charters ensure exploration during the coolest hours with a refreshing Pacific wind</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Are there weight or age limits?</h4>

                                <p className="text-sm text-gray-500">Yes, there is a maximum weight limit of 265 lbs (120 kg) per passenger to ensure animal welfare. The minimum age to participate is 5 years old.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can we combine it with ATVs?</h4>

                                <p className="text-sm text-gray-500">Absolutely. Many clients pair this safari with our Off-Road ATV adventure. Since both launch from the same terrain, combining them lets you conquer dunes and shorelines seamlessly.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Do camels bite or spit during the tour?</h4>

                                <p className="text-sm text-gray-500">Not at all. Our dromedaries are raised from birth with constant human interaction, making them docile, gentle, and incredibly friendly animals who love posing for safari photos.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What is included in the package?</h4>

                                <p className="text-sm text-gray-500">Our private day excursion covers round-trip transport, park entrance fees, private guided camel ride, eco-walk, premium tequila tasting, and a traditional gourmet buffet.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                    {/* ========================================================================= */}

                    {/* 🏁 CONDICIONAL 7: GUÍA DE TEXTO EXCLUSIVA PARA ATVS 🏁 */}

                    {/* ========================================================================= */}

                    {tour.slug === 'atv-off-road-adventure-cabo' && (

                      <div className="border-t border-gray-200 pt-16 max-w-4xl mx-auto px-4 mt-8">

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">

                          Off-Road ATV Tours Cabo: <span className="text-blue-600">The Ultimate Private Desert & Dunes Adventure</span>

                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed mb-12">

                          <p>For adrenaline seekers and luxury travelers who want to conquer the rugged, untamed landscapes of Baja California Sur, nothing compares to the thrill of a premium off-road expedition. Where pristine white-sand dunes and deep desert canyons dramatically collide with the crashing waves of the Pacific Ocean, Los Cabos provides the ultimate natural playground for an all-terrain vehicle safari.</p>

                          <p>While standard commercial tours force you into massive, dusty convoys with strict speed restrictions and slow-moving rental lines, experiencing off-road ATV tours in Cabo via an exclusive, private charter ensures unmatched freedom, premium safety, and full schedule flexibility. At Ballard Tours, we eliminate the friction of public tourist crowds. From round-trip transportation to a dedicated bilingual guide who custom-tailors the trail speed and terrain to your driving experience, we guarantee a prestigious 5-star off-road adventure.</p>

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

                          <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">

                            <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Outback Adrenaline</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              The coastal desert, specifically the world-famous Migriño Beach and canyon trails, features a shifting matrix of soft sand dunes, dry riverbeds, and narrow mountain passes lined with exotic rock formations and giant Cardón cacti.

                            </p>

                          </div>

                          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">

                            <h3 className="text-xl font-bold text-gray-900 mb-4 uppercase tracking-wider">The Off-Road Safari Step-by-Step</h3>

                            <p className="text-sm text-gray-700 leading-relaxed">

                              Fit yourself with premium safety gear, throttle through deep canyons, and navigate rocky mountain paths. Arrive at the spectacular Pacific sand dunes to experience drifting before cruising directly onto the isolated shores of Migriño Beach.

                            </p>

                          </div>

                        </div>



                        <div className="bg-slate-900 text-white p-8 rounded-3xl mb-16 shadow-xl">

                          <h3 className="text-xl font-bold mb-6 text-blue-400">Strategic Trail Optimization</h3>

                          <div className="space-y-4">

                            <div className="flex justify-between items-center border-b border-slate-700 pb-3">

                              <span className="font-bold">Winter & Spring Peak (November to April)</span>

                              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">Pleasantly cool desert air minimizing dust (Sunset whale watching bonus)</span>

                            </div>

                            <div className="flex justify-between items-center text-amber-400">

                              <span className="font-bold">Summer & Autumn (May to October)</span>

                              <span className="italic">Morning charters explore before peak midday sun, utilizing the refreshing Pacific breeze</span>

                            </div>

                          </div>

                        </div>



                        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm mb-16">

                          <h3 className="text-2xl font-black text-gray-900 mb-8 border-b pb-4">Frequently Asked Questions</h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Do I need a driver's license?</h4>

                                <p className="text-sm text-gray-500">Yes, to operate an ATV as a primary driver, a valid international driver's license is required. Passengers can safely ride on the back of a double ATV or inside multi-passenger side-by-sides.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">Can we combine it with camels?</h4>

                                <p className="text-sm text-gray-500">Absolutely. This is the most popular combo. Many clients choose to pair this trail ride with our Camel Desert Safari to experience both speed and peace during a single private day deal.</p>

                              </div>

                            </div>

                            <div className="space-y-6">

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What is the minimum age for kids?</h4>

                                <p className="text-sm text-gray-500">To ride as a passenger on a double ATV or a side-by-side vehicle, children must be at least 8 years old and accompanied by an adult. Custom safety helmets are provided.</p>

                              </div>

                              <div>

                                <h4 className="font-bold text-blue-900 mb-1">What is included in the package?</h4>

                                <p className="text-sm text-gray-500">Our all-inclusive package covers round-trip transit, outback trail permits, late-model vehicle rental, safety equipment (helmets, goggles, protectors), a certified guide, and refreshments.</p>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}



                  </div>

                } />

              ))}



              {/* 🚀 URL 8: LA JOYA DE LA CORONA SEO - MEGA PILLAR PAGE (tudominio.com/things-to-do-in-cabo-san-lucas) */}

              <Route path="/things-to-do-in-cabo-san-lucas" element={

                <div className="animate-fade-in bg-white pb-20 text-gray-700">

                  <Helmet>

                    {/* Básicos */}

                    <title>Top 10 Things to Do in Cabo San Lucas | Best Cabo Tours & Excursions</title>

                    <meta name="description" content="Discover the ultimate list of things to do in cabo san lucas. Book top-rated cabo tours, ocean excursions, and unlock the best cabo activities for 2026." />



                    {/* Canonical */}

                    <link rel="canonical" href="https://www.ballardtours.com/things-to-do-in-cabo-san-lucas" />

                    {/* Open Graph (Facebook/WhatsApp) */}

                    <meta property="og:title" content="Top 10 Things to Do in Cabo San Lucas | Best Cabo Tours & Excursions" />

                    <meta property="og:description" content="Discover the ultimate list of things to do in cabo san lucas. Book top-rated cabo tours, ocean excursions, and unlock the best cabo activities for 2026." />

                    <meta property="og:image" content="https://www.ballardtours.com/private-transportation-sjd-airport-los-cabos-luxury.webp" />

                    <meta property="og:url" content="https://www.ballardtours.com/things-to-do-in-cabo-san-lucas" />

                    <meta property="og:type" content="article" /> {/* 👈 Declarado como artículo */}

                    {/* Idioma y Región */}

                    <meta property="og:locale" content="en_US" />

                    <meta property="og:locale:alternate" content="es_MX" />



                    {/* Twitter / X Cards */}

                    <meta name="twitter:card" content="summary_large_image" />

                    <meta name="twitter:title" content="Top 10 Things to Do in Cabo San Lucas | Best Cabo Tours & Excursions" />

                    <meta name="twitter:description" content="Discover the ultimate list of things to do in cabo san lucas. Book top-rated cabo tours, ocean excursions, and unlock the best cabo activities for 2026." />

                    <meta name="twitter:image" content="https://www.ballardtours.com/private-transportation-sjd-airport-los-cabos-luxury.webp" />

                  </Helmet>



                  {/* HERO MAJESTUOSO */}

                  <header className="relative bg-gray-950 text-white py-32 md:py-40 px-4 text-center overflow-hidden">

                    <div className="absolute inset-0 bg-blue-950/80 z-10"></div>

                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?q=80&w=2000')] bg-cover bg-center opacity-40"></div>



                    <div className="relative max-w-5xl mx-auto z-20">

                      <span className="inline-block bg-amber-500 text-gray-900 text-xs font-black px-4 py-1.5 rounded-full mb-6 uppercase tracking-widest shadow-md">Official 2026 Travel Guide</span>

                      <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tight leading-tight">

                        Ultimate Guide to Things to Do in Cabo San Lucas

                      </h1>

                      <HeroReviewsBadge lang={lang} />

                      <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 font-light">

                        Plan your perfect getaway with the absolute best cabo tours, unforgettable cabo san lucas excursions, and premium outdoor activities.

                      </p>



                      {/* BOTONES INTERACTIVOS DE CONVERSIÓN */}

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-xl mx-auto">

                        <button

                          onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 px-8 rounded-xl transition-all shadow-xl text-lg uppercase tracking-wide"

                        >

                          Explore Cabo Tours

                        </button>

                        <button

                          onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-white text-gray-900 font-black py-5 px-8 rounded-xl hover:bg-gray-100 transition-all shadow-xl text-lg uppercase border-2 border-gray-200"

                        >

                          Book Excursions Here

                        </button>

                      </div>

                    </div>

                  </header>



                  {/* CONTENIDO ESTRATÉGICO */}

                  <main className="max-w-4xl mx-auto px-4 py-16 text-lg leading-relaxed space-y-12">



                    <section>

                      <h2 className="text-3xl font-black text-gray-900 mb-6">Discovering the Magic of Land's End: An Overview</h2>

                      <p>

                        When planning an unforgettable vacation to Baja California Sur, knowing the absolute top <strong>things to do in cabo san lucas</strong> is crucial to crafting a bucket-list itinerary. Where the rugged desert mountains dramatically crash into the crystal-clear waters of the Sea of Cortez, Los Cabos stands as a world-class destination for luxury, adventure, and relaxation. From high-octane desert racing to serene encounters with majestic marine wildlife, finding the right mix of official <strong>cabo tours</strong> guarantees that your time in paradise is nothing short of spectacular.

                      </p>

                      <p>

                        Navigating the massive array of available outdoor options can feel overwhelming for first-time visitors. However, structurally organizing your trip around premium <strong>cabo san lucas excursions</strong> allows you to maximize your daytime hours while ensuring top-tier safety, expert local bilingual guidance, and high-end comfort. Whether your goal is to swim with massive whale sharks in La Paz, ride camels across secluded Pacific beaches, or simply secure the absolute <strong>best tours in cabo</strong> for your family, investing in professional logistics transforms a simple holiday into a seamless VIP experience packed with incredible <strong>cabo activities</strong>.

                      </p>

                    </section>



                    {/* CLÚSTER 1: DESIERTO */}

                    <section className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 space-y-4">

                      <h3 className="text-2xl font-bold text-gray-900">1. Thrilling Desert Adventures & ATV Off-Roading</h3>

                      <p>

                        If you ask seasoned travelers about the most exhilarating <strong>things to do in cabo san lucas</strong>, off-road desert trail riding always tops the chart. The unique geographical ecosystem of the Baja peninsula provides a natural playground for high-horsepower exploration. Booking specialized <strong>cabo atv tours</strong> gives you the rare opportunity to race through deep desert canyons, navigate rocky dry riverbeds, and cruise along massive, pristine sand dunes directly overlooking the roaring Pacific waves. It is an adrenaline-fueled exploration that contrasts beautifully with the coastal resort lifestyle.

                      </p>

                      <p>

                        For those who prefer a more relaxed yet equally exotic desert journey, a traditional <strong>camel ride cabo</strong> safari offers a wonderful alternative. Riding friendly, highly trained camels along the secluded oceanfront provides breathtaking panoramic views and unmatched photo opportunities. Most premium desert <strong>cabo tours</strong> combine these outback safaris with authentic Mexican buffet lunches and expert-led artisanal tequila tastings, making them highly popular family-friendly choices among the diverse menu of daily <strong>cabo activities</strong>.

                      </p>

                      <button

                        onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                        className="text-blue-600 font-bold hover:text-blue-800 transition-colors flex items-center gap-2 pt-2"

                      >

                        Book Desert & ATV Adventures Now &rarr;

                      </button>

                    </section>



                    {/* CLÚSTER 2: MAR */}

                    <section>

                      <h3 className="text-2xl font-black text-gray-900 mb-4">2. Unmatched Marine Expeditions & Snorkeling Sanctuary</h3>

                      <p>

                        The Sea of Cortez was famously dubbed the "Aquarium of the World" by legendary explorer Jacques Cousteau, and exploring its rich waters is undeniably one of the essential <strong>things to do in cabo san lucas</strong>. The marine sanctuary surrounding Pelican Rock and the iconic Land's End Arch is teeming with bright tropical fish, sea lions, and vibrant coral gardens. Securing your spot on top-rated <strong>cabo snorkeling tours</strong> allows you to safely plunge into calm, turquoise bays with premium equipment and certified marine biologists who guide you straight to the best viewing hotspots.

                      </p>

                      <p>

                        If you are visiting during the winter and early spring months, no collection of <strong>cabo san lucas excursions</strong> is truly complete without a dedicated whale watching charter. Thousands of humpback whales migrate to these warm bays to breed and nurse their calves, offering spectacular displays of breaching and tail-slapping. Combining a snorkeling trip with wildlife tracking stands as one of the <strong>best tours in cabo</strong>, providing deep educational insights while fulfilling lifelong travel dreams through premium water-based <strong>cabo activities</strong>.

                      </p>

                    </section>



                    {/* CLÚSTER 3: LA PAZ */}

                    <section className="bg-blue-50/50 p-8 rounded-[2rem] border border-blue-100/50 space-y-4">

                      <h3 className="text-2xl font-bold text-blue-950">3. Once-in-a-Lifetime Ecological Encounters</h3>

                      <p>

                        For discerning travelers looking to venture slightly beyond the main tourist corridors, the surrounding regional bio-reserves offer mind-blowing eco-adventures. Journeying to the peaceful capital city of La Paz to <strong>swim with whale sharks cabo</strong> is widely considered the absolute pinnacle of nature-based travel in Mexico. Swimming alongside these gentle, massive filter-feeding giants in their natural habitat under strict ecological supervision is an deeply moving and humbling experience.

                      </p>

                      <p>

                        Similarly, a full-day VIP expedition to the protected jewel of Isla Espiritu Santo exposes you to dramatic desert-meets-ocean landscapes, isolated white-sand beaches, and the unforgettable opportunity to snorkel with wild, playful sea lion pups. These highly specialized, long-distance <strong>cabo san lucas excursions</strong> require reliable, luxury highway transportation and private boat charters. Choosing a high-end operator ensures you enjoy comfortable transits, top-tier gear, and expert guidance, solidifying these trips as the undisputed <strong>best tours in cabo</strong> for ocean enthusiasts.

                      </p>

                      <button

                        onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                        className="bg-blue-900 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-800 transition-all shadow-md text-sm"

                      >

                        Reserve Eco & Whale Shark Expeditions

                      </button>

                    </section>



                    {/* FAQ EXTENSO PARA ALIMENTAR A GOOGLE SGE Y RANKING */}

                    <section className="border-t border-gray-200 pt-12">

                      <h2 className="text-3xl font-black text-gray-900 mb-6">Frequently Asked Questions About Cabo Activities</h2>

                      <div className="space-y-6 text-base text-gray-600">

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">What are the absolute best things to do in cabo san lucas for first-timers?</h4>

                          <p className="mt-1">First-time visitors should prioritize a classic boat cruise to the Land's End Arch, participate in a guided <strong>private airport transfer los cabos</strong> to get safely to their resort, and book at least one signature adventure like <strong>cabo atv tours</strong> or a scenic <strong>camel ride cabo</strong> beach safari to fully experience the unique Baja ecosystem.</p>

                        </div>

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">How far in advance should I book my cabo san lucas excursions?</h4>

                          <p className="mt-1">Because premium, small-group <strong>cabo tours</strong> have limited daily capacities to ensure safety and quality, it is highly recommended to reserve your spots at least 2 to 4 weeks in advance, particularly during the high season (November through April) and major holiday weeks when demand peaks across all major <strong>cabo activities</strong>.</p>

                        </div>

                        <div>

                          <h4 className="font-bold text-gray-900 text-lg">Is transportation included in the best tours in cabo?</h4>

                          <p className="mt-1">Many top-tier <strong>cabo san lucas excursions</strong> offer optional hotel pick-up services. For an elevated, stress-free experience, travelers frequently pair their tour bookings with professional <strong>luxury transportation cabo san lucas</strong> providers to ensure seamless, private round-trip transits from their specific resort gates directly to the tour launching sites.</p>

                        </div>

                      </div>

                    </section>



                    {/* CIERRE DE VENTA FINAL */}

                    <footer className="bg-gray-900 text-white p-8 md:p-12 rounded-[2rem] text-center space-y-6 shadow-2xl">

                      <h3 className="text-2xl md:text-3xl font-black">Unlock the Best of Los Cabos Today</h3>

                      <p className="text-gray-400 max-w-2xl mx-auto text-sm">

                        Don't settle for crowded commercial tours. Experience luxury logistics and certified 5-star excursions tailored exclusively to your vacation schedule.

                      </p>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-4">

                        <button

                          onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 px-6 rounded-xl transition-all shadow-lg text-base uppercase"

                        >

                          Book Your Tour

                        </button>

                        <button

                          onClick={() => { setServicioSeleccionado('tours'); setPaso(2); navigate("/"); window.scrollTo(0, 0); }}

                          className="w-full bg-white text-gray-900 font-black py-4 px-6 rounded-xl hover:bg-gray-100 transition-all shadow-lg text-base uppercase border border-gray-300"

                        >

                          Book Here

                        </button>

                      </div>

                    </footer>



                  </main>

                </div>

              } /> {/* AQUÍ TERMINA TU ÚLTIMA RUTA VÁLIDA */}

              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/terminos-y-condiciones" element={<TermsAndConditions />} />

              <Route path="/privacy-policy" element={<PrivacyPolicyPage lang={lang} />} />
              <Route path="/politica-de-privacidad" element={<PrivacyPolicyPage lang={lang} />} />

              <Route path="/faqs" element={<FaqsPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} />} />
              <Route path="/preguntas-frecuentes" element={<FaqsPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} />} />

              <Route path="/transportation/luxury-suv-service" element={<LuxurySuvPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/transportation/group-sprinter-van-shuttle" element={<GroupVanPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/transportation/dinner-and-restaurants" element={<DinnerTransfersPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setSubCategoria={setSubCategoria} setVistaEspecial={setVistaEspecial} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/dinners" element={<DinnerTransfersPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setSubCategoria={setSubCategoria} setVistaEspecial={setVistaEspecial} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/restaurants/:slug" element={<RestaurantSeoPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setSubCategoria={setSubCategoria} setVistaEspecial={setVistaEspecial} setPaso={setPaso} setReserva={setReserva} agregarAlCombo={agregarAlCombo} />} />

              <Route path="/transportation/golf-course-transfers" element={<GolfTransfersPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/transportation/hotel-to-hotel-transfers" element={<HotelToHotelPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/transportation/nightlife-private-driver" element={<NightlifeTransfersPage lang={lang} setServicioSeleccionado={setServicioSeleccionado} setPaso={setPaso} setReserva={setReserva} />} />

              <Route path="/about-us" element={<AboutUs lang={lang} />} />
              <Route path="/nosotros" element={<AboutUs lang={lang} />} />

              <Route path="/politicas-de-cancelacion" element={<PoliticasCancelacion lang={lang} />} />
              <Route path="/cancellation-policy" element={<PoliticasCancelacion lang={lang} />} />

              <Route path="/contact" element={<Contact />} />
              <Route path="/contacto" element={<Contact />} />

              {/* 👇 AGREGAR ESTA LÍNEA 👇 */}

              <Route path="/flotas" element={<Fleet lang={lang} />} />
              <Route path="/fleet" element={<Fleet lang={lang} />} />

              <Route path="/tours" element={<ToursPage lang={lang} />} />

              {/* RUTAS DE YATES PRIVADOS Y ALIAS SEO */}
              <Route path="/yachts" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/yates" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/yachts/:slug" element={<YachtCharterPage lang={lang} />} />
              <Route path="/yates/:slug" element={<YachtCharterPage lang={lang} />} />
              <Route path="/cabo-yacht-charters" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/private-yacht-rental-los-cabos" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/superyacht-charter-cabo-san-lucas" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/cabo-arch-sunset-yacht-cruise" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/cabo-yacht-charter-with-transportation" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/renta-de-yates-de-lujo-en-los-cabos" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/alquiler-de-yates-privados-cabo-san-lucas" element={<YachtCharterPage lang={lang} yachtSlug="capella" />} />
              <Route path="/cabo-yacht-charters-baja-therapy" element={<YachtCharterPage lang={lang} yachtSlug="baja-therapy" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-baja-therapy" element={<YachtCharterPage lang={lang} yachtSlug="baja-therapy" />} />
              <Route path="/cabo-yacht-charters-la-dolce-vita" element={<YachtCharterPage lang={lang} yachtSlug="la-dolce-vita" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-la-dolce-vita" element={<YachtCharterPage lang={lang} yachtSlug="la-dolce-vita" />} />
              <Route path="/cabo-yacht-charters-papillon-9" element={<YachtCharterPage lang={lang} yachtSlug="papillon-9" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-papillon-9" element={<YachtCharterPage lang={lang} yachtSlug="papillon-9" />} />
              <Route path="/cabo-yacht-charters-contessa" element={<YachtCharterPage lang={lang} yachtSlug="contessa" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-contessa" element={<YachtCharterPage lang={lang} yachtSlug="contessa" />} />
              <Route path="/cabo-yacht-charters-neoprene" element={<YachtCharterPage lang={lang} yachtSlug="neoprene" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-neoprene" element={<YachtCharterPage lang={lang} yachtSlug="neoprene" />} />
              <Route path="/cabo-yacht-charters-aquaholic" element={<YachtCharterPage lang={lang} yachtSlug="aquaholic" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-aquaholic" element={<YachtCharterPage lang={lang} yachtSlug="aquaholic" />} />
              <Route path="/cabo-yacht-charters-sovereign" element={<YachtCharterPage lang={lang} yachtSlug="sovereign" />} />
              <Route path="/luxury-yacht-charter-cabo-san-lucas-sovereign" element={<YachtCharterPage lang={lang} yachtSlug="sovereign" />} />

              {/* 👇 AQUÍ PEGAS TU NUEVA RUTA DE DESTINOS 👇 */}

              {/* RUTA DE DIRECTORIO HOTELES HUB (SEO) */}

              <Route path="/destinations" element={<DestinationsHub hoteles={allDestinationsRoutes} />} />
              <Route path="/destinos" element={<DestinationsHub hoteles={allDestinationsRoutes} />} />



              {/* RUTA 404 CATCH-ALL */}

              <Route path="*" element={

                <>

                  <Helmet>

                    <title>404 - Página No Encontrada | Ballard Tours</title>

                    <meta name="robots" content="noindex" />

                  </Helmet>

                  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">

                    <h1 className="text-6xl font-black text-blue-900 mb-4">404</h1>

                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Oops! We can't find that page</h2>

                    <p className="text-gray-600 mb-8">It seems you've wandered off the map. Let's get you back on track.</p>

                    <button onClick={() => { setPaso(1); navigate('/'); window.scrollTo(0, 0); }} className="bg-blue-900 text-white font-bold py-3 px-8 rounded-xl shadow-lg">

                      Return to Home

                    </button>

                  </div>

                </>

              } />



            </Routes>

          </main>



          {/* 👇 AQUÍ VA TU NUEVO FOOTER GLOBAL 👇 */}

          <Footer />





          {/* SECCIÓN DE FACEBOOK EN EL FOOTER */}
          <div className="bg-gray-100 py-10 border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
              <h3 className="text-xl font-bold text-blue-900 mb-6 uppercase tracking-wider">
                Síguenos en Facebook
              </h3>

              {/* Contenedor del Plugin */}
              <div className="bg-white p-2 rounded-lg shadow-md">
                {navigator.userAgent !== 'ReactSnap' ? (
                  <div
                    className="fb-page"
                    data-href="https://www.facebook.com/ballardtourservices"
                    data-tabs="timeline"
                    data-width="340"
                    data-height="500"
                    data-small-header="false"
                    data-adapt-container-width="true"
                    data-hide-cover="false"
                    data-show-facepile="true"
                  >
                    <blockquote cite="https://www.facebook.com/ballardtourservices" className="fb-xfbml-parse-ignore">
                      <a href="https://www.facebook.com/ballardtourservices">Ballard Tours</a>
                    </blockquote>
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500 w-[340px] h-[500px] flex items-center justify-center">
                    Facebook Plugin
                  </div>
                )}
              </div>
            </div>
          </div>





          <footer className="mt-24 py-8 border-t border-gray-200 text-center text-gray-400 text-sm">

            <p>© {new Date().getFullYear()} Ballard Tours Los Cabos. {lang === 'es' ? 'Todos los derechos reservados.' : 'All rights reserved.'}</p>

          </footer>



          {/* LIGHTBOX MODAL PARA FOTOS DE CLIENTES */}

          {selectedCustomerPhotoIndex !== null && (

            <div 

              className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 transition-opacity p-4"

              onClick={() => setSelectedCustomerPhotoIndex(null)}

            >

              <button 

                onClick={(e) => { e.stopPropagation(); setSelectedCustomerPhotoIndex(null); }}

                className="absolute top-4 right-4 text-white hover:text-gray-300 z-50 p-2"

              >

                <X size={32} />

              </button>

              

              <button 

                onClick={(e) => {

                  e.stopPropagation();

                  setSelectedCustomerPhotoIndex((prev) => (prev === 0 ? customerPhotos.length - 1 : prev - 1));

                }}

                className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-50 p-2 bg-black bg-opacity-50 rounded-full"

              >

                <ChevronLeft size={32} />

              </button>



              <div 

                className="relative max-w-full max-h-full overflow-hidden flex items-center justify-center"

                onClick={(e) => e.stopPropagation()}

              >

                <img 

                  src={`/${customerPhotos[selectedCustomerPhotoIndex]}`} 

                  alt="Customer" 

                  className="max-w-[95vw] max-h-[90vh] object-contain select-none"

                  style={{ touchAction: 'pan-y pinch-zoom' }}

                />

              </div>



              <button 

                onClick={(e) => {

                  e.stopPropagation();

                  setSelectedCustomerPhotoIndex((prev) => (prev === customerPhotos.length - 1 ? 0 : prev + 1));

                }}

                className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-50 p-2 bg-black bg-opacity-50 rounded-full"

              >

                <ChevronRight size={32} />

              </button>

            </div>

          )}



          <WhatsAppButton />
          <CookieBanner lang={lang} />



        </div>

      </HelmetProvider>

    </PayPalScriptProvider>

  );

} 