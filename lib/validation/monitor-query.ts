import { z } from "zod"

import { ValidationError } from "@/lib/bmrs/errors"
import {
  MAX_FORECAST_HORIZON_HOURS,
  MIN_SUPPORTED_START_TIME,
} from "@/lib/bmrs/types"

const integerStringPattern = /^-?\d+$/

const isoDateTimeStringSchema = (fieldLabel: string) =>
  z
    .string()
    .min(1, `${fieldLabel} is required`)
    .refine(
      (value) => !Number.isNaN(new Date(value).getTime()),
      `${fieldLabel} must be an ISO datetime string`
    )

const horizonStringSchema = z
  .string()
  .min(1, "horizonHours is required")
  .refine(
    (value) => integerStringPattern.test(value),
    "horizonHours must be an integer"
  )

const horizonNumberSchema = z
  .number()
  .int("horizonHours must be an integer")
  .min(
    0,
    `horizonHours must be between 0 and ${MAX_FORECAST_HORIZON_HOURS}`
  )
  .max(
    MAX_FORECAST_HORIZON_HOURS,
    `horizonHours must be between 0 and ${MAX_FORECAST_HORIZON_HOURS}`
  )

const monitorRangeSchema = z
  .object({
    startTime: z.date(),
    endTime: z.date(),
    horizonHours: horizonNumberSchema,
  })
  .superRefine((range, ctx) => {
    if (range.startTime >= range.endTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start time must be earlier than end time",
        path: ["startTime"],
      })
    }

    if (range.startTime < MIN_SUPPORTED_START_TIME) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `startTime must be on or after ${MIN_SUPPORTED_START_TIME.toISOString()}`,
        path: ["startTime"],
      })
    }
  })

const monitorApiQueryRawSchema = z.object({
  startTime: isoDateTimeStringSchema("startTime"),
  endTime: isoDateTimeStringSchema("endTime"),
  horizonHours: horizonStringSchema,
})

const monitorFormSchema = z.object({
  startTimeInput: isoDateTimeStringSchema("Start time"),
  endTimeInput: isoDateTimeStringSchema("End time"),
  horizonHours: horizonNumberSchema,
})

function getValidationMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid monitor query"
}

export interface MonitorApiQueryInput {
  startTime: string | null
  endTime: string | null
  horizonHours: string | null
}

export interface ParsedMonitorQuery {
  startTime: Date
  endTime: Date
  horizonHours: number
}

export function parseMonitorApiQuery(
  input: MonitorApiQueryInput
): ParsedMonitorQuery {
  const rawValidation = monitorApiQueryRawSchema.safeParse({
    startTime: input.startTime ?? "",
    endTime: input.endTime ?? "",
    horizonHours: input.horizonHours ?? "",
  })

  if (!rawValidation.success) {
    throw new ValidationError(getValidationMessage(rawValidation.error), {
      issues: rawValidation.error.issues,
    })
  }

  const normalizedValidation = monitorRangeSchema.safeParse({
    startTime: new Date(rawValidation.data.startTime),
    endTime: new Date(rawValidation.data.endTime),
    horizonHours: Number(rawValidation.data.horizonHours),
  })

  if (!normalizedValidation.success) {
    throw new ValidationError(getValidationMessage(normalizedValidation.error), {
      issues: normalizedValidation.error.issues,
    })
  }

  return normalizedValidation.data
}

export interface MonitorFormInput {
  startTimeInput: string
  endTimeInput: string
  horizonHours: number
}

export function validateMonitorFormInput(input: MonitorFormInput): {
  success: true
} | {
  success: false
  message: string
} {
  const formValidation = monitorFormSchema.safeParse(input)

  if (!formValidation.success) {
    return {
      success: false,
      message: getValidationMessage(formValidation.error),
    }
  }

  const normalizedValidation = monitorRangeSchema.safeParse({
    startTime: new Date(formValidation.data.startTimeInput),
    endTime: new Date(formValidation.data.endTimeInput),
    horizonHours: formValidation.data.horizonHours,
  })

  if (!normalizedValidation.success) {
    return {
      success: false,
      message: getValidationMessage(normalizedValidation.error),
    }
  }

  return { success: true }
}
