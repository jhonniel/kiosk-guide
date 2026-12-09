"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { ScrollFadeContainer } from "@/components/kiosk/scroll-fade-container";
import { useKiosk } from "@/hooks/use-kiosk";
import { localized, pickLang, type Language } from "@/lib/i18n/translations";
import { formatLocalized } from "@/lib/i18n/date-format";
import { cn } from "@/lib/utils";
import {
  getEventDetailPack,
  type EventScheduleItem,
} from "@/features/events/event-details";
import type { Event } from "@prisma/client";

type EventCategory = "event" | "program" | "notice" | "advisory";

const CATEGORY_META: Record<
  EventCategory,
  {
    en: string;
    fil: string;
    bis: string;
    dot: string;
    badge: string;
    pill: string;
  }
> = {
  event: {
    en: "Event",
    fil: "Kaganapan",
    bis: "Kalihokan",
    dot: "bg-violet-500",
    badge: "bg-violet-500 text-white",
    pill: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  program: {
    en: "Program",
    fil: "Programa",
    bis: "Programa",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500 text-white",
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  notice: {
    en: "Notice",
    fil: "Abiso",
    bis: "Pahibalo",
    dot: "bg-blue-500",
    badge: "bg-blue-500 text-white",
    pill: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  advisory: {
    en: "Advisory",
    fil: "Paalala",
    bis: "Pahimangno",
    dot: "bg-rose-500",
    badge: "bg-rose-500 text-white",
    pill: "bg-rose-50 text-rose-700 ring-rose-100",
  },
};

const FILTERS: Array<"all" | EventCategory> = [
  "all",
  "event",
  "program",
  "notice",
  "advisory",
];

function classifyEvent(title: string): EventCategory {
  const t = title.toLowerCase();
  if (/advisory|warning|typhoon|alert|preparedness|disaster/.test(t)) return "advisory";
  if (/notice|session|sanggunian|meeting|announcement|hearing/.test(t)) return "notice";
  if (
    /program|mission|fair|market|orientation|training|forum|kadiwa|clean|eco|dive|coastal|health|medical/.test(
      t
    )
  ) {
    return "program";
  }
  return "event";
}

function eventTone(title: string) {
  const category = classifyEvent(title);
  if (category === "event") {
    return {
      badge: "bg-violet-50 text-violet-800 ring-violet-100",
      accent: "from-violet-50 via-white to-fuchsia-50/40",
      chip: "bg-violet-100/80 text-violet-800",
      header: "from-violet-600 to-indigo-700",
    };
  }
  if (category === "program") {
    return {
      badge: "bg-emerald-50 text-emerald-800 ring-emerald-100",
      accent: "from-emerald-50 via-white to-teal-50/40",
      chip: "bg-emerald-100/80 text-emerald-800",
      header: "from-emerald-500 to-teal-600",
    };
  }
  if (category === "notice") {
    return {
      badge: "bg-blue-50 text-blue-800 ring-blue-100",
      accent: "from-blue-50 via-white to-sky-50/40",
      chip: "bg-blue-100/80 text-blue-800",
      header: "from-blue-500 to-indigo-600",
    };
  }
  return {
    badge: "bg-rose-50 text-rose-800 ring-rose-100",
    accent: "from-rose-50 via-white to-orange-50/40",
    chip: "bg-rose-100/80 text-rose-800",
    header: "from-rose-500 to-red-600",
  };
}

function formatEventWhen(start: Date, end: Date | null, language: Language) {
  if (end && !isSameDay(start, end)) {
    return `${formatLocalized(start, "MMM d", language)} – ${formatLocalized(end, "MMM d, yyyy", language)}`;
  }
  return formatLocalized(start, "MMM d, yyyy", language);
}

function pickField(language: Language, en?: string, fil?: string, bis?: string) {
  if (language === "fil") return fil || en || "";
  if (language === "bis") return bis || en || "";
  return en || "";
}

function pickList(language: Language, en?: string[], fil?: string[], bis?: string[]) {
  if (language === "fil") return fil?.length ? fil : en ?? [];
  if (language === "bis") return bis?.length ? bis : en ?? [];
  return en ?? [];
}

type ScheduleDay = {
  key: string;
  labelEn: string;
  labelFil: string;
  labelBis: string;
  items: EventScheduleItem[];
};

function groupScheduleByDay(schedule: EventScheduleItem[]): ScheduleDay[] {
  const days: ScheduleDay[] = [];
  const indexByKey = new Map<string, number>();

  for (const item of schedule) {
    const key = item.dayEn;
    const existing = indexByKey.get(key);
    if (existing === undefined) {
      indexByKey.set(key, days.length);
      days.push({
        key,
        labelEn: item.dayEn,
        labelFil: item.dayFil,
        labelBis: item.dayBis,
        items: [item],
      });
    } else {
      days[existing].items.push(item);
    }
  }

  return days;
}

function eventTouchesDay(event: Event, day: Date) {
  const start = new Date(event.startDate);
  const end = event.endDate ? new Date(event.endDate) : start;
  const dayStart = new Date(day);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(day);
  dayEnd.setHours(23, 59, 59, 999);
  return start <= dayEnd && end >= dayStart;
}

/** Still on the calendar: happening today or scheduled for later. */
function isUpcomingOrOngoing(event: Event, now = new Date()) {
  return new Date(event.endDate ?? event.startDate).getTime() >= now.getTime();
}

/** One timeline entry: a fixed-height row so a long list and a short one look the same. */
function EventRow({
  event,
  language,
  onOpen,
  past = false,
}: {
  event: Event;
  language: Language;
  onOpen: (event: Event) => void;
  past?: boolean;
}) {
  const title = localized(event, language, "title");
  const description = localized(event, language, "description");
  const start = new Date(event.startDate);
  const end = event.endDate ? new Date(event.endDate) : null;
  const multiDay = Boolean(end && !isSameDay(start, end));
  const meta = CATEGORY_META[classifyEvent(event.titleEn)];

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className={cn(
        "group flex w-full items-center gap-4 rounded-2xl bg-white p-3 pr-4 text-left shadow-[0_6px_18px_-16px_rgba(15,35,70,0.45)] ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-18px_rgba(15,35,70,0.45)] active:scale-[0.995] sm:gap-5 sm:p-3.5 sm:pr-5",
        past && "bg-white/80"
      )}
    >
      <div
        className={cn(
          "flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-xl sm:h-20 sm:w-20",
          past ? "bg-slate-100 text-slate-500" : "bg-kiosk-navy text-white"
        )}
      >
        <span className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-80">
          {formatLocalized(start, "MMM", language)}
        </span>
        <span className="text-2xl leading-none font-black sm:text-[1.75rem]">{format(start, "d")}</span>
        {multiDay && end ? (
          <span className="mt-0.5 text-[9px] font-semibold opacity-75">
            – {formatLocalized(end, "MMM d", language)}
          </span>
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ring-1",
              meta.pill
            )}
          >
            {pickLang(language, meta.en, meta.fil, meta.bis)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock3 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {format(start, "h:mm a")}
              {end && !multiDay ? ` – ${format(end, "h:mm a")}` : ""}
            </span>
          </span>
        </div>

        <h4
          className={cn(
            "mt-1 line-clamp-1 text-base font-extrabold text-kiosk-navy sm:text-[1.075rem]",
            past && "text-slate-600"
          )}
        >
          {title}
        </h4>

        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] text-slate-500">
          {event.location ? (
            <>
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{event.location}</span>
            </>
          ) : (
            <span className="truncate">{description}</span>
          )}
        </p>
      </div>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2f7] text-slate-500 transition group-hover:bg-[#0d9488] group-hover:text-white">
        <ChevronRight className="h-4.5 w-4.5" />
      </span>
    </button>
  );
}

/** Segmented category filter with a sliding highlight that glides between options. */
function FilterPills({
  options,
  value,
  onChange,
}: {
  options: { key: "all" | EventCategory; label: string }[];
  value: "all" | EventCategory;
  onChange: (key: "all" | EventCategory) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [animate, setAnimate] = useState(false);
  const labelsKey = options.map((option) => option.label).join("|");

  useLayoutEffect(() => {
    const update = () => {
      const button = buttonRefs.current[value];
      if (button) setIndicator({ left: button.offsetLeft, width: button.offsetWidth });
    };
    update();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [value, labelsKey]);

  // Enable the glide only after the first measurement so it doesn't slide in on load.
  useEffect(() => {
    if (!indicator) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [indicator]);

  return (
    <div
      ref={containerRef}
      className="relative flex gap-1 overflow-x-auto rounded-xl bg-[#eef2f7] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {indicator ? (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-kiosk-navy shadow-sm",
            animate && "transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
          )}
          style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
        />
      ) : null}
      {options.map(({ key, label }) => (
        <button
          key={key}
          ref={(node) => {
            buttonRefs.current[key] = node;
          }}
          type="button"
          onClick={() => onChange(key)}
          aria-pressed={value === key}
          className={cn(
            "relative z-10 shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold tracking-wide transition-colors duration-300 active:scale-95",
            value === key ? "text-white" : "text-slate-600 hover:text-kiosk-navy"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function EventsClient({ events }: { events: Event[] }) {
  const { language } = useKiosk();
  const [selected, setSelected] = useState<Event | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const initialMonth = useMemo(() => {
    const now = new Date();
    const upcoming = events.find((event) => new Date(event.endDate ?? event.startDate) >= now);
    return startOfMonth(upcoming ? new Date(upcoming.startDate) : events[0] ? new Date(events[0].startDate) : now);
  }, [events]);

  const [month, setMonth] = useState(initialMonth);

  function openEvent(event: Event) {
    setIsClosing(false);
    setSelected(event);
  }

  function closeEvent() {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      setSelected(null);
      setIsClosing(false);
    }, 280);
  }

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeEvent();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((event) => {
        const cat = classifyEvent(event.titleEn);
        if (category !== "all" && cat !== category) return false;
        if (selectedDay && !eventTouchesDay(event, selectedDay)) return false;
        if (!q) return true;
        const title = localized(event, language, "title").toLowerCase();
        const description = localized(event, language, "description").toLowerCase();
        const location = (event.location ?? "").toLowerCase();
        return title.includes(q) || description.includes(q) || location.includes(q);
      })
      .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  }, [events, category, query, selectedDay, language]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const eventsByDayKey = useMemo(() => {
    const map = new Map<string, EventCategory[]>();
    for (const event of events) {
      if (category !== "all" && classifyEvent(event.titleEn) !== category) continue;
      const start = new Date(event.startDate);
      const end = event.endDate ? new Date(event.endDate) : start;
      const cursor = new Date(start);
      cursor.setHours(0, 0, 0, 0);
      const last = new Date(end);
      last.setHours(0, 0, 0, 0);
      while (cursor <= last) {
        const key = format(cursor, "yyyy-MM-dd");
        const list = map.get(key) ?? [];
        const cat = classifyEvent(event.titleEn);
        if (!list.includes(cat)) list.push(cat);
        map.set(key, list);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [events, category]);

  // Upcoming first; what already happened is kept below, clearly labelled, most recent first.
  // A picked day is shown as it is, past or future.
  const { upcoming, past } = useMemo(() => {
    if (selectedDay) return { upcoming: filtered, past: [] as Event[] };
    const now = new Date();
    return {
      upcoming: filtered.filter((event) => isUpcomingOrOngoing(event, now)),
      past: filtered.filter((event) => !isUpcomingOrOngoing(event, now)).reverse(),
    };
  }, [filtered, selectedDay]);

  if (!events.length) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
        {pickLang(
          language,
          "No upcoming events available.",
          "Walang paparating na mga kaganapan.",
          "Walay umaabot nga mga kalihokan."
        )}
      </p>
    );
  }

  const weekdayLabels =
    language === "fil"
      ? ["Li", "Lu", "Ma", "Mi", "Hu", "Bi", "Sa"]
      : language === "bis"
        ? ["Do", "Lu", "Ma", "Mi", "Hu", "Bi", "Sa"]
        : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const countLabel = (count: number) =>
    count === 1
      ? pickLang(language, "1 event", "1 kaganapan", "1 ka kalihokan")
      : pickLang(language, `${count} events`, `${count} kaganapan`, `${count} ka kalihokan`);

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px] bg-[#f4f7fb] ring-1 ring-slate-200/70">
        <div className="shrink-0 border-b border-slate-200/80 bg-white px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={pickLang(
                  language,
                  "Search events, programs, and notices…",
                  "Maghanap ng mga kaganapan, programa, at abiso…",
                  "Pangita og mga kalihokan, programa, ug pahibalo…"
                )}
                className="w-full rounded-xl border-0 bg-[#f4f7fb] py-3 pr-10 pl-10 text-sm text-slate-800 outline-none ring-1 ring-slate-200/90 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-kiosk-navy/25"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label={pickLang(language, "Clear search", "Burahin ang hinahanap", "Papasa ang gipangita")}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <FilterPills
              value={category}
              onChange={setCategory}
              options={FILTERS.map((key) => ({
                key,
                label:
                  key === "all"
                    ? pickLang(language, "All", "Lahat", "Tanan")
                    : pickLang(
                        language,
                        CATEGORY_META[key].en,
                        CATEGORY_META[key].fil,
                        CATEGORY_META[key].bis
                      ),
              }))}
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <aside className="kiosk-main-scroll flex min-h-0 shrink-0 flex-col overflow-y-auto border-b border-slate-200/80 bg-white p-3 sm:p-4 lg:w-[17.5rem] lg:border-r lg:border-b-0 xl:w-[19rem]">
            <div className="flex min-h-min flex-1 flex-col">
              <div className="mb-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMonth((value) => subMonths(value, 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f7fb] text-slate-500 transition hover:bg-[#e8eef6] hover:text-kiosk-navy"
                  aria-label={pickLang(language, "Previous month", "Nakaraang buwan", "Miaging bulan")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0 text-center">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
                    {pickLang(language, "Calendar", "Kalendaryo", "Kalendaryo")}
                  </p>
                  <p className="truncate text-sm font-extrabold text-kiosk-navy">
                    {formatLocalized(month, "MMMM yyyy", language)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMonth((value) => addMonths(value, 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f7fb] text-slate-500 transition hover:bg-[#e8eef6] hover:text-kiosk-navy"
                  aria-label={pickLang(language, "Next month", "Susunod na buwan", "Sunod nga bulan")}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-1.5 grid grid-cols-7 gap-1">
                {weekdayLabels.map((label) => (
                  <div
                    key={label}
                    className="py-1 text-center text-[10px] font-bold tracking-wide text-slate-400 uppercase"
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => {
                  const inMonth = isSameMonth(day, month);
                  const key = format(day, "yyyy-MM-dd");
                  const dayCats = eventsByDayKey.get(key) ?? [];
                  const active = selectedDay ? isSameDay(day, selectedDay) : false;
                  const today = isToday(day);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!inMonth}
                      onClick={() => {
                        if (!inMonth) return;
                        setSelectedDay((current) =>
                          current && isSameDay(current, day) ? null : day
                        );
                      }}
                      className={cn(
                        "relative flex h-8 flex-col items-center justify-center rounded-xl text-[12px] font-semibold transition min-[1500px]:h-9",
                        !inMonth && "invisible",
                        inMonth && !active && "text-slate-700 hover:bg-[#eef2f7]",
                        dayCats.length > 0 && !active && "bg-[#eef2f7] text-kiosk-navy",
                        active && "bg-kiosk-navy text-white shadow-sm",
                        today && !active && "ring-1 ring-kiosk-navy/35"
                      )}
                    >
                      <span className="leading-none">{format(day, "d")}</span>
                      {dayCats.length > 0 ? (
                        <span className="mt-1 flex items-center gap-0.5">
                          {dayCats.slice(0, 3).map((cat) => (
                            <span
                              key={cat}
                              className={cn(
                                "h-1 w-1 rounded-full",
                                active ? "bg-white/90" : CATEGORY_META[cat].dot
                              )}
                            />
                          ))}
                        </span>
                      ) : (
                        <span className="mt-1 h-1" aria-hidden />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto border-t border-slate-100 pt-4">
                <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                  {pickLang(language, "Legend", "Leyenda", "Leyenda")}
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                  {(Object.keys(CATEGORY_META) as EventCategory[]).map((key) => (
                    <li key={key} className="flex items-center gap-2 text-[12px] text-slate-600">
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", CATEGORY_META[key].dot)} />
                      <span className="font-semibold">
                        {pickLang(
                          language,
                          CATEGORY_META[key].en,
                          CATEGORY_META[key].fil,
                          CATEGORY_META[key].bis
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                {selectedDay ? (
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="mt-4 w-full rounded-xl bg-kiosk-navy/5 px-3 py-2.5 text-xs font-bold text-kiosk-navy transition hover:bg-kiosk-navy/10"
                  >
                    {pickLang(
                      language,
                      `Clear ${formatLocalized(selectedDay, "MMM d", language)}`,
                      `Alisin ang ${formatLocalized(selectedDay, "MMM d", language)}`,
                      `Kuhaa ang ${formatLocalized(selectedDay, "MMM d", language)}`
                    )}
                  </button>
                ) : null}
              </div>
            </div>
          </aside>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#f4f7fb] p-3 sm:p-4 lg:p-5">
            <div className="mb-3 flex shrink-0 items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
                  {pickLang(language, "Public schedule", "Pampublikong iskedyul", "Iskedyul alang sa publiko")}
                </p>
                <h3 className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-kiosk-navy">
                  {selectedDay
                    ? formatLocalized(selectedDay, "EEEE, MMM d", language)
                    : pickLang(
                        language,
                        "Upcoming events",
                        "Mga paparating na kaganapan",
                        "Umaabot nga mga kalihokan"
                      )}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200/80">
                {countLabel(upcoming.length)}
              </span>
            </div>

            <ScrollFadeContainer
              className="min-h-0 flex-1"
              contentClassName="pb-1"
              fadeClassName="from-[#f4f7fb] via-[#f4f7fb]/85"
            >
              {filtered.length === 0 ? (
                <div className="flex h-full min-h-[12rem] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/70 px-6 py-12 text-center">
                  <CalendarDays className="mb-3 h-8 w-8 text-slate-300" />
                  <p className="max-w-sm text-sm font-medium text-slate-500">
                    {selectedDay || query.trim() || category !== "all"
                      ? pickLang(
                          language,
                          "No events match your filters.",
                          "Walang kaganapang tumutugma sa iyong filter.",
                          "Walay kalihokan nga mohaom sa imong filter."
                        )
                      : pickLang(
                          language,
                          "No upcoming events right now. Tap a date on the calendar to browse the schedule.",
                          "Walang paparating na kaganapan ngayon. Pindutin ang petsa sa kalendaryo upang tingnan ang iskedyul.",
                          "Walay umaabot nga kalihokan karon. Pindota ang petsa sa kalendaryo aron tan-awon ang iskedyul."
                        )}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {upcoming.length > 0 ? (
                    <ol className="flex flex-col gap-2.5">
                      {upcoming.map((event) => (
                        <li key={event.id}>
                          <EventRow event={event} language={language} onOpen={openEvent} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="rounded-2xl border border-dashed border-slate-300/80 bg-white/70 px-5 py-6 text-center text-sm font-medium text-slate-500">
                      {pickLang(
                        language,
                        "No upcoming events match right now.",
                        "Walang paparating na kaganapang tumutugma ngayon.",
                        "Walay umaabot nga kalihokan nga mohaom karon."
                      )}
                    </p>
                  )}

                  {past.length > 0 ? (
                    <section aria-label={pickLang(language, "Earlier this year", "Mas maaga ngayong taon", "Nauna niining tuiga")}>
                      <div className="mb-2.5 flex items-center gap-3">
                        <h4 className="text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                          {pickLang(language, "Earlier this year", "Mas maaga ngayong taon", "Nauna niining tuiga")}
                        </h4>
                        <span className="h-px flex-1 bg-slate-200" />
                        <span className="text-[11px] font-semibold text-slate-400">{countLabel(past.length)}</span>
                      </div>
                      <ol className="flex flex-col gap-2.5">
                        {past.map((event) => (
                          <li key={event.id}>
                            <EventRow event={event} language={language} onOpen={openEvent} past />
                          </li>
                        ))}
                      </ol>
                    </section>
                  ) : null}
                </div>
              )}
            </ScrollFadeContainer>
          </div>
        </div>
      </div>

      {selected && (
        <EventDetailModal
          event={selected}
          language={language}
          isClosing={isClosing}
          onClose={closeEvent}
        />
      )}
    </>
  );
}

function EventDetailModal({
  event,
  language,
  isClosing,
  onClose,
}: {
  event: Event;
  language: Language;
  isClosing: boolean;
  onClose: () => void;
}) {
  const title = localized(event, language, "title");
  const description = localized(event, language, "description");
  const start = new Date(event.startDate);
  const end = event.endDate ? new Date(event.endDate) : null;
  const tone = eventTone(event.titleEn);
  const pack = getEventDetailPack(event.titleEn);
  const overview = pack
    ? pickField(language, pack.overviewEn, pack.overviewFil, pack.overviewBis) || description
    : description;
  const highlights = pack
    ? pickList(language, pack.highlightsEn, pack.highlightsFil, pack.highlightsBis)
    : [];
  const schedule = pack?.schedule ?? [];
  const category = classifyEvent(event.titleEn);
  const meta = CATEGORY_META[category];

  return (
    <div
      className={cn(
        "fixed inset-0 z-[70] flex items-center justify-center bg-kiosk-navy/80 p-4 backdrop-blur-sm sm:p-6",
        isClosing ? "event-modal-backdrop-out" : "event-modal-backdrop-in"
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      onClick={onClose}
    >
      <article
        className={cn(
          "flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl will-change-transform",
          isClosing ? "event-modal-panel-out" : "event-modal-panel-in"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            "relative shrink-0 bg-gradient-to-br px-4 py-4 text-white sm:px-5 sm:py-6 lg:px-7 lg:py-8",
            tone.header,
            !isClosing && "event-modal-header-in"
          )}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-kiosk-navy shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-white active:scale-95"
            aria-label={pickLang(language, "Close event", "Isara ang kaganapan", "Isira ang kalihokan")}
          >
            <X className="h-5 w-5" />
          </button>

          <span
            className={cn(
              "inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase backdrop-blur-sm"
            )}
          >
            {pickLang(language, meta.en, meta.fil, meta.bis)}
          </span>
          <h2
            id="event-detail-title"
            className="mt-2 max-w-[90%] line-clamp-3 text-xl font-extrabold leading-tight sm:text-2xl lg:text-3xl"
          >
            {title}
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatEventWhen(start, end, language)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
              <Clock3 className="h-3.5 w-3.5" />
              {format(start, "h:mm a")}
              {end && isSameDay(start, end) ? ` – ${format(end, "h:mm a")}` : ""}
            </span>
            {event.location && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5" />
                {event.location}
              </span>
            )}
          </div>
        </div>

        <div className={cn("overflow-y-auto p-4 sm:p-5 lg:p-7", !isClosing && "event-modal-body-in")}>
          <p className="text-sm leading-7 text-slate-700 sm:text-base">{overview}</p>

          {highlights.length > 0 && (
            <section className="mt-6">
              <h3 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-kiosk-navy uppercase">
                <Sparkles className="h-4 w-4 text-amber-500" />
                {pickLang(language, "Highlights", "Mga Tampok", "Mga Hinungdanong Bahin")}
              </h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {highlights.map((item, index) => (
                  <li
                    key={item}
                    className={cn(
                      "rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-100",
                      !isClosing && "event-modal-item-in"
                    )}
                    style={!isClosing ? { animationDelay: `${220 + index * 55}ms` } : undefined}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {schedule.length > 0 && (
            <DayScheduleSection schedule={schedule} language={language} animate={!isClosing} />
          )}
        </div>
      </article>
    </div>
  );
}

function DayScheduleSection({
  schedule,
  language,
  animate,
}: {
  schedule: EventScheduleItem[];
  language: Language;
  animate: boolean;
}) {
  const days = useMemo(() => groupScheduleByDay(schedule), [schedule]);
  const [selectedDayKey, setSelectedDayKey] = useState(days[0]?.key ?? "");
  const [listKey, setListKey] = useState(0);

  useEffect(() => {
    setSelectedDayKey(days[0]?.key ?? "");
    setListKey(0);
  }, [days]);

  const selectedDay = days.find((day) => day.key === selectedDayKey) ?? days[0];
  const dayItems = selectedDay?.items ?? [];
  const showDayTabs = days.length > 1;

  function selectDay(key: string) {
    if (key === selectedDayKey) return;
    setSelectedDayKey(key);
    setListKey((value) => value + 1);
  }

  return (
    <section className="mt-7">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h3 className="text-sm font-extrabold tracking-wide text-kiosk-navy uppercase">
          {pickLang(language, "Detailed Schedule", "Detalyadong Iskedyul", "Detalyado nga Iskedyul")}
        </h3>
        {selectedDay && (
          <p className="text-xs font-semibold text-slate-500">
            {pickLang(
              language,
              `${dayItems.length} event${dayItems.length === 1 ? "" : "s"} this day`,
              `${dayItems.length} kaganapan sa araw na ito`,
              `${dayItems.length} kalihokan niining adlawa`
            )}
          </p>
        )}
      </div>

      {showDayTabs && (
        <div className="mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {days.map((day) => {
            const selected = day.key === selectedDay?.key;
            const label = pickField(language, day.labelEn, day.labelFil, day.labelBis);
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => selectDay(day.key)}
                className={cn(
                  "shrink-0 rounded-xl px-3.5 py-2.5 text-left transition-all duration-200",
                  selected
                    ? "bg-kiosk-navy text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                <span className="block text-sm font-extrabold leading-none">{label}</span>
                <span
                  className={cn(
                    "mt-1 block text-[10px] font-semibold",
                    selected ? "text-white/75" : "text-slate-500"
                  )}
                >
                  {pickLang(
                    language,
                    `${day.items.length} event${day.items.length === 1 ? "" : "s"}`,
                    `${day.items.length} kaganapan`,
                    `${day.items.length} kalihokan`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedDay && (
        <div key={`${selectedDay.key}-${listKey}`} className="mt-4">
          <div
            className={cn(
              "mb-3 rounded-xl bg-gradient-to-r from-slate-50 to-sky-50 px-4 py-3 ring-1 ring-slate-100",
              animate && "event-modal-item-in"
            )}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {pickLang(language, "Selected day", "Piniling araw", "Gipili nga adlaw")}
            </p>
            <p className="mt-0.5 text-base font-extrabold text-kiosk-navy">
              {pickField(language, selectedDay.labelEn, selectedDay.labelFil, selectedDay.labelBis)}
            </p>
          </div>

          <ol className="space-y-3">
            {dayItems.map((item, index) => (
              <ScheduleRow
                key={`${item.titleEn}-${index}`}
                item={item}
                language={language}
                animate={animate}
                delayMs={60 + index * 55}
                hideDayLabel
              />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

function ScheduleRow({
  item,
  language,
  animate,
  delayMs,
  hideDayLabel,
}: {
  item: EventScheduleItem;
  language: Language;
  animate?: boolean;
  delayMs?: number;
  hideDayLabel?: boolean;
}) {
  const day = pickField(language, item.dayEn, item.dayFil, item.dayBis);
  const time = pickField(language, item.timeEn, item.timeFil, item.timeBis);
  const title = pickField(language, item.titleEn, item.titleFil, item.titleBis);
  const description = pickField(
    language,
    item.descriptionEn,
    item.descriptionFil,
    item.descriptionBis
  );

  return (
    <li
      className={cn(
        "flex gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-slate-200/80 sm:gap-4 sm:p-4",
        animate && "event-modal-item-in"
      )}
      style={animate ? { animationDelay: `${delayMs ?? 0}ms` } : undefined}
    >
      <div className="flex w-[4.75rem] shrink-0 flex-col items-center justify-center rounded-xl bg-kiosk-navy/5 px-2 py-2 text-center sm:w-24">
        {hideDayLabel ? (
          <>
            <Clock3 className="h-4 w-4 text-kiosk-navy/60" />
            <span className="mt-1 text-[11px] font-extrabold leading-tight text-kiosk-navy sm:text-xs">
              {time || "—"}
            </span>
          </>
        ) : (
          <>
            <span className="text-[11px] font-extrabold leading-tight text-kiosk-navy sm:text-xs">
              {day}
            </span>
            {time ? (
              <span className="mt-1 text-[10px] font-semibold text-slate-500 sm:text-[11px]">
                {time}
              </span>
            ) : null}
          </>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-bold leading-snug text-kiosk-navy sm:text-[15px]">{title}</h4>
        {description ? (
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
        ) : null}
        {item.location ? (
          <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-slate-500">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {item.location}
          </p>
        ) : null}
      </div>
    </li>
  );
}
