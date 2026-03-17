const INDIAN_LOCALE = "en-IN"

type DateInput = Date | string | number

function toDate(input: DateInput): Date {
  return input instanceof Date ? input : new Date(input)
}

function normalizeDateTimeOutput(value: string): string {
  return value.replace(",", "")
}

export function formatIndianDate(input: DateInput): string {
  return new Intl.DateTimeFormat(INDIAN_LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(toDate(input))
}

export function formatIndianDateWithWeekday(input: DateInput): string {
  return new Intl.DateTimeFormat(INDIAN_LOCALE, {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(toDate(input))
}

export function formatIndianTime(input: DateInput): string {
  return new Intl.DateTimeFormat(INDIAN_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(toDate(input))
}

export function formatIndianDateTime(input: DateInput): string {
  return normalizeDateTimeOutput(
    new Intl.DateTimeFormat(INDIAN_LOCALE, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(toDate(input))
  )
}

export function formatIndianDateTimeWithSeconds(input: DateInput): string {
  return normalizeDateTimeOutput(
    new Intl.DateTimeFormat(INDIAN_LOCALE, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(toDate(input))
  )
}

export function formatIndianShortDateTime(input: DateInput): string {
  return normalizeDateTimeOutput(
    new Intl.DateTimeFormat(INDIAN_LOCALE, {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(toDate(input))
  )
}