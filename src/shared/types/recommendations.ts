export enum Action {
    Buy = 'buy',
    Hold = 'hold',
    Neutral = 'neutral',
    Sell = 'sell'
}

export type Brokerage = {
    id: string
    name: string
    created_at: string // format: 2021-01-01T12:00:00Z
}

/*
Recommendation
Represents a recommendation made by a brokerage team.
*/
export type Recommendation = {
    id: string
    stock_id: string
    brokerage_id: string
    rating_to: Action
    rating_from: Action
    target_to: number
    target_from: number
    created_at: string // format: 2021-01-01T12:00:00Z
    brokerage: Brokerage
}
