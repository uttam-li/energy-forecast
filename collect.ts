import fs from "fs";
import type {
  ForecastMonitoringResponse,
  ForecastMonitoringPoint,
} from "./lib/bmrs/types";

const DEFAULT_START_DATE = "2025-01-01T00:00:00Z";

function parseDateFromEnv(name: string, fallback: string): Date {
  const rawValue = process.env[name] ?? fallback;
  const parsedDate = new Date(rawValue);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error(`Invalid ${name}: ${rawValue}`);
  }

  return parsedDate;
}

function parsePositiveIntFromEnv(name: string, fallback: number): number {
  const rawValue = process.env[name];

  if (!rawValue) {
    return fallback;
  }

  const parsedValue = Number.parseInt(rawValue, 10);

  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    throw new Error(`Invalid ${name}: ${rawValue}. Expected a positive integer.`);
  }

  return parsedValue;
}

const BASE_URL =
  process.env.MONITOR_API_URL ?? "http://localhost:3000/api/monitor";

const START_DATE = parseDateFromEnv("COLLECT_START_DATE", DEFAULT_START_DATE);
const END_DATE = parseDateFromEnv(
  "COLLECT_END_DATE",
  new Date().toISOString()
);

if (START_DATE >= END_DATE) {
  throw new Error("COLLECT_START_DATE must be earlier than COLLECT_END_DATE");
}

const OUTPUT_FILE = process.env.COLLECT_OUTPUT_FILE ?? "forecast_data.json";

const CHUNK_DAYS = parsePositiveIntFromEnv("COLLECT_CHUNK_DAYS", 30);
const HORIZONS = Array.from({ length: 49 }, (_, i) => i);



function isoFormat(date: Date): string {
  return date.toISOString();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchData(
  start: Date,
  end: Date,
  horizon: number
): Promise<ForecastMonitoringResponse | null> {
  const params = new URLSearchParams({
    startTime: isoFormat(start),
    endTime: isoFormat(end),
    horizonHours: horizon.toString(),
  });

  console.log(params.toString());

  try {
    const res = await fetch(`${BASE_URL}?${params.toString()}`, {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = (await res.json()) as ForecastMonitoringResponse;
    return json;
  } catch (e) {
    console.error(
      `Error for horizon ${horizon}, ${start.toISOString()} - ${end.toISOString()}:`,
      e
    );
    return null;
  }
}

async function main() {
  // Load existing data so we append new points without overwriting existing horizons
  const finalData: Record<string, ForecastMonitoringPoint[]> = {};

  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      const raw = fs.readFileSync(OUTPUT_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.assign(finalData, parsed);
      }
    } catch (e) {
      console.warn(`Could not read existing ${OUTPUT_FILE}:`, e);
    }
  }

  for (const h of HORIZONS) {
    const key = String(h);
    if (!Array.isArray(finalData[key])) finalData[key] = [];
  }

  let currentStart = new Date(START_DATE);

  while (currentStart < END_DATE) {
    const currentEnd = new Date(
      Math.min(
        currentStart.getTime() + CHUNK_DAYS * 24 * 60 * 60 * 1000,
        END_DATE.getTime()
      )
    );

    console.log(
      `\nFetching chunk: ${currentStart.toISOString()} → ${currentEnd.toISOString()}`
    );

    for (const horizon of HORIZONS) {
      console.log(`  Horizon ${horizon}`);

      const data = await fetchData(currentStart, currentEnd, horizon);

      if (data && data.points) {
        const validPoints: ForecastMonitoringPoint[] = data.points.filter(
          (p) =>
            p.actualGenerationMw !== null && p.forecastGenerationMw !== null
        );

        finalData[String(horizon)].push(...validPoints);
      }

      await sleep(100); // 0.1s delay
    }

    currentStart = currentEnd;
  }

  console.log("\nSaving data...");

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalData, null, 2));

  console.log(`Saved to ${OUTPUT_FILE}`);
}

main();