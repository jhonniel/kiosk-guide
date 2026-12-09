"use client";

import {
  DEFAULT_CARING_CAMIGUIN_LOGO_URL,
  DEFAULT_ISLE_VISIT_LOGO_URL,
  resolveBrandingCaringLogoUrl,
  resolveBrandingLogoUrl,
} from "@/lib/branding";
import { useKiosk } from "@/hooks/use-kiosk";
import { pickLang } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";
import { resolveKioskAssetUrl } from "@/lib/kiosk-sync-url";

type KioskBrandLogosProps = {
  settings?: Record<string, string>;
  variant: "sidebar" | "cover";
  className?: string;
};

/** Sidebar: three logos in a row. Cover: Provincial Seal only. */
export function KioskBrandLogos({ settings = {}, variant, className }: KioskBrandLogosProps) {
  const { language } = useKiosk();
  const sealUrl = resolveBrandingLogoUrl(settings);
  const caringUrl = resolveBrandingCaringLogoUrl(settings);
  const isleVisitUrl = DEFAULT_ISLE_VISIT_LOGO_URL;

  if (variant === "cover") {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <div className="relative h-[5.75rem] w-[5.75rem] shrink-0 overflow-hidden rounded-full shadow-[0_6px_20px_rgba(15,35,70,0.45)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveKioskAssetUrl(sealUrl)}
            alt="Provincial Government of Camiguin"
            className="h-full w-full scale-[1.12] object-cover"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex w-full items-center justify-center gap-2", className)}>
      <div className="relative h-[58px] w-[58px] shrink-0 overflow-hidden rounded-full bg-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveKioskAssetUrl(sealUrl)}
          alt={pickLang(language, "Government logo", "Logo ng pamahalaan", "Logo sa gobyerno")}
          className="h-full w-full object-contain p-0.5"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="relative h-[52px] w-[56px] shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveKioskAssetUrl(caringUrl)}
          alt="Caring Camiguin"
          className="h-full w-full object-contain"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="relative h-[52px] min-w-0 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveKioskAssetUrl(isleVisitUrl)}
          alt="Isle Visit Camiguin"
          className="h-full w-full object-contain object-left"
          loading="eager"
          decoding="async"
        />
      </div>
    </div>
  );
}

export { DEFAULT_CARING_CAMIGUIN_LOGO_URL };
