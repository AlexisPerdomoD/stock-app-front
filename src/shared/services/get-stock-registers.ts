import { API_URL, APi_SESSION_KEY } from '../constants'
import { withRetryResult } from '../helpers/retry'
import { ApiError } from '../types'
import type { StockRegister } from '../types/stocks'

async function getLastStockRegisters(stockID: string, limit: number): Promise<StockRegister[]> {
    const url = `${API_URL}/api/v1/stocks/${stockID}/registers/last?limit=${limit}`

    const authToken = sessionStorage.getItem(APi_SESSION_KEY)
    if (!authToken) {
        throw new ApiError('No session found, please login again', 401)
    }

    const res = await fetch(url, {
        method: 'get',
        headers: {
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json'
        }
    })

    if (!res.ok) {
        if (res.status === 401) {
            sessionStorage.removeItem(APi_SESSION_KEY)
            throw new ApiError('Session expired, please login again', 401)
        }

        const body = await res.json()
        const message = body?.message ?? 'Oops, something went wrong, please try again later'
        const details = body?.issues
        throw new ApiError(message, res.status, details)
    }

    return await res.json()
}

export const getLastStockRegistersService = withRetryResult(getLastStockRegisters, 3)
