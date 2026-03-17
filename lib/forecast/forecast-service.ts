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
    const forecastsByTargetTime = this.groupForecastsByTargetTime(forecastPoints)

    const allTargetTimes = new Set<string>([
      ...actualByTargetTime.keys(),
      ...forecastsByTargetTime.keys(),
    ])

    const points = [...allTargetTimes]
      .sort((firstTargetTime, secondTargetTime) => {
        return (
          new Date(firstTargetTime).getTime() -
          new Date(secondTargetTime).getTime()
        )
      })
      .map((targetTime): ForecastMonitoringPoint => {
        const actual = actualByTargetTime.get(targetTime)
        const selectedForecast = this.selectLatestForecastForTarget(
          targetTime,
          forecastsByTargetTime.get(targetTime) ?? [],
          horizonHours
        )

        const actualGenerationMw = actual?.generationMw ?? null
        const forecastGenerationMw = selectedForecast?.generationMw ?? null

        const signedErrorMw =
          actualGenerationMw === null || forecastGenerationMw === null
            ? null
            : forecastGenerationMw - actualGenerationMw

        return {
          targetTime,
          actualGenerationMw,
          forecastGenerationMw,
          forecastPublishTime: selectedForecast?.publishTime ?? null,
          selectedHorizonHours: horizonHours,
          realizedHorizonHours: selectedForecast?.horizonHours ?? null,
          signedErrorMw,
          absoluteErrorMw:
            signedErrorMw === null ? null : Math.abs(signedErrorMw),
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
