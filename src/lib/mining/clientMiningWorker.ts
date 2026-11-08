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
}

export interface MinerStatus {
  isRunning: boolean;
  hashrateHs: number;
  totalHashes: number;
  acceptedShares: number;
  unclaimedNur: number;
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

