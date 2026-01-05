import { API_URL, APi_SESSION_KEY } from '@shared/constants'
import { ApiError, type Nullable, type PaginationPayload } from '@shared/types'
import type { Stock } from '@shared/types/stocks'

import { withRetryResult } from '../helpers/retry'

export enum OrderByStocks {
    ByNewest = '',
    ByOldest = 'date',
    TendencyAsc = 'tendency-asc',
    TendencyDesc = 'tendency-desc',
    PriceAsc = 'price-asc',
    PriceDesc = 'price-desc'
}

export type StockFilters = {
    byUser: boolean
    lower: number
    greater: number
    orderby: OrderByStocks
    search: Nullable<string>
    market: Nullable<string>
    page: number
    limit: 25
}

async function getStocks(byUser: boolean, query: string): Promise<PaginationPayload<Stock>> {
    const url = byUser
        ? `${API_URL}/api/v1/stocks/favorites`
        : `${API_URL}/api/v1/stocks` + `?${query}`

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

export const getStocksService = withRetryResult(getStocks, 3)
