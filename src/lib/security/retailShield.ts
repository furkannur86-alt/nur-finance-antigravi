/**
 * Retail Crypto & Brokerage Cyber-Defense Shield (NUR Cyber Defense Hybrid — Sprint 4 Quick Win)
 * 1. Exchange / Brokerage Account Security Score (8 factors)
 * 2. Phishing & Homoglyph Typosquatting URL Scanner
 * 3. Portfolio Counterparty Exchange Exposure Evaluator
 */

export interface ExchangeSecurityChecklist {
  hardwareFido2Enforced: boolean;
  antiPhishingCodeSet: boolean;
  withdrawalAddressWhitelist: boolean;
  apiKeysReadOnlyAndIpBound: boolean;
  coldWalletAllocationPct: number; // 0-100
  uniquePasswordManagerUsed: boolean;
  dedicatedFinanceEmailAlias: boolean;
  sessionTimeoutUnder30Min: boolean;
}

export interface ExchangeSecurityAuditResult {
  score: number;
  grade: "A+" | "A" | "B" | "C" | "D";
  riskTier: "FORTRESS" | "HARDENED" | "EXPOSED" | "CRITICAL";
  remediationSteps: string[];
}

export interface PhishingScanResult {
  normalizedUrl: string;
  hostname: string;
  verdict: "SAFE_VERIFIED" | "SUSPICIOUS" | "HIGH_PHISHING_RISK";
  riskScore: number; // 0-100
  matchedOfficialBrand?: string;
  findings: string[];
}

export interface CustodyAllocation {
  venue: string;
  type: "HARDWARE_SELF_CUSTODY" | "TIER1_REGULATED_BROKER" | "CEX" | "HOT_WALLET";
  allocationPct: number;
  proofOfReservesVerified?: boolean;
}

export interface ExposureAuditResult {
  concentrationRiskScore: number;
  selfCustodyPct: number;
  maxSingleCexPct: number;
  warnings: string[];
}

const PROTECTED_FINANCIAL_DOMAINS = [
  "binance.com",
  "coinbase.com",
  "kraken.com",
  "interactivebrokers.com",
  "schwab.com",
  "fidelity.com",
  "nurfinans.com",
  "tradingview.com",
  "stripe.com",
  "metamask.io",
];

const HIGH_ABUSE_TLDS = [".xyz", ".top", ".click", ".tk", ".ml", ".gq", ".cfd", ".work"];

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function evaluateExchangeSecurityScore(
  checks: ExchangeSecurityChecklist,
): ExchangeSecurityAuditResult {
  let score = 0;
  const remediationSteps: string[] = [];

  if (checks.hardwareFido2Enforced) score += 22;
  else remediationSteps.push("SMS/E-posta yerine Donanım Anahtarı (YubiKey / FIDO2 WebAuthn) zorunlu kılın (+22 puan).");

  if (checks.withdrawalAddressWhitelist) score += 16;
  else remediationSteps.push("24 saat soğuma süreli Çekim Adresi Beyaz Listesini (Withdrawal Whitelist) açın (+16 puan).");

  if (checks.apiKeysReadOnlyAndIpBound) score += 16;
  else remediationSteps.push("Tüm Borsa API anahtarlarında 'Enable Withdrawals' iznini kapatıp IP kısıtlaması ekleyin (+16 puan).");

  const coldPts = checks.coldWalletAllocationPct >= 75 ? 14 : checks.coldWalletAllocationPct >= 40 ? 8 : 2;
  score += coldPts;
  if (checks.coldWalletAllocationPct < 75) {
    remediationSteps.push("Uzun vadeli kripto varlıklarının en az %75'ini Donanım Soğuk Cüzdana taşıyın.");
  }

  if (checks.antiPhishingCodeSet) score += 10;
  else remediationSteps.push("Borsa e-postaları için benzersiz Anti-Phishing doğrulama kodu tanımlayın (+10 puan).");

  if (checks.uniquePasswordManagerUsed) score += 10;
  else remediationSteps.push("Her finans kurumu için şifre yöneticisiyle 24+ karakterli benzersiz parola oluşturun.");

  if (checks.dedicatedFinanceEmailAlias) score += 6;
  else remediationSteps.push("Günlük e-postadan ayrılmış özel/maskeli bir finans e-posta adresi kullanın.");

  if (checks.sessionTimeoutUnder30Min) score += 6;
  else remediationSteps.push("Oturum zaman aşımını (Session Timeout) 30 dakika altına çekin.");

  const clamped = Math.min(100, Math.max(0, score));
  const grade = clamped >= 90 ? "A+" : clamped >= 80 ? "A" : clamped >= 65 ? "B" : clamped >= 45 ? "C" : "D";
  const riskTier =
    clamped >= 88 ? "FORTRESS" : clamped >= 70 ? "HARDENED" : clamped >= 45 ? "EXPOSED" : "CRITICAL";

  return { score: clamped, grade, riskTier, remediationSteps };
}

export function scanPhishingUrl(rawUrl: string): PhishingScanResult {
  const trimmed = rawUrl.trim();
  const normalizedInput = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    return {
      normalizedUrl: trimmed,
      hostname: "invalid",
      verdict: "HIGH_PHISHING_RISK",
      riskScore: 90,
      findings: ["Geçersiz URL sözdizimi — kimlik avı gizleme denemesi olabilir."],
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const findings: string[] = [];
  let riskScore = 0;

  if (parsed.protocol === "http:") {
    riskScore += 35;
    findings.push("Şifresiz HTTP bağlantısı: kimlik bilgileri açık metin olarak ele geçirilebilir.");
  }

  if (host.includes("xn--") || /[^\x00-\x7F]/.test(trimmed)) {
    riskScore += 55;
    findings.push("Punycode (xn--) / Unicode IDN homoglyph tespit edildi (sahte alfabe taklidi).");
  }

  if (HIGH_ABUSE_TLDS.some((tld) => host.endsWith(tld))) {
    riskScore += 25;
    findings.push("Finansal kimlik avı kampanyalarında sık görülen yüksek riskli TLD uzantısı.");
  }

  if (/\d{1,3}(\.\d{1,3}){3}/.test(host)) {
    riskScore += 45;
    findings.push("Alan adı yerine ham IPv4 adresi kullanımı tespit edildi.");
  }

  // Exact official match?
  const exactOfficial = PROTECTED_FINANCIAL_DOMAINS.find((d) => host === d || host.endsWith(`.${d}`));
  if (exactOfficial && riskScore === 0) {
    return {
      normalizedUrl: parsed.toString(),
      hostname: host,
      verdict: "SAFE_VERIFIED",
      riskScore: 5,
      matchedOfficialBrand: exactOfficial,
      findings: [`Resmi doğrulanmış alan adı: ${exactOfficial}`],
    };
  }

  // Typosquatting & brand-in-subdomain detection across all non-TLD domain labels
  const rawLabels = host.split(".").filter(Boolean);
  const inspectableLabels = rawLabels.length > 1 ? rawLabels.slice(0, -1) : rawLabels;
  const candidateTokens = new Set<string>();
  for (const label of inspectableLabels) {
    if (label.length >= 4) candidateTokens.add(label);
    for (const part of label.split(/[-_]/)) {
      if (part.length >= 4) candidateTokens.add(part);
    }
  }
  const tokenList = Array.from(candidateTokens);

  let matchedOfficialBrand: string | undefined;
  for (const official of PROTECTED_FINANCIAL_DOMAINS) {
    const brandSlug = official.split(".")[0];
    if (host !== official && !host.endsWith(`.${official}`)) {
      if (host.includes(brandSlug)) {
        riskScore += 45;
        matchedOfficialBrand = official;
        findings.push(`'${brandSlug}' marka adını resmi olmayan alan adında barındırıyor (${official} taklidi).`);
        break;
      }
      let minDist = Infinity;
      for (const tok of tokenList) {
        const dist = levenshtein(tok, brandSlug);
        if (dist < minDist) minDist = dist;
      }
      if (minDist > 0 && minDist <= 2) {
        riskScore += 50;
        matchedOfficialBrand = official;
        findings.push(`Yazım hatası tuzağı (Typosquatting): '${official}' alan adına ${minDist} karakter uzaklıkta.`);
        break;
      }
    }
  }

  const finalScore = Math.min(100, riskScore);
  const verdict =
    finalScore >= 50 ? "HIGH_PHISHING_RISK" : finalScore >= 20 ? "SUSPICIOUS" : "SAFE_VERIFIED";

  if (findings.length === 0) {
    findings.push("Belirgin homoglyph veya typosquatting göstergesi saptanmadı; yine de donanım 2FA doğrulaması önerilir.");
  }

  return {
    normalizedUrl: parsed.toString(),
    hostname: host,
    verdict,
    riskScore: finalScore,
    matchedOfficialBrand,
    findings,
  };
}

export function auditPortfolioExchangeExposure(
  allocations: CustodyAllocation[],
): ExposureAuditResult {
  const warnings: string[] = [];
  let selfCustodyPct = 0;
  let maxSingleCexPct = 0;
  let unverifiedCexPct = 0;

  for (const a of allocations) {
    if (a.type === "HARDWARE_SELF_CUSTODY") selfCustodyPct += a.allocationPct;
    if (a.type === "CEX" || a.type === "HOT_WALLET") {
      if (a.allocationPct > maxSingleCexPct) maxSingleCexPct = a.allocationPct;
      if (!a.proofOfReservesVerified) unverifiedCexPct += a.allocationPct;
    }
  }

  if (maxSingleCexPct > 35) {
    warnings.push(`Tek merkezî borsa/sıcak cüzdanda %${maxSingleCexPct} yoğunlaşma riski tespit edildi (Önerilen üst sınır: %35).`);
  }
  if (unverifiedCexPct > 10) {
    warnings.push(`Bağımsız Proof-of-Reserves doğrulaması bulunmayan platformlarda %${unverifiedCexPct} varlık tutuyorsunuz.`);
  }
  if (selfCustodyPct < 25) {
    warnings.push("Donanım öz-saklama oranı %25'in altında. Karşı taraf iflas riskini azaltmak için soğuk saklama payını artırın.");
  }

  const concentrationRiskScore = Math.min(
    100,
    Math.round(maxSingleCexPct * 0.9 + unverifiedCexPct * 0.5 + (selfCustodyPct < 25 ? 20 : 0)),
  );

  return {
    concentrationRiskScore,
    selfCustodyPct: Number(selfCustodyPct.toFixed(1)),
    maxSingleCexPct: Number(maxSingleCexPct.toFixed(1)),
    warnings,
  };
}
