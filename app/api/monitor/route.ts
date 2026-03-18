import { NextResponse } from "next/server"

import { BmrsHttpClient } from "@/lib/bmrs/bmrs-http-client"
import { getErrorStatus, toErrorBody } from "@/lib/bmrs/errors"
import { FuelHhService } from "@/lib/bmrs/fuelhh-service"
import { WindForService } from "@/lib/bmrs/windfor-service"
import { ForecastAlignmentService } from "@/lib/forecast/forecast-service"
import { parseMonitorApiQuery } from "@/lib/validation/monitor-query"

const DEFAULT_BMRS_BASE_URL = "https://data.elexon.co.uk/bmrs/api/v1"

function getAlignmentService() {
  const client = new BmrsHttpClient({
    baseURL: process.env.BMRS_BASE_URL ?? DEFAULT_BMRS_BASE_URL,
    timeoutMs: 20_000,
    maxRetries: 2,
    retryDelayMs: 600,
  })

  return new ForecastAlignmentService(
    new FuelHhService(client),
    new WindForService(client)
  )
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)

    const query = parseMonitorApiQuery({
      startTime: searchParams.get("startTime"),
      endTime: searchParams.get("endTime"),
      horizonHours: searchParams.get("horizonHours"),
    })

    const range = {
      startTime: query.startTime,
      endTime: query.endTime,
    }

    const monitoringSeries = await getAlignmentService().getMonitoringSeries(
      range,
      query.horizonHours
    )

    return NextResponse.json(monitoringSeries, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    return NextResponse.json(toErrorBody(error), {
      status: getErrorStatus(error),
    })
  }
}