<script setup lang="ts">
import { computed } from 'vue'

import type { StockStat } from '@shared/types/stocks'

const props = defineProps<{
    stats: StockStat
}>()

const total = computed(() => {
    return props.stats.up_count + props.stats.side_count + props.stats.down_count
})

const upPercentage = computed(() => {
    return total.value > 0 ? (props.stats.up_count / total.value) * 100 : 0
})

const sidePercentage = computed(() => {
    return total.value > 0 ? (props.stats.side_count / total.value) * 100 : 0
})

const downPercentage = computed(() => {
    return total.value > 0 ? (props.stats.down_count / total.value) * 100 : 0
})

const dominantTendency = computed(() => {
    const max = Math.max(props.stats.up_count, props.stats.side_count, props.stats.down_count)
    if (max === props.stats.up_count) return 'upward'
    if (max === props.stats.side_count) return 'neutral'
    return 'downward'
})

const disclaimerText = computed(() => {
    const tendency = dominantTendency.value
    const percentage = Math.round(
        tendency === 'upward'
            ? upPercentage.value
            : tendency === 'neutral'
              ? sidePercentage.value
              : downPercentage.value
    )

    return `Historically, this stock has shown a predominantly ${tendency} trend, with ${percentage}% of recorded movements in that direction.`
})
</script>

<template>
    <div class="h-full rounded-lg bg-gray-800 p-6">
        <h2 class="mb-4 text-xl font-semibold text-white">Historical Tendency Analysis</h2>

        <div class="space-y-4">
            <!-- Upward Tendency -->
            <div>
                <div class="mb-2 flex items-center justify-between text-sm">
                    <span class="font-medium text-gray-300">Upward Movement</span>
                    <span class="font-semibold text-emerald-400">
                        {{ stats.up_count }} ({{ upPercentage.toFixed(1) }}%)
                    </span>
                </div>
                <div class="h-3 w-full overflow-hidden rounded-full bg-gray-700">
                    <div
                        class="h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out"
                        :style="{ width: `${upPercentage}%` }"
                    ></div>
                </div>
            </div>

            <!-- Neutral Tendency -->
            <div>
                <div class="mb-2 flex items-center justify-between text-sm">
                    <span class="font-medium text-gray-300">Neutral Movement</span>
                    <span class="font-semibold text-gray-400">
                        {{ stats.side_count }} ({{ sidePercentage.toFixed(1) }}%)
                    </span>
                </div>
                <div class="h-3 w-full overflow-hidden rounded-full bg-gray-700">
                    <div
                        class="h-full rounded-full bg-gray-400 transition-all duration-500 ease-out"
                        :style="{ width: `${sidePercentage}%` }"
                    ></div>
                </div>
            </div>

            <!-- Downward Tendency -->
            <div>
                <div class="mb-2 flex items-center justify-between text-sm">
                    <span class="font-medium text-gray-300">Downward Movement</span>
                    <span class="font-semibold text-red-400">
                        {{ stats.down_count }} ({{ downPercentage.toFixed(1) }}%)
                    </span>
                </div>
                <div class="h-3 w-full overflow-hidden rounded-full bg-gray-700">
                    <div
                        class="h-full rounded-full bg-red-500 transition-all duration-500 ease-out"
                        :style="{ width: `${downPercentage}%` }"
                    ></div>
                </div>
            </div>
        </div>

        <!-- Disclaimer -->
        <div class="mt-6 rounded-md border border-gray-700 bg-gray-900 p-4">
            <p class="text-sm leading-relaxed text-gray-400">
                <span class="font-semibold text-gray-300">Analysis:</span>
                {{ disclaimerText }}
            </p>
        </div>

        <!-- Total Records -->
        <div class="mt-4 text-center text-xs text-gray-500">
            Based on {{ total.toLocaleString() }} recorded price movements
        </div>
    </div>
</template>
