import { describe, it, expect } from "vitest";
import {
  serializeFixNewOrderSingle,
  parseFixMessage,
  validateFixChecksum,
  FixTag,
  FixMsgType,
  FixSide,
  FixOrdType,
} from "./fix-protocol";
import { UnifiedOrderRequest } from "./broker-gateway";

describe("Institutional FIX 4.4 Protocol Bridge", () => {
  it("serializes a NewOrderSingle (35=D) message according to FIX 4.4 specification", () => {
    const order: UnifiedOrderRequest = {
      broker: "IBKR",
      symbol: "NVDA",
      side: "BUY",
      type: "LIMIT",
      quantity: 500,
      price: 122.5,
      timeInForce: "GTC",
      clientOrderId: "TEST-CLORD-001",
    };

    const serialized = serializeFixNewOrderSingle({
      order,
      senderCompId: "NUR_HEDGE_DESK",
      targetCompId: "IBKR_FIX_GW",
      msgSeqNum: 42,
    });

    expect(serialized.rawFix).toContain("8=FIX.4.4");
    expect(serialized.rawFix).toContain("35=D");
    expect(serialized.rawFix).toContain("55=NVDA");
    expect(serialized.rawFix).toContain("54=1"); // Buy
    expect(serialized.rawFix).toContain("38=500");
    expect(serialized.rawFix).toContain("44=122.50");
    expect(serialized.rawFix).toContain("10=");

    // Verify display string uses readable pipe delimiter
    expect(serialized.displayFix).toContain("8=FIX.4.4 | 9=");
  });

  it("calculates and validates 3-digit modulo 256 checksums correctly", () => {
    const order: UnifiedOrderRequest = {
      broker: "ALPACA",
      symbol: "AAPL",
      side: "SELL",
      type: "MARKET",
      quantity: 100,
    };

    const { rawFix } = serializeFixNewOrderSingle({ order });
    const isValid = validateFixChecksum(rawFix);
    expect(isValid).toBe(true);

    // Tampered message should fail checksum
    const tampered = rawFix.replace("AAPL", "MSFT");
    expect(validateFixChecksum(tampered)).toBe(false);
  });

  it("parses raw FIX message back into structured tag-value dictionary", () => {
    const order: UnifiedOrderRequest = {
      broker: "BINANCE",
      symbol: "BTCUSDT",
      side: "BUY",
      type: "LIMIT",
      quantity: 2,
      price: 91500,
    };

    const { rawFix } = serializeFixNewOrderSingle({ order });
    const parsed = parseFixMessage(rawFix);

    expect(parsed[FixTag.BeginString]).toBe("FIX.4.4");
    expect(parsed[FixTag.MsgType]).toBe(FixMsgType.NewOrderSingle);
    expect(parsed[FixTag.Symbol]).toBe("BTCUSDT");
    expect(parsed[FixTag.Side]).toBe(FixSide.Buy);
    expect(parsed[FixTag.OrdType]).toBe(FixOrdType.Limit);
    expect(parsed[FixTag.OrderQty]).toBe("2");
    expect(parsed[FixTag.Price]).toBe("91500.00");
  });
});

