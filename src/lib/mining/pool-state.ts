/**
 * NUR Finance DePIN Mining Pool State
 * In-memory coordinator for compute-for-access.
 * Production: replace with Redis + PostgreSQL.
 */

export type DeviceOS = "windows" | "mac" | "linux";
export type MiningStatus = "active" | "idle" | "offline" | "suspended";

export interface RegisteredDevice {
  deviceId: string;           // SHA-256(hardwareFingerprint + userId)
  userId: string;             // Supabase user UUID
  walletAddress?: string;     // EVM wallet for on-chain NUR payouts
  os: DeviceOS;
  gpuModel: string;
  gpuVramGB: number;
  ramGB: number;
  hashRateMHs: number;        // Estimated ETH-equivalent MH/s
  registeredAt: number;
  lastHeartbeat: number;
  status: MiningStatus;
  region: string;             // DE, TR, US, GB, GLOBAL
  sessionEarningsNUR: number; // This session, in NUR (1e18 decimals omitted — stored as float)
  totalEarningsNUR: number;
  totalSessionSeconds: number;
  electricityCapEur?: number; // For DE smart-cap
}

export interface HeartbeatPayload {
  deviceId: string;
  userId: string;
  hashRateMHs: number;
  gpuTempC: number;
  powerWatts: number;
  sessionSeconds: number;
  region: string;
}

export interface PoolStats {
  activeDevices: number;
  totalHashRateMHs: number;
  totalGFLOPS: number;
  totalEarningsNUR: number;
  totalDevicesAllTime: number;
  regionBreakdown: Record<string, number>;
  rewardsDistributed24h: number;
  leaderboard24h: {
    deviceId: string;
    region: string;
    gpuModel: string;
    hashRateMHs: number;
    gflops: number;
    earningsNur: number;
  }[];
}

// ─── In-memory store (replace with Redis in production) ──────────────────────

const devices = new Map<string, RegisteredDevice>();

// NUR rewards per MH/s per second
// At 14 MH/s for 14h/day → ~€10/month → if NUR = €0.10 → 100 NUR/month
// 100 NUR / (14 * 3600 * 30) = ~6.6e-5 NUR/s per MH/s unit
const NUR_PER_MHS_PER_SEC = 6.614e-5;

export const poolState = {
  devices,

  register(device: Omit<RegisteredDevice, "registeredAt" | "lastHeartbeat" | "status" | "sessionEarningsNUR" | "totalEarningsNUR" | "totalSessionSeconds">): RegisteredDevice {
    const existing = devices.get(device.deviceId);
    const now = Date.now();
    const record: RegisteredDevice = {
      ...device,
      registeredAt: existing?.registeredAt ?? now,
      lastHeartbeat: now,
      status: "active",
      sessionEarningsNUR: 0,
      totalEarningsNUR: existing?.totalEarningsNUR ?? 0,
      totalSessionSeconds: existing?.totalSessionSeconds ?? 0,
    };
    devices.set(device.deviceId, record);
    return record;
  },

  heartbeat(payload: HeartbeatPayload): { earnedThisTick: number; device: RegisteredDevice | null } {
    const device = devices.get(payload.deviceId);
    if (!device) return { earnedThisTick: 0, device: null };

    const now = Date.now();
    const tickSeconds = Math.min((now - device.lastHeartbeat) / 1000, 60); // cap at 60s
    const earnedThisTick = payload.hashRateMHs * NUR_PER_MHS_PER_SEC * tickSeconds;

    device.lastHeartbeat = now;
    device.status = "active";
    device.hashRateMHs = payload.hashRateMHs;
    device.sessionEarningsNUR += earnedThisTick;
    device.totalEarningsNUR += earnedThisTick;
    device.totalSessionSeconds += tickSeconds;
    device.region = payload.region;

    return { earnedThisTick, device };
  },

  getStats(): PoolStats {
    const now = Date.now();
    const ONLINE_THRESHOLD = 30_000; // 30-second heartbeat eviction
    let activeDevices = 0;
    let totalHashRateMHs = 0;
    let totalEarningsNUR = 0;
    const regionBreakdown: Record<string, number> = {};
    const deviceList: RegisteredDevice[] = [];

    for (const d of devices.values()) {
      totalEarningsNUR += d.totalEarningsNUR;
      if (now - d.lastHeartbeat < ONLINE_THRESHOLD) {
        d.status = "active";
        activeDevices++;
        totalHashRateMHs += d.hashRateMHs;
        regionBreakdown[d.region] = (regionBreakdown[d.region] ?? 0) + 1;
        deviceList.push(d);
      } else {
        d.status = "offline";
      }
    }

    // 1 MH/s on Ethash/Keccak approx corresponds to 12.5 GFLOPS compute equivalent
    const totalGFLOPS = Number((totalHashRateMHs * 12.5).toFixed(1));

    // Sort leaderboard by total earnings
    const leaderboard24h = deviceList
      .sort((a, b) => b.totalEarningsNUR - a.totalEarningsNUR)
      .slice(0, 10)
      .map((d) => ({
        deviceId: d.deviceId.slice(0, 10) + "...",
        region: d.region,
        gpuModel: d.gpuModel,
        hashRateMHs: d.hashRateMHs,
        gflops: Number((d.hashRateMHs * 12.5).toFixed(1)),
        earningsNur: Number(d.totalEarningsNUR.toFixed(4)),
      }));

    return {
      activeDevices,
      totalHashRateMHs,
      totalGFLOPS,
      totalEarningsNUR: Number(totalEarningsNUR.toFixed(4)),
      totalDevicesAllTime: devices.size,
      regionBreakdown,
      rewardsDistributed24h: Number((totalEarningsNUR * 0.1).toFixed(4)),
      leaderboard24h,
    };
  },

  getDevice(deviceId: string): RegisteredDevice | undefined {
    return devices.get(deviceId);
  },

  getUserDevices(userId: string): RegisteredDevice[] {
    return [...devices.values()].filter(d => d.userId === userId);
  },

  markOffline(deviceId: string) {
    const d = devices.get(deviceId);
    if (d) d.status = "offline";
  },

  // Prune devices offline > 24h from active memory
  prune() {
    const cutoff = Date.now() - 86_400_000;
    for (const [id, d] of devices.entries()) {
      if (d.lastHeartbeat < cutoff && d.status === "offline") {
        devices.delete(id);
      }
    }
  },
};
