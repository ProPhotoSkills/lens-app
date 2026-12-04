import type { ComponentType } from "react";

// v1 (04.12.2026): Handy-Leiste unten – PPS UI-Standard v4 (wie Member / Scout v21).
// Nur unter 640 px sichtbar. Fünf Punkte, der mittlere ist der große gelbe Hauptknopf.
export type LeistenPunkt = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  aktiv?: boolean;
  mitte?: boolean;
  zahl?: number;
  onClick: () => void;
};

export function UntenLeiste({ punkte, label }: { punkte: LeistenPunkt[]; label: string }) {
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t border-[#333] bg-[#111] px-1 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] sm:hidden"
    >
      {punkte.map((p) => {
        const I = p.icon;
        return (
          <button
            key={p.id}
            type="button"
            onClick={p.onClick}
            aria-current={p.aktiv ? "page" : undefined}
            className={`relative flex min-w-0 flex-col items-center gap-[3px] py-0.5 text-[10.5px] font-semibold leading-[1.1] [-webkit-tap-highlight-color:transparent] ${p.aktiv ? "text-[#f8e800]" : "text-[#bbb]"}`}
          >
            {p.mitte ? (
              <span className="-mt-6 grid h-[52px] w-[52px] place-items-center rounded-full border-[3px] border-[#111] bg-[#f8e800] text-[#111] shadow-[0_4px_14px_rgba(0,0,0,0.5)]">
                <I className="h-6 w-6" />
              </span>
            ) : (
              <I className="h-[22px] w-[22px]" />
            )}
            <span className="max-w-full truncate px-0.5">{p.label}</span>
            {p.zahl ? (
              <b className="absolute -top-1 left-[calc(50%+6px)] h-[17px] min-w-[17px] rounded-full bg-[#f8e800] px-1 text-center text-[10px] font-extrabold leading-[17px] text-[#111]">
                {p.zahl > 99 ? "99+" : p.zahl}
              </b>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
