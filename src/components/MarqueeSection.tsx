const TOP_COPY =
  'ON EGIN · QUE APROVECHE · BUON APPETITO · BON APPÉTIT · ENJOY YOUR MEAL · GENIETEN · BOM PROVEITO · GENIESSEN · ';

const BOTTOM_COPY =
  'LÍNEA TAKE A BUEY · PLAZA CIRCULAR 2 · BLEND AMAREN 30% BUEY + 70% VACA · BILBAO · SIN MIEDO AL CHORREO · ';

export default function MarqueeSection() {
  return (
    <section
      aria-label="Lemas y paradas de Take a buey"
      className="relative overflow-hidden border-y border-white/10 bg-black py-4 select-none"
    >
      {/* Top yellow metro strip */}
      <div className="-rotate-[1.1deg] bg-buey-yellow py-2.5 text-black shadow-lg">
        <div data-marquee-track="1" className="marquee-track items-center gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="font-display whitespace-nowrap text-xl tracking-[0.08em] uppercase sm:text-2xl"
            >
              {TOP_COPY}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom black strip moving opposite */}
      <div className="mt-2 rotate-[0.9deg] border-y border-white/15 bg-[#0d0d0d] py-2 text-white">
        <div data-marquee-track="-1" className="marquee-track items-center gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="font-display whitespace-nowrap text-lg tracking-[0.12em] text-buey-yellow uppercase sm:text-xl"
            >
              {BOTTOM_COPY}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
