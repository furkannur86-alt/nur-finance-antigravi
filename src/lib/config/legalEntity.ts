/**
 * NUR FINANCE (`nurfinans.com`) — Single Source of Truth for Legal Entity & Statutory Compliance.
 * Satisfies §5 DDG (ex-§5 TMG), §312k BGB cancellation requirement, §32 KWG non-custodial notice,
 * §2 StBerG educational-only tax tool boundary, and Stripe SaaS EUR/USD settlement disclosure.
 */

export const LEGAL_ENTITY = {
  brandName: "NUR Finance",
  legalName: "NUR SOFTWARE CONSULTING YAZILIM İÇ DIŞ TİCARET LİMİTED ŞİRKETİ",
  canonicalOrigin: "https://nurfinance.com",
  legacyRedirectHosts: ["www.nurfinance.com", "nurfinans.com", "www.nurfinans.com"] as const,
  jurisdictionCountry: "TR",
  city: "İlkadım / Samsun",
  countryLabel: "Türkiye",
  postalAddressPlaceholder: "Saitbey Mah. Ruşen Sk. No: 18 İç Kapı No: 1, İlkadım / Samsun, Türkiye",
  taxOffice: "Gaziler Vergi Dairesi",
  taxId: "6321312242",
  incorporationDate: "05.08.2022",
  naceCode: "622000",
  naceDescription:
    "Bilgisayar Danışmanlığı ve Bilgisayar Birimleri (Sistemleri) Yönetimi Faaliyetleri (Siber Güvenlik Danışmanlığı Dahil)",
  registrationNote:
    "Software-as-a-Service (SaaS) Quantitative Analytics, Software Consulting & Cybersecurity Intelligence — NACE 622000 (Non-custodial analytics software, no banking/brokerage license under §32 KWG / SPK)",
  supportEmail: "support@nurfinance.com",
  complianceEmail: "compliance@nurfinance.com",
  securityEmail: "security@nurfinance.com",
  billingModelStatement:
    "Accepted payment rails: EUR / USD / TRY recurring SaaS subscriptions and B2B invoices processed via licensed global Merchant-of-Record / payment gateways. No customer fund custody, no crypto wallet settlement, no client-side mining.",
  taxToolBoundaryNotice:
    "The Tax Simulator and Retirement Planner under /tools are 100% free educational estimation calculators and do not constitute tax advice under §2 StBerG.",
  tradingSandboxNotice:
    "NUR Finance provides research, charting, quantitative telemetry, and an Order Preparation System (OPS) / Paper Sandbox only. NUR Finance does not hold customer funds, transmit live exchange orders, or provide personal investment advice (§32 KWG / MiFID II).",
  aiDisclosureNotice:
    "Generated briefings, videos, and analyst summaries incorporate AI-assisted synthesis (EU AI Act Art. 50) over deterministic market metrics.",
  cancellationPath: "/cancel-subscription",
  legalRoutes: {
    impressum: "/impressum",
    privacy: "/legal/privacy",
    terms: "/agb",
    disclaimer: "/legal/disclaimer",
    cancel: "/cancel-subscription",
  },
} as const;

export type LegalEntityConfig = typeof LEGAL_ENTITY;

