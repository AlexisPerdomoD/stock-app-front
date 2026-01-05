<script setup lang="ts">
import { capitalize, onBeforeMount, ref } from 'vue'
import { useRouter } from 'vue-router'

import RecommendationCard from '@/components/RecommendationCard.vue'
import StockPriceChart from '@/components/StockPriceChart.vue'
import StockRegisterCard from '@/components/StockRegisterCard.vue'
import StockStatOverview from '@/components/StockStatOverview.vue'
import BackIcon from '@/components/icons/BackIcon.vue'
import NotSavedIcon from '@/components/icons/NotSavedIcon.vue'
import SavedIcon from '@/components/icons/SavedIcon.vue'
import { getRecommendationsService } from '@/shared/services/get-recommendations'
import { getLastStockRegistersService } from '@/shared/services/get-stock-registers'
import { getStockStatsService } from '@/shared/services/get-stock-stats'
import ErrorModal from '@components/ErrorModal.vue'
import { APi_SESSION_KEY } from '@shared/constants'
import { getStockService } from '@shared/services/get-stock'
import type { Err, Nullable, PaginationPayload } from '@shared/types'
import { type Recommendation } from '@shared/types/recommendations'
import type { Stock, StockRegister, StockStat } from '@shared/types/stocks'

import { toggleSavedCb } from './helpers'

const props = defineProps<{
    stockID: string
}>()

const router = useRouter()
const error = ref<Nullable<Err>>(null)
const stock = ref<Nullable<Stock>>(null)
const stockStats = ref<Nullable<StockStat>>(null)
const stockRegisters = ref<StockRegister[]>([])
const recommendations = ref<Nullable<PaginationPayload<Recommendation>>>(null)

const loading = ref<boolean>(true)

onBeforeMount(() => {
    if (!sessionStorage.getItem(APi_SESSION_KEY)) {
        error.value = { ok: false, status: 401, message: 'Session expired, please login again' }
        return
    }

    getStockService(props.stockID).then((result) => {
        if (!result.ok) {
            error.value = result
            return
        }
        stock.value = result.data
        loading.value = false

        getRecommendationsService(props.stockID, 'size=10').then((result) => {
            if (!result.ok) {
                if (error.value != null) {
                    return
                }

                error.value = result
                return
            }
            recommendations.value = result.data
        })

        getStockStatsService(stock.value.id).then((result) => {
            if (!result.ok) {
                if (error.value != null) {
                    return
                }

                error.value = result
                return
            }

            stockStats.value = result.data
        })

        getLastStockRegistersService(stock.value.id, 100).then((result) => {
            if (!result.ok) {
                if (error.value != null) {
                    return
                }

                error.value = result
                return
            }

            stockRegisters.value = result.data
        })
    })
})

const onCloseError = () => {
    if (error.value?.status === 401) {
        router.push('/login')
    }

    if (error.value?.status === 404) {
        router.push('/')
    }

    error.value = null
}
const goBack = () => {
    router.back()
}

const toggleSaved = () => {
    toggleSavedCb(stock, loading, error)
}

const showAll = ref(false)
const visibleCount = 4
</script>

<template>
    <ErrorModal v-if="error" @close="onCloseError" :error="error.message" />
    <section class="min-h-[90vh] bg-gray-900 text-white">
        <header
            class="sticky top-0 z-10 border-b border-gray-700 bg-gray-800/95 shadow-lg backdrop-blur-sm"
        >
            <div class="container mx-auto flex items-center justify-between px-4 py-4">
                <!-- Left Section: Back Button & Stock Info -->
                <div class="flex items-center gap-4">
                    <button
                        @click="goBack"
                        class="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
                        aria-label="Go back"
                    >
                        <BackIcon />
                    </button>

                    <div v-if="stock" class="flex items-center gap-3">
                        <!-- Ticker Badge -->
                        <div class="rounded-md bg-gray-900 px-3 py-1.5">
                            <h1 class="text-lg font-bold tracking-wide text-white">
                                {{ stock.ticker.toUpperCase() }}
                            </h1>
                        </div>

                        <!-- Divider -->
                        <div class="h-8 w-px bg-gray-700"></div>

                        <!-- Company Info -->
                        <div>
                            <p class="text-sm font-medium text-gray-300">
                                {{ stock.company.name.split(' ').map(capitalize).join(' ') }}
                            </p>
                            <p class="text-xs text-gray-500">
                                {{ stock.market.name }}
                            </p>
                        </div>
                    </div>

                    <!-- Loading Skeleton -->
                    <div v-else class="flex items-center gap-3">
                        <div class="h-8 w-16 animate-pulse rounded-md bg-gray-700"></div>
                        <div class="h-px w-8 bg-gray-700"></div>
                        <div class="space-y-1">
                            <div class="h-4 w-32 animate-pulse rounded bg-gray-700"></div>
                            <div class="h-3 w-20 animate-pulse rounded bg-gray-700"></div>
                        </div>
                    </div>
                </div>

                <!-- Right Section: Save Button -->
                <button
                    :disabled="loading"
                    @click="toggleSaved"
                    class="group relative rounded-lg p-2.5 transition-all hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                    :class="stock?.is_saved ? 'text-emerald-500' : 'text-gray-400'"
                    :aria-label="stock?.is_saved ? 'Remove from saved' : 'Add to saved'"
                >
                    <SavedIcon
                        v-if="stock?.is_saved"
                        class="transition-transform group-hover:scale-110"
                    />
                    <NotSavedIcon v-else class="transition-transform group-hover:scale-110" />

                    <!-- Tooltip -->
                    <span
                        class="pointer-events-none absolute right-0 -bottom-10 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100"
                    >
                        {{ stock?.is_saved ? 'Remove from saved' : 'Add to saved' }}
                    </span>
                </button>
            </div>
        </header>

        <main class="container mx-auto flex flex-col gap-4 px-4 py-6">
            <StockRegisterCard v-if="stock" :register="stock.last_register" />

            <!-- Chart starts section -->
            <section class="flex w-full flex-col gap-6 lg:flex-row">
                <div class="w-full lg:w-2/3">
                    <StockPriceChart
                        v-if="stockRegisters.length > 0"
                        :registers="stockRegisters"
                        :ticker="stock?.ticker"
                    />
                </div>

                <div class="w-full lg:w-1/3">
                    <StockStatOverview v-if="stockStats" :stats="stockStats" />
                </div>
            </section>

            <section
                class="rounded-lg bg-gray-800 p-6"
                v-if="recommendations && recommendations.items.length > 0"
            >
                <div class="mb-4 flex items-center justify-between">
                    <h2 class="text-xl font-semibold">
                        Recent Recommendations
                        <span class="ml-2 text-sm font-normal text-gray-400"
                            >({{ recommendations.items.length }})</span
                        >
                    </h2>
                    <button
                        v-if="recommendations.items.length > visibleCount"
                        @click="showAll = !showAll"
                        class="text-sm text-emerald-400 transition-colors hover:text-emerald-300"
                    >
                        {{ showAll ? 'Show less' : `Show all (${recommendations.items.length})` }}
                    </button>
                </div>
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <RecommendationCard
                        v-for="recommendation in showAll
                            ? recommendations.items
                            : recommendations.items.slice(0, visibleCount)"
                        :key="recommendation.id"
                        :recommendation="recommendation"
                    />
                </div>
            </section>
        </main>
    </section>
</template>
