"use client"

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
  onStartTimeChange: (value: string) => void
  onEndTimeChange: (value: string) => void
  onHorizonHoursChange: (value: number) => void
  onApply: () => void
  isApplyDisabled?: boolean
  validationError?: string | null
}

const MonitorControts = ({
  startTimeValue,
  endTimeValue,
  horizonHoursValue,
  onStartTimeChange,
  onEndTimeChange,
  onHorizonHoursChange,
  onApply,
  isApplyDisabled,
  validationError,
}: MonitorControlsProperties) => {
  const isInValid = Boolean(validationError)
  console.log("Start Time", startTimeValue, "End Time", endTimeValue)
  return (
    <FieldSet>
      <FieldLegend variant="label">Filters</FieldLegend>
      <FieldGroup className="grid gap-4 lg:grid-cols-12">
        <Field data-invalid={isInValid} className="lg:col-span-6">
          <FieldLabel>Start Time</FieldLabel>
          <DateTimePicker
            id="start-time"
            value={startTimeValue}
            onChange={onStartTimeChange}
            ariaInvalid={isInValid}
            disabled={isApplyDisabled}
          />
        </Field>
        <Field className="lg:col-span-6">
          <FieldLabel>End Time</FieldLabel>
          <DateTimePicker
            id="end-time"
            value={endTimeValue}
            onChange={onEndTimeChange}
            ariaInvalid={isInValid}
            disabled={isApplyDisabled}
          />
        </Field>
        <Field className="lg:col-span-9">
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
            <FieldDescription>{horizonHoursValue} Hour{horizonHoursValue !== 1 ? 's' : ''}</FieldDescription>
          </div>
        </Field>

        <Field className="lg:col-span-3 lg:justify-end">
          <Button
            type="button"
            onClick={onApply}
            disabled={isApplyDisabled}
            className="w-full"
          >
            Update chart
          </Button>
        </Field>

        {validationError ? (
          <Field data-invalid className="lg:col-span-12">
            <FieldError>{validationError}</FieldError>
          </Field>
        ) : null}
      </FieldGroup>
    </FieldSet>
  )
}

export default MonitorControts
