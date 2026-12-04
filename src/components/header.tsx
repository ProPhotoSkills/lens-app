import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const PPS_YELLOW = "#f8e800";

/**
 * Kopfzeile (gelber Balken). v22: PPS UI-Standard v3 (wie Scout v20 / Member) –
 * links die App-Marke: Lens-Icon 44/34 px, „Lens“ dunkel als Seiten-Überschrift, ProPhotoSkills-Logo
 * (Computer daneben mit Trennstrich, Handy klein mit „by“ darunter). Höhe 61 px, Handy 51 px.
 * Wie PPS Books: Logo ist kein Link nach draußen (Google-Play-Regel für eine spätere Android-Hülle).
 */
export function Header({ right }: { right?: ReactNode }) {
  return (
    <header style={{ backgroundColor: PPS_YELLOW }} className="border-b border-black/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
        <AppMarke name="Lens" icon="/icon-192.png" />
        <div className="flex items-center gap-2 shrink-0">{right}</div>
      </div>
    </header>
  );
}

export function AppMarke({ name, icon }: { name: string; icon: string }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5 text-stone-900">
      <img
        src={icon}
        alt=""
        width={44}
        height={44}
        className="h-[34px] w-[34px] shrink-0 rounded-[22%] shadow-[0_2px_6px_rgba(0,0,0,0.25)] sm:h-[44px] sm:w-[44px]"
      />
      <span className="flex min-w-0 flex-col items-start sm:flex-row sm:items-center sm:gap-3">
        <h1 translate="no" className="m-0 text-[19px] font-black leading-none tracking-[-0.01em] text-stone-900 sm:text-2xl">
          {name}
        </h1>
        <span translate="no" className="mt-[3px] flex items-center gap-1 sm:mt-0 sm:h-6 sm:border-l sm:border-black/25 sm:pl-3">
          <i className="text-[9px] leading-none font-bold not-italic uppercase tracking-[0.12em] opacity-75 sm:hidden">by</i>
          <img src="/assets/photoskills-logo.png" alt="ProPhotoSkills" className="h-3 w-auto max-w-none sm:h-6" />
        </span>
      </span>
    </Link>
  );
}
