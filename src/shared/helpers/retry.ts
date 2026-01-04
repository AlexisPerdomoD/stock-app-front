import { ApiError, type Result } from '../types'

/**
 * Retry a call to an API endpoint
 * @param call - The API call to retry
 * @param tries - The number of times to retry the call
 * @returns The result of the API call
 */
export async function retryApiCall<T>(call: () => Promise<T>, tries: number): Promise<Result<T>> {
    try {
        const data = await call()
        return { ok: true, data }
    } catch (e) {
        if (tries <= 0) {
            if (e instanceof ApiError) {
                return {
                    ok: false,
                    status: e.status,
                    message: e.message,
                    details: e.details
                }
            }

            return {
                ok: false,
                status: 500,
                message: 'Oops, something went wrong, please try again later'
            }
        }

        if (e instanceof ApiError && e.status < 500) {
            return {
                ok: false,
                status: e.status,
                message: e.message,
                details: e.details
            }
        }

        return retryApiCall(call, tries - 1)
    }
}

/**
 * Returns a function that retries a call to an API endpoint
 * @param fn - The API call to retry
 * @param tries - The number of times to retry the call
 * @returns The function that retries the API call
 */
export function withRetryResult<F extends (...args: any[]) => Promise<any>>(
    fn: F,
    tries: number
): (...args: Parameters<F>) => Promise<Result<Awaited<ReturnType<F>>>> {
    return async (...args: Parameters<F>) => {
        try {
            const data = await fn(...args)
            return { ok: true, data }
        } catch (e) {
            if (tries <= 0) {
                if (e instanceof ApiError) {
                    return {
                        ok: false,
                        status: e.status,
                        message: e.message,
                        details: e.details
                    }
                }

                return {
                    ok: false,
                    status: 500,
                    message: 'Oops, something went wrong, please try again later'
                }
            }

            if (e instanceof ApiError && e.status < 500) {
                return {
                    ok: false,
                    status: e.status,
                    message: e.message,
                    details: e.details
                }
            }

            return withRetryResult(fn, tries - 1)(...args)
        }
    }
}
