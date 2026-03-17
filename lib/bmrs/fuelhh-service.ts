import { BmrsHttpClient } from "@/lib/bmrs/bmrs-http-client";
import type { TimeRange, WindActualPoint, FuelHhStreamRecord } from "@/lib/bmrs/types";
import { toSettlementDate } from "@/lib/bmrs/utils";
import { DataShapeError } from "@/lib/bmrs/errors";

export class FuelHhService {
    private readonly client: BmrsHttpClient
    constructor(bmrsClient: BmrsHttpClient) {
        this.client = bmrsClient
    }

    async getWindActuals(range: TimeRange): Promise<WindActualPoint[]> {
        const records = await this.client.getDatesetStream<FuelHhStreamRecord>(
            "FUELHH",
            {
                settlementDateFrom: toSettlementDate(range.startTime),
                settlementDateTo: toSettlementDate(range.endTime),
                fuelType: ["WIND"],
            }
        )

        const points = records.map((record) => this.toActualPoint(record)).filter((point) => {
            const targetTime = new Date(point.targetTime)
            return targetTime >= range.startTime && targetTime <= range.endTime
        })
        
        return this.toLatestPublishTime(points)
    }

    private toActualPoint(record: FuelHhStreamRecord): WindActualPoint {
        if (
            typeof record.startTime != "string" ||
            typeof record.publishTime != "string" ||
            typeof record.generation != "number"
        ) {
            throw new DataShapeError("Invalid FUELHH record", {record})
        }

        return {
            targetTime: new Date(record.startTime).toISOString(),
            publishTime: new Date(record.publishTime).toISOString(),
            generationMw: record.generation
        }
    }

    private toLatestPublishTime(points: WindActualPoint[]): WindActualPoint[] {
        const pointsByTargetTime = new Map<string, WindActualPoint>()

        for(const point of points) {
            const existing = pointsByTargetTime.get(point.targetTime)

            if(!existing) {
                pointsByTargetTime.set(point.targetTime, point)
                continue
            }

            if(new Date(point.publishTime) > new Date(existing.publishTime)) {
                pointsByTargetTime.set(point.targetTime, point)
            }
        }

        return [...pointsByTargetTime.values()].sort((a, b) => {
            return new Date(a.publishTime).getTime() - new Date(b.publishTime).getTime()
        })
    }
}