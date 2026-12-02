import { describe, it, expect } from "vitest";
import OmnichannelDistributionPanel, {
  OMNICHANNEL_TABS,
} from "./OmnichannelDistributionPanel";
import { getAllChannels } from "@/lib/media/channelNetworkConfig";
import { PANEL_ENTITLEMENT_MAP } from "@/lib/config/tierCatalog";

describe("OmnichannelDistributionPanel Component & Wiring", () => {
  it("exports OmnichannelDistributionPanel as default function component", () => {
    expect(OmnichannelDistributionPanel).toBeDefined();
    expect(typeof OmnichannelDistributionPanel).toBe("function");
  });

  it("exposes all 4 omnichannel command tabs", () => {
    expect(OMNICHANNEL_TABS).toHaveLength(4);
    expect(OMNICHANNEL_TABS.map((t) => t.key)).toEqual([
      "packager",
      "network-28",
      "scheduler",
      "factory",
    ]);
  });

  it("connects to the complete 28-channel YouTube network registry", () => {
    expect(getAllChannels()).toHaveLength(28);
  });

  it("registers social-distribution entitlement in tierCatalog", () => {
    expect(PANEL_ENTITLEMENT_MAP["social-distribution"]).toBe("pro");
  });
});

