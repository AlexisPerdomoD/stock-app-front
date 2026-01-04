import { API_URL, APi_SESSION_KEY } from '@shared/constants'
import { ApiError } from '@shared/types'

import { withRetryResult } from '../helpers/retry'

async function removeStock(stockID: string): Promise<null> {
    const url = `${API_URL}/api/v1/stocks/favorites/` + stockID

    const authToken = sessionStorage.getItem(APi_SESSION_KEY)

    if (!authToken) {
        throw new ApiError('No session found, please login again', 401)
    }

    const res = await fetch(url, {
        method: 'delete',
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
    return null
}

export const removeStockService = withRetryResult(removeStock, 3)
