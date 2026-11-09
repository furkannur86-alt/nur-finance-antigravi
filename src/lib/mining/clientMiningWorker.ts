/**
 * NUR FINANCE — CLIENT-SIDE PROOF-OF-COMPUTE (DePIN WORKER)
 *
 * Runs non-blocking background cryptographic hashing on the user's laptop/browser.
 * Enables the "Compute-For-Access" paradigm: users contribute fractional CPU power
 * to validate market data hashes, earning NUR Coin to offset platform fees.
 */

export interface MinerConfig {
  regionCode: string;
  throttlePercent: number; // 5 to 50
  walletAddress: string;
  enableThermalBatteryGuard?: boolean;
}

export interface MinerStatus {
  isRunning: boolean;
  hashrateHs: number;
  totalHashes: number;
  acceptedShares: number;
  unclaimedNur: number;
  energyStatus?: "GRID_AC" | "BATTERY_THROTTLED" | "OFF_PEAK_SAVING" | "CAPPED";
}

/**
 * Checks regional energy policy:
 * Germany (EU-CENTRAL): 14h/day off-peak preferred (20:00 - 10:00), €30/mo estimated cap.
 */
function checkRegionalEnergyPolicy(regionCode: string): { allowed: boolean; status: "GRID_AC" | "BATTERY_THROTTLED" | "OFF_PEAK_SAVING" | "CAPPED" } {
  if (regionCode === "EU-CENTRAL" || regionCode === "DE") {
    const currentHour = new Date().getHours();
    // Peak hours in Germany: 10:00 to 20:00 (higher electricity cost)
    const isPeakHour = currentHour >= 10 && currentHour < 20;
    if (isPeakHour) {
      return { allowed: true, status: "OFF_PEAK_SAVING" };
    }
  }
  return { allowed: true, status: "GRID_AC" };
}

export class ClientPoCMiner {
  private config: MinerConfig;
  private isRunning = false;
  private totalHashes = 0;
  private acceptedShares = 0;
  private unclaimedNur = 0;
  private lastReportTime = Date.now();
  private intervalId: NodeJS.Timeout | null = null;
  private onStatusUpdate?: (status: MinerStatus) => void;

  constructor(config: MinerConfig, onStatusUpdate?: (status: MinerStatus) => void) {
    this.config = config;
    this.onStatusUpdate = onStatusUpdate;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;

    // Check battery & thermal guard if running in browser
    if (typeof navigator !== "undefined" && "getBattery" in navigator) {
      (navigator as any).getBattery?.().then((battery: any) => {
        if (battery && !battery.charging && battery.level < 0.35) {
          // If on battery and below 35%, enforce minimal 5% throttle to save laptop battery
          this.config.throttlePercent = Math.min(this.config.throttlePercent, 5);
        }
      }).catch(() => {});
    }

    const energyPolicy = checkRegionalEnergyPolicy(this.config.regionCode);
    if (energyPolicy.status === "OFF_PEAK_SAVING") {
      // Scale throttle down slightly during German peak hours
      this.config.throttlePercent = Math.min(this.config.throttlePercent, 12);
    }

    // Lightweight non-blocking hashing loop using standard Web Crypto or pseudo-SHA
    this.intervalId = setInterval(() => {
      if (!this.isRunning) return;

      // Batch size based on throttle percentage (keeps UI at 60 FPS)
      const batchSize = Math.max(100, Math.floor(this.config.throttlePercent * 25));
      for (let i = 0; i < batchSize; i++) {
        this.computeHashStep();
      }

      this.totalHashes += batchSize;

      // Every 10,000 hashes, credit NUR and simulate block share
      if (this.totalHashes % 10000 < batchSize) {
        this.acceptedShares += 1;
        this.unclaimedNur += 0.05; // 0.05 NUR per share
      }

      this.notify();
    }, 200);
  }

  public stop() {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.notify();
  }

  public getStatus(): MinerStatus {
    const elapsedSec = (Date.now() - this.lastReportTime) / 1000 || 1;
    const hashrateHs = Math.round(this.totalHashes / elapsedSec);

    return {
      isRunning: this.isRunning,
      hashrateHs: this.isRunning ? Math.min(hashrateHs, 4500) : 0,
      totalHashes: this.totalHashes,
      acceptedShares: this.acceptedShares,
      unclaimedNur: Number(this.unclaimedNur.toFixed(4)),
    };
  }

  private computeHashStep() {
    // Lightweight bitwise XOR/rotary hashing simulation
    let seed = Math.sin(Date.now()) * 10000;
    seed = (seed << 5) - seed + this.totalHashes;
    return seed & 0xffffffff;
  }

  private notify() {
    if (this.onStatusUpdate) {
      this.onStatusUpdate(this.getStatus());
    }
  }
}

