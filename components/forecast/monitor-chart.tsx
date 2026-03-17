"use client"

import { ReactNode, useMemo, useSyncExternalStore } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { IconInfoCircle } from "@tabler/icons-react"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ForecastMonitoringPoint } from "@/lib/bmrs/types"
import {
  formatIndianDateTime,
  formatIndianShortDateTime,
  formatIndianTime,
} from "@/lib/date-format"

const chartConfig = {
  forecastGenerationMw: {
    label: "Forecast generation (MW)",
    color: "var(--chart-1)",
  },
  actualGenerationMw: {
    label: "Actual generation (MW)",
    color: "var(--chart-6)",
  },
} satisfies ChartConfig

interface MonitorChartProperties {
  points: ForecastMonitoringPoint[]
}

function formatXAxisLabel(value: string): string {
  return formatIndianShortDateTime(value)
}

function formatCompactXAxisLabel(value: string): string {
  return formatIndianTime(value)
}

function formatTooltipLabel(value: ReactNode): ReactNode {
  if (typeof value !== "string") {
    return value
  }

  return formatIndianDateTime(value)
}

function formatMetric(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "—"
  }

  return `${Math.round(value).toLocaleString()} MW`
}

function formatAxisValue(value: number): string {
  const rounded = Math.round(value)

  if (Math.abs(rounded) >= 1000) {
    return `${Math.round(rounded / 1000)}k`
  }

  return `${rounded}`
}

function formatSignedMetric(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "—"
  }

  const sign = value > 0 ? "+" : ""
  return `${sign}${Math.round(value).toLocaleString()} MW`
}

function subscribeToMobileViewport(callback: () => void): () => void {
  const mediaQuery = window.matchMedia("(max-width: 640px)")
  mediaQuery.addEventListener("change", callback)

  return () => {
    mediaQuery.removeEventListener("change", callback)
  }
}

function getMobileViewportSnapshot(): boolean {
  return window.matchMedia("(max-width: 640px)").matches
}

function getServerMobileViewportSnapshot(): boolean {
  return false
}

export function MonitorChart({ points }: MonitorChartProperties) {
  const isMobileViewport = useSyncExternalStore(
    subscribeToMobileViewport,
    getMobileViewportSnapshot,
    getServerMobileViewportSnapshot
  )

  const summary = useMemo(() => {
    const validErrorPoints = points.filter(
      (point) => point.absoluteErrorMw !== null
    )
    const forecastPoints = points.filter(
      (point) => point.forecastGenerationMw !== null
    ).length

    const averageAbsoluteError =
      validErrorPoints.length > 0
        ? validErrorPoints.reduce(
            (totalError, point) => totalError + (point.absoluteErrorMw ?? 0),
            0
          ) / validErrorPoints.length
        : null

    const latestComparablePoint = [...points]
      .reverse()
      .find(
        (point) =>
          point.actualGenerationMw !== null && point.forecastGenerationMw !== null
      )

    return {
      averageAbsoluteError,
      forecastPoints,
      comparablePoints: validErrorPoints.length,
      latestPointTime: latestComparablePoint?.targetTime ?? null,
      latestSignedError: latestComparablePoint?.signedErrorMw ?? null,
    }
  }, [points])

  return (
    <div className="flex flex-col gap-4 animate-in fade-in-50 duration-300">
      {summary.forecastPoints === 0 ? (
        <Alert>
          <IconInfoCircle />
          <AlertTitle>No forecast values for selected horizon</AlertTitle>
          <AlertDescription>
            Forecast data is unavailable in this time window for the current
            horizon. Actual generation is still displayed. Try a lower horizon
            (for example 4h, 12h, or 24h) or shift the time window.
          </AlertDescription>
        </Alert>
      ) : summary.forecastPoints < points.length ? (
        <Alert>
          <IconInfoCircle />
          <AlertTitle>Forecast values are partially available</AlertTitle>
          <AlertDescription>
            Some timestamps do not have forecast data for this horizon, so parts
            of the forecast series may appear sparse.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="-mx-1 overflow-x-auto px-1 pb-2">
        <div className="min-w-135 sm:min-w-0">
          <ChartContainer config={chartConfig} className="h-80 w-full sm:h-95 lg:h-115">
            <AreaChart
              accessibilityLayer
              data={points}
              margin={{
                left: 8,
                right: 12,
                top: 8,
                bottom: 8,
              }}
            >
              <CartesianGrid vertical={false} />
              <ChartLegend content={<ChartLegendContent />} />
              <XAxis
                dataKey="targetTime"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={isMobileViewport ? 26 : 42}
                interval="equidistantPreserveStart"
                tickFormatter={isMobileViewport ? formatCompactXAxisLabel : formatXAxisLabel}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={isMobileViewport ? 46 : 60}
                tickFormatter={formatAxisValue}
              />
              <ChartTooltip
                cursor={true}
                shared={true}
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => {
                      const numericValue =
                        typeof value === "number" ? value : Number(value)

                      return (
                        <div className="flex w-full min-w-28 items-center justify-between gap-3">
                          <span className="text-muted-foreground">{name}</span>
                          <span className="font-medium tabular-nums">
                            {Number.isFinite(numericValue)
                              ? `${Math.round(numericValue).toLocaleString()} MW`
                              : "—"}
                          </span>
                        </div>
                      )
                    }}
                  />
                }
                labelFormatter={formatTooltipLabel}
              />
              <Area
                dataKey="forecastGenerationMw"
                name="Forecast"
                type="monotone"
                fill="var(--color-forecastGenerationMw)"
                fillOpacity={0.25}
                stroke="var(--color-forecastGenerationMw)"
                connectNulls={true}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3 }}
              />
              <Area
                dataKey="actualGenerationMw"
                name="Actual"
                type="monotone"
                fill="var(--color-actualGenerationMw)"
                fillOpacity={0.2}
                stroke="var(--color-actualGenerationMw)"
                connectNulls={true}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3 }}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      </div>

      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-lg border bg-muted/30 p-3">
          <p className="text-muted-foreground">Forecast coverage</p>
          <p className="font-medium tabular-nums">
            {summary.forecastPoints.toLocaleString()} / {points.length.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border bg-muted/30 p-3">
          <p className="text-muted-foreground">Comparable points</p>
          <p className="font-medium tabular-nums">
            {summary.comparablePoints.toLocaleString()} / {points.length.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border bg-muted/30 p-3">
          <p className="text-muted-foreground">Mean absolute error</p>
          <p className="font-medium tabular-nums">
            {formatMetric(summary.averageAbsoluteError)}
          </p>
        </div>
        <div className="rounded-lg border bg-muted/30 p-3 sm:col-span-3">
          <p className="text-muted-foreground">Latest signed error</p>
          <p className="font-medium tabular-nums">
            {formatSignedMetric(summary.latestSignedError)}
          </p>
          {summary.latestPointTime ? (
            <p className="text-xs text-muted-foreground">
              {formatIndianShortDateTime(summary.latestPointTime)}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
