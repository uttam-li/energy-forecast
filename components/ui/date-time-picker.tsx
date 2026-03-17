"use client"

import { useState } from "react"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { IconChevronDown } from "@tabler/icons-react"
import { Calendar } from "./calendar"
import { Input } from "./input"
import { enIN } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { formatIndianDateWithWeekday } from "@/lib/date-format"

interface DateTimePickerProperties {
  id: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  ariaInvalid?: boolean
}

function toLocalDateTimeInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")

  return `${year}-${month}-${day}T${hours}:${minutes}`
}

function parseDateTime(value: string): Date | null {
  if (!value) return null
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return null
  return parsedDate
}

const DateTimePicker = ({
  id,
  value,
  onChange,
  disabled,
  ariaInvalid,
}: DateTimePickerProperties) => {
  const [open, setOpen] = useState<boolean>(false)

  const selectedDate = parseDateTime(value)
  const selectedTime = selectedDate
    ? `${String(selectedDate.getHours()).padStart(2, "0")}:${String(
        selectedDate.getMinutes()
      ).padStart(2, "0")}`
    : "00:00"

  const displayLabel = selectedDate
    ? formatIndianDateWithWeekday(selectedDate)
    : "Select date"

  function handleDateSelect(date: Date | undefined) {
    if (!date) return

    const baseDate = selectedDate ?? new Date()
    const nextDate = new Date(date)
    nextDate.setHours(baseDate.getHours(), baseDate.getMinutes(), 0, 0)

    onChange(toLocalDateTimeInputValue(nextDate))
    setOpen(false)
  }

  function handleTimeChange(nextTime: string) {
    if (!nextTime) return
    const parts = nextTime.split(":")
    const hours = Number(parts[0])
    const minutes = Number(parts[1] ?? 0)
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return

    const baseDate = selectedDate ?? new Date()
    const nextDate = new Date(baseDate)
    nextDate.setHours(hours, minutes, 0, 0)

    onChange(toLocalDateTimeInputValue(nextDate))
  }
  return (
    <FieldGroup className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_7rem] sm:items-end">
      <Field>
        <FieldLabel htmlFor={`${id}-date`}>Date</FieldLabel>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id={`${id}-date`}
              disabled={disabled}
              aria-invalid={ariaInvalid || undefined}
              className={cn(
                "w-full justify-between font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              {displayLabel}
              <IconChevronDown />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate ?? undefined}
              captionLayout="dropdown"
              locale={enIN}
              defaultMonth={selectedDate ?? undefined}
              onSelect={handleDateSelect}
            />
          </PopoverContent>
        </Popover>
      </Field>
      <Field className="w-full sm:w-28">
        <FieldLabel htmlFor={`${id}-time`}>Time</FieldLabel>
        <Input
          type="time"
          id={`${id}-time`}
          step="60"
          value={selectedTime}
          onChange={(e) => handleTimeChange(e.target.value)}
          disabled={disabled}
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  )
}

export default DateTimePicker
