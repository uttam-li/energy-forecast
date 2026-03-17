"use client"

import { startTransition, useActionState, useCallback, useEffect, useMemo, useRef } from "react"
import { ForecastMonitoringResponse } from "@/lib/bmrs/types"

export interface MonitorQuery {
    startTime: string,
    endTime: string,
    horizonHours: number
}

interface ApiRequestError {
    error?: {
        message?: string
    }
}

interface useMonitorDataStore {
    data: ForecastMonitoringResponse | null,
    error: string | null
}

interface MonitorDataActionInput {
    queryString: string
}

export const useMonitorData = (query: MonitorQuery | null) => {
    const abortControllerRef = useRef<AbortController | null>(null)

    const [state, dispatchLoad, isPending] = useActionState<
        useMonitorDataStore,
        MonitorDataActionInput
    >(async (previous, input) => {
        abortControllerRef.current?.abort()

        const abortController = new AbortController()
        abortControllerRef.current = abortController

        try {
            const response = await fetch(`/api/monitor?${input.queryString}`, {
                signal: abortController.signal,
                cache: "no-cache"
            })

            if (!response.ok) {
                const body = (await response.json().catch(() => null)) as ApiRequestError | null

                throw new Error(body?.error?.message);
            }

            const body = (await response.json()) as ForecastMonitoringResponse

            return {
                data: body,
                error: null,
            }
        } catch (error) {
            if (abortController.signal.aborted) {
                return previous
            }

            return {
                data: previous.data,
                error: error instanceof Error ? error.message : "Failed to load monitoring data"
            }
        }
    }, {
        data: null,
        error: null
    })

    const queryString = useMemo(() => {
        if (!query) {
            return
        }

        const searchParams = new URLSearchParams({
            startTime: query.startTime,
            endTime: query.endTime,
            horizonHours: String(query.horizonHours)
        })

        return searchParams.toString()
    }, [query])

    const refetch = useCallback(() => {
        if(!queryString) return

        startTransition(() => {
            dispatchLoad({ queryString })
        })
    }, [dispatchLoad, queryString])

    useEffect(() => {
        if(!queryString) return 

        startTransition(() => {
            dispatchLoad({ queryString })
        })
    }, [dispatchLoad, queryString])

    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort()
        }
    }, [])

    return {
        data: state.data,
        isLoading: isPending,
        error: isPending ? null : state.error,
        refetch
    }
}