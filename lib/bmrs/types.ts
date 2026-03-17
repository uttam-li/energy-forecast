export const MIN_SUPPORTED_START_TIME = new Date("2025-01-01T00:00:00.000Z")
export const MAX_FORECAST_HORIZON_HOURS = 48

export type DatesetName = "FUELHH" | "WINDFOR"

export interface TimeRange {
    startTime: Date,
    endTime: Date,
}

export interface FuelHhStreamRecord {
    dataset: string
    publishTime: string
    startTime: string
    settlementDate: string
    settlementPeriod: number
    fuelType: string
    generation: number
}

export interface FuelHhStreamRecord {
    dataset: string
    publishTime: string
    startTime: string
    settlementDate: string
    settlementPeriod: number
    fuelType: string
    generation: number
}

export interface WindForStreamRecord {
    dataset: string
    publishTime: string
    startTime: string
    generation: number
}

export interface WindActualPoint {
    targetTime: string
    generationMw: number
    publishTime: string
}

export interface WindForecastPoint {
    targetTime: string
    publishTime: string
    generationMw: number
    horizonHours: number
}

export interface ForecastMonitoringPoint {
    targetTime: string
    actualGenerationMw: number | null
    forecastGenerationMw: number | null
    forecastPublishTime: string | null
    selectedHorizonHours: number
    realizedHorizonHours: number | null
    signedErrorMw: number | null
    absoluteErrorMw: number | null
}

export interface ForecastMonitoringResponse {
    meta: {
        startTime: string
        endTime: string
        horizonHours: number
        pointCount: number
        generatedAt: string
    }
    points: ForecastMonitoringPoint[]
}

export interface MonitorQueryInput {
    startTime: string
    endTime: string
    horizonHours: string
}
