import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Phone, Search, ChevronDown, ChevronUp, Check } from 'lucide-react';

const POPULAR_CODES = ['US', 'MX', 'CA', 'GB', 'ES', 'CO', 'AR', 'BR'];

const COUNTRIES = [
  { code: 'US', name: 'United States', nameEs: 'Estados Unidos', dial: '+1' },
  { code: 'MX', name: 'Mexico', nameEs: 'México', dial: '+52' },
  { code: 'CA', name: 'Canada', nameEs: 'Canadá', dial: '+1' },
  { code: 'GB', name: 'United Kingdom', nameEs: 'Reino Unido', dial: '+44' },
  { code: 'ES', name: 'Spain', nameEs: 'España', dial: '+34' },
  { code: 'CO', name: 'Colombia', nameEs: 'Colombia', dial: '+57' },
  { code: 'AR', name: 'Argentina', nameEs: 'Argentina', dial: '+54' },
  { code: 'BR', name: 'Brazil', nameEs: 'Brasil', dial: '+55' },
  { code: 'AF', name: 'Afghanistan', nameEs: 'Afganistán', dial: '+93' },
  { code: 'AL', name: 'Albania', nameEs: 'Albania', dial: '+355' },
  { code: 'DZ', name: 'Algeria', nameEs: 'Argelia', dial: '+213' },
  { code: 'AD', name: 'Andorra', nameEs: 'Andorra', dial: '+376' },
  { code: 'AO', name: 'Angola', nameEs: 'Angola', dial: '+244' },
  { code: 'AU', name: 'Australia', nameEs: 'Australia', dial: '+61' },
  { code: 'AT', name: 'Austria', nameEs: 'Austria', dial: '+43' },
  { code: 'BS', name: 'Bahamas', nameEs: 'Bahamas', dial: '+1242' },
  { code: 'BE', name: 'Belgium', nameEs: 'Bélgica', dial: '+32' },
  { code: 'BZ', name: 'Belize', nameEs: 'Belice', dial: '+501' },
  { code: 'BO', name: 'Bolivia', nameEs: 'Bolivia', dial: '+591' },
  { code: 'BG', name: 'Bulgaria', nameEs: 'Bulgaria', dial: '+359' },
  { code: 'CL', name: 'Chile', nameEs: 'Chile', dial: '+56' },
  { code: 'CN', name: 'China', nameEs: 'China', dial: '+86' },
  { code: 'CR', name: 'Costa Rica', nameEs: 'Costa Rica', dial: '+506' },
  { code: 'HR', name: 'Croatia', nameEs: 'Croacia', dial: '+385' },
  { code: 'CU', name: 'Cuba', nameEs: 'Cuba', dial: '+53' },
  { code: 'CZ', name: 'Czech Republic', nameEs: 'República Checa', dial: '+420' },
  { code: 'DK', name: 'Denmark', nameEs: 'Dinamarca', dial: '+45' },
  { code: 'DO', name: 'Dominican Republic', nameEs: 'República Dominicana', dial: '+1809' },
  { code: 'EC', name: 'Ecuador', nameEs: 'Ecuador', dial: '+593' },
  { code: 'EG', name: 'Egypt', nameEs: 'Egipto', dial: '+20' },
  { code: 'SV', name: 'El Salvador', nameEs: 'El Salvador', dial: '+503' },
  { code: 'FI', name: 'Finland', nameEs: 'Finlandia', dial: '+358' },
  { code: 'FR', name: 'France', nameEs: 'Francia', dial: '+33' },
  { code: 'DE', name: 'Germany', nameEs: 'Alemania', dial: '+49' },
  { code: 'GR', name: 'Greece', nameEs: 'Grecia', dial: '+30' },
  { code: 'GT', name: 'Guatemala', nameEs: 'Guatemala', dial: '+502' },
  { code: 'HN', name: 'Honduras', nameEs: 'Honduras', dial: '+504' },
  { code: 'HK', name: 'Hong Kong', nameEs: 'Hong Kong', dial: '+852' },
  { code: 'HU', name: 'Hungary', nameEs: 'Hungría', dial: '+36' },
  { code: 'IS', name: 'Iceland', nameEs: 'Islandia', dial: '+354' },
  { code: 'IN', name: 'India', nameEs: 'India', dial: '+91' },
  { code: 'ID', name: 'Indonesia', nameEs: 'Indonesia', dial: '+62' },
  { code: 'IE', name: 'Ireland', nameEs: 'Irlanda', dial: '+353' },
  { code: 'IL', name: 'Israel', nameEs: 'Israel', dial: '+972' },
  { code: 'IT', name: 'Italy', nameEs: 'Italia', dial: '+39' },
  { code: 'JM', name: 'Jamaica', nameEs: 'Jamaica', dial: '+1876' },
  { code: 'JP', name: 'Japan', nameEs: 'Japón', dial: '+81' },
  { code: 'KR', name: 'South Korea', nameEs: 'Corea del Sur', dial: '+82' },
  { code: 'LU', name: 'Luxembourg', nameEs: 'Luxemburgo', dial: '+352' },
  { code: 'MY', name: 'Malaysia', nameEs: 'Malasia', dial: '+60' },
  { code: 'NL', name: 'Netherlands', nameEs: 'Países Bajos', dial: '+31' },
  { code: 'NZ', name: 'New Zealand', nameEs: 'Nueva Zelanda', dial: '+64' },
  { code: 'NI', name: 'Nicaragua', nameEs: 'Nicaragua', dial: '+505' },
  { code: 'NO', name: 'Norway', nameEs: 'Noruega', dial: '+47' },
  { code: 'PA', name: 'Panama', nameEs: 'Panamá', dial: '+507' },
  { code: 'PY', name: 'Paraguay', nameEs: 'Paraguay', dial: '+595' },
  { code: 'PE', name: 'Peru', nameEs: 'Perú', dial: '+51' },
  { code: 'PH', name: 'Philippines', nameEs: 'Filipinas', dial: '+63' },
  { code: 'PL', name: 'Poland', nameEs: 'Polonia', dial: '+48' },
  { code: 'PT', name: 'Portugal', nameEs: 'Portugal', dial: '+351' },
  { code: 'PR', name: 'Puerto Rico', nameEs: 'Puerto Rico', dial: '+1787' },
  { code: 'RO', name: 'Romania', nameEs: 'Rumania', dial: '+40' },
  { code: 'RU', name: 'Russia', nameEs: 'Rusia', dial: '+7' },
  { code: 'SA', name: 'Saudi Arabia', nameEs: 'Arabia Saudita', dial: '+966' },
  { code: 'SG', name: 'Singapore', nameEs: 'Singapur', dial: '+65' },
  { code: 'ZA', name: 'South Africa', nameEs: 'Sudáfrica', dial: '+27' },
  { code: 'SE', name: 'Sweden', nameEs: 'Suecia', dial: '+46' },
  { code: 'CH', name: 'Switzerland', nameEs: 'Suiza', dial: '+41' },
  { code: 'TW', name: 'Taiwan', nameEs: 'Taiwán', dial: '+886' },
  { code: 'TH', name: 'Thailand', nameEs: 'Tailandia', dial: '+66' },
  { code: 'TR', name: 'Turkey', nameEs: 'Turquía', dial: '+90' },
  { code: 'UA', name: 'Ukraine', nameEs: 'Ucrania', dial: '+380' },
  { code: 'AE', name: 'United Arab Emirates', nameEs: 'Emiratos Árabes Unidos', dial: '+971' },
  { code: 'UY', name: 'Uruguay', nameEs: 'Uruguay', dial: '+598' },
  { code: 'VE', name: 'Venezuela', nameEs: 'Venezuela', dial: '+58' },
  { code: 'VN', name: 'Vietnam', nameEs: 'Vietnam', dial: '+84' },
];

function parseInitialPhone(value, defaultCode = 'MX') {
  const defaultCountry = COUNTRIES.find((c) => c.code === defaultCode) || COUNTRIES[0];
  if (!value || typeof value !== 'string') {
    return { country: defaultCountry, localNumber: '' };
  }
  const trimmed = value.trim();
  if (trimmed.startsWith('+')) {
    // Match longest dial code first
    const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    const matched = sorted.find((c) => trimmed.startsWith(c.dial + ' ') || trimmed === c.dial);
    if (matched) {
      return {
        country: matched,
        localNumber: trimmed.slice(matched.dial.length).trim(),
      };
    }
  }
  return { country: defaultCountry, localNumber: trimmed };
}

export default function PhoneInputWithCountry({
  value = '',
  onChange,
  lang = 'es',
  theme = 'light',
  required = false,
  placeholder = '555 123 4567',
  defaultCountryCode,
}) {
  const resolvedDefault = defaultCountryCode || (lang === 'es' ? 'MX' : 'US');
  const initial = parseInitialPhone(value, resolvedDefault);

  const [selectedCountry, setSelectedCountry] = useState(initial.country);
  const [localNumber, setLocalNumber] = useState(initial.localNumber);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Sync if value is cleared externally (e.g. form reset)
  useEffect(() => {
    if (!value) {
      setLocalNumber('');
    } else {
      const expected = localNumber.trim() ? `${selectedCountry.dial} ${localNumber.trim()}` : '';
      if (value !== expected) {
        const parsed = parseInitialPhone(value, selectedCountry.code);
        setSelectedCountry(parsed.country);
        setLocalNumber(parsed.localNumber);
      }
    }
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opening
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const emitChange = (country, number) => {
    const clean = number.trim();
    const formatted = clean ? `${country.dial} ${clean}` : '';
    if (onChange) onChange(formatted);
  };

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setSearch('');
    emitChange(country, localNumber);
  };

  const handleNumberChange = (e) => {
    const raw = e.target.value;
    setLocalNumber(raw);
    emitChange(selectedCountry, raw);
  };

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameEs.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dial.includes(q)
    );
  }, [search]);

  const popularList = useMemo(
    () => COUNTRIES.filter((c) => POPULAR_CODES.includes(c.code)),
    []
  );

  const isDark = theme === 'dark';

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-stretch rounded-xl border transition-all ${
          isDark
            ? 'bg-slate-950 border-white/15 focus-within:ring-2 focus-within:ring-amber-400'
            : 'bg-gray-50 border-gray-200 focus-within:ring-2 focus-within:ring-blue-900'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-2.5 border-r rounded-l-xl shrink-0 text-sm font-semibold transition-colors ${
            isDark
              ? 'border-white/15 text-white hover:bg-white/5'
              : 'border-gray-200 text-gray-800 hover:bg-gray-100'
          }`}
          aria-label={lang === 'es' ? 'Seleccionar código de país' : 'Select country code'}
        >
          <span className="font-bold tracking-tight">{selectedCountry.code}</span>
          <span className={isDark ? 'text-amber-300' : 'text-blue-900'}>{selectedCountry.dial}</span>
          {isOpen ? <ChevronUp size={15} className="opacity-70" /> : <ChevronDown size={15} className="opacity-70" />}
        </button>

        <div className="relative flex-1 flex items-center">
          <Phone
            size={16}
            className={`absolute left-3 pointer-events-none ${isDark ? 'text-slate-400' : 'text-gray-400'}`}
          />
          <input
            type="tel"
            required={required}
            value={localNumber}
            onChange={handleNumberChange}
            placeholder={placeholder}
            className={`w-full bg-transparent pl-9 pr-3 py-2.5 text-sm outline-none rounded-r-xl ${
              isDark ? 'text-white placeholder:text-slate-500' : 'text-gray-800 placeholder:text-gray-400'
            }`}
          />
        </div>
      </div>

      {isOpen && (
        <div
          className={`absolute left-0 mt-2 w-full min-w-[270px] rounded-2xl shadow-2xl border z-50 overflow-hidden ${
            isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-white border-gray-200 text-gray-800'
          }`}
        >
          <div className={`p-2.5 border-b ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
            <div className="relative flex items-center">
              <Search
                size={15}
                className={`absolute left-3 pointer-events-none ${isDark ? 'text-slate-400' : 'text-gray-400'}`}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'es'
                    ? 'Buscar país o lada (ej. México, +52)...'
                    : 'Search country or code (e.g. USA, +1)...'
                }
                className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-white/15 text-white placeholder:text-slate-500 focus:border-amber-400'
                    : 'bg-gray-50 border-blue-400 text-gray-800 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500'
                }`}
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {!search.trim() && (
              <>
                <div
                  className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-slate-400' : 'text-gray-400'
                  }`}
                >
                  {lang === 'es' ? 'Países Populares' : 'Popular Countries'}
                </div>
                {popularList.map((c) => {
                  const isSelected = c.code === selectedCountry.code;
                  return (
                    <button
                      key={`pop-${c.code}`}
                      type="button"
                      onClick={() => handleSelectCountry(c)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition-colors ${
                        isSelected
                          ? isDark
                            ? 'bg-amber-500/15 text-amber-300 font-semibold'
                            : 'bg-blue-50 text-blue-900 font-semibold'
                          : isDark
                          ? 'hover:bg-white/5 text-slate-200'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className="font-bold w-6 text-xs">{c.code}</span>
                        <span className="truncate">
                          {lang === 'es' ? c.nameEs : c.name}{' '}
                          <span className="opacity-50 text-xs">({c.code})</span>
                        </span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        <span className="font-semibold text-xs">{c.dial}</span>
                        {isSelected && <Check size={14} className={isDark ? 'text-amber-400' : 'text-blue-600'} />}
                      </span>
                    </button>
                  );
                })}
                <div
                  className={`px-3 py-1.5 mt-1 text-[11px] font-bold uppercase tracking-wider border-t ${
                    isDark ? 'text-slate-400 border-white/10' : 'text-gray-400 border-gray-100'
                  }`}
                >
                  {lang === 'es' ? 'Todos los Países' : 'All Countries'}
                </div>
              </>
            )}

            {filteredCountries.length === 0 ? (
              <div className="px-4 py-4 text-center text-xs opacity-60">
                {lang === 'es' ? 'No se encontraron países' : 'No countries found'}
              </div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition-colors ${
                      isSelected
                        ? isDark
                          ? 'bg-amber-500/15 text-amber-300 font-semibold'
                          : 'bg-blue-50 text-blue-900 font-semibold'
                        : isDark
                        ? 'hover:bg-white/5 text-slate-200'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="font-bold w-6 text-xs">{c.code}</span>
                      <span className="truncate">
                        {lang === 'es' ? c.nameEs : c.name}{' '}
                        <span className="opacity-50 text-xs">({c.code})</span>
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-xs">{c.dial}</span>
                      {isSelected && <Check size={14} className={isDark ? 'text-amber-400' : 'text-blue-600'} />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
