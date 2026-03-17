import { BmrsHttpClient } from "@/lib/bmrs/bmrs-http-client";
import { DataShapeError } from "@/lib/bmrs/errors";
import { MAX_FORECAST_HORIZON_HOURS, MIN_SUPPORTED_START_TIME, TimeRange, WindForecastPoint, type WindForStreamRecord } from "@/lib/bmrs/types";
import { getDifferenceInHours } from "@/lib/bmrs/utils";

const HOURS_IN_MS = 60 * 60 * 1000

export class WindForService {
    private readonly client: BmrsHttpClient
    constructor(bmrsClient: BmrsHttpClient) {
        this.client = bmrsClient
    }

    async getForecasts(range: TimeRange): Promise<WindForecastPoint[]> {
        const publishDateFrom = new Date(
            range.startTime.getTime() - MAX_FORECAST_HORIZON_HOURS * HOURS_IN_MS
        )

        const records = await this.client.getDatesetStream<WindForStreamRecord>("WINDFOR", {
            publishDateTimeFrom: publishDateFrom.toISOString(),
            publishDateTimeTo: range.endTime.toISOString()
        })

        return records.map((record) => this.toForecastPoint(record))
            .filter((point) => {
                const targetDate = new Date(point.targetTime)
                const publishDate = new Date(point.publishTime)

                return (
                    targetDate >= range.startTime &&
                    targetDate <= range.endTime &&
                    publishDate >= MIN_SUPPORTED_START_TIME &&
                    point.horizonHours >= 0 &&
                    point.horizonHours <= MAX_FORECAST_HORIZON_HOURS
                )
            })
            .sort((a, b) => {
                const targetDiff = new Date(a.targetTime).getTime() - new Date(b.targetTime).getTime()

                if (targetDiff !== 0) return targetDiff

                return (
                    new Date(a.publishTime).getTime() - new Date(b.publishTime).getTime()
                )
            })
    }

    private toForecastPoint(record: WindForStreamRecord): WindForecastPoint {
        if (
            typeof record.startTime != 'string' ||
            typeof record.publishTime != "string" ||
            typeof record.generation != 'number'
        ) {
            throw new DataShapeError("Invalid WINDFOR record", { record })
        }

        const targetTime = new Date(record.startTime)
        const publishTime = new Date(record.publishTime)

        const horizonHours = getDifferenceInHours(targetTime, publishTime)

        return {
            targetTime: targetTime.toISOString(),
            publishTime: publishTime.toISOString(),
            generationMw: record.generation,
            horizonHours
        }
    }
}