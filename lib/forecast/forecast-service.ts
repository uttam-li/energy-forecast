import { FuelHhService } from "@/lib/bmrs/fuelhh-service"
import {
  MAX_FORECAST_HORIZON_HOURS,
  type ForecastMonitoringPoint,
  type ForecastMonitoringResponse,
  type TimeRange,
  type WindForecastPoint,
} from "@/lib/bmrs/types"
import { WindForService } from "@/lib/bmrs/windfor-service"

const HOUR_IN_MS = 60 * 60 * 1000

export class ForecastAlignmentService {
  constructor(
    private readonly actualService: FuelHhService,
    private readonly forecastService: WindForService
  ) {}

  async getMonitoringSeries(
    range: TimeRange,
    horizonHours: number
  ): Promise<ForecastMonitoringResponse> {
    const [actualPoints, forecastPoints] = await Promise.all([
      this.actualService.getWindActuals(range),
      this.forecastService.getForecasts(range),
    ])

    const actualByTargetTime = new Map(
      actualPoints.map((point) => [point.targetTime, point])
    )

    const forecastsByTargetTime = this.groupForecastsByTargetTime(
      forecastPoints
    )

    // Select a single forecast per forecast target time using the horizon filter
    const selectedForecastDetails: Array<{
      targetTime: string
      forecast: WindForecastPoint
    }> = []

    for (const [targetTime, candidates] of forecastsByTargetTime.entries()) {
      const selected = this.selectLatestForecastForTarget(
        targetTime,
        candidates ?? [],
        horizonHours
      )

      if (selected) {
        selectedForecastDetails.push({ targetTime, forecast: selected })
      }
    }

    selectedForecastDetails.sort((a, b) =>
      new Date(a.targetTime).getTime() - new Date(b.targetTime).getTime()
    )

    const selectedForecastMap = new Map(
      selectedForecastDetails.map((d) => [d.targetTime, d.forecast])
    )

    const selectedForecastEntries = selectedForecastDetails.map((d) => ({
      targetTime: d.targetTime,
      generationMw: d.forecast.generationMw,
    }))

    const allTargetTimes = new Set<string>([
      ...actualByTargetTime.keys(),
      ...selectedForecastEntries.map((e) => e.targetTime),
    ])

    const sortedTargetTimes = [...allTargetTimes].sort((a, b) =>
      new Date(a).getTime() - new Date(b).getTime()
    )

    function interpolateForecastValue(timeMs: number): number | null {
      if (!selectedForecastEntries.length) return null

      // exact match?
      const exact = selectedForecastEntries.find(
        (e) => new Date(e.targetTime).getTime() === timeMs
      )
      if (exact) return exact.generationMw

      // find neighbors
      let prevIndex = -1
      for (let i = 0; i < selectedForecastEntries.length; i++) {
        const t = new Date(selectedForecastEntries[i].targetTime).getTime()
        if (t < timeMs) prevIndex = i
        else break
      }

      const nextIndex = prevIndex + 1

      if (prevIndex === -1 && nextIndex < selectedForecastEntries.length) {
        return selectedForecastEntries[nextIndex].generationMw
      }

      if (prevIndex !== -1 && nextIndex >= selectedForecastEntries.length) {
        return selectedForecastEntries[prevIndex].generationMw
      }

      if (prevIndex === -1 || nextIndex >= selectedForecastEntries.length)
        return null

      const prev = selectedForecastEntries[prevIndex]
      const next = selectedForecastEntries[nextIndex]

      const tPrev = new Date(prev.targetTime).getTime()
      const tNext = new Date(next.targetTime).getTime()

      if (tNext === tPrev) return prev.generationMw

      const ratio = (timeMs - tPrev) / (tNext - tPrev)
      return prev.generationMw + ratio * (next.generationMw - prev.generationMw)
    }

    const points = sortedTargetTimes.map((targetTime): ForecastMonitoringPoint => {
      const actual = actualByTargetTime.get(targetTime)

      const timeMs = new Date(targetTime).getTime()
      const forecastExact = selectedForecastMap.get(targetTime)
      const forecastGenerationMw =
        forecastExact?.generationMw ?? interpolateForecastValue(timeMs)

      const actualGenerationMw = actual?.generationMw ?? null

      const signedErrorMw =
        actualGenerationMw === null || forecastGenerationMw === null
          ? null
          : forecastGenerationMw - actualGenerationMw

      return {
        targetTime,
        actualGenerationMw,
        forecastGenerationMw,
        forecastPublishTime: forecastExact?.publishTime ?? null,
        selectedHorizonHours: horizonHours,
        realizedHorizonHours: forecastExact?.horizonHours ?? null,
        signedErrorMw,
        absoluteErrorMw: signedErrorMw === null ? null : Math.abs(signedErrorMw),
      }
    })

    return {
      meta: {
        startTime: range.startTime.toISOString(),
        endTime: range.endTime.toISOString(),
        horizonHours,
        pointCount: points.length,
        generatedAt: new Date().toISOString(),
      },
      points,
    }
  }

  private groupForecastsByTargetTime(forecasts: WindForecastPoint[]) {
    const grouped = new Map<string, WindForecastPoint[]>()

    for (const forecast of forecasts) {
      const current = grouped.get(forecast.targetTime)

      if (!current) {
        grouped.set(forecast.targetTime, [forecast])
        continue
      }

      current.push(forecast)
    }

    for (const [targetTime, points] of grouped.entries()) {
      grouped.set(
        targetTime,
        points.sort((first, second) => {
          return (
            new Date(first.publishTime).getTime() -
            new Date(second.publishTime).getTime()
          )
        })
      )
    }

    return grouped
  }

  private selectLatestForecastForTarget(
    targetTime: string,
    candidates: WindForecastPoint[],
    horizonHours: number
  ): WindForecastPoint | null {
    const targetDate = new Date(targetTime)
    const earliestAllowedPublish = new Date(
      targetDate.getTime() - MAX_FORECAST_HORIZON_HOURS * HOUR_IN_MS
    )
    const latestAllowedPublish = new Date(
      targetDate.getTime() - horizonHours * HOUR_IN_MS
    )

    let selected: WindForecastPoint | null = null

    for (const forecast of candidates) {
      const publishDate = new Date(forecast.publishTime)

      if (publishDate < earliestAllowedPublish) {
        continue
      }

      if (publishDate > latestAllowedPublish) {
        continue
      }

      if (!selected || publishDate > new Date(selected.publishTime)) {
        selected = forecast
      }
    }

    return selected
  }
}
