/**
 * NUR FINANCE — FIX 4.4 INSTITUTIONAL PROTOCOL SERIALIZER & BRIDGE
 *
 * Implements Section 5 of MASTER BIBLE v5.0:
 * Standards-compliant Financial Information eXchange (FIX 4.4) message serialization
 * for institutional direct market access (DMA), algorithmic order routing,
 * and broker-dealer drop-copy feeds.
 */

import { UnifiedOrderRequest } from "./broker-gateway";

export const SOH = "\x01"; // Standard ASCII SOH (Start of Header / Field Delimiter)
export const SOH_DISPLAY = "|"; // Visual representation for logging & telemetry

export enum FixTag {
  BeginString = 8,
  BodyLength = 9,
  CheckSum = 10,
  ClOrdID = 11,
  CumQty = 14,
  ExecID = 17,
  MsgSeqNum = 34,
  MsgType = 35,
  OrderID = 37,
  OrderQty = 38,
  OrdStatus = 39,
  OrdType = 40,
  Price = 44,
  SenderCompID = 49,
  SendingTime = 52,
  Side = 54,
  Symbol = 55,
  TargetCompID = 56,
  Text = 58,
  TimeInForce = 59,
  TransactTime = 60,
  AvgPx = 6,
  ExecType = 150,
  LeavesQty = 151,
}

export enum FixMsgType {
  Heartbeat = "0",
  TestRequest = "1",
  ResendRequest = "2",
  Reject = "3",
  ExecutionReport = "8",
  OrderCancelRequest = "F",
  NewOrderSingle = "D",
}

export enum FixSide {
  Buy = "1",
  Sell = "2",
}

export enum FixOrdType {
  Market = "1",
  Limit = "2",
  Stop = "3",
}

export enum FixTimeInForce {
  Day = "0",
  GTC = "1",
  IOC = "3",
}

/**
 * Calculates standard 3-digit modulo 256 checksum for FIX message
 */
export function calculateFixChecksum(rawMessageWithoutChecksum: string): string {
  let sum = 0;
  for (let i = 0; i < rawMessageWithoutChecksum.length; i++) {
    sum += rawMessageWithoutChecksum.charCodeAt(i);
  }
  const check = (sum % 256).toString().padStart(3, "0");
  return check;
}

/**
 * Validates whether a raw FIX message's checksum (Tag 10) matches its contents
 */
export function validateFixChecksum(rawFix: string, delimiter = SOH): boolean {
  const parts = rawFix.split(`${FixTag.CheckSum}=`);
  if (parts.length !== 2) return false;
  const messageBody = parts[0];
  const expectedChecksum = parts[1].replace(new RegExp(`[${delimiter}\r\n]`, "g"), "");
  return calculateFixChecksum(messageBody) === expectedChecksum;
}

export interface FixNewOrderParams {
  order: UnifiedOrderRequest;
  senderCompId?: string;
  targetCompId?: string;
  msgSeqNum?: number;
  transactTime?: Date;
  delimiter?: string;
}

/**
 * Serializes a UnifiedOrderRequest into a standard FIX 4.4 NewOrderSingle (MsgType 35=D) message
 */
export function serializeFixNewOrderSingle(params: FixNewOrderParams): {
  rawFix: string;
  displayFix: string;
  clOrdId: string;
} {
  const {
    order,
    senderCompId = "NUR_INSTITUTIONAL_DESK",
    targetCompId = "BROKER_DMA_GATEWAY",
    msgSeqNum = 1,
    transactTime = new Date(),
    delimiter = SOH,
  } = params;

  const clOrdId = order.clientOrderId || `NUR-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const timeUtc = transactTime.toISOString().replace(/[-:]/g, "").slice(0, 15);

  const sideVal = order.side === "BUY" ? FixSide.Buy : FixSide.Sell;
  const ordTypeVal =
    order.type === "MARKET" ? FixOrdType.Market : order.type === "STOP" ? FixOrdType.Stop : FixOrdType.Limit;
  const tifVal =
    order.timeInForce === "IOC"
      ? FixTimeInForce.IOC
      : order.timeInForce === "DAY"
      ? FixTimeInForce.Day
      : FixTimeInForce.GTC;

  // Build body fields
  const bodyFields: string[] = [
    `${FixTag.MsgType}=${FixMsgType.NewOrderSingle}`,
    `${FixTag.SenderCompID}=${senderCompId}`,
    `${FixTag.TargetCompID}=${targetCompId}`,
    `${FixTag.MsgSeqNum}=${msgSeqNum}`,
    `${FixTag.SendingTime}=${timeUtc}`,
    `${FixTag.ClOrdID}=${clOrdId}`,
    `${FixTag.Symbol}=${order.symbol}`,
    `${FixTag.Side}=${sideVal}`,
    `${FixTag.TransactTime}=${timeUtc}`,
    `${FixTag.OrderQty}=${order.quantity}`,
    `${FixTag.OrdType}=${ordTypeVal}`,
    `${FixTag.TimeInForce}=${tifVal}`,
  ];

  if (order.type === "LIMIT" && order.price) {
    bodyFields.push(`${FixTag.Price}=${order.price.toFixed(2)}`);
  }

  const bodyString = bodyFields.join(delimiter) + delimiter;
  const bodyLength = bodyString.length;

  const header = `${FixTag.BeginString}=FIX.4.4${delimiter}${FixTag.BodyLength}=${bodyLength}${delimiter}`;
  const rawWithoutChecksum = `${header}${bodyString}`;
  const checksum = calculateFixChecksum(rawWithoutChecksum);
  const rawFix = `${rawWithoutChecksum}${FixTag.CheckSum}=${checksum}${delimiter}`;
  const displayFix = rawFix.split(delimiter).filter(Boolean).join(" | ");

  return { rawFix, displayFix, clOrdId };
}

/**
 * Parses raw FIX message into a key-value record of tag numbers and string values
 */
export function parseFixMessage(rawFix: string, delimiter = SOH): Record<number, string> {
  const fields: Record<number, string> = {};
  const tokens = rawFix.split(delimiter).filter(Boolean);
  for (const token of tokens) {
    const eqIdx = token.indexOf("=");
    if (eqIdx > 0) {
      const tag = parseInt(token.slice(0, eqIdx), 10);
      const val = token.slice(eqIdx + 1);
      if (!isNaN(tag)) {
        fields[tag] = val;
      }
    }
  }
  return fields;
}

