"use client";
import type { SVGProps } from "react";
import {
  BriefcaseBusiness,
  Building2,
  HandHeart,
  HardHat,
  HeartPulse,
  Landmark,
  Megaphone,
  PawPrint,
  PhilippinePeso,
  Scale,
  Sprout,
  TreePalm,
  type LucideIcon,
} from "lucide-react";

type IconProps = SVGProps<SVGSVGElement> & {
  circleColor?: string;
};

const BADGE_SIZE = 256;
/** Glyph box inside the badge; every icon shares it so the set reads as one family. */
const GLYPH_SIZE = 124;
const GLYPH_OFFSET = (BADGE_SIZE - GLYPH_SIZE) / 2;

/** Colored circle with a thin inner ring and one white line glyph, all drawn at the same weight. */
function Badge({
  className,
  circleColor,
  glyph: Glyph,
  ...props
}: IconProps & { glyph: LucideIcon; circleColor: string }) {
  return (
    <svg
      viewBox={`0 0 ${BADGE_SIZE} ${BADGE_SIZE}`}
      fill="none"
      overflow="hidden"
      aria-hidden
      className={className}
      {...props}
    >
      <circle cx="128" cy="128" r="128" fill={circleColor} />
      <circle cx="128" cy="128" r="114" stroke="#fff" strokeOpacity="0.2" strokeWidth="3" />
      <Glyph x={GLYPH_OFFSET} y={GLYPH_OFFSET} size={GLYPH_SIZE} color="#fff" strokeWidth={2} />
    </svg>
  );
}

export function HealthServicesIcon({ circleColor = "#e11d48", ...props }: IconProps) {
  return <Badge glyph={HeartPulse} circleColor={circleColor} {...props} />;
}

export function SocialWelfareIcon({ circleColor = "#7c3aed", ...props }: IconProps) {
  return <Badge glyph={HandHeart} circleColor={circleColor} {...props} />;
}

export function AgricultureServicesIcon({ circleColor = "#16a34a", ...props }: IconProps) {
  return <Badge glyph={Sprout} circleColor={circleColor} {...props} />;
}

export function EngineeringServicesIcon({ circleColor = "#2563eb", ...props }: IconProps) {
  return <Badge glyph={HardHat} circleColor={circleColor} {...props} />;
}

export function BusinessProcurementIcon({ circleColor = "#ea580c", ...props }: IconProps) {
  return <Badge glyph={BriefcaseBusiness} circleColor={circleColor} {...props} />;
}

export function TourismServicesIcon({ circleColor = "#0d9488", ...props }: IconProps) {
  return <Badge glyph={TreePalm} circleColor={circleColor} {...props} />;
}

export function VeterinaryServicesIcon({ circleColor = "#92400e", ...props }: IconProps) {
  return <Badge glyph={PawPrint} circleColor={circleColor} {...props} />;
}

export function TreasuryPaymentsIcon({ circleColor = "#166534", ...props }: IconProps) {
  return <Badge glyph={PhilippinePeso} circleColor={circleColor} {...props} />;
}

/** Offices outside the eight service categories use the kiosk navy. */
const OFFICE_NAVY = "#1a2744";

export function GovernanceOfficeIcon({ circleColor = OFFICE_NAVY, ...props }: IconProps) {
  return <Badge glyph={Landmark} circleColor={circleColor} {...props} />;
}

export function LegalOfficeIcon({ circleColor = OFFICE_NAVY, ...props }: IconProps) {
  return <Badge glyph={Scale} circleColor={circleColor} {...props} />;
}

export function InformationOfficeIcon({ circleColor = OFFICE_NAVY, ...props }: IconProps) {
  return <Badge glyph={Megaphone} circleColor={circleColor} {...props} />;
}

export function GeneralOfficeIcon({ circleColor = OFFICE_NAVY, ...props }: IconProps) {
  return <Badge glyph={Building2} circleColor={circleColor} {...props} />;
}
