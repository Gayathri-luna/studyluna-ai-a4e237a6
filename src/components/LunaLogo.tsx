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

/**
 * Fixed-date observances plus a year-specific calendar for lunar festivals.
 * Add each year's confirmed dates here; never guess movable festival dates.
 * The original LUNA artwork remains unchanged.
 */
const FIXED_FESTIVALS: DatedFestival[] = [
  { name: "New Year's Day", date: "01-01", style: "newYear" },
  { name: "Lohri", date: "01-13", style: "harvest" },
  { name: "Makar Sankranti", date: "01-14", style: "harvest" },
  { name: "Pongal", date: "01-15", style: "harvest" },
  { name: "Mattu Pongal", date: "01-16", style: "harvest" },
  { name: "Kanuma", date: "01-17", style: "harvest" },
  { name: "Republic Day", date: "01-26", style: "national" },
  { name: "Basant Panchami", date: "02-14", style: "flowers" },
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

// Dates below follow the 2027 Andhra Pradesh Government holiday calendar.
// Dates for moon-based observances can vary by local tradition and moon sighting.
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
    { name: "Christmas", date: "12-25", style: "winter" },
  ],
};

function festivalFor(date: Date): Festival | null {
  const monthDay = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const yearly = YEARLY_FESTIVALS[date.getFullYear()] ?? [];
  const match = [...yearly, ...FIXED_FESTIVALS].find((festival) => festival.date === monthDay);
  if (!match) return null;
  return { name: match.name, ...FESTIVAL_STYLES[match.style] };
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
    const updateFestival = () => setFestival(festivalFor(new Date()));
    updateFestival();
    const interval = window.setInterval(updateFestival, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span
      className={`luna-logo-badge relative inline-flex items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
      title={festival ? `StudyLuna celebrates ${festival.name}` : "StudyLuna"}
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
        className="animate-float h-full w-full rounded-full object-contain transition-transform duration-300 group-hover:scale-110"
      />
      {festival && <span className="sr-only">{festival.name}: {festival.decorationLabel}</span>}
    </span>
  );
}
