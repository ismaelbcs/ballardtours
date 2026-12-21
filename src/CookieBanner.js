import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'ballard_tours_cookie_consent_v1';

export default function CookieBanner({ lang = 'es' }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice) => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  const isEs = lang === 'es';

  return (
    <div
      role="dialog"
      aria-label={isEs ? 'Aviso de Cookies' : 'Cookie Consent'}
      className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-xl z-[110] bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-[0_16px_50px_-12px_rgba(15,23,42,0.28)] p-5 text-slate-800"
    >
      <div className="flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-slate-100 text-[#0f223d] shrink-0 mt-0.5">
          <Cookie className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {isEs ? 'Usamos cookies para mejorar tu experiencia' : 'We use cookies to enhance your experience'}
            </h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {isEs ? (
                <>
                  Utilizamos cookies esenciales y analíticas para personalizar tu navegación y cotizaciones en Ballard Tours. Consulta nuestra{' '}
                  <Link to="/privacy-policy" className="underline font-medium text-[#0f223d] hover:text-blue-700">
                    Política de Privacidad
                  </Link>
                  .
                </>
              ) : (
                <>
                  We use essential and analytics cookies to personalize your browsing and charter quotes on Ballard Tours. Read our{' '}
                  <Link to="/privacy-policy" className="underline font-medium text-[#0f223d] hover:text-blue-700">
                    Privacy Policy
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleChoice('accepted')}
              className="px-4 py-2 rounded-lg bg-[#0f223d] hover:bg-[#19355c] text-white text-xs font-semibold transition"
            >
              {isEs ? 'Aceptar todas' : 'Accept All'}
            </button>
            <button
              type="button"
              onClick={() => handleChoice('essential')}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              {isEs ? 'Solo esenciales' : 'Essential Only'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
