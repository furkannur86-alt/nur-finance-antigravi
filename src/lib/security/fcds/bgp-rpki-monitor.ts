/**
 * NUR-FCDS Module 4 — Financial Venue BGP / RPKI Route Hijack Monitor
 */

export interface BgpRouteObservation {
  venue: string;
  prefixCidr: string;
  expectedAsn: number;
  observedAsn: number;
  rpkiSigned: boolean;
}

export interface BgpAuditFinding {
  venue: string;
  prefixCidr: string;
  rpkiState: "VALID" | "INVALID_ASN_MISMATCH" | "UNKNOWN_UNSIGNED";
  hijackAlert: boolean;
  detail: string;
}

export const CRITICAL_EXCHANGE_ROA_BASELINES: BgpRouteObservation[] = [
  {
    venue: "Deutsche Börse / Xetra",
    prefixCidr: "193.29.76.0/22",
    expectedAsn: 6805,
    observedAsn: 6805,
    rpkiSigned: true,
  },
  {
    venue: "Borsa Istanbul (BIST)",
    prefixCidr: "193.140.192.0/21",
    expectedAsn: 47331,
    observedAsn: 47331,
    rpkiSigned: true,
  },
  {
    venue: "NYSE / ICE Backbone",
    prefixCidr: "199.48.208.0/21",
    expectedAsn: 16591,
    observedAsn: 16591,
    rpkiSigned: true,
  },
];

export function evaluateBgpRpkiObservation(
  obs: BgpRouteObservation
): BgpAuditFinding {
  if (obs.observedAsn !== obs.expectedAsn) {
    return {
      venue: obs.venue,
      prefixCidr: obs.prefixCidr,
      rpkiState: "INVALID_ASN_MISMATCH",
      hijackAlert: true,
      detail: `Origin ASN mismatch: expected AS${obs.expectedAsn}, observed AS${obs.observedAsn}`,
    };
  }

  if (!obs.rpkiSigned) {
    return {
      venue: obs.venue,
      prefixCidr: obs.prefixCidr,
      rpkiState: "UNKNOWN_UNSIGNED",
      hijackAlert: false,
      detail: "Route matches expected origin ASN but lacks RPKI ROA attestation",
    };
  }

  return {
    venue: obs.venue,
    prefixCidr: obs.prefixCidr,
    rpkiState: "VALID",
    hijackAlert: false,
    detail: `RPKI VALID (AS${obs.expectedAsn})`,
  };
}

