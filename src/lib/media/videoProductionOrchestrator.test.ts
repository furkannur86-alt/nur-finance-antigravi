import { describe, it, expect } from "vitest";
import {
  runAutonomousBroadcastPipeline,
  buildC2paManifest,
  buildDistributionPackage,
  createHeyGenVideo,
  publishBroadcastToPlatforms,
  getProductionRun,
  EU_AI_ACT_ART50_NOTICE,
  NON_ADVISORY_DISCLAIMER_TEXT,
} from "./videoProductionOrchestrator";
import { getAvatarProfile } from "./heygenAvatarRegistry";

describe("Video Production Orchestrator — Full Broadcast Pipeline", () => {
  it("executes the full autonomous pipeline for Umay Nur on a Hormuz shock", async () => {
    const result = await runAutonomousBroadcastPipeline({
      eventId: "choke-hormuz",
      anchorId: "umay-nur",
      sourceLanguage: "tr",
      shockIntensity: 85,
      targetLanguages: ["en", "de", "ar"],
    });

    expect(result.runId).toMatch(/^run_/);
    expect(result.status).toBe("DISTRIBUTION_READY");
    expect(result.anchor.anchorName).toBe("Umay Nur");
    expect(result.anchor.isGlobalChief).toBe(true);

    // 1. Script sections with Section 3 G29 Digital Twin injection
    expect(result.script.sections.hook).toBeDefined();
    expect(result.script.sections.hardFacts).toBeDefined();
    expect(result.script.sections.digitalTwinImpact).toContain("NUR G29");
    expect(result.script.sections.outro).toBeDefined();

    // 2. Number to spoken word normalization
    expect(result.normalizedSpokenScript).toBeDefined();
    expect(typeof result.normalizedSpokenScript).toBe("string");

    // 3. HeyGen video creation
    expect(result.heyGenJob).toBeDefined();
    expect(result.heyGenJob?.isMock).toBe(true);
    expect(result.primaryVideoUrl).toContain("cdn.nurfinance.org/broadcast/renders/");

    // 4. ElevenLabs Multi-language Dubbing job
    expect(result.dubbingJob).toBeDefined();
    expect(result.dubbingJob?.targetLanguages).toEqual(["en", "de", "ar"]);
    expect(result.dubbingJob?.isMock).toBe(true);

    // 5. C2PA 2.1 Manifest & Regulatory Disclaimers
    expect(result.manifest.euAiActArticle50.disclosed).toBe(true);
    expect(result.manifest.euAiActArticle50.notice).toBe(EU_AI_ACT_ART50_NOTICE);
    expect(result.manifest.bafinKw32Disclaimer.attached).toBe(true);
    expect(result.manifest.nonAdvisoryDisclaimer.attached).toBe(true);
    expect(result.manifest.nonAdvisoryDisclaimer.regulationRef).toContain("§32 KWG");
    expect(result.manifest.cryptographicSignature.verified).toBe(true);
    expect(result.manifest.cryptographicSignature.algorithm).toBe("Ed25519");
    expect(result.manifest.assertions.length).toBeGreaterThanOrEqual(3);

    // 6. Multi-Platform Distribution Package (YouTube, X, LinkedIn, Telegram)
    expect(result.distribution.youtube.channelHandle).toBe("@NURUmayNur");
    expect(result.distribution.youtube.description).toContain("EU AI ACT ART. 50");
    expect(result.distribution.twitterX.statusText).toContain("NUR G29");
    expect(result.distribution.linkedin.postBody).toContain("INSTITUTIONAL QUANT DISCLOSURE");
    expect(result.distribution.telegram.channelHandle).toBe("@NURFinanceNews");
    expect(result.distribution.telegram.messageText).toContain("NUR FINANCE WAR-ROOM BRIEFING");
    expect(result.distribution.telegram.disclaimer).toContain("EU AI ACT");

    // 7. In-memory run tracking
    const tracked = getProductionRun(result.runId);
    expect(tracked).toBeDefined();
    expect(tracked?.runId).toBe(result.runId);
  });

  it("integrates upstream briefing content combined with Section 3 Digital Twin injection", async () => {
    const customBriefing =
      "BIST 100 endeksi yüzde 2.4 satıcılı seyrederken Brent petrol 91 dolar seviyesini test ediyor.";

    const result = await runAutonomousBroadcastPipeline({
      eventId: "choke-hormuz",
      anchorId: "defne-aras",
      sourceLanguage: "tr",
      customHeadline: "SON DAKİKA: Boğazlar ve Hürmüz Jeopolitik Alarmı",
      briefingContent: customBriefing,
      shockIntensity: 90,
      targetLanguages: ["en", "de"],
    });

    expect(result.anchor.anchorName).toBe("Defne Aras");
    expect(result.script.sections.hook).toBe("SON DAKİKA: Boğazlar ve Hürmüz Jeopolitik Alarmı");
    expect(result.script.sections.hardFacts).toBe(customBriefing);
    expect(result.script.sections.digitalTwinImpact).toContain("NUR G29");
    expect(result.script.rawScript).toContain(customBriefing);
  });

  it("creates HeyGen avatar video in safe offline mock mode with correct aspect ratio and duration", async () => {
    const anchor = getAvatarProfile("victoria-ashworth");
    const script = "Global macro liquidity conditions are tightening as central banks evaluate systemic risks.";

    const job169 = await createHeyGenVideo({
      avatarProfile: anchor,
      scriptText: script,
      aspectRatio: "16:9",
    });

    expect(job169.videoId).toMatch(/^heygen_/);
    expect(job169.status).toBe("completed");
    expect(job169.isMock).toBe(true);
    expect(job169.aspectRatio).toBe("16:9");
    expect(job169.avatarId).toBe(anchor.avatarId);
    expect(job169.voiceId).toBe(anchor.voiceId);
    expect(job169.videoUrl).toContain(anchor.id);

    const job916 = await createHeyGenVideo({
      avatarProfile: anchor,
      scriptText: script,
      aspectRatio: "9:16",
    });
    expect(job916.aspectRatio).toBe("9:16");
  });

  it("builds compliant C2PA 2.1 manifest with cryptographic Ed25519 signature and disclaimers", () => {
    const anchor = getAvatarProfile("katharina-vogt");
    const manifest = buildC2paManifest("run_frankfurt_456", anchor, "EZB Leitzins Entscheidung", "de");

    expect(manifest.manifestId).toBe("c2pa:nur-broadcast:v2.1:run_frankfurt_456");
    expect(manifest.leadLanguage).toBe("DE");
    expect(manifest.producer).toContain("NUR Finance Media Network");
    expect(manifest.euAiActArticle50.disclosed).toBe(true);
    expect(manifest.nonAdvisoryDisclaimer.attached).toBe(true);
    expect(manifest.nonAdvisoryDisclaimer.notice).toBe(NON_ADVISORY_DISCLAIMER_TEXT);
    expect(manifest.bafinKw32Disclaimer.attached).toBe(true);
    expect(manifest.cryptographicSignature.algorithm).toBe("Ed25519");
    expect(manifest.cryptographicSignature.verified).toBe(true);
    expect(manifest.cryptographicSignature.signatureHash).toBeDefined();

    // Verify C2PA assertion entries
    const labels = manifest.assertions.map((a) => a.label);
    expect(labels).toContain("c2pa.actions");
    expect(labels).toContain("c2pa.ai_generative_info");
    expect(labels).toContain("c2pa.disclaimer");
  });

  it("publishes to all 4 platforms (YouTube, X, LinkedIn, Telegram) with disclaimers attached", async () => {
    const result = await runAutonomousBroadcastPipeline({
      eventId: "choke-bab-el-mandeb",
      anchorId: "nadia-haddad",
      sourceLanguage: "ar",
      targetLanguages: ["en", "tr"],
    });

    const publishReport = await publishBroadcastToPlatforms(result, [
      "youtube",
      "x",
      "linkedin",
      "telegram",
    ]);

    expect(publishReport.allPublished).toBe(true);
    expect(publishReport.platforms.youtube.status).toBe("mock_published");
    expect(publishReport.platforms.youtube.disclaimerIncluded).toBe(true);

    expect(publishReport.platforms.x.status).toBe("mock_published");
    expect(publishReport.platforms.x.disclaimerIncluded).toBe(true);

    expect(publishReport.platforms.linkedin.status).toBe("mock_published");
    expect(publishReport.platforms.linkedin.disclaimerIncluded).toBe(true);

    expect(publishReport.platforms.telegram.status).toBe("mock_published");
    expect(publishReport.platforms.telegram.disclaimerIncluded).toBe(true);
    expect(publishReport.platforms.telegram.targetChannelOrHandle).toBe("@NURFinanceNews");
  });

  it("handles alternative anchor (Victoria Ashworth) with English source script", async () => {
    const result = await runAutonomousBroadcastPipeline({
      eventId: "choke-malacca",
      anchorId: "victoria-ashworth",
      sourceLanguage: "en",
      shockIntensity: 70,
    });

    expect(result.anchor.anchorName).toBe("Victoria Ashworth");
    expect(result.anchor.individualChannel).toBe("@NURVictoria");
    expect(result.distribution.youtube.channelHandle).toBe("@NURVictoria");
    expect(result.script.language).toBe("en");
  });

  it("operates deterministically in safe offline mock mode with zero API keys required", async () => {
    const result = await runAutonomousBroadcastPipeline({
      eventId: "semi-taiwan",
      anchorId: "maya-rivera",
      sourceLanguage: "en",
      targetLanguages: ["zh", "ja"],
    });

    expect(result.isMock).toBe(true);
    expect(result.heyGenJob?.isMock).toBe(true);
    expect(result.dubbingJob?.isMock).toBe(true);
    expect(result.creditsBurned.heyGenCredits).toBe(1);
    expect(result.creditsBurned.elevenLabsEstimatedCredits).toBeGreaterThan(0);
  });
});
