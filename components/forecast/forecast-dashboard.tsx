"use client"

import { startTransition, useMemo, useState } from "react"
import { subDays, subHours } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import MonitorControls from "./monitor-controls"
import { useMonitorData, type MonitorQuery } from "../hooks/use-monitor-data"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"
import { IconAlertTriangle, IconCloudOff } from "@tabler/icons-react"
import { Skeleton } from "../ui/skeleton"
import { MonitorChart } from "./monitor-chart"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty"
import { Button } from "../ui/button"
import {
  formatIndianDateTimeWithSeconds,
  formatIndianShortDateTime,
} from "@/lib/date-format"
import { Separator } from "../ui/separator"
import { validateMonitorFormInput } from "@/lib/validation/monitor-query"

const QUICK_RANGE_OPTIONS = [6, 12, 24, 48] as const

function formatForDateTimeInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")

  return `${year}-${month}-${day}T${hours}:${minutes}`
}

const createDefaultValues = () => {
  const endTime = new Date()
  const startTime = subDays(endTime, 1)

  return {
    startTimeInput: formatForDateTimeInput(startTime),
    endTimeInput: formatForDateTimeInput(endTime),
    horizonHours: 4,
  }
}

function buildQuery(
  startTimeQuery: string,
  endTimeQuery: string,
  horizonHours: number
): MonitorQuery {
  return {
    startTime: new Date(startTimeQuery).toISOString(),
    endTime: new Date(endTimeQuery).toISOString(),
    horizonHours,
  }
}

function formatAppliedWindow(startTime: string, endTime: string): string {
  return `${formatIndianShortDateTime(startTime)} – ${formatIndianShortDateTime(
    endTime
  )}`
}

const ForecastDashboard = () => {
  const defaults = useMemo(() => createDefaultValues(), [])
  const [startTimeInput, setStartTimeInput] = useState(defaults.startTimeInput)
  const [endTimeInput, setEndTimeInput] = useState(defaults.endTimeInput)
  const [horizonHours, setHorizonHours] = useState(defaults.horizonHours)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [query, setQuery] = useState(
    buildQuery(
      defaults.startTimeInput,
      defaults.endTimeInput,
      defaults.horizonHours
    )
  )

  const { data, isLoading, error, refetch } = useMonitorData(query)

  const chartPoints = data?.points ?? []
  const chartHasData = chartPoints.length > 0
  const appliedWindowLabel = useMemo(
    () => formatAppliedWindow(query.startTime, query.endTime),
    [query.endTime, query.startTime]
  )
  const generatedAtLabel = data?.meta.generatedAt
    ? formatIndianDateTimeWithSeconds(data.meta.generatedAt)
    : null

  function onApply() {
    const validationResult = validateMonitorFormInput({
      startTimeInput,
      endTimeInput,
      horizonHours,
    })

    if (!validationResult.success) {
      setValidationError(validationResult.message)
      return
    }

    setValidationError(null)
    startTransition(() => {
      setQuery(buildQuery(startTimeInput, endTimeInput, horizonHours))
    })
  }

  function onQuickRangeSelect(hours: number) {
    const endTime = new Date()
    const startTime = subHours(endTime, hours)
    const nextStartTimeInput = formatForDateTimeInput(startTime)
    const nextEndTimeInput = formatForDateTimeInput(endTime)

    setStartTimeInput(nextStartTimeInput)
    setEndTimeInput(nextEndTimeInput)
    setValidationError(null)

    startTransition(() => {
      setQuery(buildQuery(nextStartTimeInput, nextEndTimeInput, horizonHours))
    })
  }

  function onReset() {
    const nextDefaults = createDefaultValues()

    setStartTimeInput(nextDefaults.startTimeInput)
    setEndTimeInput(nextDefaults.endTimeInput)
    setHorizonHours(nextDefaults.horizonHours)
    setValidationError(null)

    startTransition(() => {
      setQuery(
        buildQuery(
          nextDefaults.startTimeInput,
          nextDefaults.endTimeInput,
          nextDefaults.horizonHours
        )
      )
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
          Wind Generation Forecast Monitor
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Compare forecasted and actual wind generation, then tune the time
          window and horizon to inspect forecasting performance.
        </p>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="xl:sticky xl:top-6">
          <CardHeader className="pb-4 text-center">
            <CardTitle>Query Controls</CardTitle>
            <CardDescription>
              Pick a time range and horizon for the chart.
            </CardDescription>
            <Separator className="mt-2" />
          </CardHeader>
          <CardContent>
            <MonitorControls
              startTimeValue={startTimeInput}
              endTimeValue={endTimeInput}
              horizonHoursValue={horizonHours}
              quickRangeOptions={QUICK_RANGE_OPTIONS}
              onStartTimeChange={setStartTimeInput}
              onEndTimeChange={setEndTimeInput}
              onHorizonHoursChange={setHorizonHours}
              onQuickRangeSelect={onQuickRangeSelect}
              onApply={onApply}
              onReset={onReset}
              isApplyDisabled={isLoading}
              validationError={validationError}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-1">
            <CardTitle className="mx-auto mb-2">Forecast vs Actual Generation</CardTitle>
            <Separator />
            <CardDescription className="w-full space-y-1">
              <div className="flex items-center justify-between">
                <div className="font-semibold">Range: {appliedWindowLabel}</div>
                <div className="font-bold">Horizon: {query.horizonHours}h</div>
              </div>
              {data?.meta ? (
                <div className="flex items-center justify-between text-xs">
                  {generatedAtLabel ? <div>Last updated: {generatedAtLabel}</div> : ""}
                  {data.meta.pointCount.toLocaleString()} points
                </div>
              ) : null}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? (
              <Alert variant="destructive">
                <IconAlertTriangle />
                <AlertTitle>Failed to load monitor data</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            {isLoading ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-80 w-full rounded-xl sm:h-95" />
                <div className="grid gap-2 sm:grid-cols-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
            ) : chartHasData ? (
              <MonitorChart points={chartPoints} />
            ) : (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconCloudOff />
                  </EmptyMedia>
                  <EmptyTitle>No data for selected range</EmptyTitle>
                  <EmptyDescription>
                    Try a wider time window or a lower forecast horizon.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="flex-row justify-center">
                  <Button variant="outline" size="sm" onClick={refetch}>
                    Retry
                  </Button>
                  <Button variant="ghost" size="sm" onClick={onReset}>
                    Reset filters
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ForecastDashboard
