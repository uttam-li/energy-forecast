import { DatesetName } from "@/lib/bmrs/types"
import { ApiRequestError, DataShapeError, RateLimitError } from "@/lib/bmrs/errors"

interface BmrsHttpClientOptions {
    baseURL: string
    timeoutMs?: number
    maxRetries?: number
    retryDelayMs?: number
}

type QueryValue = string | number | boolean | Array<string | number | boolean>

export class BmrsHttpClient {
    private readonly baseURL:string
    private readonly timeoutMs: number
    private readonly maxRetries: number
    private readonly retryDelayMs: number
    
    constructor(options: BmrsHttpClientOptions) {
        this.baseURL = options.baseURL.replace(/\/$/, "")
        this.timeoutMs = options.timeoutMs ?? 15000
        this.retryDelayMs = options.retryDelayMs ?? 500
        this.maxRetries = options.maxRetries ?? 2
    }

    async getDatesetStream<T>(
        dateset: DatesetName,
        query?: Record<string, QueryValue | undefined>
    ): Promise<T[]> {
        const path = `/datasets/${dateset}/stream`
        const requestUrl = this.buildURL(path, query)

        return this.executeRequest<T[]>(requestUrl)
    }

    private buildURL(
        path: string,
        query?: Record<string, QueryValue | undefined>
    ): string {
        const url = new URL(`${this.baseURL}${path}`)

        if(!query) return url.toString()

        for(const [key, value] of Object.entries(query)) {
            if(value == undefined) {
                continue
            }

            if(Array.isArray(value)) {
                for(const item of value) {
                    url.searchParams.append(key, String(item))
                }
            } else {
                url.searchParams.append(key, String(value))
            }
        }

        return url.toString()
    }

    private async executeRequest<T>(requestURL: string): Promise<T> {

        for(let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
            try {
                return await this.fetchJson<T>(requestURL)
            } catch(error) {
                const shouldRetry = error instanceof RateLimitError || error instanceof ApiRequestError && error.status >= 500

                if(!shouldRetry || attempt == this.maxRetries) {
                    throw error
                }

                await this.sleep(this.retryDelayMs * Math.pow(2, attempt))
            }
        }

        throw new ApiRequestError("failed to retrieve BMRS date after retires")
    }

    private async fetchJson<T>(requestURL: string): Promise<T> {
        const abortController = new AbortController()
        const timeoutId = setTimeout(() => abortController.abort(), this.timeoutMs)

        try {
            const response = await fetch(requestURL, {
                signal: abortController.signal,
                headers: {
                    Accept: "application/json"
                },
                cache: "no-cache"
            })

            const retryAfter = response.headers.get("retry-after")
            const retryAfterSeconds = retryAfter ? Number(retryAfter) : undefined

            if(response.status == 429) {
                throw new RateLimitError(
                    "BMRS rate limit exceeded",
                    {
                        requestURL,
                    },
                    Number.isNaN(retryAfterSeconds ?? NaN) ? undefined : retryAfterSeconds
                )
            }

            if(!response.ok) {
                const body = await response.text().catch(() => "")

                throw new ApiRequestError(
                    `BMRS request failed with status ${response.status}`,
                    response.status,
                    {
                        requestURL,
                        body
                    }
                )
            }

            const json = (await response.json()) as unknown

            if(!Array.isArray(json)) {
                throw new DataShapeError("BMRS response payload is not array", {
                    requestURL,
                })
            }

            return json as T
        } catch (error) {
            if(error instanceof ApiRequestError || error instanceof RateLimitError) {
                throw error
            }

            if(error instanceof DataShapeError) {
                throw error
            }

            if(error instanceof Error && error.name == "AbortError") {
                throw new ApiRequestError("BMRS request time out", 504, {
                    requestURL,
                    timeoutMs: this.timeoutMs
                })
            }

            throw new ApiRequestError("BMRS request failed unexpectedly", 502, {
                requestURL,
            })
        } finally {
            clearTimeout(timeoutId)
        }
    }

    private async sleep(duration: number): Promise<void> {
        return new Promise((resolve) => {
            setTimeout(resolve, duration)
        })
    }
}