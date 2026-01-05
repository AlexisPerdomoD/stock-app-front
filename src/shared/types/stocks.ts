export enum Tendency {
    Up = 'up',
    Down = 'down',
    Safe = 'safe'
}

export type Market = {
    id: string
    name: string
    created_at: string // format: 2021-01-01T12:00:00Z
}

export type Company = {
    id: string
    name: string
    created_at: string // format: 2021-01-01T12:00:00Z
}

export type StockRegister = {
    id: string
    stock_id: string
    price: number
    tendency: Tendency
    created_at: string // format: 2021-01-01T12:00:00Z
}

export type Stock = {
    id: string
    company_id: string
    ticker: string
    name: string
    registered: string // format: 2021-01-01T12:00:00Z
    updated_at: string // format: 2021-01-01T12:00:00Z
    market: Market
    company: Company
    last_register: StockRegister

    is_saved?: boolean
}

export type StockStat = {
    id: string
    stock_id: string
    up_count: number
    side_count: number
    down_count: number
    created_at: string // format: 2021-01-01T12:00:00Z
    updated_at: string // format: 2021-01-01T12:00:00Z
}
