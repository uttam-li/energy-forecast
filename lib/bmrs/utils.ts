import {
  MAX_FORECAST_HORIZON_HOURS,
  MIN_SUPPORTED_START_TIME,
  type TimeRange,
} from "@/lib/bmrs/types"
import { ValidationError } from "@/lib/bmrs/errors"

const ISO_DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/

export function parseIsoDateTime(value: string, field: string): Date {
  if (!ISO_DATETIME_PATTERN.test(value)) {
    throw new ValidationError(`${field} must be an ISO datetime string`, {
      field,
      value,
    })
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    throw new ValidationError(`${field} is invalid`, {
      field,
      value,
    })
  }

  return parsedDate
}

export function parseHorizonHours(value: string): number {
  const parsedValue = Number(value)

  if (!Number.isInteger(parsedValue)) {
    throw new ValidationError("horizonHours must be an integer", {
      value,
    })
  }

  if (parsedValue < 0 || parsedValue > MAX_FORECAST_HORIZON_HOURS) {
    throw new ValidationError(
      `horizonHours must be between 0 and ${MAX_FORECAST_HORIZON_HOURS}`,
      {
        value,
      }
    )
  }

  return parsedValue
}

export function validateRange(range: TimeRange): void {
  if (range.startTime >= range.endTime) {
    throw new ValidationError("startTime must be before endTime", {
      startTime: range.startTime.toISOString(),
      endTime: range.endTime.toISOString(),
    })
  }

  if (range.startTime < MIN_SUPPORTED_START_TIME) {
    throw new ValidationError(
      `startTime must be on or after ${MIN_SUPPORTED_START_TIME.toISOString()}`,
      {
        startTime: range.startTime.toISOString(),
      }
    )
  }
}

export function toSettlementDate(date: Date): string {
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, "0")
    const day = String(date.getUTCDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
}

export function getDifferenceInHours(later: Date, earlier: Date): number {
    const hours = (later.getTime() - earlier.getTime()) / (1000 * 60 *60)
    return Math.round(hours * 1000) / 1000
}