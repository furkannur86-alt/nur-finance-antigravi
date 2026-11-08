import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

interface IngestPayload {
  symbols: string[];
  startDate: string;
  endDate: string;
  interval?: "1d" | "1wk" | "1mo";
}

const activeJobs = new Map<string, { status: string; symbols: string[]; startedAt: string }>();

export async function POST(req: NextRequest) {
  let body: IngestPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body.symbols) || body.symbols.length === 0) {
    return NextResponse.json({ error: "symbols must be a non-empty array" }, { status: 400 });
  }
  if (body.symbols.length > 100) {
    return NextResponse.json({ error: "max 100 symbols per request" }, { status: 400 });
  }
  if (!body.startDate || !body.endDate) {
    return NextResponse.json({ error: "startDate and endDate required (YYYY-MM-DD)" }, { status: 400 });
  }

  const start = new Date(body.startDate);
  const end = new Date(body.endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return NextResponse.json({ error: "invalid date format — use YYYY-MM-DD" }, { status: 400 });
  }
  if (start >= end) {
    return NextResponse.json({ error: "startDate must be before endDate" }, { status: 400 });
  }

  const jobId = randomUUID();
  activeJobs.set(jobId, {
    status: "queued",
    symbols: body.symbols,
    startedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    jobId,
    symbols: body.symbols,
    interval: body.interval ?? "1d",
    startDate: body.startDate,
    endDate: body.endDate,
    status: "queued",
  }, { status: 202 });
}

export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json(
      { activeJobs: activeJobs.size, jobs: [...activeJobs.keys()].slice(-20) },
    );
  }
  const job = activeJobs.get(jobId);
  if (!job) {
    return NextResponse.json({ error: "job not found" }, { status: 404 });
  }
  return NextResponse.json({ jobId, ...job });
}
