/**
 * Smoke tests for src/lib/api/sec.ts
 *
 * Runs under Vitest (not in devDependencies yet — the test is included so it
 * runs as soon as Vitest is wired up). Uses only `vitest` globals; no network.
 */

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";

import {
  getCompanyByTicker,
  getCompanyFacts,
  getRecentFilings,
  getFinancialConcept,
  padCIK,
  __resetTickerCache,
  __resetRateLimiter,
} from "./sec";

const UA = "NUR Smoke Test smoke@nurfinance.ai";

function mockJson(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

describe("sec edgar client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    __resetTickerCache();
    __resetRateLimiter();
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    process.env.SEC_USER_AGENT = UA;
  });

  afterEach(() => {
    delete process.env.SEC_USER_AGENT;
  });

  it("padCIK zero-pads to 10 digits", () => {
    expect(padCIK(320193)).toBe("0000320193");
    expect(padCIK("320193")).toBe("0000320193");
    expect(padCIK("CIK0000320193")).toBe("0000320193");
  });

  it("getCompanyByTicker uses the ticker list URL and sends the User-Agent", async () => {
    fetchMock.mockResolvedValueOnce(
      mockJson({
        "0": { cik_str: 320193, ticker: "AAPL", title: "Apple Inc." },
        "1": { cik_str: 789019, ticker: "MSFT", title: "Microsoft Corp" },
      }),
    );

    const row = await getCompanyByTicker("aapl");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetchMock.mock.calls[0];
    expect(calledUrl).toBe("https://www.sec.gov/files/company_tickers.json");
    expect(init.headers["User-Agent"]).toBe(UA);
    expect(init.headers.Accept).toBe("application/json");

    expect(row).toEqual({
      cik: "0000320193",
      ticker: "AAPL",
      title: "Apple Inc.",
    });
  });

  it("getCompanyByTicker caches the ticker list across calls", async () => {
    fetchMock.mockResolvedValueOnce(
      mockJson({
        "0": { cik_str: 320193, ticker: "AAPL", title: "Apple Inc." },
      }),
    );
    await getCompanyByTicker("AAPL");
    await getCompanyByTicker("AAPL");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("getCompanyFacts builds the padded companyfacts URL", async () => {
    fetchMock.mockResolvedValueOnce(
      mockJson({ cik: 320193, entityName: "Apple Inc.", facts: {} }),
    );

    await getCompanyFacts(320193);

    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://data.sec.gov/api/xbrl/companyfacts/CIK0000320193.json",
    );
  });

  it("getRecentFilings builds the padded submissions URL and filters by form", async () => {
    fetchMock.mockResolvedValueOnce(
      mockJson({
        filings: {
          recent: {
            accessionNumber: ["A-1", "A-2", "A-3"],
            filingDate: ["2024-01-01", "2024-02-01", "2024-03-01"],
            form: ["10-K", "10-Q", "8-K"],
            primaryDocument: ["a.htm", "b.htm", "c.htm"],
            primaryDocDescription: ["annual", "quarterly", "current"],
          },
        },
      }),
    );

    const filings = await getRecentFilings("320193", {
      form: "10-Q",
      limit: 5,
    });

    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://data.sec.gov/submissions/CIK0000320193.json",
    );
    expect(filings).toHaveLength(1);
    expect(filings[0]).toEqual({
      accessionNumber: "A-2",
      filingDate: "2024-02-01",
      form: "10-Q",
      primaryDocument: "b.htm",
      primaryDocDescription: "quarterly",
    });
  });

  it("getFinancialConcept returns null on 404", async () => {
    fetchMock.mockResolvedValueOnce(mockJson({}, 404));
    const out = await getFinancialConcept(320193, "Revenues");
    expect(out).toBeNull();
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://data.sec.gov/api/xbrl/companyconcept/CIK0000320193/us-gaap/Revenues.json",
    );
  });

  it("getFinancialConcept throws on 429", async () => {
    fetchMock.mockResolvedValueOnce(mockJson({}, 429));
    await expect(getFinancialConcept(320193, "Revenues")).rejects.toThrow(
      /429/,
    );
  });

  it("getFinancialConcept throws on 500", async () => {
    fetchMock.mockResolvedValueOnce(mockJson({}, 500));
    await expect(getFinancialConcept(320193, "Revenues")).rejects.toThrow(
      /500/,
    );
  });

  it("falls back to the default User-Agent when env is unset", async () => {
    delete process.env.SEC_USER_AGENT;
    delete process.env.SEC_EDGAR_USER_AGENT;
    fetchMock.mockResolvedValueOnce(mockJson({}));

    await getCompanyFacts(320193).catch(() => undefined);

    const init = fetchMock.mock.calls[0][1];
    expect(init.headers["User-Agent"]).toBe(
      "NUR Finance research@nurfinance.ai",
    );
  });
});
