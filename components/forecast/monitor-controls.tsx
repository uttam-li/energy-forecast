"use client"

import { useMemo } from "react"
import { Slider } from "@/components/ui/slider"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import DateTimePicker from "@/components/ui/date-time-picker"
import { Button } from "@/components/ui/button"

interface MonitorControlsProperties {
  startTimeValue: string
  endTimeValue: string
  horizonHoursValue: number
  quickRangeOptions: readonly number[]
  onStartTimeChange: (value: string) => void
  onEndTimeChange: (value: string) => void
  onHorizonHoursChange: (value: number) => void
  onQuickRangeSelect: (value: number) => void
  onApply: () => void
  onReset: () => void
  isApplyDisabled?: boolean
  validationError?: string | null
}

const MonitorControls = ({
  startTimeValue,
  endTimeValue,
  horizonHoursValue,
  quickRangeOptions,
  onStartTimeChange,
  onEndTimeChange,
  onHorizonHoursChange,
  onQuickRangeSelect,
  onApply,
  onReset,
  isApplyDisabled,
  validationError,
}: MonitorControlsProperties) => {
  const isInvalid = Boolean(validationError)

  const selectedWindowHours = useMemo(() => {
    const startDate = new Date(startTimeValue)
    const endDate = new Date(endTimeValue)

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return null
    }

    const diffInHours = Math.round(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60)
    )

    return diffInHours > 0 ? diffInHours : null
  }, [startTimeValue, endTimeValue])

  return (
    <FieldSet className="gap-5">
      <FieldLegend variant="label">Filters</FieldLegend>
      <FieldDescription className="-mt-3">
        Choose a time window and forecast horizon, then apply to refresh the chart.
      </FieldDescription>

      <FieldGroup className="gap-4">
        <Field data-invalid={isInvalid}>
          <FieldLabel>Start Time</FieldLabel>
          <DateTimePicker
            id="start-time"
            value={startTimeValue}
            onChange={onStartTimeChange}
            ariaInvalid={isInvalid}
            disabled={isApplyDisabled}
          />
        </Field>

        <Field>
          <FieldLabel>End Time</FieldLabel>
          <DateTimePicker
            id="end-time"
            value={endTimeValue}
            onChange={onEndTimeChange}
            ariaInvalid={isInvalid}
            disabled={isApplyDisabled}
          />
        </Field>

        <Field>
          <FieldLabel>Quick Ranges</FieldLabel>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {quickRangeOptions.map((hours) => (
              <Button
                key={hours}
                type="button"
                size="sm"
                variant={selectedWindowHours === hours ? "secondary" : "outline"}
                disabled={isApplyDisabled}
                onClick={() => onQuickRangeSelect(hours)}
                className="w-full"
              >
                Last {hours}h
              </Button>
            ))}
          </div>
          <FieldDescription>
            Quick range shortcuts update start and end time to end at now.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel>Forecast Horizon</FieldLabel>
          <div className="flex w-full flex-col gap-2">
            <Slider
              id="horizon-slider"
              min={0}
              max={48}
              step={1}
              value={[horizonHoursValue]}
              onValueChange={(value) => onHorizonHoursChange(value[0] ?? 0)}
              className="py-1"
              disabled={isApplyDisabled}
            />
            <div className="flex items-center justify-between text-sm">
              <FieldDescription>
                Forecast lead time used for each target timestamp.
              </FieldDescription>
              <span className="font-medium tabular-nums">
                {horizonHoursValue}h
              </span>
            </div>
          </div>
        </Field>

        <Field>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              onClick={onApply}
              disabled={isApplyDisabled}
              className="w-full sm:flex-1"
            >
              {isApplyDisabled ? "Updating..." : "Apply filters"}
            </Button>

            <Button
              type="button"
              onClick={onReset}
              variant="outline"
              disabled={isApplyDisabled}
              className="w-full sm:w-auto"
            >
              Reset
            </Button>
          </div>
        </Field>

        {validationError ? (
          <Field data-invalid>
            <FieldError>{validationError}</FieldError>
          </Field>
        ) : null}

        <Field>
          <FieldDescription>
            Data shown in local time. Changes are fetched when you apply filters
            or select a quick range.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

export default MonitorControls
