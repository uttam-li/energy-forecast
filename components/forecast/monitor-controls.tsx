"use client"

import { useMemo } from "react"
import { Slider } from "@/components/ui/slider"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import DateTimePicker from "@/components/ui/date-time-picker"
import { Button } from "@/components/ui/button"
import { Spinner } from "../ui/spinner"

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
        </Field>
        <Field>
          <FieldLabel>Forecast Horizon</FieldLabel>
          <div className="flex w-full flex-row gap-2">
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
              <span className="font-bold tabular-nums pl-4">
                {horizonHoursValue}h
              </span>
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
              {isApplyDisabled ? <div className="flex flex-row gap-1 items-center"><Spinner /> Updating</div> : "Apply filters"}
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
      </FieldGroup>
    </FieldSet>
  )
}

export default MonitorControls
