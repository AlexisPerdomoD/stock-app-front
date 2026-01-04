import { withRetryResult } from '@/shared/helpers/retry'
import { API_URL, APi_SESSION_KEY } from '@shared/constants'
import { ApiError } from '@shared/types'

export type User = {
    firstname: string
    lastname: string
    username: string
    password: string
}

export enum Strategy {
    Register,
    Login
}

async function login(strategy: Strategy, user: User): Promise<null> {
    const url =
        strategy === Strategy.Register ? `${API_URL}/api/v1/users` : `${API_URL}/api/v1/login`
    const res = await fetch(url, {
        method: 'post',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: user.username,
            password: user.password,
            firstname: user.firstname,
            lastname: user.lastname
        })
    })

    if (!res.ok) {
        const body = await res.json()
        const message = body?.message ?? 'Oops, something went wrong, please try again later'
        const details = body?.issues
        throw new ApiError(message, res.status, details)
    }

    const payload = await res.json()
    if (typeof payload?.session !== 'string') {
        throw new ApiError('Invalid backend response', 500)
    }

    sessionStorage.setItem(APi_SESSION_KEY, payload.session)
    return null
}

export const loginService = withRetryResult(login, 3)
