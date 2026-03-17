"use client"

import { startTransition, useMemo, useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import MonitorControts from "./monitor-controls"
import { subDays } from "date-fns"
import { useMonitorData, type MonitorQuery } from "../hooks/use-monitor-data"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"
import { IconAlertTriangle, IconCloudOff } from "@tabler/icons-react"
import { Skeleton } from "../ui/skeleton"
import { MointorChart } from "./monitor-chart"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty"
import { Button } from "../ui/button"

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
  console.log(new Date(), formatForDateTimeInput(startTime), formatForDateTimeInput(endTime))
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

const ForecastDashboared = () => {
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

  const chartPonits = data?.points ?? []
  const chartHasData = chartPonits.length > 0

  function onApply() {
    const startDate = new Date(startTimeInput)
    const endDate = new Date(endTimeInput)

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setValidationError("Please provide valid start and end time")
      return
    }

    if (startDate >= endDate) {
      setValidationError("Start time must of earlier then end time")
      return
    }

    setValidationError(null)
    startTransition(() => {
      setQuery(buildQuery(startTimeInput, endTimeInput, horizonHours))
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Wind Generation Forecast</CardTitle>
          <CardDescription>
            Analyze the wind generation data of Great Britain based on the selected time window and forecast horizon.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <MonitorControts
            startTimeValue={startTimeInput}
            endTimeValue={endTimeInput}
            horizonHoursValue={horizonHours}
            onStartTimeChange={setStartTimeInput}
            onEndTimeChange={setEndTimeInput}
            onHorizonHoursChange={setHorizonHours}
            onApply={onApply}
            isApplyDisabled={isLoading}
            validationError={validationError}
          />

          {error ? (
            <Alert variant="destructive">
              <IconAlertTriangle />
              <AlertTitle>Failed to load monitor data</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {isLoading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-90 w-full rounded-xl" />
              <div className="grid gap-2 md:grid-cols-3">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </div>
            </div>
          ) : chartHasData ? (
            <MointorChart points={chartPonits} />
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
              <EmptyContent>
                <Button variant="outline" size="sm" onClick={refetch}>
                  Retry
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ForecastDashboared
