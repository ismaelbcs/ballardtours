import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Anchor, CheckCircle2, MessageCircle, ChevronLeft, ChevronRight, X,
  Star, Car, Calendar, ArrowRight, Users, Ruler, BedDouble, Bath,
  ShieldCheck, Fuel, ChevronDown, ChevronUp, MapPin, Images, Clock, Sparkles
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { sendEmail } from './utils/sendEmail';
import { getNextReservationNumber } from './utils/reservationCounter';
import { HeroReviewsBadge } from './HeroReviewsBadge';

export const YACHTS_CATALOG = {
  'baja-therapy': {
    slug: 'baja-therapy',
    name: '30 Ft Baja Therapy',
    subtitleEn: 'Luxury Double-Deck Pontoon · Cabo Party Boat, Sunset & Arch Tours',
    subtitleEs: 'Pontón de Lujo de Dos Pisos · Party Boat, Atardecer y Tour al Arco',
    badgeEn: '30 FT DOUBLE-DECK PONTOON · CABO SAN LUCAS',
    badgeEs: 'PONTÓN DE DOS PISOS DE 30 PIES · CABO SAN LUCAS',
    length: '30 Feet (Double-Deck)',
    builder: 'Custom Double-Deck Pontoon',
    year: '2023',
    maxGuests: 20,
    includedGuests: 10,
    extraGuestPrice: 130,
    extraHourPrice: 290,
    cabins: '2 Levels (Upper Lounge & Main Deck)',
    bathrooms: '1 Onboard Restroom',
    crew: 'Bilingual Captain & Bartender/Crew',
    startingPrice: 1560,
    startingLabelEn: '3 Hours · Up to 10 Guests',
    startingLabelEs: '3 Horas · Hasta 10 Pasajeros',
    coverImage: '/yachts/Baja Therapy/cover.Bzegnl3K_1cRkvD.webp',
    gallery: [
      { src: '/yachts/Baja Therapy/cover.Bzegnl3K_1cRkvD.webp', titleEn: '30 Ft Baja Therapy at El Arco', titleEs: '30 Ft Baja Therapy en El Arco' },
      { src: '/yachts/Baja Therapy/4.CCpvPTJP_ZcyhUS.webp', titleEn: 'Sunset Cruise Past Land\'s End', titleEs: 'Crucero al Atardecer en Finisterra' },
      { src: '/yachts/Baja Therapy/1.5MxG9lIe_wdbkQ.webp', titleEn: 'Plush Main Deck Wrap-Around Lounge', titleEs: 'Sala Principal con Asientos de Lujo' },
      { src: '/yachts/Baja Therapy/2.CHNNoIqn_Z1VPJSD.webp', titleEn: 'Captain\'s Club Seating & Cocktail Table', titleEs: 'Asientos Club y Mesa de Cócteles' },
      { src: '/yachts/Baja Therapy/3.D2bq6Z5Q_Z139WxH.webp', titleEn: 'Upper Deck Water Slide into Turquoise Bay', titleEs: 'Tobogán Acuático desde el Segundo Piso' }
    ],
    descriptionEn: [
      'Step aboard 30 Ft Baja Therapy, a luxury double-deck pontoon designed for unforgettable private charters in Los Cabos. Perfect for birthdays, bachelor and bachelorette parties, sunset toasts, or group celebrations, this custom double-decker delivers the ideal blend of comfort, fun, and style.',
      'Cruise past Cabo San Lucas’ most iconic landmarks—including El Arco, Lover’s Beach, Pelican Rock, and the Sea Lion Colony—while enjoying panoramic views from the spacious upper deck and water slide. Anchor in a calm turquoise cove to swim, snorkel, paddleboard, or relax on the floating mat with an open bar, premium Bluetooth sound system, and dedicated crew.'
    ],
    descriptionEs: [
      'Sube a bordo de 30 Ft Baja Therapy, un pontón de lujo de dos pisos diseñado para charters privados inolvidables en Los Cabos. Perfecto para cumpleaños, despedidas de soltero(a), atardeceres o celebraciones en grupo, combinando comodidad, fiesta y estilo.',
      'Navega frente a los íconos de Cabo San Lucas—El Arco, Playa del Amor, Roca Pelícano y la Colonia de Lobos Marinos—con vistas panorámicas desde la terraza superior con tobogán acuático. Fondea en una bahía tranquila para nadar, hacer snorkel, paddleboard o relajarte en el tapete flotante con barra libre, sonido Bluetooth premium y tripulación profesional.'
    ],
    packages: [
      { id: '3h-sunset', nameEn: '3-Hour Sunset Cruise & Arch Tour', nameEs: 'Crucero al Atardecer y Arco (3 Horas)', hours: 3, price: 1560, noteEn: 'Up to 10 guests · Open bar & Arch sightseeing', noteEs: 'Hasta 10 pasajeros · Barra libre y paseo al Arco' },
      { id: '3h-party', nameEn: '3-Hour Signature Party, Snorkel or Whale Charter', nameEs: 'Charter Fiesta, Snorkel o Ballenas (3 Horas)', hours: 3, price: 1950, popular: true, noteEn: 'Up to 10 guests · Open bar, water slide, snorkel & mat', noteEs: 'Hasta 10 pasajeros · Barra libre, tobogán, snorkel y tapete' },
      { id: '4h', nameEn: '4-Hour Extended Bay & Snorkel Party', nameEs: 'Charter Extendido de Bahía y Snorkel (4 Horas)', hours: 4, price: 1850, noteEn: 'Up to 10 guests · Extra bay time at Pelican Rock / Medano', noteEs: 'Hasta 10 pasajeros · Tiempo extra de nado y fiesta' },
      { id: '6h', nameEn: '6-Hour Santa Maria / Chileno Cove Charter', nameEs: 'Charter de Medio Día a Chileno / Santa María (6 Horas)', hours: 6, price: 2430, noteEn: 'Up to 10 guests · Full coastal & snorkeling expedition', noteEs: 'Hasta 10 pasajeros · Expedición completa de costa y snorkel' }
    ],
    includedEn: [
      'Private 30ft Double-Deck Custom Pontoon (up to 10 guests included; max 20)',
      'Upper deck panoramic lounge, shaded seating & custom water slide',
      'Open bar (beer, cocktails, mixers, sodas, bottled water & ice)',
      'Bilingual captain & attentive deckhand/bartender',
      'Premium Bluetooth sound system',
      'Snorkeling gear, stand-up paddleboard & floating lily pad mat',
      'Private tour of El Arco, Lover\'s Beach & Sea Lion Colony'
    ],
    includedEs: [
      'Pontón privado de 30 pies de dos pisos (incluye 10 pasajeros; máx. 20)',
      'Terraza superior panorámica, sala con sombra y tobogán acuático',
      'Barra libre a bordo (cerveza, cócteles, refrescos, agua embotellada y hielo)',
      'Capitán bilingüe y marinero/bartender de servicio',
      'Sistema de sonido Bluetooth premium',
      'Equipo de snorkel, tabla de paddleboard y tapete acuático flotante',
      'Recorrido privado por El Arco, Playa del Amor y Lobos Marinos'
    ]
  },

  'la-dolce-vita': {
    slug: 'la-dolce-vita',
    name: '57ft Yacht La Dolce Vita',
    subtitleEn: 'VIP Private Flybridge Motor Yacht · Open Bar, Snorkel & Paddleboards',
    subtitleEs: 'Yate Privado VIP de 57 Pies · Barra Libre, Snorkel y Paddleboards',
    badgeEn: '57 FT MOTOR YACHT · UP TO 12 GUESTS',
    badgeEs: 'YATE A MOTOR DE 57 PIES · HASTA 12 PASAJEROS',
    length: '57 Feet',
    builder: 'Sea Ray / Custom Build',
    year: '2020 Refit',
    maxGuests: 12,
    includedGuests: 12,
    extraGuestPrice: 0,
    extraHourPrice: 910,
    cabins: '1 Cabin (Air-Conditioned Salon)',
    bathrooms: '1 Full Bathroom',
    crew: 'Captain & First Mate (Fuel Included)',
    startingPrice: 1999,
    startingLabelEn: '2 Hours · Up to 12 Guests',
    startingLabelEs: '2 Horas · Hasta 12 Pasajeros',
    coverImage: '/yachts/LA DOLCE VITA/Luen-1.avif',
    gallery: [
      { src: '/yachts/LA DOLCE VITA/Luen-1.avif', titleEn: '57ft La Dolce Vita Cruising Cabo San Lucas', titleEs: 'Yate 57 pies La Dolce Vita en Cabo San Lucas' },
      { src: '/yachts/LA DOLCE VITA/Luen-17.avif', titleEn: 'Bow Sunpads & Panoramic Flybridge', titleEs: 'Asoleaderos de Proa y Flybridge Panorámico' },
      { src: '/yachts/LA DOLCE VITA/Luen-781.avif', titleEn: 'Docked at Cabo San Lucas Marina with Water Toys', titleEs: 'En Marina Cabo San Lucas con Juguetes Acuáticos' },
      { src: '/yachts/LA DOLCE VITA/Luen-20.avif', titleEn: 'Cruising Past Land\'s End Rock Formations', titleEs: 'Navegando frente a las Rocas del Fin de la Tierra' },
      { src: '/yachts/LA DOLCE VITA/Luen-54.avif', titleEn: 'Spacious Swim Platform & Aft Cockpit', titleEs: 'Amplia Plataforma de Nado y Popa' },
      { src: '/yachts/LA DOLCE VITA/Luend-3.avif', titleEn: 'Interior Air-Conditioned Lounge & Salon', titleEs: 'Salón Interior Climatizado' },
      { src: '/yachts/LA DOLCE VITA/Luend-7.avif', titleEn: 'Galley & Indoor Dining Comfort', titleEs: 'Cocina y Comedor Interior' }
    ],
    descriptionEn: [
      'Enjoy a VIP experience aboard a 57-foot motor yacht designed for both elegance and comfort. This private charter offers an intimate way to explore Cabo’s iconic coastline with personalized service and onboard amenities including snorkeling gear, floating mat, and paddleboards.',
      'Cruise past natural landmarks including El Arco and Lover’s Beach while relaxing on the foredeck sun pads or shaded flybridge. With a dedicated bilingual crew, fuel included, and space for up to 12 guests at one flat charter rate, La Dolce Vita is ideal for romantic getaways, birthdays, or family celebrations.'
    ],
    descriptionEs: [
      'Disfruta de una experiencia VIP a bordo del yate de 57 pies La Dolce Vita, diseñado para combinar elegancia y confort. Este charter privado ofrece una forma íntima de explorar la icónica costa de Los Cabos con servicio personalizado, equipo de snorkel y tablas de paddleboard.',
      'Navega frente a monumentos naturales como El Arco y Playa del Amor mientras te relajas en los camastros de proa o en el flybridge con sombra. Con tripulación dedicada, combustible incluido y capacidad para hasta 12 pasajeros incluidos en la tarifa, es ideal para escapadas románticas, cumpleaños o celebraciones en grupo.'
    ],
    packages: [
      { id: '2h', nameEn: '2-Hour Express Arch & Coastline Charter', nameEs: 'Charter Express por El Arco y Bahía (2 Horas)', hours: 2, price: 1999, noteEn: 'Up to 12 guests included · Arch sightseeing & coastal cruise', noteEs: 'Hasta 12 pasajeros incluidos · Paseo al Arco y bahía' },
      { id: '4h', nameEn: '4-Hour Half-Day Snorkel & Bay Charter', nameEs: 'Charter de Medio Día y Snorkel (4 Horas)', hours: 4, price: 4260, popular: true, noteEn: 'Up to 12 guests included · Arch, Pelican Rock / Chileno Bay snorkel', noteEs: 'Hasta 12 pasajeros incluidos · El Arco y snorkel en bahía' },
      { id: '8h', nameEn: '8-Hour Full-Day VIP Coastal Expedition', nameEs: 'Expedición VIP de Día Completo (8 Horas)', hours: 8, price: 7500, noteEn: 'Up to 12 guests included · Full day exploring Cabo bays & sunset', noteEs: 'Hasta 12 pasajeros incluidos · Día completo por las bahías' }
    ],
    includedEn: [
      'Private use of 57-foot La Dolce Vita yacht (all 12 guests included in base rate)',
      'Licensed Captain, crew & all fuel included',
      'Snorkeling equipment, paddleboards & floating mat',
      'Bottled water, assorted Coca-Cola sodas & ice',
      'Shaded flybridge lounge & foredeck sun pads',
      'Air-conditioned cabin salon & private restroom',
      'Life jackets, first aid kit & harbor taxes'
    ],
    includedEs: [
      'Uso privado del yate de 57 pies La Dolce Vita (hasta 12 pasajeros incluidos)',
      'Capitán con licencia, marinero y todo el combustible incluido',
      'Equipo de snorkel, tablas de paddleboard y tapete flotante',
      'Agua embotellada, refrescos de la familia Coca-Cola y hielo',
      'Flybridge techado con sala y asoleaderos en proa',
      'Salón interior con aire acondicionado y baño privado',
      'Chalecos salvavidas, botiquín y permisos portuarios'
    ]
  },

  'papillon-9': {
    slug: 'papillon-9',
    name: '80ft Ferretti Papillon 9',
    subtitleEn: 'Italian Flybridge Motor Yacht · All-Inclusive Chef & Open Bar',
    subtitleEs: 'Yate Italiano Ferretti de 80 Pies · Todo Incluido con Chef y Barra Libre',
    badgeEn: '80 FT FERRETTI YACHT · CABO SAN LUCAS',
    badgeEs: 'YATE FERRETTI DE 80 PIES · CABO SAN LUCAS',
    length: '80 Feet',
    builder: 'Ferretti Yachts (Italy)',
    year: '2019 Refit',
    maxGuests: 20,
    includedGuests: 10,
    extraGuestPrice: 200,
    extraHourPrice: 1200,
    cabins: '4 Luxury Staterooms',
    bathrooms: '4 Full Bathrooms',
    crew: 'Captain, Private Chef, Bartender & Deckhands',
    startingPrice: 4300,
    startingLabelEn: '3 Hours · Up to 10 Guests',
    startingLabelEs: '3 Horas · Hasta 10 Pasajeros',
    coverImage: '/yachts/papillon-9/papillon-1.avif',
    gallery: [
      { src: '/yachts/papillon-9/papillon-1.avif', titleEn: '80ft Ferretti Papillon 9 Profile', titleEs: 'Perfil del Ferretti 80 pies Papillon 9' },
      { src: '/yachts/papillon-9/papillon-2.avif', titleEn: 'Cruising Past El Arco at Land\'s End', titleEs: 'Navegando frente a El Arco de Cabo San Lucas' },
      { src: '/yachts/papillon-9/papillon-5.avif', titleEn: 'Expansive Flybridge Lounge & Dining', titleEs: 'Amplio Flybridge y Comedor Exterior' },
      { src: '/yachts/papillon-9/papillon-8.avif', titleEn: 'Foredeck Sunpads & Coastal Views', titleEs: 'Asoleaderos de Proa y Vistas Costeras' },
      { src: '/yachts/papillon-9/papillon-12.avif', titleEn: 'Main Salon with Panoramic Windows', titleEs: 'Salón Principal con Ventanales Panorámicos' },
      { src: '/yachts/papillon-9/papillon-16.avif', titleEn: 'Master Stateroom Suite', titleEs: 'Camarote Principal de Lujo' }
    ],
    descriptionEn: [
      'Experience Italian pedigree aboard the 80ft Ferretti Papillon 9. Featuring four staterooms, an expansive flybridge, teak aft dining deck, and plush foredeck sun pads, Papillon 9 delivers an effortless luxury yachting experience along the Los Cabos corridor.',
      'Every charter includes a dedicated private chef, open bar, snorkeling gear, paddleboards, and floating mat—ideal for family charters, corporate hospitality, and milestone celebrations.'
    ],
    descriptionEs: [
      'Experimenta la elegancia italiana a bordo del Ferretti de 80 pies Papillon 9. Con cuatro camarotes, amplio flybridge, comedor en popa de teca y asoleaderos en proa, ofrece una experiencia náutica inigualable en Los Cabos.',
      'Cada charter incluye chef privado a bordo, barra libre premium, equipo de snorkel, tablas de paddleboard y tapete flotante.'
    ],
    packages: [
      { id: '3h', nameEn: '3-Hour Sunset & Arch All-Inclusive', nameEs: 'Charter 3 Horas Atardecer y Arco Todo Incluido', hours: 3, price: 4300, noteEn: 'Up to 10 guests · Chef menu & open bar included', noteEs: 'Hasta 10 pasajeros · Menú de chef y barra libre' },
      { id: '4h', nameEn: '4-Hour Half-Day Chileno / Santa Maria Bay', nameEs: 'Charter 4 Horas Bahía Chileno / Santa María', hours: 4, price: 5400, popular: true, noteEn: 'Up to 10 guests · Full meal, open bar & snorkel cove', noteEs: 'Hasta 10 pasajeros · Comida completa, barra libre y snorkel' },
      { id: '6h', nameEn: '6-Hour Extended Luxury Coastline Charter', nameEs: 'Charter Extendido de Lujo (6 Horas)', hours: 6, price: 7600, noteEn: 'Up to 10 guests · Multiple bays, chef dining & sunset', noteEs: 'Hasta 10 pasajeros · Múltiples bahías y atardecer' },
      { id: '8h', nameEn: '8-Hour Full-Day Superyacht Experience', nameEs: 'Experiencia de Día Completo (8 Horas)', hours: 8, price: 9800, noteEn: 'Up to 10 guests · Ultimate full-day Los Cabos charter', noteEs: 'Hasta 10 pasajeros · Día completo en Los Cabos' }
    ],
    includedEn: [
      'Private 80ft Ferretti Yacht with Captain, Chef & Crew',
      'Freshly prepared chef menu & gourmet appetizers',
      'Premium open bar (tequila, vodka, rum, whiskey, beer, wine & mixers)',
      '4 luxury staterooms & air-conditioned salon',
      'Snorkeling gear, stand-up paddleboards & floating mat',
      'Bluetooth sound system, towels & fuel'
    ],
    includedEs: [
      'Yate privado Ferretti de 80 pies con Capitán, Chef y Tripulación',
      'Menú preparado al momento por el chef y bocadillos gourmet',
      'Barra libre premium (tequila, vodka, ron, whisky, cerveza, vino y mezcladores)',
      '4 camarotes de lujo y salón climatizado',
      'Equipo de snorkel, paddleboards y tapete flotante',
      'Sistema de sonido Bluetooth, toallas y combustible'
    ]
  },

  'contessa': {
    slug: 'contessa',
    name: '85ft Azimut Contessa',
    subtitleEn: 'Italian Flybridge Superyacht · Jacuzzi, Chef & Premium Open Bar',
    subtitleEs: 'Superyate Italiano Azimut de 85 Pies · Jacuzzi, Chef y Barra Libre',
    badgeEn: '85 FT AZIMUT SUPERYACHT · CABO SAN LUCAS',
    badgeEs: 'SUPERYATE AZIMUT DE 85 PIES · CABO SAN LUCAS',
    length: '85 Feet',
    builder: 'Azimut Yachts (Italy)',
    year: '2020 Refit',
    maxGuests: 25,
    includedGuests: 12,
    extraGuestPrice: 200,
    extraHourPrice: 1400,
    cabins: '4 En-Suite Staterooms',
    bathrooms: '4 Bathrooms',
    crew: 'Captain, Private Chef, Stewardess & Deckhands',
    startingPrice: 5200,
    startingLabelEn: '3 Hours · Up to 12 Guests',
    startingLabelEs: '3 Horas · Hasta 12 Pasajeros',
    coverImage: '/yachts/contessa/contessa-1.jpg',
    gallery: [
      { src: '/yachts/contessa/contessa-1.jpg', titleEn: '85ft Azimut Contessa Cruising Cabo', titleEs: 'Azimut 85 pies Contessa Navegando en Cabo' },
      { src: '/yachts/contessa/contessa-2.jpg', titleEn: 'Aerial View & Expansive Sun Decks', titleEs: 'Vista Aérea y Amplias Cubiertas' },
      { src: '/yachts/contessa/contessa-5.jpg', titleEn: 'Flybridge Lounge & Al Fresco Dining', titleEs: 'Sala en Flybridge y Comedor Exterior' },
      { src: '/yachts/contessa/contessa-10.jpg', titleEn: 'Luxury Main Salon & Bar', titleEs: 'Salón Principal de Lujo y Bar' },
      { src: '/yachts/contessa/contessa-15.jpg', titleEn: 'Foredeck Sunbathing Terrace', titleEs: 'Terraza Asoleadero en Proa' },
      { src: '/yachts/contessa/contessa-20.jpg', titleEn: 'Master Stateroom Suite', titleEs: 'Suite Principal' }
    ],
    descriptionEn: [
      'The 85ft Azimut Contessa blends sleek Italian styling with expansive entertaining spaces across three decks. Featuring four en-suite staterooms, a panoramic flybridge lounge, and a hydraulic swim platform, Contessa is built for unforgettable days on the water.',
      'Enjoy chef-crafted dining, an unlimited top-shelf open bar, and full water toys while cruising past El Arco to the turquoise waters of Santa Maria or Chileno Bay.'
    ],
    descriptionEs: [
      'El Azimut de 85 pies Contessa combina el diseño italiano con amplias áreas sociales en tres niveles. Con cuatro camarotes con baño propio, flybridge panorámico y plataforma de nado hidráulica, es ideal para grupos exigentes.',
      'Disfruta de gastronomía preparada por chef privado, barra libre premium ilimitada y juguetes acuáticos mientras navegas por El Arco hacia Bahía Chileno o Santa María.'
    ],
    packages: [
      { id: '3h', nameEn: '3-Hour Sunset & Arch Superyacht Charter', nameEs: 'Charter 3 Horas Atardecer y Arco', hours: 3, price: 5200, noteEn: 'Up to 12 guests · Chef dining & premium open bar', noteEs: 'Hasta 12 pasajeros · Chef privado y barra libre' },
      { id: '4h', nameEn: '4-Hour Half-Day Bay & Snorkel Charter', nameEs: 'Charter 4 Horas Bahía y Snorkel', hours: 4, price: 6500, popular: true, noteEn: 'Up to 12 guests · Chileno / Santa Maria Bay anchor', noteEs: 'Hasta 12 pasajeros · Anclaje en Bahía Chileno / Santa María' },
      { id: '6h', nameEn: '6-Hour Extended Coastline & Sunset Charter', nameEs: 'Charter Extendido de Costa y Atardecer (6 Horas)', hours: 6, price: 9100, noteEn: 'Up to 12 guests · Full dining service & water toys', noteEs: 'Hasta 12 pasajeros · Menú completo y juguetes acuáticos' },
      { id: '8h', nameEn: '8-Hour Full-Day Azimut VIP Charter', nameEs: 'Charter VIP de Día Completo (8 Horas)', hours: 8, price: 11700, noteEn: 'Up to 12 guests · Complete Los Cabos yachting day', noteEs: 'Hasta 12 pasajeros · Día completo en Los Cabos' }
    ],
    includedEn: [
      'Private 85ft Azimut Superyacht with Captain, Chef & Stewardess',
      'Gourmet chef-prepared menu & snacks',
      'Unlimited premium open bar',
      '4 en-suite staterooms & luxury indoor salon',
      'Paddleboards, kayaks, snorkel gear & floating island',
      'Towels, WiFi, premium sound system & fuel'
    ],
    includedEs: [
      'Superyate privado Azimut de 85 pies con Capitán, Chef y Azafata',
      'Menú gourmet preparado por chef y botanas frescas',
      'Barra libre premium ilimitada',
      '4 camarotes con baño privado y salón interior de lujo',
      'Paddleboards, kayaks, equipo de snorkel e isla flotante',
      'Toallas, WiFi, sonido premium y combustible'
    ]
  },

  'neoprene': {
    slug: 'neoprene',
    name: '108ft Mangusta Neoprene',
    subtitleEn: 'Matte-Black Mangusta 108 Flagship Superyacht · Chef Christian, Open Bar & Seabob',
    subtitleEs: 'Superyate Insignia Mangusta 108 Negro Mate · Chef Christian, Barra Libre y Seabob',
    badgeEn: '108 FT MANGUSTA FLAGSHIP · UP TO 30 DAY GUESTS',
    badgeEs: 'MANGUSTA 108 PIES INSIGNIA · HASTA 30 PASAJEROS',
    length: '108 Feet (Mangusta 108)',
    builder: 'Overmarine Mangusta (Italy)',
    year: 'Custom Matte-Black Refit',
    maxGuests: 30,
    includedGuests: 10,
    extraGuestPrice: 200,
    extraHourPrice: 2000,
    cabins: '4 Staterooms + Master Suite (Sleeps 10)',
    bathrooms: '5 Full Bathrooms',
    crew: 'Captain, Chef Christian, Personal Bartender & Professional Staff',
    startingPrice: 6700,
    startingLabelEn: '3 Hours · Up to 10 Guests',
    startingLabelEs: '3 Horas · Hasta 10 Pasajeros',
    coverImage: '/yachts/neopreno/DSC03705.jpg',
    gallery: [
      { src: '/yachts/neopreno/DSC03705.jpg', titleEn: '108ft Matte-Black Mangusta Neoprene Underway', titleEs: 'Mangusta 108 Pies Negro Mate Neoprene Navegando' },
      { src: '/yachts/neopreno/neoprene-gallery-01.jpg', titleEn: 'Sleek Matte-Black Profile in Cabo San Lucas', titleEs: 'Perfil Negro Mate en Cabo San Lucas' },
      { src: '/yachts/neopreno/neoprene-gallery-02.jpg', titleEn: 'Foredeck Sun Pads with Optional Canopy', titleEs: 'Asoleaderos de Proa con Toldo Opcional' },
      { src: '/yachts/neopreno/neoprene-gallery-03.jpg', titleEn: 'Al Fresco Deck Dining & Aft Lounge', titleEs: 'Comedor Al Fresco en Cubierta y Sala de Popa' },
      { src: '/yachts/neopreno/neoprene-gallery-04.jpg', titleEn: 'Onboard Beach Club & Swim Platform', titleEs: 'Beach Club a Bordo y Plataforma de Nado' },
      { src: '/yachts/neopreno/neoprene-gallery-05.jpg', titleEn: 'Brightly Lit Saloon & Indoor Dining Area', titleEs: 'Salón Iluminado y Comedor Interior' },
      { src: '/yachts/neopreno/neoprene-gallery-06.jpg', titleEn: 'Chef Christian\'s Fresh Onboard Cuisine', titleEs: 'Alta Cocina Fresca del Chef Christian a Bordo' },
      { src: '/yachts/neopreno/neoprene-gallery-07.jpg', titleEn: 'Personal Bartender & Top-Shelf Open Bar', titleEs: 'Bartender Personal y Barra Libre Top-Shelf' },
      { src: '/yachts/neopreno/neoprene-gallery-08.jpg', titleEn: 'Spacious Master Suite & Staterooms', titleEs: 'Amplia Master Suite y Camarotes' },
      { src: '/yachts/neopreno/neoprene-gallery-09.jpg', titleEn: 'Seabob, Kayaks, Paddleboards & Water Toys', titleEs: 'Seabob, Kayaks, Paddleboards y Juguetes Acuáticos' },
      { src: '/yachts/neopreno/neoprene-gallery-11.jpg', titleEn: 'Sunset Cruising Past Land\'s End', titleEs: 'Atardecer frente a El Arco' }
    ],
    descriptionEn: [
      'The matte-black Mangusta 108 Neoprene is the most distinctive vessel on the water in Cabo—she doesn’t just arrive, she makes an entrance. Featuring four staterooms and a spacious master suite, a brightly lit saloon and dining area, and more outdoor living space than any yacht in the bay.',
      'Enjoy sun pads on the foredeck under an optional canopy, al fresco dining on deck, and a swimming platform with an onboard beach club. A dedicated professional staff elevates every minute: personal bartender with a top-shelf open bar (Don Julio 1942/Clase Azul upgrades available, craft cocktails, wines) and Private Chef Christian preparing your tailored menu fresh on board.'
    ],
    descriptionEs: [
      'El Mangusta 108 negro mate Neoprene es la embarcación más imponente de Los Cabos: no solo llega, hace una entrada inolvidable. Cuenta con cuatro camarotes y una espaciosa master suite, salón principal iluminado y más espacio exterior que cualquier otro yate en la bahía.',
      'Disfruta de camastros en proa con toldo opcional, comedor al aire libre en cubierta y plataforma de nado tipo beach club. Su tripulación profesional eleva cada minuto: bartender personal con barra libre top-shelf y el Chef Privado Christian cocinando tu menú personalizado al momento.'
    ],
    packages: [
      { id: '3h', nameEn: '3-Hour Flagship Charter (Minimum)', nameEs: 'Charter Insignia de 3 Horas (Mínimo)', hours: 3, price: 6700, noteEn: 'Up to 10 guests · Chef Christian, top-shelf bar & Seabob', noteEs: 'Hasta 10 pasajeros · Chef Christian, barra top-shelf y Seabob' },
      { id: '4h', nameEn: '4-Hour Half-Day Superyacht Charter', nameEs: 'Charter de Medio Día (4 Horas)', hours: 4, price: 8700, popular: true, noteEn: 'Up to 10 guests · Arch, Chileno Bay beach club & full meal', noteEs: 'Hasta 10 pasajeros · El Arco, Bahía Chileno y menú completo' },
      { id: '6h', nameEn: '6-Hour Extended Coastline & Sunset Charter', nameEs: 'Charter Extendido de Costa y Atardecer (6 Horas)', hours: 6, price: 12700, noteEn: 'Up to 10 guests · Multi-course dining, water toys & golden hour', noteEs: 'Hasta 10 pasajeros · Menú de varios tiempos y atardecer' },
      { id: '8h', nameEn: '8-Hour Full-Day Mangusta 108 Experience', nameEs: 'Experiencia de Día Completo Mangusta 108 (8 Horas)', hours: 8, price: 16700, noteEn: 'Up to 10 guests · Complete VIP day charter (up to 30 pax max)', noteEs: 'Hasta 10 pasajeros · Día VIP completo (capacidad hasta 30 pax)' }
    ],
    includedEn: [
      'Private 108ft Matte-Black Mangusta Superyacht (3-hour minimum · up to 10 guests included; up to 30 day guests)',
      'Private Chef Christian — custom fresh menu tailored to your group',
      'Personal bartender & top-shelf open bar included',
      '4 staterooms & master suite + onboard beach club & swim platform',
      'Seabob, kayaks, paddleboards, lily pad & snorkel gear',
      'Foredeck sun pads with optional canopy & al fresco dining deck',
      'Cabo San Lucas Marina dock & departure fees included'
    ],
    includedEs: [
      'Superyate privado Mangusta 108 Negro Mate (mínimo 3 horas · incluye 10 pasajeros; hasta 30 pasajeros de día)',
      'Chef privado Christian — menú fresco personalizado para tu grupo',
      'Bartender personal y barra libre top-shelf incluida',
      '4 camarotes y master suite + beach club a bordo y plataforma de nado',
      'Seabob, kayaks, tablas de paddleboard, lily pad y equipo de snorkel',
      'Asoleaderos en proa con toldo opcional y comedor al aire libre',
      'Impuestos de muelle saliendo de la Marina de Cabo San Lucas incluidos'
    ]
  },

  'aquaholic': {
    slug: 'aquaholic',
    name: '110ft Horizon Aquaholic',
    subtitleEn: 'Tri-Deck Luxury Superyacht · Flybridge Jacuzzi, Chef & Open Bar',
    subtitleEs: 'Superyate Horizon de 110 Pies · Jacuzzi en Flybridge, Chef y Barra Libre',
    badgeEn: '110 FT HORIZON SUPERYACHT · CABO SAN LUCAS',
    badgeEs: 'SUPERYATE HORIZON DE 110 PIES · CABO SAN LUCAS',
    length: '110 Feet',
    builder: 'Horizon Yachts',
    year: '2021 Refit',
    maxGuests: 30,
    includedGuests: 12,
    extraGuestPrice: 225,
    extraHourPrice: 1900,
    cabins: '5 Luxury Staterooms',
    bathrooms: '6 Bathrooms',
    crew: 'Captain, Private Chef, Bartender, Stewardesses & Deckhands',
    startingPrice: 7000,
    startingLabelEn: '4 Hours · Up to 12 Guests',
    startingLabelEs: '4 Horas · Hasta 12 Pasajeros',
    coverImage: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-hero.webp',
    gallery: [
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-hero.webp', titleEn: '110ft Horizon Aquaholic Superyacht', titleEs: 'Superyate Horizon 110 Pies Aquaholic' },
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-2.webp', titleEn: 'Flybridge Jacuzzi & Sky Bar', titleEs: 'Jacuzzi en Flybridge y Sky Bar' },
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-3.webp', titleEn: 'Aft Al Fresco Dining Deck', titleEs: 'Comedor Al Aire Libre en Popa' },
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-4.webp', titleEn: 'Main Salon & Piano Lounge', titleEs: 'Salón Principal de Lujo' },
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-5.webp', titleEn: 'Full-Beam Master Suite', titleEs: 'Suite Principal de Manga Completa' },
      { src: '/HORIZON/yate-acuaholic-horizon-110-cabo-san-lucas-6.webp', titleEn: 'Foredeck Sunbathing Lounge', titleEs: 'Asoleadero Panorámico en Proa' }
    ],
    descriptionEn: [
      'Aboard the 110ft Horizon superyacht Aquaholic, every charter feels like a private five-star resort at sea. Boasting five staterooms, a flybridge Jacuzzi, wet bar, and expansive aft dining terrace, Aquaholic is one of Los Cabos’ premier megayachts.',
      'Ideal for corporate events, wedding welcome parties, and family vacations, complete with five-star chef cuisine and unlimited premium open bar.'
    ],
    descriptionEs: [
      'A bordo del superyate Horizon de 110 pies Aquaholic, cada charter se vive como un resort privado de cinco estrellas en el mar. Con cinco camarotes, jacuzzi en el flybridge, bar húmedo y amplia terraza comedor en popa.',
      'Ideal para eventos corporativos, bodas y vacaciones familiares de lujo, con alta cocina de chef privado y barra libre premium ilimitada.'
    ],
    packages: [
      { id: '4h', nameEn: '4-Hour Half-Day Megayacht Charter', nameEs: 'Charter Megayate de Medio Día (4 Horas)', hours: 4, price: 7000, popular: true, noteEn: 'Up to 12 guests · Chef dining, open bar & Jacuzzi', noteEs: 'Hasta 12 pasajeros · Chef, barra libre y Jacuzzi' },
      { id: '6h', nameEn: '6-Hour Extended Coastline & Sunset Charter', nameEs: 'Charter Extendido de Costa y Atardecer (6 Horas)', hours: 6, price: 10200, noteEn: 'Up to 12 guests · Chileno Bay + Sunset at El Arco', noteEs: 'Hasta 12 pasajeros · Bahía Chileno + Atardecer en El Arco' },
      { id: '8h', nameEn: '8-Hour Full-Day Horizon 110ft Charter', nameEs: 'Charter de Día Completo (8 Horas)', hours: 8, price: 13400, noteEn: 'Up to 12 guests · Ultimate full-day luxury expedition', noteEs: 'Hasta 12 pasajeros · Expedición de lujo de día completo' }
    ],
    includedEn: [
      'Private 110ft Horizon Superyacht with Full White-Glove Crew',
      'Private chef multi-course menu & gourmet hors d\'oeuvres',
      'Unlimited top-shelf open bar',
      'Flybridge Jacuzzi, wet bar & 5 luxury staterooms',
      'Kayaks, paddleboards, snorkel gear & floating island',
      'Towels, WiFi, state-of-the-art sound system & fuel'
    ],
    includedEs: [
      'Superyate privado Horizon de 110 pies con tripulación de guante blanco',
      'Menú de varios tiempos por chef privado y canapés gourmet',
      'Barra libre premium ilimitada',
      'Jacuzzi en flybridge, bar y 5 camarotes de lujo',
      'Kayaks, paddleboards, equipo de snorkel e isla flotante',
      'Toallas, WiFi, sistema de sonido de última generación y combustible'
    ]
  },

  'capella': {
    slug: 'capella',
    name: '116ft Azimut Grande Capella',
    subtitleEn: 'Flagship Tri-Deck Superyacht · Dual Jacuzzis, Private Chef & White-Glove Crew',
    subtitleEs: 'Superyate Insignia Azimut Grande de 116 Pies · Jacuzzi, Chef Privado y Tripulación VIP',
    badgeEn: '116 FT AZIMUT GRANDE · CABO SAN LUCAS',
    badgeEs: 'AZIMUT GRANDE DE 116 PIES · CABO SAN LUCAS',
    length: '116 Feet',
    builder: 'Azimut Benetti Group (Italy)',
    year: '2022 Refit',
    maxGuests: 35,
    includedGuests: 12,
    extraGuestPrice: 250,
    extraHourPrice: 2100,
    cabins: '5 En-Suite Staterooms',
    bathrooms: '6 Marble Bathrooms',
    crew: 'Captain, Executive Chef, Chief Stewardess & 4 Crew',
    startingPrice: 7800,
    startingLabelEn: '4 Hours · Up to 12 Guests',
    startingLabelEs: '4 Horas · Hasta 12 Pasajeros',
    coverImage: '/yachts/capella-arch.jpg',
    gallery: [
      { src: '/yachts/capella-arch.jpg', titleEn: '116ft Capella Superyacht at El Arco', titleEs: 'Superyate Capella de 116 pies en El Arco' },
      { src: '/yachts/capella-aerial-overview.jpg', titleEn: 'Aerial View of 116ft Azimut Grande Capella', titleEs: 'Vista Aérea del Azimut Grande 116 Capella' },
      { src: '/yachts/capella-flybridge-jacuzzi.jpg', titleEn: 'Flybridge Jacuzzi & Sun Deck', titleEs: 'Jacuzzi en el Flybridge y Asoleadero' },
      { src: '/yachts/capella-bow-lounge-terrace.jpg', titleEn: 'Bow Lounge Terrace & Sunpads', titleEs: 'Terraza Lounge en Proa' },
      { src: '/yachts/capella-aft-deck-dining.jpg', titleEn: 'Aft Deck Al Fresco Dining', titleEs: 'Comedor Al Fresco en Popa' },
      { src: '/yachts/capella-main-salon.jpg', titleEn: 'Main Salon & Formal Dining Room', titleEs: 'Salón Principal y Comedor Formal' },
      { src: '/yachts/capella-master-stateroom.jpg', titleEn: 'Master Stateroom Suite', titleEs: 'Camarote Principal Master Suite' },
      { src: '/yachts/capella-master-marble-bath.jpg', titleEn: 'En-Suite Italian Marble Bathroom', titleEs: 'Baño en Mármol Italiano' }
    ],
    descriptionEn: [
      'Commanding the waters of Cabo San Lucas, the 116ft Azimut Grande Capella is an icon of Italian superyacht engineering. With five marble-appointed staterooms, a panoramic sky lounge with Jacuzzi, and an expansive bow terrace, Capella sets the gold standard for private yacht charters in Mexico.',
      'Your charter includes an executive private chef, premium open bar, wave runners / water toys, and white-glove crew service.'
    ],
    descriptionEs: [
      'Dominando las aguas de Cabo San Lucas, el Azimut Grande de 116 pies Capella es un ícono de la ingeniería italiana de superyates. Con cinco camarotes revestidos en mármol, sky lounge panorámico con jacuzzi y terraza en proa, marca el estándar de oro en charters privados en México.',
      'Tu charter incluye chef ejecutivo privado, barra libre premium, juguetes acuáticos y servicio de guante blanco.'
    ],
    packages: [
      { id: '4h', nameEn: '4-Hour Half-Day Superyacht Charter', nameEs: 'Charter de Medio Día (4 Horas)', hours: 4, price: 7800, popular: true, noteEn: 'Up to 12 guests · Executive chef, open bar & Jacuzzi', noteEs: 'Hasta 12 pasajeros · Chef ejecutivo, barra libre y Jacuzzi' },
      { id: '6h', nameEn: '6-Hour Extended Coastline & Sunset Charter', nameEs: 'Charter Extendido de Costa y Atardecer (6 Horas)', hours: 6, price: 11400, noteEn: 'Up to 12 guests · Chileno Bay & Sunset at Land\'s End', noteEs: 'Hasta 12 pasajeros · Bahía Chileno y Atardecer en El Arco' },
      { id: '8h', nameEn: '8-Hour Full-Day Flagship Charter', nameEs: 'Charter Insignia de Día Completo (8 Horas)', hours: 8, price: 15000, noteEn: 'Up to 12 guests · Full-day luxury voyage in Los Cabos', noteEs: 'Hasta 12 pasajeros · Día completo de lujo en Los Cabos' }
    ],
    includedEn: [
      'Private 116ft Azimut Grande Superyacht with 7-person crew',
      'Executive Chef gourmet dining & custom tasting menu',
      'Unlimited top-shelf open bar',
      'Flybridge Jacuzzi, bow lounge terrace & 5 staterooms',
      'Paddleboards, kayaks, snorkel gear & floating island',
      'Towels, Starlink WiFi, premium sound system & fuel'
    ],
    includedEs: [
      'Superyate privado Azimut Grande de 116 pies con 7 tripulantes',
      'Gastronomía gourmet por Chef Ejecutivo y menú personalizado',
      'Barra libre top-shelf ilimitada',
      'Jacuzzi en flybridge, terraza en proa y 5 camarotes',
      'Paddleboards, kayaks, equipo de snorkel e isla flotante',
      'Toallas, WiFi Starlink, sonido premium y combustible'
    ]
  },

  'sovereign': {
    slug: 'sovereign',
    name: '130ft Westport Sovereign',
    subtitleEn: 'Tri-Deck Megayacht · Up to 40 Guests, Sky Lounge Jacuzzi & Executive Chef',
    subtitleEs: 'Megayate Tri-Deck de 130 Pies · Hasta 40 Pasajeros, Jacuzzi y Chef Ejecutivo',
    badgeEn: '130 FT TRI-DECK MEGAYACHT · CABO SAN LUCAS',
    badgeEs: 'MEGAYATE TRI-DECK DE 130 PIES · CABO SAN LUCAS',
    length: '130 Feet (Tri-Deck)',
    builder: 'Westport Yachts',
    year: '2022 Refit',
    maxGuests: 40,
    includedGuests: 12,
    extraGuestPrice: 275,
    extraHourPrice: 2600,
    cabins: '5 Palatial Staterooms',
    bathrooms: '7 Bathrooms',
    crew: 'Captain, Executive Chef, Bartenders, Stewardesses & Deck Crew',
    startingPrice: 10500,
    startingLabelEn: '4 Hours · Up to 12 Guests',
    startingLabelEs: '4 Horas · Hasta 12 Pasajeros',
    coverImage: '/yachts/sovereign/sovereign-1.jpg',
    gallery: [
      { src: '/yachts/sovereign/sovereign-1.jpg', titleEn: '130ft Tri-Deck Megayacht Sovereign', titleEs: 'Megayate Tri-Deck de 130 Pies Sovereign' },
      { src: '/yachts/sovereign/sovereign-2.jpg', titleEn: 'Expansive Tri-Deck Profile at Anchor', titleEs: 'Perfil de Tres Cubiertas Anclado en la Bahía' },
      { src: '/yachts/sovereign/sovereign-4.jpg', titleEn: 'Sun Deck Jacuzzi & Sky Lounge', titleEs: 'Jacuzzi en Cubierta Superior y Sky Lounge' },
      { src: '/yachts/sovereign/sovereign-6.jpg', titleEn: 'Formal Al Fresco Dining on Bridge Deck', titleEs: 'Comedor Al Aire Libre en Cubierta Superior' },
      { src: '/yachts/sovereign/sovereign-9.jpg', titleEn: 'Grand Main Salon & Lounge', titleEs: 'Gran Salón Principal' },
      { src: '/yachts/sovereign/sovereign-12.jpg', titleEn: 'On-Deck Master Suite', titleEs: 'Master Suite en Cubierta Principal' }
    ],
    descriptionEn: [
      'At 130 feet across three expansive decks, the Westport Megayacht Sovereign is the pinnacle of private yachting in Los Cabos. Accommodating up to 40 day guests in palatial comfort, Sovereign features a sky lounge, sun deck Jacuzzi, formal dining room, and five world-class staterooms.',
      'Tailored for high-profile gatherings, weddings, corporate retreats, and ultra-VIP family charters with an executive chef and full superyacht crew.'
    ],
    descriptionEs: [
      'Con 130 pies distribuidos en tres imponentes cubiertas, el Megayate Westport Sovereign es la cúspide de la navegación privada en Los Cabos. Con capacidad para hasta 40 invitados de día, cuenta con sky lounge, jacuzzi en terraza superior, comedor formal y cinco camarotes palaciegos.',
      'Diseñado para eventos de alto perfil, bodas, retiros corporativos y charters familiares ultra-VIP con chef ejecutivo y tripulación completa de superyate.'
    ],
    packages: [
      { id: '4h', nameEn: '4-Hour Half-Day Megayacht Charter', nameEs: 'Charter Megayate de Medio Día (4 Horas)', hours: 4, price: 10500, popular: true, noteEn: 'Up to 12 guests · Tri-deck megayacht, chef & open bar', noteEs: 'Hasta 12 pasajeros · Megayate de 3 pisos, chef y barra libre' },
      { id: '6h', nameEn: '6-Hour Extended Coastline & Sunset Charter', nameEs: 'Charter Extendido de Costa y Atardecer (6 Horas)', hours: 6, price: 15200, noteEn: 'Up to 12 guests · Chileno Bay & golden hour at El Arco', noteEs: 'Hasta 12 pasajeros · Bahía Chileno y atardecer en El Arco' },
      { id: '8h', nameEn: '8-Hour Full-Day 130ft Sovereign Charter', nameEs: 'Charter de Día Completo 130ft Sovereign (8 Horas)', hours: 8, price: 19900, noteEn: 'Up to 12 guests · Complete ultra-VIP Sea of Cortez voyage', noteEs: 'Hasta 12 pasajeros · Travesía ultra-VIP de día completo' }
    ],
    includedEn: [
      'Private 130ft Tri-Deck Westport Megayacht with full crew',
      'Bespoke multi-course culinary experience by Executive Chef',
      'Unlimited luxury open bar & sommelier selections',
      'Sun deck Jacuzzi, sky lounge, formal dining & 5 staterooms',
      'Full fleet of water toys, paddleboards, kayaks & snorkel gear',
      'Towels, Starlink WiFi, state-of-the-art AV system & fuel'
    ],
    includedEs: [
      'Megayate privado Westport de 130 pies y 3 cubiertas con tripulación completa',
      'Experiencia culinaria de varios tiempos por Chef Ejecutivo',
      'Barra libre de lujo ilimitada y selección de vinos',
      'Jacuzzi en terraza superior, sky lounge, comedor formal y 5 camarotes',
      'Flota completa de juguetes acuáticos, kayaks, paddleboards y snorkel',
      'Toallas, WiFi Starlink, sistema audiovisual y combustible'
    ]
  }
};

export const YACHT_ORDER = [
  'baja-therapy',
  'la-dolce-vita',
  'papillon-9',
  'contessa',
  'neoprene',
  'aquaholic',
  'capella',
  'sovereign'
];

const GROUND_TRANSPORT_OPTIONS = [
  { id: 'none', nameEn: 'No Ground Transfer (Meet at Cabo San Lucas Marina)', nameEs: 'Sin Transporte Terrestre (Llegada directa a Marina CSL)', price: 0 },
  { id: 'suv-csl', nameEn: 'Round-Trip Private Luxury SUV · Cabo San Lucas / Corridor (1–6 pax)', nameEs: 'SUV de Lujo Privada Redonda · Cabo San Lucas / Corredor (1–6 pax)', price: 170 },
  { id: 'suv-sjd', nameEn: 'Round-Trip Private Luxury SUV · San José del Cabo / Puerto Los Cabos (1–6 pax)', nameEs: 'SUV de Lujo Privada Redonda · San José del Cabo / Puerto Los Cabos (1–6 pax)', price: 210 },
  { id: 'van-csl', nameEn: 'Round-Trip Private Sprinter / Van · Cabo San Lucas / Corridor (7–14 pax)', nameEs: 'Van / Sprinter Privada Redonda · Cabo San Lucas / Corredor (7–14 pax)', price: 240 },
  { id: 'van-sjd', nameEn: 'Round-Trip Private Sprinter / Van · San José del Cabo / Diamante (7–14 pax)', nameEs: 'Van / Sprinter Privada Redonda · San José del Cabo / Diamante (7–14 pax)', price: 290 }
];

export function YachtCharterPage({ lang = 'en', yachtSlug }) {
  const params = useParams();
  const resolvedSlug = yachtSlug || params.slug || 'capella';
  const yacht = YACHTS_CATALOG[resolvedSlug] || YACHTS_CATALOG['capella'];
  const isEs = lang === 'es';

  const [selectedPkgId, setSelectedPkgId] = useState(yacht.packages[0]?.id || '');
  const [guestCount, setGuestCount] = useState(yacht.includedGuests);
  const [extraHours, setExtraHours] = useState(0);
  const [transportId, setTransportId] = useState('none');
  const [hotelName, setHotelName] = useState('');
  const [charterDate, setCharterDate] = useState('');
  const [departureTime, setDepartureTime] = useState('10:00 AM');

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientArrivalDate, setClientArrivalDate] = useState('');
  const [clientDepartureDate, setClientDepartureDate] = useState('');
  const [reservationNumber, setReservationNumber] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('specs');
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showFullGuide, setShowFullGuide] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    const defaultPkg = yacht.packages.find(p => p.popular) || yacht.packages[0];
    setSelectedPkgId(defaultPkg ? defaultPkg.id : '');
    setGuestCount(yacht.includedGuests);
    setExtraHours(0);
    setLightboxIndex(null);
    window.scrollTo(0, 0);
  }, [resolvedSlug, yacht]);

  const selectedPkg = useMemo(() => {
    return yacht.packages.find(p => p.id === selectedPkgId) || yacht.packages[0];
  }, [yacht, selectedPkgId]);

  const selectedTransport = useMemo(() => {
    return GROUND_TRANSPORT_OPTIONS.find(t => t.id === transportId) || GROUND_TRANSPORT_OPTIONS[0];
  }, [transportId]);

  const extraGuestsCount = Math.max(0, guestCount - yacht.includedGuests);
  const extraGuestsTotal = extraGuestsCount * (yacht.extraGuestPrice || 0);
  const extraHoursTotal = extraHours * (yacht.extraHourPrice || 0);
  const transportTotal = selectedTransport.price || 0;
  const totalEstimated = (selectedPkg?.price || 0) + extraGuestsTotal + extraHoursTotal + transportTotal;

  const similarYachts = useMemo(() => {
    return YACHT_ORDER.filter(slug => slug !== yacht.slug).map(slug => YACHTS_CATALOG[slug]);
  }, [yacht.slug]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone) return;
    setIsSubmitting(true);

    const pkgName = isEs ? selectedPkg.nameEs : selectedPkg.nameEn;
    const transportName = isEs ? selectedTransport.nameEs : selectedTransport.nameEn;

    const assignedNum = await getNextReservationNumber({
      clientName,
      service: `Yacht Charter: ${yacht.name}`,
    });
    setReservationNumber(assignedNum);

    try {
      await addDoc(collection(db, 'yacht_inquiries'), {
        reservationNumber: assignedNum,
        site: 'BALLARD TOURS (www.ballardtours.com)',
        yachtSlug: yacht.slug,
        yachtName: yacht.name,
        packageSelected: pkgName,
        basePrice: selectedPkg.price,
        guestCount,
        extraGuestsCount,
        extraGuestsTotal,
        extraHours,
        extraHoursTotal,
        groundTransport: transportName,
        groundTransportPrice: transportTotal,
        hotelName: hotelName || 'N/A',
        totalEstimated,
        charterDate: charterDate || 'Flexible',
        clientArrivalDate: clientArrivalDate || 'No especificada',
        clientDepartureDate: clientDepartureDate || 'No especificada',
        departureTime,
        clientName,
        clientEmail,
        clientPhone,
        specialRequests: specialRequests || 'None',
        lang,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn('Firestore save warning:', err);
    }

    const htmlSummary = `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #0f172a; color: #ffffff; padding: 24px;">
          <span style="display: inline-block; background-color: #fbbf24; color: #0f172a; padding: 5px 14px; border-radius: 20px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">🌐 RESERVA PÁGINA: BALLARD TOURS</span>
          <p style="margin: 0; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #fbbf24;">Reserva #${assignedNum} · Private Yacht Charter</p>
          <h1 style="margin: 8px 0 0; font-size: 24px;">${yacht.name}</h1>
        </div>
        <div style="padding: 24px; background: #ffffff; color: #1e293b;">
          <div style="background: #fef9c3; border: 1px solid #fde047; padding: 12px 16px; border-radius: 10px; margin-bottom: 16px;">
            <p style="margin: 0; font-size: 13px; color: #854d0e;"><strong>Página de Origen:</strong> BALLARD TOURS (www.ballardtours.com)<br/>
            <strong>N° de Reserva:</strong> #${assignedNum}</p>
          </div>
          <h3 style="margin-top: 0; color: #1e3a8a;">Datos del Cliente</h3>
          <p><strong>Nombre:</strong> ${clientName}<br/>
          <strong>Email:</strong> ${clientEmail}<br/>
          <strong>Teléfono / WhatsApp:</strong> ${clientPhone}<br/>
          <strong>🛬 Fecha de Llegada del Cliente:</strong> ${clientArrivalDate || 'No especificada'}<br/>
          <strong>🛫 Fecha de Salida del Cliente:</strong> ${clientDepartureDate || 'No especificada'}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
          <h3 style="color: #1e3a8a;">Detalles del Yate / Paseo</h3>
          <p><strong>Yate:</strong> ${yacht.name} (${yacht.length})<br/>
          <strong>Paquete Seleccionado:</strong> ${pkgName} ($${selectedPkg.price.toLocaleString()} USD)<br/>
          <strong>📅 Fecha del Paseo (Charter):</strong> ${charterDate || 'Por confirmar'} a las ${departureTime}<br/>
          <strong>Total de Pasajeros:</strong> ${guestCount} (${extraGuestsCount > 0 ? `+${extraGuestsCount} extra = $${extraGuestsTotal.toLocaleString()} USD` : 'Incluidos en tarifa base'})<br/>
          <strong>Horas Extra:</strong> ${extraHours > 0 ? `+${extraHours} hr ($${extraHoursTotal.toLocaleString()} USD)` : 'Ninguna'}<br/>
          <strong>Transporte Terrestre:</strong> ${transportName} (${transportTotal > 0 ? `$${transportTotal} USD` : 'Incluido / Llegada propia'})<br/>
          <strong>Hotel / Resort Pick-Up:</strong> ${hotelName || 'N/A'}</p>
          <div style="background: #f8fafc; padding: 16px; border-radius: 12px; margin-top: 16px;">
            <p style="margin: 0; font-size: 18px; font-weight: bold; color: #0f172a;">Total Estimado: $${totalEstimated.toLocaleString()} USD</p>
          </div>
          ${specialRequests ? `<p style="margin-top: 16px;"><strong>Solicitudes Especiales / Notas:</strong><br/>${specialRequests}</p>` : ''}
        </div>
      </div>
    `;

    try {
      await sendEmail({
        to: 'reservationballard@gmail.com',
        subject: `🛥️ [BALLARD TOURS] RESERVA #${assignedNum} | Yate ${yacht.name} - ${clientName}`,
        html: htmlSummary
      });
      await sendEmail({
        to: clientEmail,
        subject: isEs
          ? `[BALLARD TOURS] Reserva #${assignedNum} - Yate ${yacht.name}`
          : `[BALLARD TOURS] Reservation #${assignedNum} - Yacht ${yacht.name}`,
        html: htmlSummary
      });
    } catch (emailErr) {
      console.warn('Email notification warning:', emailErr);
    }

    setIsSubmitting(false);
    setSubmitSuccess(true);
  };

  const whatsappMessage = encodeURIComponent(
    isEs
      ? `Hola Ballard Tours! Me interesa reservar el yate *${yacht.name}*.\n• Paquete: ${selectedPkg.nameEs} ($${selectedPkg.price.toLocaleString()} USD)\n• Fecha: ${charterDate || 'Por confirmar'} (${departureTime})\n• Pasajeros: ${guestCount}\n• Transporte terrestre: ${selectedTransport.nameEs}\n• Total estimado: $${totalEstimated.toLocaleString()} USD`
      : `Hello Ballard Tours! I would like to inquire about chartering *${yacht.name}*.\n• Package: ${selectedPkg.nameEn} ($${selectedPkg.price.toLocaleString()} USD)\n• Date: ${charterDate || 'Flexible'} (${departureTime})\n• Guests: ${guestCount}\n• Ground Transfer: ${selectedTransport.nameEn}\n• Total Estimate: $${totalEstimated.toLocaleString()} USD`
  );

  const canonicalUrl = `https://www.ballardtours.com/yachts/${yacht.slug}`;
  const includedList = isEs ? yacht.includedEs : yacht.includedEn;
  const visibleAmenities = showAllAmenities ? includedList : includedList.slice(0, 6);

  const popularPkg = yacht.packages.find(p => p.popular) || yacht.packages[0];
  const minPkg = yacht.packages[0];
  const hasChef = (yacht.crew + ' ' + yacht.includedEn.join(' ')).toLowerCase().includes('chef');
  const hasOpenBar = yacht.includedEn.join(' ').toLowerCase().includes('open bar');

  const metaTitle = isEs
    ? `Renta ${yacht.name} en Los Cabos | Ballard Tours`
    : `${yacht.name} Yacht Charter Cabo | Ballard Tours`;

  const metaDescription = isEs
    ? `Renta el ${yacht.name} en Cabo San Lucas desde $${yacht.startingPrice.toLocaleString()} USD (${yacht.maxGuests} pax). ${hasChef ? 'Chef privado, barra libre y snorkel.' : 'Capitán, tripulación, bebidas y snorkel.'} ¡Reserva hoy!`
    : `Charter ${yacht.name} in Cabo San Lucas from $${yacht.startingPrice.toLocaleString()} USD (up to ${yacht.maxGuests} guests). ${hasChef ? 'Private chef, open bar & water toys.' : 'Captain, crew, drinks & snorkel gear.'} Book now!`;

  const ogImageUrl = `https://www.ballardtours.com${encodeURI(yacht.coverImage)}`;

  const yachtFaqs = isEs
    ? [
        {
          q: `¿Qué incluye exactamente el precio del charter privado en ${yacht.name}?`,
          a: `Todas las tarifas de ${yacht.name} incluyen uso exclusivo de la embarcación (${yacht.length}) por las horas seleccionadas, ${yacht.crew.toLowerCase()}, ${includedList.slice(0, 4).join(', ')} y combustible incluido saliendo de Marina Cabo San Lucas.`
        },
        {
          q: `¿Cuál es la mejor duración para un tour en ${yacht.name} en Cabo San Lucas?`,
          a: `Ofrecemos opciones desde ${minPkg?.hours || 3} horas ($${minPkg?.price.toLocaleString()} USD) ideales para un paseo escénico al Arco y atardecer. Nuestra opción más recomendada es el paquete de ${popularPkg?.hours || 4} horas ($${popularPkg?.price.toLocaleString()} USD), con tiempo ideal para navegar por El Arco y fondear para hacer snorkel en Bahía Chileno o Bahía Santa María.`
        },
        {
          q: '¿Cómo llego a la Marina de Cabo San Lucas desde mi hotel o villa?',
          a: 'Puedes llegar directamente a nuestro muelle privado en la Marina de Cabo San Lucas, o agregar nuestro traslado terrestre privado redondo en SUV de lujo o Mercedes Sprinter desde cualquier hotel en Cabo San Lucas, Corredor Turístico o San José del Cabo directamente en el cotizador.'
        },
        {
          q: `¿Con cuánta anticipación debo reservar ${yacht.name} en Los Cabos?`,
          a: `Debido a la alta demanda en temporadas pico (invierno, Spring Break, verano y días festivos), recomendamos reservar ${yacht.name} con al menos 2 a 4 semanas de anticipación para asegurar tu fecha y horario preferido.`
        },
        {
          q: `¿Los niños son bienvenidos a bordo de ${yacht.name}?`,
          a: `Sí, nuestros charters privados en ${yacht.name} son 100% familiares. Contamos con chalecos salvavidas certificados de diferentes tallas (incluyendo tallas infantiles) y nuestra tripulación adapta el servicio para el disfrute seguro de los más pequeños.`
        },
        {
          q: '¿Puedo llevar bebidas especiales o algún alimento específico?',
          a: 'Sí. Si deseas traer una botella de vino de colección, champagne específico o algún pastel especial, puedes hacerlo sin costo adicional de descorche, o bien pedirle a nuestro Concierge que lo consiga por ti antes de zarpar.'
        },
        {
          q: '¿Qué sucede si hay mal clima o cierre de puerto el día de mi tour?',
          a: 'La seguridad de nuestros pasajeros es la prioridad absoluta. Si la Capitanía de Puerto de Cabo San Lucas determina cierre de puerto por condiciones climáticas adversas o marejada fuerte, reprogramamos tu charter en otra fecha disponible o gestionamos el reembolso según nuestras políticas de garantía climática.'
        },
        {
          q: `¿Se puede agregar tiempo extra si queremos quedarnos más horas en ${yacht.name}?`,
          a: `Sí. Puedes agregar horas adicionales (+$${yacht.extraHourPrice.toLocaleString()} USD/hr) directamente desde el cotizador al reservar o solicitándolo a tu capitán durante el viaje (sujeto a disponibilidad de la embarcación ese día).`
        },
        {
          q: '¿La propina para la tripulación está incluida en la tarifa?',
          a: 'Al igual que en la industria náutica internacional y los servicios de hospitalidad de lujo en Los Cabos, la propina para el capitán y la tripulación no está incluida en la tarifa base del charter y queda completamente a tu discreción (el estándar habitual oscila entre el 15% y el 20%).'
        }
      ]
    : [
        {
          q: `What is included in the private charter rate for ${yacht.name}?`,
          a: `Every ${yacht.name} charter includes exclusive use of the ${yacht.length} vessel for your selected duration, ${yacht.crew.toLowerCase()}, ${includedList.slice(0, 4).join(', ')}, and fuel departing from Cabo San Lucas Marina.`
        },
        {
          q: `What is the best charter duration aboard ${yacht.name} in Cabo San Lucas?`,
          a: `We offer charters starting at ${minPkg?.hours || 3} hours ($${minPkg?.price.toLocaleString()} USD) for scenic Arch and sunset cruises. Our most popular option is the ${popularPkg?.hours || 4}-hour charter ($${popularPkg?.price.toLocaleString()} USD), giving you ample time to cruise past El Arco and anchor for snorkeling at Chileno or Santa Maria Bay.`
        },
        {
          q: 'How do I get to the Cabo San Lucas Marina from my resort or villa?',
          a: 'You may meet our crew directly at Cabo San Lucas Marina, or seamlessly add private round-trip Luxury SUV or Mercedes Sprinter transportation from any hotel or villa in Cabo San Lucas, the Tourist Corridor, or San Jose del Cabo right in the booking calculator.'
        },
        {
          q: `How far in advance should I book ${yacht.name} in Los Cabos?`,
          a: `Because Los Cabos sees high demand during peak seasons (winter whale watching, Spring Break, summer, and holidays), we recommend reserving ${yacht.name} 2 to 4 weeks in advance to guarantee your preferred date and departure time.`
        },
        {
          q: `Are children welcome aboard ${yacht.name}?`,
          a: `Yes, all private charters aboard ${yacht.name} are 100% family-friendly. We carry certified life vests in multiple sizes (including kids' sizes) and our crew gladly tailors the onboard experience for younger guests.`
        },
        {
          q: 'Can I bring special bottles, champagne, or custom food aboard?',
          a: 'Yes. You are welcome to bring a vintage bottle of wine, specific champagne, or a celebration cake with no corkage fee—or ask our Concierge to source it for you prior to departure.'
        },
        {
          q: 'What happens if there is bad weather or a port closure on my charter date?',
          a: 'Guest safety is always our top priority. If the Cabo San Lucas Port Captain closes the harbor due to unsafe weather or rough seas, we will immediately reschedule your charter or process a refund under our weather guarantee policy.'
        },
        {
          q: `Can we add extra hours during our charter on ${yacht.name}?`,
          a: `Yes. You can add extra hours (+$${yacht.extraHourPrice.toLocaleString()} USD/hr) directly in the instant calculator when booking or request an extension with your captain on the water, subject to vessel availability.`
        },
        {
          q: 'Is crew gratuity included in the charter rate?',
          a: 'Consistent with international yachting standards in Los Cabos, crew gratuity for your captain and staff is not included in the base charter rate and is left to your discretion (typically 15%–20% for five-star service).'
        }
      ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Product', 'TouristTrip'],
        name: yacht.name,
        description: metaDescription,
        image: yacht.gallery.slice(0, 5).map(g => `https://www.ballardtours.com${encodeURI(g.src)}`),
        url: canonicalUrl,
        brand: {
          '@type': 'Brand',
          name: 'Ballard Tours'
        },
        touristType: ['Luxury Travelers', 'Private Groups', 'Families', 'Couples'],
        itinerary: {
          '@type': 'ItemList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Marina Cabo San Lucas' },
            { '@type': 'ListItem', position: 2, name: 'El Arco de Cabo San Lucas (Land\'s End)' },
            { '@type': 'ListItem', position: 3, name: 'Lover\'s Beach & Pelican Rock' },
            { '@type': 'ListItem', position: 4, name: 'Santa Maria Bay & Chileno Bay' }
          ]
        },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'USD',
          lowPrice: yacht.startingPrice,
          highPrice: yacht.packages[yacht.packages.length - 1]?.price || yacht.startingPrice,
          offerCount: yacht.packages.length,
          availability: 'https://schema.org/InStock',
          url: canonicalUrl
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '128',
          bestRating: '5',
          worstRating: '1'
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: yachtFaqs.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="Ballard Tours Los Cabos" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={ogImageUrl} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      {/* SUBTLE FLEET BAR */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400 shrink-0 mr-2">
            {isEs ? 'Flota Privada:' : 'Charter Fleet:'}
          </span>
          {YACHT_ORDER.map(slug => {
            const item = YACHTS_CATALOG[slug];
            const active = slug === yacht.slug;
            return (
              <Link
                key={slug}
                to={`/yachts/${slug}`}
                className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* EDITORIAL TOP HEADER + PHOTO MOSAIC (NORTHROP & JOHNSON + SAILO STYLE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-slate-400 mb-4">
          <Link to="/" className="hover:text-slate-800 transition-colors">Ballard Tours</Link>
          <span>/</span>
          <Link to="/yachts" className="hover:text-slate-800 transition-colors">{isEs ? 'Yates en Charter' : 'Yachts for Charter'}</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">{yacht.name}</span>
        </nav>

        {/* Title & Key Metadata */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b45309] mb-1">
              {isEs ? 'Cabo San Lucas, México · Charter Privado' : 'Cabo San Lucas, Mexico · Yacht for Charter'}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-slate-900 leading-[1.05]">
              {yacht.name}
            </h1>
            <p className="mt-2 text-slate-500 text-sm sm:text-base max-w-2xl">
              {isEs ? yacht.subtitleEs : yacht.subtitleEn}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-left md:text-right">
              <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400 block">
                {isEs ? 'Tarifa Desde' : 'Rates From'}
              </span>
              <span className="font-serif text-3xl font-semibold text-slate-900">
                ${yacht.startingPrice.toLocaleString()} <span className="text-sm font-sans font-normal text-slate-500">USD</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => { setSubmitSuccess(false); setIsModalOpen(true); }}
              className="px-5 py-3 bg-[#0f223d] hover:bg-[#19355c] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-md transition-colors shadow-sm"
            >
              {isEs ? 'Contactar Concierge' : 'Contact a Broker'}
            </button>
          </div>
        </div>

        {/* Photo Mosaic Grid */}
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-2.5 rounded-xl overflow-hidden">
          <div
            onClick={() => setLightboxIndex(0)}
            className="md:col-span-8 relative aspect-[16/10] md:aspect-auto md:h-[480px] cursor-pointer overflow-hidden bg-slate-100 group"
          >
            <img
              src={yacht.gallery[0]?.src || yacht.coverImage}
              alt={yacht.name}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
            />
          </div>
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-2.5 md:h-[480px]">
            {(yacht.gallery.slice(1, 3).length > 0 ? yacht.gallery.slice(1, 3) : [yacht.gallery[0]]).map((img, i) => (
              <div
                key={i}
                onClick={() => setLightboxIndex(i + 1)}
                className="relative aspect-[4/3] md:aspect-auto md:h-full cursor-pointer overflow-hidden bg-slate-100 group"
              >
                <img
                  src={img.src}
                  alt={isEs ? img.titleEs : img.titleEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 bg-white/95 hover:bg-white text-slate-900 text-xs font-semibold rounded-lg shadow-md border border-slate-200 transition"
          >
            <Images className="w-4 h-4" />
            {isEs ? `Ver las ${yacht.gallery.length} fotos` : `Show all ${yacht.gallery.length} photos`}
          </button>
        </div>

        {/* Quick Specs Strip (Sailo + N&J Inspired) */}
        <div className="mt-6 py-5 border-y border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-6">
          <div className="flex items-center gap-3">
            <Ruler className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">{isEs ? 'Eslora' : 'Length'}</span>
              <span className="text-sm font-semibold text-slate-900">{yacht.length}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">{isEs ? 'Invitados' : 'Guests'}</span>
              <span className="text-sm font-semibold text-slate-900">{isEs ? `Hasta ${yacht.maxGuests}` : `Up to ${yacht.maxGuests}`}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BedDouble className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">{isEs ? 'Camarotes' : 'Cabins'}</span>
              <span className="text-sm font-semibold text-slate-900">{yacht.cabins}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Bath className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">{isEs ? 'Baños' : 'Bathrooms'}</span>
              <span className="text-sm font-semibold text-slate-900">{yacht.bathrooms}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Anchor className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">{isEs ? 'Tripulación' : 'Captained'}</span>
              <span className="text-sm font-semibold text-slate-900">{isEs ? 'Incluida' : 'Included'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION ANCHOR NAVIGATION */}
      <div className="sticky top-20 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto no-scrollbar text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          <a href="#overview" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Resumen' : 'Overview'}</a>
          <a href="#rates" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Tarifas' : 'Charter Rates'}</a>
          <a href="#specs" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Detalles' : 'Specifications'}</a>
          <a href="#amenities" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Amenidades' : 'Amenities'}</a>
          <a href="#reviews" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Reseñas' : 'Reviews'}</a>
          <a href="#location" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Ubicación' : 'Location'}</a>
          <a href="#experience-guide" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">{isEs ? 'Guía a Bordo' : 'Guide'}</a>
          <a href="#faqs" className="py-3.5 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 whitespace-nowrap transition">FAQs</a>
        </div>
      </div>

      {/* MAIN 2-COLUMN EDITORIAL LAYOUT + STICKY BOOKING CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-12">
          {/* OVERVIEW & HIGHLIGHTS */}
          <div id="overview" className="scroll-mt-36 space-y-6">
            <div className="w-10 h-1 bg-[#c2410c]" />
            <div className="space-y-4">
              {(isEs ? yacht.descriptionEs : yacht.descriptionEn).map((p, i) => (
                <p key={i} className="text-slate-600 leading-relaxed text-[15px] sm:text-base">
                  {p}
                </p>
              ))}
            </div>

            <div className="pt-4">
              <h2 className="font-serif text-3xl font-semibold text-slate-900 mb-4">
                {isEs ? 'Aspectos Destacados' : 'Highlights'}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-slate-700">
                {includedList.slice(0, 6).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[#c2410c] font-bold mt-0.5">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* CHARTER RATES / PACKAGES */}
          <div id="rates" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-5">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-slate-900">
                {isEs ? 'Tarifas de Charter Privado' : 'Charter Rates'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {isEs
                  ? 'Selecciona la duración deseada para actualizar tu cotización en tiempo real.'
                  : 'Select your preferred charter duration to update your instant estimate.'}
              </p>
            </div>
            <div className="space-y-3">
              {yacht.packages.map(pkg => {
                const isSelected = pkg.id === selectedPkg?.id;
                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`cursor-pointer rounded-xl p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected
                        ? 'border-[#0f223d] bg-slate-50/90 ring-1 ring-[#0f223d]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-base text-slate-900">
                          {isEs ? pkg.nameEs : pkg.nameEn}
                        </span>
                        {pkg.popular && (
                          <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#0f223d] text-white rounded">
                            {isEs ? 'Recomendado' : 'Most Popular'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        {isEs ? pkg.noteEs : pkg.noteEn}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <span className="font-serif text-2xl font-semibold text-slate-900">
                        ${pkg.price.toLocaleString()} <span className="text-xs font-sans font-normal text-slate-500">USD</span>
                      </span>
                      <span className="block text-xs text-slate-400">
                        {pkg.hours} {isEs ? 'Horas · Privado' : 'Hours · Private'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CHARTER DETAILS ACCORDION (NORTHROP & JOHNSON STYLE) */}
          <div id="specs" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-4">
            <h2 className="font-serif text-3xl font-semibold text-slate-900">
              {isEs ? 'Detalles y Especificaciones' : 'Charter Details'}
            </h2>

            {/* Specifications */}
            <div className="border-b border-slate-200">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'specs' ? '' : 'specs')}
                className="w-full py-4 flex items-center justify-between text-left"
              >
                <span className="text-sm font-semibold text-slate-900">{isEs ? 'Especificaciones Técnicas' : 'Specifications'}</span>
                {openAccordion === 'specs' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>
              {openAccordion === 'specs' && (
                <div className="pb-6 grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 text-sm">
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Constructor' : 'Builder'}</span>
                    <span className="font-medium text-slate-900">{yacht.builder}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Año / Refit' : 'Build / Refit'}</span>
                    <span className="font-medium text-slate-900">{yacht.year}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Eslora' : 'Length'}</span>
                    <span className="font-medium text-slate-900">{yacht.length}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Invitados Incluidos' : 'Guests Included'}</span>
                    <span className="font-medium text-slate-900">{yacht.includedGuests} ({isEs ? 'Máx' : 'Max'} {yacht.maxGuests})</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Invitado Adicional' : 'Extra Guest'}</span>
                    <span className="font-medium text-slate-900">
                      {yacht.extraGuestPrice > 0 ? `+$${yacht.extraGuestPrice} USD` : (isEs ? 'Incluido' : 'Included')}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isEs ? 'Hora Adicional' : 'Extra Hour'}</span>
                    <span className="font-medium text-slate-900">+${yacht.extraHourPrice.toLocaleString()} USD / hr</span>
                  </div>
                </div>
              )}
            </div>

            {/* Accommodations */}
            <div className="border-b border-slate-200">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'accommodations' ? '' : 'accommodations')}
                className="w-full py-4 flex items-center justify-between text-left"
              >
                <span className="text-sm font-semibold text-slate-900">{isEs ? 'Acomodaciones y Espacios' : 'Accommodations'}</span>
                {openAccordion === 'accommodations' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>
              {openAccordion === 'accommodations' && (
                <div className="pb-6 text-sm text-slate-600 space-y-2">
                  <p>
                    <strong className="text-slate-900">{isEs ? 'Camarotes:' : 'Cabins:'}</strong> {yacht.cabins} ·{' '}
                    <strong className="text-slate-900">{isEs ? 'Baños:' : 'Bathrooms:'}</strong> {yacht.bathrooms}
                  </p>
                  <p>
                    {isEs
                      ? `Capacidad máxima para ${yacht.maxGuests} invitados en navegación diurna privada por la bahía de Cabo San Lucas, El Arco y las calas de Santa María y Chileno.`
                      : `Accommodates up to ${yacht.maxGuests} day guests in complete privacy along Cabo San Lucas Bay, Land's End, Santa Maria, and Chileno Cove.`}
                  </p>
                </div>
              )}
            </div>

            {/* Crew */}
            <div className="border-b border-slate-200">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'crew' ? '' : 'crew')}
                className="w-full py-4 flex items-center justify-between text-left"
              >
                <span className="text-sm font-semibold text-slate-900">{isEs ? 'Tripulación y Servicio' : 'Crew & Hospitality'}</span>
                {openAccordion === 'crew' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>
              {openAccordion === 'crew' && (
                <div className="pb-6 text-sm text-slate-600 space-y-2">
                  <p className="font-medium text-slate-900">{yacht.crew}</p>
                  <p>
                    {isEs
                      ? 'Tripulación certificada, bilingüe y con amplia experiencia en hospitalidad de lujo en Los Cabos. Servicio discreto, seguro y personalizado.'
                      : 'Licensed, bilingual superyacht crew dedicated to discreet, five-star hospitality throughout your voyage in Los Cabos.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* AMENITIES & INCLUDED (SAILO CLEAN GRID) */}
          <div id="amenities" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-slate-900">
              {isEs ? 'Amenidades y Qué Incluye' : 'Amenities & Inclusions'}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {visibleAmenities.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#0f223d] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {includedList.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllAmenities(!showAllAmenities)}
                className="text-sm font-semibold text-slate-900 underline underline-offset-4 hover:text-[#c2410c] transition"
              >
                {showAllAmenities
                  ? (isEs ? 'Mostrar menos' : 'Show less')
                  : (isEs ? `Ver las ${includedList.length} inclusiones` : `Show all (${includedList.length})`)}
              </button>
            )}
          </div>

          {/* REVIEWS SUMMARY (SAILO STYLE) */}
          <div id="reviews" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-slate-900">
                  {isEs ? 'Reseñas Verificadas' : 'Guest Reviews'}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {isEs ? 'Calificación promedio de clientes Ballard Tours en Los Cabos' : 'Verified guest ratings with Ballard Tours Concierge'}
                </p>
              </div>
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-2xl font-bold text-slate-900">4.9</span>
                <div>
                  <div className="flex text-amber-500 text-xs">★★★★★</div>
                  <span className="text-[11px] text-slate-500">Google Verified</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-sm">
              {[
                { label: isEs ? 'Limpieza y Mantenimiento' : 'Cleanliness & Condition', score: '5.0' },
                { label: isEs ? 'Tripulación y Hospitalidad' : 'Crew & Hospitality', score: '5.0' },
                { label: isEs ? 'Puntualidad y Logística' : 'Accuracy & Logistics', score: '4.9' },
                { label: isEs ? 'Comunicación Concierge' : 'Concierge Communication', score: '5.0' }
              ].map((metric, i) => (
                <div key={i} className="flex items-center justify-between gap-4">
                  <span className="text-slate-600">{metric.label}</span>
                  <div className="flex items-center gap-2.5">
                    <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-900 rounded-full w-[98%]" />
                    </div>
                    <span className="font-semibold text-slate-900 text-xs w-6 text-right">{metric.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LOCATION & DESTINATION GUIDE */}
          <div id="location" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-4">
            <h2 className="font-serif text-3xl font-semibold text-slate-900">
              {isEs ? 'Ubicación y Guía de Navegación' : 'Location & Cruising Guide'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isEs
                ? 'Todos nuestros charters privados zarpan desde la Marina de Cabo San Lucas. Navega frente a El Arco, Playa del Amor, Roca Pelícano y fondea en las aguas cristalinas de Bahía Santa María o Bahía Chileno. Podemos coordinar tu traslado privado redondo en SUV de lujo o Sprinter desde cualquier hotel o villa.'
                : 'All private charters depart from Cabo San Lucas Marina. Cruise past El Arco, Lover’s Beach, and Pelican Rock before anchoring in the turquoise waters of Santa Maria or Chileno Bay. Seamless round-trip luxury SUV or Sprinter transfers from your resort or villa can be added directly to your charter.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100">
                <MapPin className="w-3.5 h-3.5 text-[#c2410c]" /> Marina Cabo San Lucas, B.C.S.
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100">
                <Clock className="w-3.5 h-3.5 text-[#0f223d]" /> {isEs ? 'Respuesta Concierge < 15 min' : 'Concierge Response < 15 min'}
              </span>
            </div>
          </div>

          {/* GUÍA DE LA EXPERIENCIA A BORDO (SEO LONG-FORM ORGÁNICO) */}
          <article id="experience-guide" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c2410c] block mb-1">
                {isEs ? 'Guía de la Experiencia a Bordo' : 'Onboard Experience Guide'}
              </span>
              <h2 className="font-serif text-3xl font-semibold text-slate-900 leading-tight">
                {isEs
                  ? `Renta de Yates de Lujo en Los Cabos: Vive la Experiencia Privada a Bordo del ${yacht.name}`
                  : `Luxury Yacht Charter in Los Cabos: Experience Cabo Aboard ${yacht.name}`}
              </h2>
            </div>

            {/* Bloque visible siempre (Intro + Rutas) */}
            <div className="space-y-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {isEs ? (
                <>
                  <p>
                    Si buscas la mejor opción para la <strong>renta de yates en Los Cabos</strong>, navegar a bordo del <strong>{yacht.name}</strong> redefine por completo el concepto de exclusividad en el Mar de Cortés. Diseñado para viajeros exigentes que valoran la privacidad, el confort absoluto y el servicio cinco estrellas, este <strong>charter privado en Cabo San Lucas</strong> combina el prestigio de {yacht.builder} con la hospitalidad de primer nivel de Ballard Tours.
                  </p>
                  <p>
                    A diferencia de los tours masivos, un charter privado te otorga control total sobre tu itinerario, tu música y tu ritmo. Con una eslora de <strong>{yacht.length}</strong> y capacidad para <strong>hasta {yacht.maxGuests} invitados</strong> ({yacht.includedGuests} incluidos en la tarifa base desde ${yacht.startingPrice.toLocaleString()} USD), ofrece espacios amplios y versátiles: {yacht.cabins}, {yacht.bathrooms}, áreas de descanso con sombra y asoleaderos panorámicos para disfrutar del sol de Baja California Sur.
                  </p>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                    Rutas Exclusivas desde la Marina de Cabo San Lucas
                  </h3>
                  <p>
                    Todos nuestros tours privados zarpan directamente desde la <strong>Marina de Cabo San Lucas</strong>. Ya sea en un recorrido de {minPkg?.hours || 3} horas o en nuestra experiencia recomendada de {popularPkg?.hours || 4} horas, nuestro capitán traza la mejor ruta según las condiciones del mar:
                  </p>
                  <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                    <li><strong>El Arco de Cabo San Lucas y Land&apos;s End:</strong> Navega frente a la formación rocosa más icónica de México, la colonia de lobos marinos, Playa del Amor, Playa del Divorcio y Roca Pelícano.</li>
                    <li><strong>Bahía Santa María y Bahía Chileno:</strong> Fondea en santuarios marinos con certificación Blue Flag ideales para nadar y practicar snorkel entre arrecifes y peces tropicales.</li>
                    <li><strong>Avistamiento de Ballenas y Atardeceres en el Pacífico:</strong> En temporada invernal (diciembre a abril), observa ballenas jorobadas en privado y disfruta los atardeceres dorados de Los Cabos.</li>
                  </ul>
                </>
              ) : (
                <>
                  <p>
                    If you are searching for the finest <strong>luxury yacht charter in Los Cabos</strong>, stepping aboard <strong>{yacht.name}</strong> redefines exclusivity on the Sea of Cortez. Tailored for discerning travelers who value privacy, comfort, and five-star service, this <strong>private yacht rental in Cabo San Lucas</strong> pairs {yacht.builder} craftsmanship with Ballard Tours&apos; white-glove hospitality.
                  </p>
                  <p>
                    Unlike crowded commercial boats, a private charter gives you complete freedom over your itinerary, playlist, and pace. Measuring <strong>{yacht.length}</strong> and accommodating <strong>up to {yacht.maxGuests} guests</strong> ({yacht.includedGuests} included in the base rate from ${yacht.startingPrice.toLocaleString()} USD), {yacht.name} features {yacht.cabins}, {yacht.bathrooms}, shaded outdoor lounges, and panoramic sun pads.
                  </p>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                    Exclusive Cruising Routes from Cabo San Lucas Marina
                  </h3>
                  <p>
                    All private charters depart directly from <strong>Cabo San Lucas Marina</strong>. Whether you choose a {minPkg?.hours || 3}-hour cruise or our recommended {popularPkg?.hours || 4}-hour voyage, your captain curates the ideal route:
                  </p>
                  <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                    <li><strong>El Arco &amp; Land&apos;s End:</strong> Cruise past Mexico&apos;s most iconic rock arch, the sea lion colony, Lover&apos;s Beach, Divorce Beach, and Pelican Rock.</li>
                    <li><strong>Santa Maria Bay &amp; Chileno Bay:</strong> Anchor in protected Blue Flag marine sanctuaries with crystal-clear water for swimming and reef snorkeling.</li>
                    <li><strong>Whale Watching &amp; Pacific Sunsets:</strong> From December to April, enjoy front-row private humpback whale sightings and legendary golden-hour sunsets over the Pacific.</li>
                  </ul>
                </>
              )}
            </div>

            {/* Bloque expandible con max-height suave (SEO-friendly, sin display:none) */}
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                showFullGuide ? 'max-h-[4500px] opacity-100' : 'max-h-0 opacity-0'
              }`}
              aria-hidden={!showFullGuide}
            >
              <div className="space-y-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed pt-2">
                {isEs ? (
                  <>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      {hasChef
                        ? 'Todo Incluido de Primer Nivel: Chef Privado y Barra Libre Premium'
                        : 'Servicio a Bordo de Primer Nivel y Hospitalidad VIP'}
                    </h3>
                    <p>
                      {hasChef
                        ? `Lo que distingue a ${yacht.name} con Ballard Tours es nuestra propuesta gastronómica y de mixología a bordo. Tu reservación incluye chef privado preparando un menú fresco al momento —ceviche estilo Baja, guacamole, sashimi y platillos calientes— adaptado a tus preferencias, acompañado de barra libre premium ilimitada con tequila, vodka, ron, whisky, cerveza, vinos y coctelería.`
                        : `A bordo de ${yacht.name}, nuestra tripulación profesional (${yacht.crew}) se encarga de cada detalle para que solo te dediques a disfrutar. ${hasOpenBar ? 'Tu charter incluye barra libre a bordo con cerveza, cócteles, refrescos y agua embotellada.' : 'Incluimos agua embotellada, refrescos fríos y hielo, con opción de agregar catering gourmet o barra libre personalizada a través de nuestro concierge.'}`}
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      Juguetes Acuáticos y Amenidades para Todos los Invitados
                    </h3>
                    <p>
                      Tu charter privado a bordo de {yacht.name} incluye equipamiento para disfrutar el mar al máximo: equipo completo de snorkel, tablas de paddleboard (SUP), tapete flotante, sistema de sonido Bluetooth para tu propia playlist, toallas limpias y combustible incluido.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      El Escenario Perfecto para Celebraciones y Eventos Privados en Los Cabos
                    </h3>
                    <p>
                      Ya sea una despedida de soltera o soltero en Cabo San Lucas, propuesta de matrimonio frente al Arco, cumpleaños VIP, reunión familiar o evento corporativo, nuestro equipo de Concierge coordina decoración especial, pastel, fotógrafo, DJ a bordo y traslados privados redondos en SUV de lujo o Mercedes Sprinter desde cualquier hotel o villa en Los Cabos.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      ¿Por qué elegir un Charter Privado en lugar de un Tour Compartido en Los Cabos?
                    </h3>
                    <p>
                      Al planear unas vacaciones en Baja California Sur, muchos viajeros comparan la renta de un yate privado en Los Cabos frente a un boleto en un catamarán compartido. La diferencia transforma por completo tu día en el mar:
                    </p>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li><strong>Privacidad absoluta para tu grupo:</strong> Toda la embarcación ({yacht.name}) es exclusivamente para ti y tus acompañantes, sin filas en el bar ni aglomeraciones frente a El Arco.</li>
                      <li><strong>Itinerario 100% flexible:</strong> Tú decides cuánto tiempo nadar en Bahía Santa María, fondear en Bahía Chileno o extender tu recorrido hacia el Pacífico al atardecer.</li>
                      <li><strong>Gastronomía y mixología a la medida:</strong> Servicio personalizado directo en tu camastro o comedor en lugar de buffets masivos.</li>
                      <li><strong>Ritmo y ambiente propio:</strong> Controla la música en el sistema Bluetooth de alta fidelidad y elige entre relajación total en familia o celebración privada con amigos.</li>
                    </ul>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Guía de Temporadas: ¿Cuál es la Mejor Época para Navegar en Cabo San Lucas?
                    </h3>
                    <p>
                      Con más de 300 días de sol al año, rentar un yate en Cabo San Lucas es espectacular todo el año, pero cada estación ofrece un atractivo único:
                    </p>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li><strong>Invierno y Primavera (Diciembre a Abril) – Temporada de Ballenas:</strong> La época más solicitada para el avistamiento de ballenas jorobadas y grises en yate privado, con clima agradable (22 °C a 26 °C) y mares tranquilos por la mañana.</li>
                      <li><strong>Verano (Mayo a Agosto) – Aguas Cristalinas y Snorkel:</strong> Agua cálida y visibilidad extraordinaria en Bahía Chileno y Bahía Santa María para disfrutar paddleboards, snorkel y tapete flotante.</li>
                      <li><strong>Otoño (Septiembre a Noviembre) – El Mar Más Cálido:</strong> Temperaturas cálidas en el océano, tardes frescas y algunos de los atardeceres más intensos del año sobre el Pacífico.</li>
                    </ul>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Seguridad Marítima, Mantenimiento y Hospitalidad Cinco Estrellas
                    </h3>
                    <p>
                      En Ballard Tours, el lujo comienza con la tranquilidad. Cada embarcación cumple con los más estrictos estándares de seguridad marítima y pasa por mantenimiento preventivo y limpieza profunda antes y después de cada salida. Nuestra tripulación con licencia oficial y personal bilingüe capacitado en primeros auxilios respaldan nuestras 4.9 estrellas verificadas en Google.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Servicios Concierge y Experiencias Personalizadas a Bordo
                    </h3>
                    <p>
                      Nuestro equipo de Concierge en Los Cabos (respuesta menor a 15 minutos) diseña mejoras a la medida para tu charter en {yacht.name}:
                    </p>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li><strong>Traslado terrestre privado VIP:</strong> Servicio redondo en SUV de lujo o Mercedes Sprinter con aire acondicionado desde cualquier resort o villa directo al muelle.</li>
                      <li><strong>Celebraciones y eventos especiales:</strong> Decoración floral o temática, pasteles artesanales y botellas de champagne premium.</li>
                      <li><strong>Entretenimiento y fotografía profesional:</strong> Fotógrafo o videógrafo con dron y DJ en vivo a bordo.</li>
                      <li><strong>Juguetes acuáticos motorizados:</strong> Coordinación bajo solicitud previa de jet skis o seabobs entregados en la bahía donde fondee tu yate.</li>
                    </ul>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Qué Llevar a tu Paseo en Yate Privado en Los Cabos
                    </h3>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li>Traje de baño y ropa ligera o rompevientos suave (recomendado para atardeceres de noviembre a marzo).</li>
                      <li>Protector solar biodegradable para proteger los arrecifes de Bahía Chileno y Bahía Santa María.</li>
                      <li>Lentes de sol polarizados y sombrero o gorra con ajuste seguro para el viento.</li>
                      <li>Cámara o teléfono con funda resistente al agua para capturar Land&apos;s End y la vida marina.</li>
                      <li><strong>Nota sobre el calzado:</strong> Para cuidar las cubiertas de teca, los invitados abordan descalzos y la tripulación resguarda tu calzado durante el recorrido.</li>
                    </ul>
                  </>
                ) : (
                  <>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      {hasChef
                        ? 'All-Inclusive Excellence: Private Chef & Premium Open Bar'
                        : 'Five-Star Onboard Hospitality & Crew Service'}
                    </h3>
                    <p>
                      {hasChef
                        ? `What sets ${yacht.name} apart with Ballard Tours is our culinary and mixology program. Your private chef prepares fresh gourmet dishes on board—from Baja ceviche and guacamole to sashimi and hot entrées—tailored to your dietary preferences, paired with an unlimited top-shelf open bar.`
                        : `Aboard ${yacht.name}, our licensed crew (${yacht.crew}) handles every detail seamlessly. ${hasOpenBar ? 'Your charter includes an onboard open bar with beer, cocktails, mixers, sodas, and bottled water.' : 'Chilled bottled water, sodas, and ice are included, with optional gourmet catering or custom bar provisioning available through our concierge.'}`}
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      Water Toys &amp; Onboard Amenities for Every Guest
                    </h3>
                    <p>
                      Your private charter aboard {yacht.name} comes equipped with snorkeling gear, stand-up paddleboards (SUP), a floating water mat, Bluetooth sound system for your playlist, fresh towels, and fuel included.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      The Ideal Setting for Private Celebrations &amp; VIP Events in Los Cabos
                    </h3>
                    <p>
                      Whether you are planning a Cabo bachelor or bachelorette party, a proposal in front of El Arco, a milestone birthday, a family reunion, or a corporate incentive outing, our Concierge arranges custom décor, cakes, photography, onboard DJs, and private round-trip Luxury SUV or Mercedes Sprinter transfers from any Los Cabos resort or villa.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Why Choose a Private Yacht Charter Over a Shared Boat Tour in Los Cabos?
                    </h3>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li><strong>Complete privacy for your group:</strong> Every deck of {yacht.name} is exclusively yours—no bar lines or crowds blocking your photos at El Arco.</li>
                      <li><strong>100% flexible itinerary:</strong> Decide how long to swim at Santa Maria Bay, snorkel at Chileno Bay, or cruise the Pacific coastline at sunset.</li>
                      <li><strong>Tailored hospitality:</strong> Personalized food and drink service delivered directly to your sun pad or dining table.</li>
                      <li><strong>Your music, your pace:</strong> Connect your own playlist via high-fidelity Bluetooth audio for either serene family relaxation or a lively private celebration.</li>
                    </ul>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Seasonal Guide: Best Time of Year to Charter a Yacht in Cabo San Lucas
                    </h3>
                    <ul className="space-y-2 pl-4 list-disc marker:text-[#c2410c]">
                      <li><strong>Winter &amp; Spring (December–April) – Whale Watching Season:</strong> Peak season for private humpback and gray whale sightings with pleasant 72°F–79°F weather and calm mornings.</li>
                      <li><strong>Summer (May–August) – Crystal-Clear Snorkeling:</strong> Warm water and exceptional underwater visibility at Chileno and Santa Maria Bays.</li>
                      <li><strong>Fall (September–November) – Warmest Ocean &amp; Vivid Sunsets:</strong> Warm sea temperatures, crisp evenings, and dramatic Pacific sunsets.</li>
                    </ul>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Maritime Safety, Maintenance &amp; Five-Star Hospitality
                    </h3>
                    <p>
                      At Ballard Tours, luxury begins with peace of mind. Every yacht undergoes strict preventive maintenance and deep sanitization before and after each charter, operated by licensed captains and bilingual hospitality staff trained in first aid—earning our 4.9-star Google rating.
                    </p>

                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 pt-2">
                      Bespoke Concierge Upgrades &amp; What to Pack
                    </h3>
                    <p>
                      Enhance your voyage with private round-trip Luxury SUV or Mercedes Sprinter transfers, floral décor, custom cakes, drone photography, live DJs, or motorized water toys (jet skis / Seabobs) delivered right to your anchorage. Simply bring swimwear, reef-safe biodegradable sunscreen, polarized sunglasses, a light jacket for winter sunsets, and a waterproof phone case—guests board barefoot to protect the teak decks.
                    </p>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFullGuide(!showFullGuide)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f223d] hover:text-[#c2410c] underline underline-offset-4 transition-colors"
            >
              {showFullGuide
                ? (isEs ? 'Ocultar guía completa' : 'Show less')
                : (isEs ? 'Leer guía completa' : 'Read full experience guide')}
              {showFullGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </article>

          {/* PREGUNTAS FRECUENTES (FAQ ACORDEÓN MINIMALISTA) */}
          <div id="faqs" className="scroll-mt-36 pt-8 border-t border-slate-200 space-y-4">
            <h2 className="font-serif text-3xl font-semibold text-slate-900">
              {isEs ? 'Preguntas Frecuentes' : 'Frequently Asked Questions'}
            </h2>
            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {yachtFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm sm:text-[15px] font-semibold text-slate-900">
                        {faq.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        isOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <p className="text-sm text-slate-600 leading-relaxed pr-6">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CLEAN WHITE STICKY BOOKING CARD (SAILO STYLE) */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-36 bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.12)] space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs text-slate-400 block">{isEs ? 'Total Estimado' : 'Estimated Total'}</span>
                <span className="font-serif text-3xl font-semibold text-slate-900">
                  ${totalEstimated.toLocaleString()} <span className="text-xs font-sans font-normal text-slate-500">USD</span>
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {selectedPkg?.hours}h · {guestCount} {isEs ? 'pax' : 'guests'}
              </span>
            </div>

            {/* Package */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                {isEs ? 'Duración / Experiencia' : 'Duration'}
              </label>
              <select
                value={selectedPkg?.id || ''}
                onChange={e => setSelectedPkgId(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {yacht.packages.map(pkg => (
                  <option key={pkg.id} value={pkg.id}>
                    {(isEs ? pkg.nameEs : pkg.nameEn)} — ${pkg.price.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {/* Guests & Extra Hours */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isEs ? `Invitados (Máx ${yacht.maxGuests})` : `Guests (Max ${yacht.maxGuests})`}
                </label>
                <div className="flex items-center justify-between border border-slate-300 rounded-lg px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800"
                  >
                    -
                  </button>
                  <span className="font-semibold text-sm text-slate-900">{guestCount}</span>
                  <button
                    type="button"
                    onClick={() => setGuestCount(Math.min(yacht.maxGuests, guestCount + 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isEs ? 'Horas Extra' : 'Extra Hours'}
                </label>
                <div className="flex items-center justify-between border border-slate-300 rounded-lg px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setExtraHours(Math.max(0, extraHours - 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800"
                  >
                    -
                  </button>
                  <span className="font-semibold text-sm text-slate-900">{extraHours}h</span>
                  <button
                    type="button"
                    onClick={() => setExtraHours(Math.min(6, extraHours + 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Date & Departure */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isEs ? 'Fecha' : 'Date'}
                </label>
                <input
                  type="date"
                  value={charterDate}
                  onChange={e => setCharterDate(e.target.value)}
                  className="w-full rounded-lg bg-white border border-slate-300 px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isEs ? 'Salida' : 'Departure'}
                </label>
                <select
                  value={departureTime}
                  onChange={e => setDepartureTime(e.target.value)}
                  className="w-full rounded-lg bg-white border border-slate-300 px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="01:00 PM">01:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>
            </div>

            {/* Captain & Fuel Badges (Sailo Style) */}
            <div className="grid grid-cols-2 gap-2 py-3 border-y border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-semibold block leading-tight">{isEs ? 'Capitán' : 'Captain'}</span>
                  <span className="text-[11px] text-slate-400">{isEs ? 'Incluido' : 'Included'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Fuel className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-semibold block leading-tight">{isEs ? 'Combustible' : 'Fuel'}</span>
                  <span className="text-[11px] text-slate-400">{isEs ? 'Incluido' : 'Included'}</span>
                </div>
              </div>
            </div>

            {/* Optional Ground Transfer */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-slate-600" />
                {isEs ? 'Traslado Hotel ↔ Marina (Opcional)' : 'Hotel ↔ Marina Transfer (Optional)'}
              </label>
              <select
                value={transportId}
                onChange={e => setTransportId(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {GROUND_TRANSPORT_OPTIONS.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {isEs ? opt.nameEs : opt.nameEn} {opt.price > 0 ? `(+$${opt.price})` : ''}
                  </option>
                ))}
              </select>
              {transportId !== 'none' && (
                <input
                  type="text"
                  placeholder={isEs ? 'Nombre de tu Hotel o Villa...' : 'Your Hotel or Villa Name...'}
                  value={hotelName}
                  onChange={e => setHotelName(e.target.value)}
                  className="mt-2 w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 text-xs sm:text-sm pt-1">
              <div className="flex justify-between text-slate-600">
                <span>{isEs ? 'Charter Base' : 'Base Charter'} ({selectedPkg?.hours}h)</span>
                <span className="font-medium text-slate-900">${selectedPkg?.price.toLocaleString()}</span>
              </div>
              {extraGuestsCount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{extraGuestsCount} {isEs ? 'Invitados extra' : 'Extra guests'}</span>
                  <span className="font-medium text-slate-900">+${extraGuestsTotal.toLocaleString()}</span>
                </div>
              )}
              {extraHours > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{extraHours} {isEs ? 'Hora(s) extra' : 'Extra hour(s)'}</span>
                  <span className="font-medium text-slate-900">+${extraHoursTotal.toLocaleString()}</span>
                </div>
              )}
              {transportTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{isEs ? 'Traslado Privado' : 'Private Transfer'}</span>
                  <span className="font-medium text-slate-900">+${transportTotal}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center text-sm font-semibold text-slate-900">
                <span>{isEs ? 'Total Estimado' : 'Total Estimate'}</span>
                <span>${totalEstimated.toLocaleString()} USD</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => { setSubmitSuccess(false); setIsModalOpen(true); }}
                className="w-full py-3.5 px-5 rounded-lg bg-[#0f223d] hover:bg-[#19355c] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                {isEs ? 'Solicitar Disponibilidad' : 'Request Availability'}
              </button>

              <a
                href={`https://wa.me/526121943286?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                {isEs ? 'Mensaje al Concierge' : 'Message Concierge'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SIMILAR YACHTS FOR CHARTER (NORTHROP & JOHNSON STYLE) */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900">
                {isEs ? 'Yates Similares para Charter' : 'Similar Yachts for Charter'}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarYachts.map(item => (
              <Link
                key={item.slug}
                to={`/yachts/${item.slug}`}
                className="group bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={item.coverImage}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-slate-900 group-hover:text-[#0f223d] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {item.length} · {item.builder} · {item.year}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.cabins} · {isEs ? `Hasta ${item.maxGuests} inv.` : `Up to ${item.maxGuests} guests`}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-end justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        {isEs ? 'tarifa desde' : 'charter rates from'}
                      </span>
                      <span className="text-base font-semibold text-slate-900">
                        ${item.startingPrice.toLocaleString()} USD
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-7 h-7" />
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex - 1 + yacht.gallery.length) % yacht.gallery.length);
            }}
            className="absolute left-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>
          <div className="max-w-5xl max-h-[85vh] flex flex-col items-center" onClick={e => e.stopPropagation()}>
            <img
              src={yacht.gallery[lightboxIndex]?.src}
              alt={yacht.name}
              className="max-h-[78vh] w-auto object-contain rounded-lg"
            />
            <p className="mt-3 text-sm text-slate-300 font-medium">
              {isEs ? yacht.gallery[lightboxIndex]?.titleEs : yacht.gallery[lightboxIndex]?.titleEn} ({lightboxIndex + 1} / {yacht.gallery.length})
            </p>
          </div>
          <button
            onClick={e => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % yacht.gallery.length);
            }}
            className="absolute right-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronRight className="w-7 h-7" />
          </button>
        </div>
      )}

      {/* CLEAN EDITORIAL INQUIRY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 relative text-slate-900 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {submitSuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h3 className="font-serif text-3xl font-semibold text-slate-900">
                  {isEs ? `Solicitud #${reservationNumber} Recibida` : `Inquiry #${reservationNumber} Received`}
                </h3>
                <p className="text-slate-600 text-sm">
                  {isEs
                    ? `Nuestro concierge náutico de Ballard Tours confirmará la disponibilidad de ${yacht.name} en breve.`
                    : `Our Ballard Tours Yacht Concierge has received your request for ${yacht.name} and will confirm availability shortly.`}
                </p>
                <a
                  href={`https://wa.me/526121943286?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0f223d] hover:bg-[#19355c] text-white font-semibold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  {isEs ? 'Confirmar ahora por WhatsApp' : 'Fast-Track via WhatsApp'}
                </a>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#c2410c]">
                    {yacht.name}
                  </span>
                  <h3 className="font-serif text-3xl font-semibold text-slate-900 mt-0.5">
                    {isEs ? 'Solicitar Disponibilidad' : 'Request Charter Availability'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {(isEs ? selectedPkg?.nameEs : selectedPkg?.nameEn)} · {guestCount} {isEs ? 'invitados' : 'guests'} · Est: ${totalEstimated.toLocaleString()} USD
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isEs ? 'Nombre Completo *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={e => setClientEmail(e.target.value)}
                      className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isEs ? 'Teléfono / WhatsApp *' : 'Phone / WhatsApp *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={e => setClientPhone(e.target.value)}
                      className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isEs ? 'Fecha Llegada a Cabo *' : 'Arrival Date in Cabo *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={clientArrivalDate}
                      onChange={e => setClientArrivalDate(e.target.value)}
                      className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isEs ? 'Fecha Salida de Cabo *' : 'Departure Date from Cabo *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={clientDepartureDate}
                      onChange={e => setClientDepartureDate(e.target.value)}
                      className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isEs ? 'Preferencias de Menú, Bebidas o Celebración' : 'Menu Preferences, Drinks or Celebration Notes'}
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={e => setSpecialRequests(e.target.value)}
                    placeholder={isEs ? 'Cumpleaños, alergias alimentarias, bebidas favoritas...' : 'Birthday celebration, dietary notes, favorite spirits...'}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-lg bg-[#0f223d] hover:bg-[#19355c] text-white font-semibold text-sm transition"
                >
                  {isSubmitting
                    ? (isEs ? 'Enviando...' : 'Sending Inquiry...')
                    : (isEs ? 'Enviar Solicitud de Charter' : 'Send Charter Inquiry')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}