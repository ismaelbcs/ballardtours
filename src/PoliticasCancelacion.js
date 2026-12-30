import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function PoliticasCancelacion({ lang = 'es' }) {
  const isEs = lang === 'es';

  return (
    <>
      <Helmet>
        <title>
          {isEs
            ? 'Políticas de Cancelación | Ballard Tour Services'
            : 'Cancellation Policy | Ballard Tour Services'}
        </title>
        <meta
          name="description"
          content={
            isEs
              ? 'Políticas de cancelación, reembolsos y modificaciones para los servicios de transportación turística privada de Ballard Tour Services en Los Cabos.'
              : 'Cancellation, refund, waiting time, and schedule modification policies for Ballard Tour Services private transportation in Los Cabos.'
          }
        />
        <link
          rel="canonical"
          href={
            isEs
              ? 'https://www.ballardtours.com/politicas-de-cancelacion'
              : 'https://www.ballardtours.com/cancellation-policy'
          }
        />
      </Helmet>

      <section className="max-w-4xl mx-auto px-4 py-16 mt-20 text-gray-800 bg-white">
        <h1 className="text-4xl md:text-5xl font-black text-blue-900 mb-8 text-center">
          {isEs ? 'Políticas de Cancelación' : 'Cancellation Policy'}
        </h1>

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-10 text-center">
          <p className="text-lg text-gray-700">
            <strong>Ballard Tour Services</strong><br />
            {isEs ? 'Transportación Turística Privada' : 'Private Tourist Transportation'}<br />
            Los Cabos, Baja California Sur, {isEs ? 'México' : 'Mexico'}
          </p>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Disposiciones Generales' : 'General Provisions'}
        </h2>
        <p className="mb-4 leading-relaxed">
          {isEs
            ? 'Las presentes Políticas de Cancelación forman parte integral de los Términos y Condiciones de Ballard Tour Services y aplican a todos los servicios contratados.'
            : 'These Cancellation Policies are an integral part of the Terms and Conditions of Ballard Tour Services and apply to all booked services.'}
        </p>
        <p className="mb-4 leading-relaxed">
          {isEs
            ? 'Una vez confirmada una reservación mediante voucher o código de confirmación, estas políticas entran en vigor de manera inmediata.'
            : 'Once a reservation is confirmed via voucher or confirmation code, these policies take effect immediately.'}
        </p>

        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 my-8 rounded-r-lg shadow-sm">
          <h3 className="font-bold text-yellow-800 mb-2">
            {isEs ? 'Canales oficiales para cancelaciones:' : 'Official channels for cancellations:'}
          </h3>
          <ul className="list-disc ml-6 space-y-1 text-yellow-900">
            <li>WhatsApp: +52 612 194 3286</li>
            <li>
              {isEs ? 'Correo: ' : 'Email: '}
              <a href="mailto:reservationballard@gmail.com" className="hover:underline">
                reservationballard@gmail.com
              </a>
            </li>
            <li>
              {isEs
                ? 'Llamada telefónica con confirmación escrita'
                : 'Phone call with written confirmation'}
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Traslados Individuales' : 'Individual Transfers'}
        </h2>
        <div className="overflow-x-auto mb-8 shadow-sm rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-4 border-b font-semibold">{isEs ? 'Anticipación' : 'Notice'}</th>
                <th className="p-4 border-b font-semibold">{isEs ? 'Reembolso' : 'Refund'}</th>
                <th className="p-4 border-b font-semibold">{isEs ? 'Penalidad' : 'Penalty'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? 'Más de 72 horas' : 'More than 72 hours'}</td>
                <td className="p-4 text-green-600 font-medium">100%</td>
                <td className="p-4">{isEs ? 'Sin cargo' : 'No charge'}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? '48 a 72 horas' : '48 to 72 hours'}</td>
                <td className="p-4 text-green-600 font-medium">75%</td>
                <td className="p-4 text-red-500">25%</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? '24 a 48 horas' : '24 to 48 hours'}</td>
                <td className="p-4 text-yellow-600 font-medium">50%</td>
                <td className="p-4 text-red-500">50%</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? 'Menos de 24 horas' : 'Less than 24 hours'}</td>
                <td className="p-4 text-red-600 font-medium">{isEs ? 'Sin reembolso' : 'No refund'}</td>
                <td className="p-4 text-red-500">100%</td>
              </tr>
              <tr className="hover:bg-gray-50 bg-red-50">
                <td className="p-4 font-semibold">No Show</td>
                <td className="p-4 text-red-600 font-medium">{isEs ? 'Sin reembolso' : 'No refund'}</td>
                <td className="p-4 text-red-600 font-semibold">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Traslados Grupales (5 a 15 pasajeros)' : 'Group Transfers (5 to 15 passengers)'}
        </h2>
        <div className="overflow-x-auto mb-8 shadow-sm rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-4 border-b font-semibold">{isEs ? 'Anticipación' : 'Notice'}</th>
                <th className="p-4 border-b font-semibold">{isEs ? 'Reembolso' : 'Refund'}</th>
                <th className="p-4 border-b font-semibold">{isEs ? 'Penalidad' : 'Penalty'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? 'Más de 15 días' : 'More than 15 days'}</td>
                <td className="p-4 text-green-600 font-medium">100%</td>
                <td className="p-4">{isEs ? 'Sin cargo' : 'No charge'}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? '8 a 15 días' : '8 to 15 days'}</td>
                <td className="p-4 text-yellow-600 font-medium">60%</td>
                <td className="p-4 text-red-500">40%</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-4">{isEs ? '5 a 7 días' : '5 to 7 days'}</td>
                <td className="p-4 text-yellow-600 font-medium">30%</td>
                <td className="p-4 text-red-500">70%</td>
              </tr>
              <tr className="hover:bg-gray-50 bg-red-50">
                <td className="p-4">{isEs ? '72 horas a 5 días' : '72 hours to 5 days'}</td>
                <td className="p-4 text-red-600 font-medium">{isEs ? 'Sin reembolso' : 'No refund'}</td>
                <td className="p-4 text-red-600 font-semibold">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Eventos, Bodas y Convenciones' : 'Events, Weddings & Conventions'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>
            <strong>{isEs ? 'Más de 30 días:' : 'More than 30 days:'}</strong>{' '}
            {isEs ? '80% de reembolso del anticipo.' : '80% refund of the deposit.'}
          </li>
          <li>
            <strong>{isEs ? '15 a 30 días:' : '15 to 30 days:'}</strong>{' '}
            {isEs ? '50% de reembolso del anticipo.' : '50% refund of the deposit.'}
          </li>
          <li>
            <strong>{isEs ? '7 a 14 días:' : '7 to 14 days:'}</strong>{' '}
            {isEs ? '20% de reembolso del anticipo.' : '20% refund of the deposit.'}
          </li>
          <li>
            <strong>{isEs ? 'Menos de 7 días:' : 'Less than 7 days:'}</strong>{' '}
            {isEs ? 'Sin reembolso.' : 'No refund.'}
          </li>
          <li>
            <strong>No Show:</strong>{' '}
            {isEs ? 'Saldo total exigible.' : 'Full balance due.'}
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Servicios por Horas (Charter Privado)' : 'Hourly Services (Private Charter)'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>
            <strong>{isEs ? 'Más de 48 horas:' : 'More than 48 hours:'}</strong>{' '}
            {isEs ? 'Reembolso completo.' : 'Full refund.'}
          </li>
          <li>
            <strong>{isEs ? '24 a 48 horas:' : '24 to 48 hours:'}</strong>{' '}
            {isEs ? 'Reembolso del 50%.' : '50% refund.'}
          </li>
          <li>
            <strong>{isEs ? 'Menos de 24 horas:' : 'Less than 24 hours:'}</strong>{' '}
            {isEs ? 'Sin reembolso.' : 'No refund.'}
          </li>
          <li>
            <strong>{isEs ? 'Cancelación durante el servicio:' : 'Cancellation during service:'}</strong>{' '}
            {isEs ? 'Se cobra el total pactado.' : 'The full agreed amount is charged.'}
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Traslados de Larga Distancia' : 'Long-Distance Transfers'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>
            <strong>{isEs ? 'Más de 72 horas:' : 'More than 72 hours:'}</strong>{' '}
            {isEs ? 'Reembolso completo.' : 'Full refund.'}
          </li>
          <li>
            <strong>{isEs ? '48 a 72 horas:' : '48 to 72 hours:'}</strong>{' '}
            {isEs ? 'Reembolso del 50%.' : '50% refund.'}
          </li>
          <li>
            <strong>{isEs ? 'Menos de 48 horas:' : 'Less than 48 hours:'}</strong>{' '}
            {isEs ? 'Sin reembolso.' : 'No refund.'}
          </li>
          <li>
            <strong>No Show:</strong> {isEs ? 'Sin reembolso.' : 'No refund.'}
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Condiciones Especiales' : 'Special Conditions'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>
            {isEs
              ? 'Vuelos cancelados o retrasados podrán reprogramarse sin penalidad, sujeta a disponibilidad.'
              : 'Canceled or delayed flights may be rescheduled without penalty, subject to availability.'}
          </li>
          <li>
            {isEs
              ? 'Debe presentarse documentación oficial de la aerolínea.'
              : 'Official airline documentation must be provided.'}
          </li>
          <li>
            {isEs
              ? 'Alertas oficiales de huracán o ciclón permiten cancelación sin penalidad.'
              : 'Official hurricane or cyclone alerts allow cancellation without penalty.'}
          </li>
          <li>
            {isEs
              ? 'Lluvia normal o tráfico no generan derecho a reembolso.'
              : 'Regular rain or traffic does not qualify for a refund.'}
          </li>
        </ul>
        <div className="bg-blue-50 border-l-4 border-blue-600 p-5 mt-6 rounded-r-lg shadow-sm">
          <h3 className="font-bold text-blue-900 mb-1">
            {isEs ? 'Asignación de Vehículos SUV' : 'SUV Vehicle Assignment'}
          </h3>
          <p className="text-blue-900 leading-relaxed">
            {isEs ? (
              <>
                Al reservar un vehículo en categoría <strong>SUV</strong>, no se garantiza un modelo específico (<strong>Suburban</strong> o <strong>Expedition</strong>). La unidad asignada dependerá de la disponibilidad operativa del día, manteniendo siempre la misma categoría, capacidad y nivel de confort.
              </>
            ) : (
              <>
                When booking an <strong>SUV</strong> vehicle, a specific model (<strong>Suburban</strong> or <strong>Expedition</strong>) is not guaranteed. The assigned unit depends on daily operational availability, always maintaining the same category, capacity, and level of comfort.
              </>
            )}
          </p>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs
            ? 'Política de Tiempos de Espera, Tolerancia y Cargos por Demora'
            : 'Waiting Times, Grace Period & Delay Charges Policy'}
        </h2>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs
            ? 'Para garantizar la puntualidad y disponibilidad de nuestras unidades, todos los servicios están sujetos a los siguientes tiempos de espera:'
            : 'To guarantee punctuality and availability of our vehicles, all services are subject to the following waiting times:'}
        </p>

        <h3 className="text-lg font-bold text-gray-900 mt-6 mb-2">
          {isEs ? '1. Servicios con horario de recogida programado' : '1. Scheduled pickup services'}
        </h3>
        <p className="mb-3 leading-relaxed text-gray-700">
          {isEs ? (
            <>
              Una vez llegada la hora de recogida confirmada por el cliente, se otorgarán{' '}
              <strong>10 minutos de tolerancia sin costo adicional</strong>.
            </>
          ) : (
            <>
              Once the confirmed pickup time arrives, a{' '}
              <strong>10-minute grace period is provided at no additional cost</strong>.
            </>
          )}
        </p>
        <p className="mb-3 leading-relaxed text-gray-700">
          {isEs ? (
            <>
              Si transcurridos los 10 minutos el cliente o la persona responsable del grupo solicita más tiempo de espera, se aplicará un cargo adicional de{' '}
              <strong>$15 USD por cada bloque de 10 minutos adicionales</strong>.
            </>
          ) : (
            <>
              If after 10 minutes the client or group leader requests additional waiting time, an extra charge of{' '}
              <strong>$15 USD per additional 10-minute block</strong> will apply.
            </>
          )}
        </p>
        <p className="mb-2 leading-relaxed text-gray-700">
          {isEs
            ? 'La extensión de espera estará sujeta a la disponibilidad del operador y deberá cumplir con las siguientes condiciones:'
            : 'Any waiting time extension is subject to driver availability and must meet the following conditions:'}
        </p>
        <ul className="list-disc ml-6 space-y-1.5 text-gray-700 mb-4">
          <li>
            {isEs
              ? 'El cliente o la persona encargada deberá mantener comunicación directa con nuestro equipo o con el chofer.'
              : 'The client or person in charge must maintain direct communication with our team or the driver.'}
          </li>
          <li>
            {isEs
              ? 'El cargo adicional deberá liquidarse en el momento, directamente con el chofer, mediante efectivo o tarjeta bancaria (la unidad cuenta con terminal de pago).'
              : 'The additional charge must be settled on the spot directly with the driver via cash or credit/debit card (the vehicle is equipped with a payment terminal).'}
          </li>
          <li>
            {isEs
              ? 'Una vez confirmado el pago, el operador podrá continuar esperando, siempre que su disponibilidad lo permita.'
              : 'Once payment is confirmed, the driver may continue waiting, subject to schedule availability.'}
          </li>
        </ul>

        <h3 className="text-lg font-bold text-gray-900 mt-6 mb-2">
          {isEs ? '2. Falta de comunicación o pago' : '2. Lack of communication or payment'}
        </h3>
        <p className="mb-3 leading-relaxed text-gray-700">
          {isEs
            ? 'Si transcurridos los 10 minutos de tolerancia no recibimos respuesta del cliente o de la persona responsable, o si no se realiza el pago correspondiente por la extensión de espera, el operador estará autorizado a retirarse de la ubicación.'
            : 'If after the 10-minute grace period we receive no response from the client or person in charge, or if payment for the waiting extension is not made, the driver is authorized to leave the pickup location.'}
        </p>
        <p className="mb-4 leading-relaxed text-red-700 font-medium">
          {isEs ? (
            <>
              En este caso, el servicio se considerará como <strong>No Show (no presentación)</strong>, por lo que no procederá ningún reembolso.
            </>
          ) : (
            <>
              In this case, the service will be considered a <strong>No Show</strong>, and no refund will apply.
            </>
          )}
        </p>

        <h3 className="text-lg font-bold text-gray-900 mt-6 mb-2">
          {isEs ? '3. Extensiones de tiempo' : '3. Time extensions'}
        </h3>
        <ul className="list-disc ml-6 space-y-1.5 text-gray-700 mb-6">
          <li>
            {isEs
              ? 'El cobro por tiempo adicional no garantiza una espera ilimitada. Cualquier extensión estará sujeta a la disponibilidad del operador y a la programación de los siguientes servicios.'
              : 'Payment for additional waiting time does not guarantee unlimited waiting. Any extension is subject to driver availability and subsequent scheduled services.'}
          </li>
          <li>
            {isEs
              ? 'Los cargos por demora se aplican por cada bloque de 10 minutos adicionales y no son acumulables como crédito para otros servicios.'
              : 'Delay charges apply per 10-minute block and cannot be accumulated as credit toward other services.'}
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs
            ? 'Política de Modificaciones y Confirmación de Horarios (Traslados, Cenas, Golf y Nightlife)'
            : 'Schedule Modifications & Confirmation Policy (Transfers, Dinners, Golf & Nightlife)'}
        </h2>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs ? (
            <>
              Para todos los <strong>servicios de traslados, cenas, golf y nightlife</strong> se integra la siguiente política de modificaciones y confirmación de horarios:
            </>
          ) : (
            <>
              For all <strong>transfer, dinner, golf, and nightlife services</strong>, the following schedule modification and confirmation policy applies:
            </>
          )}
        </p>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs ? (
            <>
              Cualquier modificación en el horario originalmente reservado deberá solicitarse con un mínimo de <strong>72 horas de anticipación</strong>, de acuerdo con nuestras políticas de reservación.
            </>
          ) : (
            <>
              Any modification to the originally booked schedule must be requested at least <strong>72 hours in advance</strong>, in accordance with our booking policies.
            </>
          )}
        </p>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs
            ? 'Sin embargo, entendemos que durante su estancia los planes pueden cambiar, por lo que ofrecemos cierta flexibilidad para confirmar el horario de regreso.'
            : 'However, we understand that plans may change during your stay, so we offer flexibility to confirm your return pickup time.'}
        </p>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs ? (
            <>
              En los servicios que tengan un horario de regreso pendiente por definir, solicitamos que el cliente confirme la hora definitiva con al menos <strong>2 horas de anticipación</strong> respecto al horario de recogida deseado.
            </>
          ) : (
            <>
              For services with an open/pending return time, we ask that the client confirm the final pickup time at least <strong>2 hours in advance</strong> of the desired pickup.
            </>
          )}
        </p>
        <p className="mb-4 leading-relaxed text-gray-700">
          {isEs
            ? 'Una vez confirmada la hora de regreso, esta quedará establecida como horario oficial de recogida y comenzará a aplicarse nuestra política de tiempos de espera.'
            : 'Once the return time is confirmed, it becomes the official pickup time and our waiting time policy will apply.'}
        </p>

        <div className="bg-blue-50 border-l-4 border-blue-800 p-6 my-6 rounded-r-lg shadow-sm">
          <h3 className="font-bold text-blue-900 mb-3">{isEs ? 'Importante:' : 'Important:'}</h3>
          <ul className="list-disc ml-6 space-y-2 text-gray-800">
            <li>
              {isEs
                ? 'Una vez confirmada la hora de recogida, no se aceptarán modificaciones de último momento que impliquen retrasar nuevamente el servicio.'
                : 'Once the pickup time is confirmed, last-minute modifications that delay the service again will not be accepted.'}
            </li>
            <li>
              {isEs
                ? 'Si el cliente confirma una hora y posteriormente solicita cambiarla cuando falte menos de 2 horas, la solicitud estará sujeta a disponibilidad y no estará garantizada.'
                : 'If the client confirms a time and later requests a change with less than 2 hours notice, the request is subject to availability and not guaranteed.'}
            </li>
            <li>
              {isEs
                ? 'El tiempo de tolerancia comenzará a contar a partir de la última hora de recogida confirmada y aceptada por Ballard Tour Services.'
                : 'The grace period will begin counting from the latest pickup time confirmed and accepted by Ballard Tour Services.'}
            </li>
            <li>
              {isEs
                ? 'No tenemos inconveniente en realizar servicios que finalicen durante la madrugada, incluso a la 1:00 o 2:00 a. m., siempre que el horario haya sido coordinado previamente y se respeten las condiciones establecidas.'
                : 'We are happy to provide services ending late at night, even at 1:00 or 2:00 a.m., as long as the schedule is coordinated in advance and the established conditions are respected.'}
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Proceso de Reembolsos' : 'Refund Process'}
        </h2>
        <p className="mb-4 leading-relaxed">
          {isEs ? (
            <>
              Los reembolsos aprobados serán procesados entre <strong>5 y 10 días hábiles</strong>,
              dependiendo del método de pago utilizado.
            </>
          ) : (
            <>
              Approved refunds will be processed within <strong>5 to 10 business days</strong>,
              depending on the payment method used.
            </>
          )}
        </p>
        <p className="mb-4 leading-relaxed text-red-600 font-semibold">
          {isEs
            ? 'No son reembolsables las comisiones de Stripe, PayPal, Mercado Pago, cargos bancarios ni diferencias cambiarias.'
            : 'Stripe, PayPal, Mercado Pago fees, bank charges, and currency exchange differences are non-refundable.'}
        </p>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Casos de No Reembolso' : 'Non-Refundable Cases'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>No Show.</li>
          <li>
            {isEs
              ? 'Llegadas tardías fuera de los límites establecidos.'
              : 'Late arrivals beyond the established limits.'}
          </li>
          <li>
            {isEs
              ? 'Cancelaciones fuera de los plazos permitidos.'
              : 'Cancellations outside the permitted timeframes.'}
          </li>
          <li>
            {isEs
              ? 'Información incorrecta proporcionada por el cliente.'
              : 'Incorrect information provided by the client.'}
          </li>
          <li>
            {isEs
              ? 'Conducta inapropiada o estado inconveniente del pasajero.'
              : 'Inappropriate conduct or disorderly condition of the passenger.'}
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-blue-800 mt-10 mb-4 border-b pb-2">
          {isEs ? 'Temporada Alta' : 'High Season'}
        </h2>
        <ul className="list-disc ml-6 space-y-2 text-gray-700">
          <li>{isEs ? '15 de diciembre al 5 de enero.' : 'December 15 to January 5.'}</li>
          <li>{isEs ? 'Semana Santa y Pascua.' : 'Holy Week and Easter.'}</li>
          <li>{isEs ? '15 de julio al 15 de agosto.' : 'July 15 to August 15.'}</li>
          <li>
            {isEs
              ? 'Puentes y eventos especiales de Los Cabos.'
              : 'Long weekends and special events in Los Cabos.'}
          </li>
        </ul>
        <p className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-900 font-medium">
          {isEs
            ? 'Durante temporada alta se requiere un anticipo mínimo del 50% y las cancelaciones con menos de 72 horas no son reembolsables.'
            : 'During high season, a minimum 50% deposit is required and cancellations made less than 72 hours in advance are non-refundable.'}
        </p>

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mt-12">
          <h3 className="text-xl font-bold text-blue-900 mb-3">
            {isEs ? 'Contacto' : 'Contact'}
          </h3>
          <p className="text-gray-700 leading-relaxed">
            <strong>Ballard Tour Services</strong><br />
            {isEs ? 'Sitio web: ' : 'Website: '}
            <a href="https://www.ballardtours.com" className="text-blue-600 hover:underline">
              https://www.ballardtours.com
            </a><br />
            {isEs ? 'Correo: ' : 'Email: '}
            <a href="mailto:reservationballard@gmail.com" className="text-blue-600 hover:underline">
              reservationballard@gmail.com
            </a><br />
            {isEs ? 'Teléfono: ' : 'Phone: '}+52 612 194 3286
          </p>
        </div>
      </section>
    </>
  );
}
