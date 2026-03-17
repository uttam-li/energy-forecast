export class AppError extends Error {
  readonly code: string
  readonly status: number
  readonly details?: unknown

  constructor(
    message: string,
    options: {
      code: string
      status: number
      details?: unknown
      cause?: unknown
    }
  ) {
    super(message, { cause: options.cause })
    this.name = this.constructor.name
    this.code = options.code
    this.status = options.status
    this.details = options.details
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, {
      code: "VALIDATION_ERROR",
      status: 400,
      details,
    })
  }
}

export class RateLimitError extends AppError {
  readonly retryAfterSeconds?: number

  constructor(message: string, details?: unknown, retryAfterSeconds?: number) {
    super(message, {
      code: "RATE_LIMIT_ERROR",
      status: 429,
      details,
    })
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export class ApiRequestError extends AppError {
  constructor(
    message: string,
    status = 502,
    details?: unknown,
    cause?: unknown
  ) {
    super(message, {
      code: "API_REQUEST_ERROR",
      status,
      details,
      cause,
    })
  }
}

export class DataShapeError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, {
      code: "DATA_SHAPE_ERROR",
      status: 502,
      details,
    })
  }
}

export function getErrorStatus(error: unknown): number {
  if (error instanceof AppError) {
    return error.status
  }

  return 500
}

export function toErrorBody(error: unknown) {
  if (error instanceof AppError) {
    return {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    }
  }

  return {
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Unexpected server error",
    },
  }
}
