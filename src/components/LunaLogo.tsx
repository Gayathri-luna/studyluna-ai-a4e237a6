import lunaLogo from "@/assets/luna-logo.png";
import { useEffect, useState } from "react";

type Festival = {
  name: string;
  ring: string;
  glow: string;
  decoration: string;
  decorationLabel: string;
};

const FESTIVAL_STYLES = {
  harvest: { ring: "#ffd479", glow: "#ff9f43", decoration: "🌾", decorationLabel: "harvest celebration" },
  lights: { ring: "#ffd257", glow: "#ff7a2f", decoration: "🪔", decorationLabel: "festival of lights" },
  colours: { ring: "#ff8ad1", glow: "#7c5cff", decoration: "🎨", decorationLabel: "colours celebration" },
  flowers: { ring: "#ffb4d6", glow: "#e879b9", decoration: "🌸", decorationLabel: "flower celebration" },
  moon: { ring: "#d8c7ff", glow: "#8b78ff", decoration: "🌙", decorationLabel: "moon celebration" },
  devotion: { ring: "#ffc078", glow: "#e87935", decoration: "✨", decorationLabel: "cultural celebration" },
  national: { ring: "#8ff0b6", glow: "#ff9f43", decoration: "🇮🇳", decorationLabel: "India tricolour" },
  winter: { ring: "#ff8f8f", glow: "#6fe7a0", decoration: "🎄", decorationLabel: "winter celebration" },
  newYear: { ring: "#8ee6ff", glow: "#3fa9ff", decoration: "✨", decorationLabel: "new year sparkle" },
} satisfies Record<string, Omit<Festival, "name">>;

type FestivalStyle = keyof typeof FESTIVAL_STYLES;
type DatedFestival = { name: string; date: string; style: FestivalStyle };

const FIXED_FESTIVALS: DatedFestival[] = [
  { name: "New Year's Day", date: "01-01", style: "newYear" },
  { name: "Lohri", date: "01-13", style: "harvest" },
  { name: "Makar Sankranti", date: "01-14", style: "harvest" },
  { name: "Pongal", date: "01-15", style: "harvest" },
  { name: "Mattu Pongal", date: "01-16", style: "harvest" },
  { name: "Kanuma", date: "01-17", style: "harvest" },
  { name: "Republic Day", date: "01-26", style: "national" },
  { name: "International Women's Day", date: "03-08", style: "flowers" },
  { name: "April Fools' Day", date: "04-01", style: "colours" },
  { name: "May Day", date: "05-01", style: "national" },
  { name: "World Environment Day", date: "06-05", style: "flowers" },
  { name: "International Yoga Day", date: "06-21", style: "devotion" },
  { name: "Friendship Day", date: "08-01", style: "flowers" },
  { name: "Independence Day", date: "08-15", style: "national" },
  { name: "Teachers' Day", date: "09-05", style: "flowers" },
  { name: "Gandhi Jayanti", date: "10-02", style: "national" },
  { name: "Children's Day", date: "11-14", style: "colours" },
  { name: "Christmas Eve", date: "12-24", style: "winter" },
  { name: "Christmas", date: "12-25", style: "winter" },
  { name: "New Year's Eve", date: "12-31", style: "newYear" },
];

// Year-specific dates for movable observances. Confirm against local calendars
// each year; moon-sighting dates can vary by region and community.
const YEARLY_FESTIVALS: Record<number, DatedFestival[]> = {
  2027: [
    { name: "Bhogi", date: "01-14", style: "harvest" },
    { name: "Pongal / Sankranti", date: "01-15", style: "harvest" },
    { name: "Kanuma", date: "01-16", style: "harvest" },
    { name: "Maha Shivaratri", date: "03-06", style: "devotion" },
    { name: "Eid al-Fitr (Ramzan)", date: "03-10", style: "moon" },
    { name: "Holika Dahan", date: "03-21", style: "colours" },
    { name: "Holi", date: "03-22", style: "colours" },
    { name: "Good Friday", date: "03-26", style: "devotion" },
    { name: "Easter", date: "03-28", style: "flowers" },
    { name: "Ugadi", date: "04-07", style: "flowers" },
    { name: "Gudi Padwa", date: "04-07", style: "flowers" },
    { name: "Vishu / Tamil New Year", date: "04-14", style: "harvest" },
    { name: "Baisakhi / Vaisakhi", date: "04-14", style: "harvest" },
    { name: "Sri Rama Navami", date: "04-15", style: "devotion" },
    { name: "Mahavir Jayanti", date: "04-19", style: "devotion" },
    { name: "Eid al-Adha (Bakrid)", date: "05-17", style: "moon" },
    { name: "Buddha Purnima", date: "05-20", style: "moon" },
    { name: "Muharram", date: "06-16", style: "moon" },
    { name: "Rath Yatra", date: "07-05", style: "devotion" },
    { name: "Raksha Bandhan", date: "08-17", style: "flowers" },
    { name: "Janmashtami", date: "08-25", style: "devotion" },
    { name: "Ganesh Chaturthi", date: "09-04", style: "devotion" },
    { name: "Onam", date: "09-12", style: "flowers" },
    { name: "Navratri begins", date: "09-30", style: "devotion" },
    { name: "Durga Puja", date: "10-06", style: "devotion" },
    { name: "Dussehra / Vijayadashami", date: "10-09", style: "devotion" },
    { name: "Karwa Chauth", date: "10-18", style: "moon" },
    { name: "Naraka Chaturdashi", date: "10-28", style: "lights" },
    { name: "Diwali", date: "10-29", style: "lights" },
    { name: "Govardhan Puja", date: "10-30", style: "devotion" },
    { name: "Bhai Dooj", date: "10-31", style: "flowers" },
    { name: "Chhath Puja", date: "11-04", style: "harvest" },
    { name: "Guru Nanak Jayanti", date: "11-14", style: "devotion" },
  ],
};

// Keep the original seasonal windows while the expanded calendar is maintained.
const LEGACY_SEASONAL_WINDOWS = [
  { name: "New Year", from: "12-30", to: "01-02", style: "newYear" as const },
  { name: "Pongal", from: "01-13", to: "01-17", style: "harvest" as const },
  { name: "Republic Day", from: "01-25", to: "01-27", style: "national" as const },
  { name: "Independence Day", from: "08-14", to: "08-16", style: "national" as const },
  { name: "Christmas", from: "12-20", to: "12-27", style: "winter" as const },
];

function indiaCalendarDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "01";

  return new Date(Number(part("year")), Number(part("month")) - 1, Number(part("day")));
}

function inRange(date: Date, from: string, to: string) {
  const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

export function festivalFor(date: Date): Festival | null {
  const monthDay = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const yearly = YEARLY_FESTIVALS[date.getFullYear()] ?? [];
  const datedMatch = [...yearly, ...FIXED_FESTIVALS].find((festival) => festival.date === monthDay);
  if (datedMatch) return { name: datedMatch.name, ...FESTIVAL_STYLES[datedMatch.style] };

  const seasonalMatch = LEGACY_SEASONAL_WINDOWS.find((festival) =>
    inRange(date, festival.from, festival.to),
  );
  if (!seasonalMatch) return null;
  return { name: seasonalMatch.name, ...FESTIVAL_STYLES[seasonalMatch.style] };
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
    const interval = window.setInterval(refreshFestival, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span
      className={`luna-logo-badge relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-full border border-violet-200 bg-white p-1 shadow-[0_2px_10px_rgba(91,65,150,.16)] ${className}`}
      style={{ width: size, height: size }}
      title={festival ? `StudyLuna celebrates ${festival.name}` : "StudyLuna"}
      data-festival={festival?.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") ?? "none"}
    >
      {festival && (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ boxShadow: `0 0 0 2px ${festival.ring}, 0 0 18px ${festival.glow}` }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-1 -top-1 z-10 flex items-center justify-center rounded-full border border-white/60 bg-slate-950 shadow-md"
            style={{
              width: Math.max(16, size * 0.48),
              height: Math.max(16, size * 0.48),
              fontSize: Math.max(10, size * 0.29),
              lineHeight: 1,
            }}
          >
            {festival.decoration}
          </span>
        </>
      )}
      <img
        src={lunaLogo}
        alt="StudyLuna logo"
        width={size}
        height={size}
        className="animate-float relative z-[1] h-full w-full rounded-full bg-white object-contain p-0.5 opacity-100 drop-shadow-[0_1px_2px_rgba(35,20,70,.28)] transition-transform duration-300 group-hover:scale-110"
      />
      {festival && <span className="sr-only">{festival.name}: {festival.decorationLabel}</span>}
    </span>
  );
}
