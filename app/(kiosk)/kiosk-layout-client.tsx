"use client";

import { useEffect, useState } from "react";
import { KioskShell } from "@/components/kiosk/kiosk-shell";
import { KioskOfflineGate } from "@/components/kiosk/kiosk-offline-gate";
import { KioskIdleAttractLazy } from "@/components/kiosk/kiosk-idle-attract-lazy";
import { Sidebar } from "@/components/kiosk/sidebar";
import { QuickStartVisitProvider } from "@/components/kiosk/quick-start-visit-provider";
import { useKiosk } from "@/hooks/use-kiosk";
import { useKioskOfflineData } from "@/hooks/use-kiosk-offline-data";
import { getBoolSetting, getNumberSetting, getSetting } from "@/features/settings/settings-helpers";
import { kioskSyncFetch } from "@/lib/kiosk-sync-fetch";
import { scheduleWhenIdle } from "@/lib/kiosk-performance";
import { preloadMapChunk } from "@/lib/map-preload";

interface KioskLayoutClientProps {
  children: React.ReactNode;
}

function KioskLayoutInner({ children }: KioskLayoutClientProps) {
  const { language } = useKiosk();
  const data = useKioskOfflineData();
  const settings = data.settings ?? {};
  const promoEnabled = getBoolSetting(settings, "promo_video_enabled");
  const promoVideoUrl = getSetting(settings, "promo_video_url").trim();
  const idleSeconds = getNumberSetting(settings, "promo_idle_seconds", 60);
  const countdownSeconds = getNumberSetting(settings, "promo_countdown_seconds", 10);
  const offlineAutoZoom = getBoolSetting(settings, "kiosk_auto_zoom_enabled");
  const offlineWeather = getBoolSetting(settings, "weather_widget_enabled");
  // Live admin value wins over possibly stale IndexedDB / HTTP-cached offline bundles.
  const [autoZoomEnabled, setAutoZoomEnabled] = useState(offlineAutoZoom);
  const [weatherEnabled, setWeatherEnabled] = useState(offlineWeather);

  useEffect(() => {
    setAutoZoomEnabled(offlineAutoZoom);
  }, [offlineAutoZoom]);

  useEffect(() => {
    setWeatherEnabled(offlineWeather);
  }, [offlineWeather]);

  useEffect(() => {
    return scheduleWhenIdle(() => preloadMapChunk(), 5000);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function refreshDisplaySettings() {
      try {
        const res = await kioskSyncFetch(`/api/kiosk/display-settings?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          autoZoomEnabled?: boolean;
          weatherWidgetEnabled?: boolean;
        };
        if (cancelled) return;
        if (typeof json.autoZoomEnabled === "boolean") {
          setAutoZoomEnabled(json.autoZoomEnabled);
        }
        if (typeof json.weatherWidgetEnabled === "boolean") {
          setWeatherEnabled(json.weatherWidgetEnabled);
        }
      } catch {
        // Keep offline/bundle value when the live endpoint is unavailable.
      }
    }

    const cancelIdle = scheduleWhenIdle(() => {
      void refreshDisplaySettings();
    }, 2500);
    const onFocus = () => void refreshDisplaySettings();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      cancelIdle();
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return (
    <QuickStartVisitProvider
      initialCounts={data.pageVisitCounts ?? data.serviceVisitCounts ?? {}}
    >
      <KioskShell
        autoZoomEnabled={autoZoomEnabled}
        weatherEnabled={weatherEnabled}
        sidebar={
          <Sidebar
            language={language}
            homepageCards={data.homepageCards}
            services={data.services}
            settings={data.settings}
          />
        }
      >
        {children}
      </KioskShell>
      <KioskIdleAttractLazy
        language={language}
        enabled={promoEnabled && Boolean(promoVideoUrl)}
        videoUrl={promoVideoUrl}
        idleSeconds={idleSeconds > 0 ? idleSeconds : 60}
        countdownSeconds={countdownSeconds > 0 ? countdownSeconds : 10}
        events={data.events ?? []}
        announcements={data.announcements ?? []}
        weatherEnabled={weatherEnabled}
      />
    </QuickStartVisitProvider>
  );
}

export function KioskLayoutClient({ children }: KioskLayoutClientProps) {
  return (
    <KioskOfflineGate>
      <KioskLayoutInner>{children}</KioskLayoutInner>
    </KioskOfflineGate>
  );
}
