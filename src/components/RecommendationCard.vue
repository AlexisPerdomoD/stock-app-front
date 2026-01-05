<script lang="ts" setup>
import { capitalize } from 'vue'

import { formatTimeAgo } from '@/shared/helpers/time'
import { Action, type Recommendation } from '@/shared/types/recommendations'

defineProps<{
    recommendation: Recommendation
}>()

const getActionConfig = (action: Action) => {
    if (action === Action.Buy) {
        return {
            textClass: 'text-emerald-400',
            bgClass: 'bg-emerald-500/10',
            borderClass: 'border-emerald-500/30',
            label: 'Buy'
        }
    }
    if (action === Action.Sell) {
        return {
            textClass: 'text-red-400',
            bgClass: 'bg-red-500/10',
            borderClass: 'border-red-500/30',
            label: 'Sell'
        }
    }
    return {
        textClass: 'text-gray-400',
        bgClass: 'bg-gray-500/10',
        borderClass: 'border-gray-500/30',
        label: 'Hold'
    }
}

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price)
}

const priceChange = (from: number, to: number) => {
    const change = ((to - from) / from) * 100
    return {
        value: Math.abs(change).toFixed(1),
        isPositive: change > 0,
        isNeutral: change === 0
    }
}
</script>

<template>
    <div
        class="rounded-lg border border-gray-700 bg-gray-800 p-4 transition-colors hover:border-gray-600"
    >
        <!-- Header: Brokerage & Action Badge -->
        <div class="mb-3 flex items-start justify-between gap-3">
            <div class="flex-1">
                <h3 class="text-base font-semibold text-white">
                    {{ capitalize(recommendation.brokerage.name) }}
                </h3>
                <p class="mt-0.5 text-xs text-gray-500">
                    {{ formatTimeAgo(new Date(recommendation.created_at)) }}
                </p>
            </div>

            <!-- Action Badge -->
            <div
                :class="[
                    getActionConfig(recommendation.rating_to).bgClass,
                    getActionConfig(recommendation.rating_to).borderClass,
                    getActionConfig(recommendation.rating_to).textClass,
                    'rounded-md border px-3 py-1 text-sm font-semibold'
                ]"
            >
                {{ getActionConfig(recommendation.rating_to).label }}
            </div>
        </div>

        <!-- Rating Change -->
        <div class="mb-3 flex items-center gap-2 text-sm">
            <span class="text-gray-400">Rating:</span>
            <div class="flex items-center gap-1.5">
                <span class="font-medium text-gray-300">
                    {{ capitalize(recommendation.rating_from) }}
                </span>
                <svg
                    class="h-4 w-4 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5l7 7-7 7"
                    />
                </svg>
                <span
                    :class="[getActionConfig(recommendation.rating_to).textClass, 'font-semibold']"
                >
                    {{ capitalize(recommendation.rating_to) }}
                </span>
            </div>
        </div>

        <!-- Target Price -->
        <div class="rounded-md bg-gray-900/50 p-3">
            <div class="mb-1 text-xs font-medium text-gray-400">Target Price</div>
            <div class="flex items-baseline justify-between">
                <div class="flex items-center gap-2">
                    <span class="text-lg font-semibold text-white">
                        {{ formatPrice(recommendation.target_to) }}
                    </span>
                    <span
                        v-if="
                            !priceChange(recommendation.target_from, recommendation.target_to)
                                .isNeutral
                        "
                        :class="[
                            priceChange(recommendation.target_from, recommendation.target_to)
                                .isPositive
                                ? 'text-emerald-400'
                                : 'text-red-400',
                            'text-xs font-medium'
                        ]"
                    >
                        {{
                            priceChange(recommendation.target_from, recommendation.target_to)
                                .isPositive
                                ? '+'
                                : '-'
                        }}{{
                            priceChange(recommendation.target_from, recommendation.target_to).value
                        }}%
                    </span>
                </div>
                <div class="text-right">
                    <div class="text-xs text-gray-500">Previous</div>
                    <div class="text-sm text-gray-400">
                        {{ formatPrice(recommendation.target_from) }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
