"use client";

import { ModulePageClient } from "@/features/kiosk/module-page-client";
import { useKiosk } from "@/hooks/use-kiosk";
import { useKioskOfflineData } from "@/hooks/use-kiosk-offline-data";
import { getSortedEvents } from "@/features/offline/selectors";
import { pickLang } from "@/lib/i18n/translations";
import { EventsClient } from "./events-client";

export default function EventsPage() {
  const { language } = useKiosk();
  const data = useKioskOfflineData();
  const events = getSortedEvents(data);

  return (
    <ModulePageClient
      icon="Calendar"
      titleEn="Events Calendar"
      titleFil="Kalendaryo ng mga Kaganapan"
      titleBis="Kalendaryo sa mga Kalihokan"
      descriptionEn="Browse upcoming festivals, programs, and public notices across Camiguin."
      descriptionFil="Tingnan ang mga paparating na festival, programa, at pampublikong abiso sa Camiguin."
      descriptionBis="Tan-awa ang umaabot nga festival, programa, ug pahibalo alang sa publiko sa Camiguin."
      bannerMeta={pickLang(
        language,
        "Tap a date or event for the full details",
        "Pindutin ang petsa o kaganapan para sa buong detalye",
        "Pindota ang petsa o kalihokan para sa tibuok detalye"
      )}
      fit
    >
      <EventsClient events={events} />
    </ModulePageClient>
  );
}
