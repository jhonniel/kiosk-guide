import type { ComponentType, SVGProps } from "react";
import { Eye, HandHeart, Shield, Target } from "lucide-react";
import {
  AgricultureServicesIcon,
  BusinessProcurementIcon,
  EngineeringServicesIcon,
  GeneralOfficeIcon,
  GovernanceOfficeIcon,
  HealthServicesIcon,
  InformationOfficeIcon,
  LegalOfficeIcon,
  SocialWelfareIcon,
  TourismServicesIcon,
  TreasuryPaymentsIcon,
  VeterinaryServicesIcon,
} from "@/components/kiosk/charter-category-icons";
import type { CharterOfficeView, CharterServiceView } from "./types";

export type CharterCategoryIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type CharterBrowseCategoryId =
  | "health"
  | "social"
  | "agriculture"
  | "engineering"
  | "business"
  | "tourism"
  | "veterinary"
  | "treasury";

export type CharterBrowseCategory = {
  id: CharterBrowseCategoryId;
  title: string;
  titleFil: string;
  titleBis: string;
  description: string;
  descriptionFil: string;
  descriptionBis: string;
  match: RegExp;
  icon: CharterCategoryIcon;
  /** Reference glyph asset (colored circle + white icon). */
  iconSrc: string;
  accent: string;
  soft: string;
  titleColor: string;
};

export const CHARTER_BROWSE_CATEGORIES: CharterBrowseCategory[] = [
  {
    id: "health",
    title: "Health Services",
    titleFil: "Mga Serbisyong Pangkalusugan",
    titleBis: "Mga Serbisyo sa Panglawas",
    description: "Hospital services, laboratory, medicine, certificates, and consultation.",
    descriptionFil: "Mga serbisyo ng ospital, laboratoryo, gamot, sertipiko, at konsultasyon.",
    descriptionBis: "Mga serbisyo sa ospital, laboratoryo, tambal, sertipiko, ug konsultasyon.",
    match: /hospital|health|medical|clinic|pharmacy/i,
    icon: HealthServicesIcon,
    iconSrc: "/images/citizens-charter/category-icons/health.svg",
    accent: "bg-[#e11d48]",
    soft: "bg-[#ffe4e6]",
    titleColor: "text-[#e11d48]",
  },
  {
    id: "social",
    title: "Social Welfare Services",
    titleFil: "Mga Serbisyong Pangkagalingang Panlipunan",
    titleBis: "Mga Serbisyo sa Kaayohang Sosyal",
    description: "Assistance programs and services for individuals and families in need.",
    descriptionFil: "Mga programa at serbisyong tulong para sa mga indibidwal at pamilyang nangangailangan.",
    descriptionBis: "Mga programa ug serbisyo sa tabang para sa mga indibidwal ug pamilya nga nanginahanglan.",
    match: /social|welfare|youth|women|senior|employment|human|peso/i,
    icon: SocialWelfareIcon,
    iconSrc: "/images/citizens-charter/category-icons/social.svg",
    accent: "bg-[#7c3aed]",
    soft: "bg-[#ede9fe]",
    titleColor: "text-[#7c3aed]",
  },
  {
    id: "agriculture",
    title: "Agriculture Services",
    titleFil: "Mga Serbisyong Pang-agrikultura",
    titleBis: "Mga Serbisyo sa Agrikultura",
    description: "Support services for farmers, nursery, and agriculture facilities.",
    descriptionFil: "Mga serbisyong suporta para sa mga magsasaka, nursery, at mga pasilidad pang-agrikultura.",
    descriptionBis: "Mga serbisyo nga suporta para sa mga mag-uuma, nursery, ug mga pasilidad sa agrikultura.",
    match: /agriculture|fisher|farm|environment|natural resources/i,
    icon: AgricultureServicesIcon,
    iconSrc: "/images/citizens-charter/category-icons/agriculture.svg",
    accent: "bg-[#16a34a]",
    soft: "bg-[#dcfce7]",
    titleColor: "text-[#16a34a]",
  },
  {
    id: "engineering",
    title: "Engineering Services",
    titleFil: "Mga Serbisyong Pang-inhinyeriya",
    titleBis: "Mga Serbisyo sa Inhenyeriya",
    description: "Infrastructure projects, road works, clearances, and structure repair.",
    descriptionFil: "Mga proyektong pang-imprastraktura, paggawa ng kalsada, clearance, at pagkukumpuni ng mga istruktura.",
    descriptionBis: "Mga proyekto sa imprastraktura, buhat sa dalan, clearance, ug pag-ayo sa mga istruktura.",
    match: /engineer|works|infrastructure|building|disaster|risk/i,
    icon: EngineeringServicesIcon,
    iconSrc: "/images/citizens-charter/category-icons/engineering.svg",
    accent: "bg-[#2563eb]",
    soft: "bg-[#dbeafe]",
    titleColor: "text-[#2563eb]",
  },
  {
    id: "business",
    title: "Business & Procurement",
    titleFil: "Negosyo at Pagbili",
    titleBis: "Negosyo ug Pagpamalit",
    description: "Procurement, bidding, contracts, and supplier services.",
    descriptionFil: "Pagbili ng gobyerno, bidding, mga kontrata, at mga serbisyo para sa supplier.",
    descriptionBis: "Pagpamalit sa gobyerno, bidding, mga kontrata, ug mga serbisyo para sa supplier.",
    match: /bids|awards|bac|general services|procurement|business/i,
    icon: BusinessProcurementIcon,
    iconSrc: "/images/citizens-charter/category-icons/business.svg",
    accent: "bg-[#ea580c]",
    soft: "bg-[#ffedd5]",
    titleColor: "text-[#ea580c]",
  },
  {
    id: "tourism",
    title: "Tourism Services",
    titleFil: "Mga Serbisyong Panturismo",
    titleBis: "Mga Serbisyo sa Turismo",
    description: "Tourism accreditation, facilities management, and visitor services.",
    descriptionFil: "Akreditasyong panturismo, pamamahala ng mga pasilidad, at mga serbisyo para sa mga bisita.",
    descriptionBis: "Akreditasyon sa turismo, pagdumala sa mga pasilidad, ug mga serbisyo para sa mga bisita.",
    match: /tourism|facilities management/i,
    icon: TourismServicesIcon,
    iconSrc: "/images/citizens-charter/category-icons/tourism.svg",
    accent: "bg-[#0d9488]",
    soft: "bg-[#ccfbf1]",
    titleColor: "text-[#0d9488]",
  },
  {
    id: "veterinary",
    title: "Veterinary Services",
    titleFil: "Mga Serbisyong Beterinaryo",
    titleBis: "Mga Serbisyo sa Beterinaryo",
    description: "Animal health, vaccination, breeding, surgery, and certificates.",
    descriptionFil: "Kalusugan ng hayop, bakuna, pagpaparami, operasyon, at mga sertipiko.",
    descriptionBis: "Panglawas sa mananap, bakuna, pagpasanay, operasyon, ug mga sertipiko.",
    match: /veterinary|animal/i,
    icon: VeterinaryServicesIcon,
    iconSrc: "/images/citizens-charter/category-icons/veterinary.svg",
    accent: "bg-[#92400e]",
    soft: "bg-[#fef3c7]",
    titleColor: "text-[#92400e]",
  },
  {
    id: "treasury",
    title: "Treasury / Payments",
    titleFil: "Ingat-yaman / Mga Bayad",
    titleBis: "Tesorerya / Mga Bayad",
    description: "Taxes, permits, fees, and other government payments.",
    descriptionFil: "Mga buwis, permit, bayarin, at iba pang bayad sa gobyerno.",
    descriptionBis: "Mga buhis, permit, bayranan, ug uban pang bayad sa gobyerno.",
    match: /treasury|accounting|budget|finance|cashier|revenue|assessment/i,
    icon: TreasuryPaymentsIcon,
    iconSrc: "/images/citizens-charter/category-icons/treasury.svg",
    accent: "bg-[#166534]",
    soft: "bg-[#dcfce7]",
    titleColor: "text-[#166534]",
  },
];

export function categoryForOffice(officeName: string): CharterBrowseCategory | null {
  return CHARTER_BROWSE_CATEGORIES.find((category) => category.match.test(officeName)) ?? null;
}

export function officesInCategory(
  offices: CharterOfficeView[],
  categoryId: CharterBrowseCategoryId
): CharterOfficeView[] {
  const category = CHARTER_BROWSE_CATEGORIES.find((item) => item.id === categoryId);
  if (!category) return [];
  return offices.filter((office) => category.match.test(office.name));
}

export function countServices(office: CharterOfficeView) {
  return office.categories.reduce((total, category) => total + category.services.length, 0);
}

export function flattenServices(offices: CharterOfficeView[]): Array<{
  office: CharterOfficeView;
  service: CharterServiceView;
}> {
  const items: Array<{ office: CharterOfficeView; service: CharterServiceView }> = [];
  for (const office of offices) {
    for (const category of office.categories) {
      for (const service of category.services) {
        items.push({ office, service });
      }
    }
  }
  return items;
}

const MOST_REQUESTED_HINTS = [
  /business\s+permit/i,
  /barangay\s+clearance/i,
  /medical\s+assistance/i,
  /right[-\s]?of[-\s]?way/i,
  /cedula|community tax/i,
  /building\s+permit/i,
  /procurement of goods/i,
  /marriage/i,
];

export function mostRequestedServices(
  offices: CharterOfficeView[],
  limit = 4
): Array<{ office: CharterOfficeView; service: CharterServiceView }> {
  const all = flattenServices(offices);
  const picked: Array<{ office: CharterOfficeView; service: CharterServiceView }> = [];
  const seenLabels = new Set<string>();

  const pushUnique = (item: { office: CharterOfficeView; service: CharterServiceView }) => {
    const label = item.service.name.trim().toLowerCase();
    if (seenLabels.has(label)) return false;
    if (picked.some((existing) => existing.service.id === item.service.id)) return false;
    seenLabels.add(label);
    picked.push(item);
    return true;
  };

  for (const hint of MOST_REQUESTED_HINTS) {
    const match = all.find((item) => hint.test(item.service.name));
    if (match) pushUnique(match);
    if (picked.length >= limit) return picked;
  }

  for (const item of all) {
    pushUnique(item);
    if (picked.length >= limit) break;
  }

  return picked;
}

export type CharterCoreTopicId = "mandate" | "vision" | "mission" | "pledge";

export type CharterCoreTopic = {
  id: CharterCoreTopicId;
  title: string;
  titleFil: string;
  titleBis: string;
  icon: CharterCategoryIcon;
  accent: string;
  soft: string;
  ring: string;
  body: string;
  bodyFil: string;
  bodyBis: string;
};

export const CHARTER_CORE_TOPICS: CharterCoreTopic[] = [
  {
    id: "mandate",
    title: "Mandate",
    titleFil: "Mandato",
    titleBis: "Mandato",
    icon: Shield,
    accent: "text-[#2563eb]",
    soft: "bg-[#dbeafe]",
    ring: "ring-[#fbbf24]",
    body: "The Provincial Government of Camiguin is mandated to deliver responsive local governance, promote public welfare, and provide efficient frontline services to residents, investors, and visitors across the island province.",
    bodyFil: "Ang Pamahalaang Panlalawigan ng Camiguin ay may mandatong maghatid ng tumutugong lokal na pamamahala, itaguyod ang kapakanan ng publiko, at magbigay ng mahusay na frontline na serbisyo sa mga residente, mamumuhunan, at bisita sa buong lalawigan.",
    bodyBis: "Ang Kagamhanan sa Probinsya sa Camiguin adunay mandato sa paghatag og matubagong lokal nga pagdumala, pagpalambo sa kaayohan sa publiko, ug paghatag og episyenteng frontline nga serbisyo sa mga residente, mamumuhunan, ug mga bisita sa tibuok isla nga probinsya.",
  },
  {
    id: "vision",
    title: "Vision",
    titleFil: "Bisyon",
    titleBis: "Panan-awon",
    icon: Eye,
    accent: "text-[#16a34a]",
    soft: "bg-[#dcfce7]",
    ring: "ring-[#fbbf24]",
    body: "A progressive, resilient, and people-centered Camiguin where transparent public service, sustainable development, and community well-being guide every program and transaction.",
    bodyFil: "Isang maunlad, matatag, at makataong Camiguin kung saan ang tapat na serbisyo publiko, napapanatiling kaunlaran, at kagalingan ng komunidad ang gumagabay sa bawat programa at transaksyon.",
    bodyBis: "Usa ka mauswagon, lig-on, ug nakasentro sa katawhan nga Camiguin diin ang transparent nga serbisyo publiko, malungtarong kalamboan, ug kaayohan sa komunidad ang nagagiya sa matag programa ug transaksyon.",
  },
  {
    id: "mission",
    title: "Mission",
    titleFil: "Misyon",
    titleBis: "Misyon",
    icon: Target,
    accent: "text-[#7c3aed]",
    soft: "bg-[#ede9fe]",
    ring: "ring-[#fbbf24]",
    body: "To provide accessible, accountable, and quality provincial services through clear processes, competent personnel, and citizen-focused systems that uphold integrity and excellence.",
    bodyFil: "Magbigay ng madaling maabot, may pananagutan, at de-kalidad na serbisyong panlalawigan sa pamamagitan ng malinaw na proseso, mahuhusay na kawani, at mga sistemang nakatuon sa mamamayan na nagtataguyod ng integridad at kahusayan.",
    bodyBis: "Paghatag og sayon maabot, responsable, ug de-kalidad nga serbisyo sa probinsya pinaagi sa klarong proseso, maayong mga kawani, ug mga sistema nga nakatutok sa katawhan nga nagbantay sa integridad ug kahanas.",
  },
  {
    id: "pledge",
    title: "Service Pledge",
    titleFil: "Pangako sa Serbisyo",
    titleBis: "Saad sa Serbisyo",
    icon: HandHeart,
    accent: "text-[#ea580c]",
    soft: "bg-[#ffedd5]",
    ring: "ring-[#fbbf24]",
    body: "We pledge to serve with courtesy, fairness, and urgency; to explain requirements clearly; to process transactions within published timelines; and to treat every client with respect and professionalism.",
    bodyFil: "Nangangako kaming maglingkod nang may paggalang, pagkamakatarungan, at agarang pagtugon; ipaliwanag nang malinaw ang mga kinakailangan; iproseso ang mga transaksyon sa loob ng itinakdang panahon; at pakitunguhan ang bawat kliyente nang may respeto at propesyonalismo.",
    bodyBis: "Nagsaad kami nga moalagad nga may pagtahod, kaangayan, ug dinaliang pagtubag; ipasabot og klaro ang mga kinahanglanon; iproseso ang mga transaksyon sulod sa gitakdang panahon; ug atimanon ang matag kliyente nga may pagtahod ug propesyonalismo.",
  },
];

export const CHARTER_SCENIC_IMAGE = "/images/tourism/tourism-mt-hibok-hibok.png";
/** Kiosk cover: scenic + title art only (no embedded seals); system logo overlaid in UI. */
export const CHARTER_COVER_IMAGE = "/images/citizens-charter/charter-cover-2026-kiosk.png?v=2";

/** Badge icon for an office card: its service category, or a navy badge for other offices. */
export function officeThemeIcon(name: string): CharterCategoryIcon {
  const category = categoryForOffice(name);
  if (category) return category.icon;
  if (/legal|attorney/i.test(name)) return LegalOfficeIcon;
  if (/governor|administrator|planning|sanggunian|records/i.test(name)) return GovernanceOfficeIcon;
  if (/information|communication/i.test(name)) return InformationOfficeIcon;
  return GeneralOfficeIcon;
}
