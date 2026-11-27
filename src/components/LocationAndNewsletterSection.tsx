import { CalendarCheck, CheckCircle2, Clock, Mail, MapPin, Navigation, Phone, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ASSETS, OFFICIAL_LINKS } from '../data/menu.ts';
import { getBilbaoOpeningStatus } from '../utils/whatsapp.ts';

const SCHEDULE_ROWS = [
  { label: 'Lunes a Jueves', hours: '7:00 – 23:00', matches: (d: number) => d >= 1 && d <= 4 },
  { label: 'Viernes a Domingo', hours: '7:00 – 23:30', matches: (d: number) => d === 0 || d === 5 || d === 6 },
];

export default function LocationAndNewsletterSection() {
  const status = useMemo(() => getBilbaoOpeningStatus(), []);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setEmailError('Introduce un correo electrónico válido (ej. tu@correo.es).');
      return;
    }
    setEmailError('');
    setSubscribed(true);
  };

  return (
    <>
      {/* Encuéntranos — Bilbao Plaza Circular */}
      <section
        id="encuentranos"
        aria-label="Ubicación y horario en Plaza Circular 2, Bilbao"
        className="border-t border-white/10 bg-[#050505] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
                Centro de Bilbao · Junto a la estación de Abando
              </p>
              <h2 className="font-display mt-1 text-[clamp(2.5rem,5vw,4.3rem)] leading-[0.92] text-white uppercase">
                Encuéntranos
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black px-4 py-2 text-xs font-semibold">
              <span
                className={`h-2.5 w-2.5 rounded-full ${status.isOpen ? 'bg-emerald-400' : 'bg-buey-red'}`}
                aria-hidden="true"
              />
              <span className="text-white">{status.label}</span>
              <span className="text-buey-gray">· {status.detail}</span>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Metro-style Bilbao schematic map */}
            <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-white/10 bg-black flex flex-col justify-between">
              <div className="relative p-5 sm:p-7">
                <svg
                  viewBox="0 0 680 340"
                  role="img"
                  aria-label="Mapa esquemático de la Línea Take a buey en el centro de Bilbao: Plaza Circular 2 junto a la estación de Abando"
                  className="w-full h-auto"
                >
                  <rect width="680" height="340" rx="14" fill="#070707" />
                  {/* Subtle city grid lines */}
                  <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                    <line x1="0" y1="85" x2="680" y2="85" />
                    <line x1="0" y1="170" x2="680" y2="170" />
                    <line x1="0" y1="255" x2="680" y2="255" />
                    <line x1="170" y1="0" x2="170" y2="340" />
                    <line x1="340" y1="0" x2="340" y2="340" />
                    <line x1="510" y1="0" x2="510" y2="340" />
                  </g>

                  {/* Ría de Bilbao curve */}
                  <path
                    d="M 40,295 C 180,260 280,235 420,165 C 510,120 590,85 655,60"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <text x="515" y="138" fill="#8E8E8E" fontSize="11" fontFamily="Poppins, sans-serif">
                    Ría de Bilbao
                  </text>

                  {/* Yellow Metro Line L1 */}
                  <path
                    d="M 70,195 L 220,175 L 365,175 L 545,215"
                    fill="none"
                    stroke="#F9B233"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Moyua Stop */}
                  <circle cx="220" cy="175" r="9" fill="#000000" stroke="#F9B233" strokeWidth="3.5" />
                  <text x="220" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="600" fontFamily="Poppins, sans-serif">
                    Moyua
                  </text>

                  {/* Zazpikaleak Stop */}
                  <circle cx="545" cy="215" r="9" fill="#000000" stroke="#F9B233" strokeWidth="3.5" />
                  <text x="545" y="242" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="600" fontFamily="Poppins, sans-serif">
                    Zazpikaleak
                  </text>

                  {/* Indautxu Stop */}
                  <circle cx="70" cy="195" r="8" fill="#000000" stroke="#F9B233" strokeWidth="3.5" />
                  <text x="70" y="222" textAnchor="middle" fill="#8E8E8E" fontSize="12" fontFamily="Poppins, sans-serif">
                    Indautxu
                  </text>

                  {/* Plaza Circular 2 / Abando Highlighted Station */}
                  <circle cx="365" cy="175" r="34" fill="rgba(249,178,51,0.15)" />
                  <circle cx="365" cy="175" r="16" fill="#DD3333" stroke="#F9B233" strokeWidth="4" />
                  <text
                    x="365"
                    y="124"
                    textAnchor="middle"
                    fill="#F9B233"
                    fontSize="20"
                    fontFamily="Bebas Neue, sans-serif"
                    letterSpacing="1.5"
                  >
                    TAKE A BUEY · PLAZA CIRCULAR 2
                  </text>
                  <text
                    x="365"
                    y="212"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="Poppins, sans-serif"
                  >
                    Metro Abando (Salida Plaza Circular)
                  </text>
                </svg>
              </div>

              <div className="border-t border-white/10 bg-[#0b0b0b] px-5 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={ASSETS.anden}
                    alt="Andén Take a buey Bilbao"
                    width={96}
                    height={54}
                    loading="lazy"
                    className="h-10 w-16 rounded object-cover"
                  />
                  <p className="text-xs text-white/80">
                    <strong className="text-buey-yellow">Plaza Circular 2</strong>, 48008 Bilbao · A 1 minuto de la estación de Abando.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact & Schedule details */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-black p-6">
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-buey-yellow" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold tracking-wider text-buey-gray uppercase">Dirección</p>
                    <p className="text-base font-semibold text-white">Plaza Circular 2, 48008 Bilbao</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-buey-yellow" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold tracking-wider text-buey-gray uppercase">Teléfono</p>
                      <a href="tel:+34944454262" className="text-sm font-semibold text-white hover:text-buey-yellow">
                        944 454 262
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-buey-yellow" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold tracking-wider text-buey-gray uppercase">Correo</p>
                      <a href="mailto:info@takeabuey.com" className="text-sm font-semibold text-white hover:text-buey-yellow">
                        info@takeabuey.com
                      </a>
                    </div>
                  </div>
                </div>

                {/* Opening hours */}
                <div className="rounded-xl border border-white/10 bg-[#0b0b0b] p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wider text-buey-yellow uppercase">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Horario de Bilbao</span>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {SCHEDULE_ROWS.map((row) => {
                      const active = row.matches(status.dayIndex);
                      return (
                        <li
                          key={row.label}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                            active ? 'bg-buey-yellow/15 text-white font-semibold' : 'text-white/70'
                          }`}
                        >
                          <span>
                            {row.label}
                            {active && <span className="ml-2 text-[11px] text-buey-yellow uppercase">(Hoy)</span>}
                          </span>
                          <span className="tabular-nums">{row.hours}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={OFFICIAL_LINKS.googleMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-buey-yellow px-3.5 py-3 text-xs font-bold text-black uppercase transition hover:bg-[#ffc14e]"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    <span>Cómo llegar</span>
                  </a>
                  <a
                    href={OFFICIAL_LINKS.reservas}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-3.5 py-3 text-xs font-bold text-white uppercase transition hover:border-buey-yellow hover:text-buey-yellow"
                  >
                    <CalendarCheck className="h-4 w-4 text-buey-yellow" aria-hidden="true" />
                    <span>Reserva mesa</span>
                  </a>
                </div>

                <a
                  href={OFFICIAL_LINKS.googleReview}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0b0b0b] px-4 py-2.5 text-xs font-semibold text-white/85 transition hover:border-buey-yellow/50 hover:text-buey-yellow"
                >
                  <Star className="h-4 w-4 text-buey-yellow" aria-hidden="true" />
                  <span>¿Ya nos visitaste? Déjanos tu reseña en Google</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Súbete al vagón — Newsletter */}
      <section
        id="vagon"
        aria-label="Súbete al vagón de Take a buey"
        className="relative overflow-hidden border-t border-black bg-buey-yellow py-14 text-black sm:py-16"
      >
        {/* Subtle hazard metro strip top & bottom */}
        <div className="metro-gap-strip absolute inset-x-0 top-0 h-2" aria-hidden="true" />

        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
          <div className="max-w-lg">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-black/75">
              Línea Take a buey · Bilbao
            </p>
            <h2 className="font-display mt-1 text-4xl leading-none uppercase sm:text-5xl">
              Súbete al vagón de Take a buey
            </h2>
            <p className="mt-2 text-sm font-medium text-black/80">
              Entérate antes que nadie de nuevas paradas, ediciones limitadas y desafíos en Plaza Circular.
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div
                role="status"
                className="flex items-center justify-center gap-2.5 rounded-2xl bg-black px-5 py-4 text-sm font-bold text-buey-yellow shadow-xl"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>¡Billete validado! Ya formas parte del vagón de Take a buey.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2 sm:flex-row">
                <div className="flex-1">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Correo electrónico
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="tu@correo.es"
                    className="w-full rounded-xl border-2 border-black bg-white px-4 py-3 text-black placeholder:text-black/50 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="touch-target shrink-0 rounded-xl bg-black px-6 py-3 text-xs font-bold tracking-wider text-buey-yellow uppercase transition hover:bg-[#1a1a1a]"
                >
                  Subirme al vagón
                </button>
              </form>
            )}
            {emailError && (
              <p role="alert" className="mt-2 text-xs font-bold text-[#7c0c0c]">
                {emailError}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
