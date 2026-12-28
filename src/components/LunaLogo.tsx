import lunaLogo from "@/assets/luna-logo.png";
import { useEffect, useState } from "react";

type Festival = {
  name: string;
  from: string;
  to: string;
  ring: string;
  glow: string;
  mark: string;
  markLabel: string;
};

/**
 * Seasonal accents for the existing LUNA mark.
 * Fixed-date occasions use the India calendar so every visitor sees the same
 * edition at the same time. Variable-date festivals need an annually verified
 * date entry before being enabled; we never guess lunar-calendar dates.
 */
const FESTIVALS: Festival[] = [
  { name: "New Year", from: "12-30", to: "01-02", ring: "#8ee6ff", glow: "#3fa9ff", mark: "✦", markLabel: "New Year sparkle" },
  { name: "Pongal", from: "01-13", to: "01-17", ring: "#ffd479", glow: "#ff9f43", mark: "🌾", markLabel: "Pongal harvest" },
  { name: "Republic Day", from: "01-25", to: "01-27", ring: "#7ee6a5", glow: "#ff9f43", mark: "✦", markLabel: "Tricolour celebration" },
  { name: "Independence Day", from: "08-14", to: "08-16", ring: "#8ff0b6", glow: "#ff9f43", mark: "✦", markLabel: "Tricolour celebration" },
  { name: "Christmas", from: "12-20", to: "12-27", ring: "#ff8f8f", glow: "#6fe7a0", mark: "❄", markLabel: "Christmas snowflake" },
];

function inRange(date: Date, from: string, to: string) {
  const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

function indiaCalendarDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "01";
  return new Date(Number(part("year")), Number(part("month")) - 1, Number(part("day")));
}

export function festivalFor(date: Date): Festival | null {
  return FESTIVALS.find((festival) => inRange(date, festival.from, festival.to)) ?? null;
}

export function LunaLogo({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const [festival, setFestival] = useState<Festival | null>(null);

  useEffect(() => {
    const refreshFestival = () => setFestival(festivalFor(indiaCalendarDate()));
    refreshFestival();
    // Refresh while the app stays open across an occasion boundary.
    const interval = window.setInterval(refreshFestival, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span
      className={`luna-logo-badge relative inline-flex items-center justify-center overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
      title={festival ? `Happy ${festival.name} from StudyLuna` : "StudyLuna"}
      data-festival={festival?.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") ?? "none"}
    >
      <img
        src={lunaLogo}
        alt="StudyLuna logo"
        width={size}
        height={size}
        className="animate-float h-full w-full rounded-full object-contain transition-transform duration-300 group-hover:scale-110"
      />
      {festival && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow: `0 0 0 2px ${festival.ring}, 0 0 18px ${festival.glow}`,
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-0.5 -top-1 z-10 flex items-center justify-center rounded-full border border-white/50 bg-slate-950/85 shadow-lg"
            style={{
              width: Math.max(13, size * 0.42),
              height: Math.max(13, size * 0.42),
              fontSize: Math.max(8, size * 0.25),
              lineHeight: 1,
            }}
          >
            {festival.mark}
          </span>
          <span className="sr-only">{festival.markLabel}</span>
        </>
      )}
go from "@/assets/luna-logo.png";
import { useEffect, useState } from "react";

type Festival = {
  name: string;
  from: string;
  to: string;
  ring: string;
  glow: string;
  mark: string;
  markLabel: string;
};

/**
 * Seasonal accents for the existing LUNA mark.
 * Fixed-date occasions use the India calendar so every visitor sees the same
 * edition at the same time. Variable-date festivals need an annually verified
 * date entry before being enabled; we never guess lunar-calendar dates.
 */
const FESTIVALS: Festival[] = [
  { name: "New Year", from: "12-30", to: "01-02", ring: "#8ee6ff", glow: "#3fa9ff", mark: "✦", markLabel: "New Year sparkle" },
  { name: "Pongal", from: "01-13", to: "01-17", ring: "#ffd479", glow: "#ff9f43", mark: "🌾", markLabel: "Pongal harvest" },
  { name: "Republic Day", from: "01-25", to: "01-27", ring: "#7ee6a5", glow: "#ff9f43", mark: "✦", markLabel: "Tricolour celebration" },
  { name: "Independence Day", from: "08-14", to: "08-16", ring: "#8ff0b6", glow: "#ff9f43", mark: "✦", markLabel: "Tricolour celebration" },
  { name: "Christmas", from: "12-20", to: "12-27", ring: "#ff8f8f", glow: "#6fe7a0", mark: "❄", markLabel: "Christmas snowflake" },
];

function inRange(date: Date, from: string, to: string) {
  const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

function indiaCalendarDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "01";
  return new Date(Number(part("year")), Number(part("month")) - 1, Number(part("day")));
}

export function festivalFor(date: Date): Festival | null {
  return FESTIVALS.find((festival) => inRange(date, festival.from, festival.to)) ?? null;
}

export function LunaLogo({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const [festival, setFestival] = useState<Festival | null>(null);

  useEffect(() => {
    const refreshFestival = () => setFestival(festivalFor(indiaCalendarDate()));
    refreshFestival();
    // Refresh while the app stays open across an occasion boundary.
    const interval = window.setInterval(refreshFestival, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span
      className={`luna-logo-badge relative inline-flex items-center justify-center overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
      title={festival ? `Happy ${festival.name} from StudyLuna` : "StudyLuna"}
      data-festival={festival?.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") ?? "none"}
    >
      {festival && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow: `0 0 0 2px ${festival.ring}, 0 0 18px ${festival.glow}`,
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-0.5 -top-1 z-10 flex items-center justify-center rounded-full border border-white/50 bg-slate-950/85 shadow-lg"
            style={{
              width: Math.max(13, size * 0.42),
              height: Math.max(13, size * 0.42),
              fontSize: Math.max(8, size * 0.25),
              lineHeight: 1,
            }}
          >
            {festival.mark}
          </span>
          <span className="sr-only">{festival.markLabel}</span>
        </>
      )}
      <img
        src={lunaLogo}
        alt="StudyLuna logo"
        width={size}
        height={size}
        className="animate-float h-full w-full rounded-full object-contain transition-transform duration-300 group-hover:scale-110"
      />
    </span>
  );
}
