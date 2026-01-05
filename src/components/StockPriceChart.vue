<script setup lang="ts">
import { computed, ref } from 'vue'

import type { StockRegister } from '@shared/types/stocks'
import { Tendency } from '@shared/types/stocks'

const props = defineProps<{
    registers: StockRegister[]
    ticker?: string
}>()

const hoveredIndex = ref<number | null>(null)
const tooltip = ref({ x: 0, y: 0, visible: false })

const sortedRegisters = computed(() => {
    const ascRegisters = new Array(props.registers.length)
    for (let i = props.registers.length; i >= 0; i--) {
        ascRegisters[i - 1] = props.registers[props.registers.length - i]
    }

    return ascRegisters
})

const priceRange = computed(() => {
    const prices = sortedRegisters.value.map((r) => r.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    // Si solo hay un precio, crear un rango artificial para evitar división por cero
    if (min === max) {
        const price = min
        return { min: price * 0.95, max: price * 1.05 }
    }
    const padding = (max - min) * 0.1
    return { min: min - padding, max: max + padding }
})

const chartWidth = 800
const chartHeight = 400
const padding = { top: 20, right: 20, bottom: 40, left: 60 }

const getX = (index: number) => {
    const availableWidth = chartWidth - padding.left - padding.right
    // Si solo hay un elemento, centrarlo
    if (sortedRegisters.value.length === 1) {
        return padding.left + availableWidth / 2
    }
    return padding.left + (index / (sortedRegisters.value.length - 1)) * availableWidth
}

const getY = (price: number) => {
    const availableHeight = chartHeight - padding.top - padding.bottom
    // Si solo hay un elemento, centrarlo verticalmente
    if (sortedRegisters.value.length === 1) {
        return padding.top + availableHeight / 2
    }
    const normalized =
        (price - priceRange.value.min) / (priceRange.value.max - priceRange.value.min)
    return chartHeight - padding.bottom - normalized * availableHeight
}

const pathData = computed(() => {
    if (sortedRegisters.value.length === 0) return ''
    return sortedRegisters.value
        .map((reg, i) => {
            const x = getX(i)
            const y = getY(reg.price)
            return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`
        })
        .join(' ')
})

const areaSegments = computed(() => {
    const segments: Array<{ path: string; color: string }> = []
    let currentTendency = sortedRegisters.value[0]?.tendency
    let segmentStart = 0

    sortedRegisters.value.forEach((reg, i) => {
        if (reg.tendency !== currentTendency || i === sortedRegisters.value.length - 1) {
            const endIndex =
                i === sortedRegisters.value.length - 1 && reg.tendency === currentTendency
                    ? i
                    : i - 1

            if (endIndex >= segmentStart) {
                const pathPoints = sortedRegisters.value
                    .slice(segmentStart, endIndex + 1)
                    .map((r, idx) => {
                        const x = getX(segmentStart + idx)
                        const y = getY(r.price)
                        return `${x},${y}`
                    })

                if (pathPoints.length > 0) {
                    const firstX = getX(segmentStart)
                    const lastX = getX(endIndex)
                    const bottomY = chartHeight - padding.bottom

                    const areaPath = `M ${firstX},${bottomY} L ${pathPoints.join(' L ')} L ${lastX},${bottomY} Z`

                    segments.push({
                        path: areaPath,
                        color:
                            currentTendency === Tendency.Up
                                ? 'rgba(16, 185, 129, 0.1)'
                                : currentTendency === Tendency.Down
                                  ? 'rgba(239, 68, 68, 0.1)'
                                  : 'rgba(156, 163, 175, 0.1)'
                    })
                }
            }

            currentTendency = reg.tendency
            segmentStart = i
        }
    })

    return segments
})

const yAxisLabels = computed(() => {
    const labels: Array<{ value: number; y: number }> = []
    const step = (priceRange.value.max - priceRange.value.min) / 5
    for (let i = 0; i <= 5; i++) {
        const value = priceRange.value.min + step * i
        labels.push({
            value: value,
            y: getY(value)
        })
    }
    return labels.reverse()
})

const xAxisLabels = computed(() => {
    const labels: Array<{ date: string; x: number }> = []
    const step = Math.max(1, Math.floor(sortedRegisters.value.length / 6))

    sortedRegisters.value.forEach((reg, i) => {
        if (i % step === 0 || i === sortedRegisters.value.length - 1) {
            const date = new Date(reg.created_at)
            labels.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                x: getX(i)
            })
        }
    })
    return labels
})

const handleMouseMove = (_event: MouseEvent, index: number) => {
    hoveredIndex.value = index
    const point = sortedRegisters.value[index]
    const pointX = getX(index)
    const pointY = getY(point.price)

    tooltip.value = {
        x: pointX,
        y: pointY,
        visible: true
    }
}

const handleMouseLeave = () => {
    hoveredIndex.value = null
    tooltip.value.visible = false
}

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price)
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

const getTendencyColor = (tendency: Tendency) => {
    switch (tendency) {
        case Tendency.Up:
            return '#10b981'
        case Tendency.Down:
            return '#ef4444'
        default:
            return '#9ca3af'
    }
}

const getTendencyLabel = (tendency: Tendency) => {
    switch (tendency) {
        case Tendency.Up:
            return 'Upward'
        case Tendency.Down:
            return 'Downward'
        default:
            return 'Neutral'
    }
}
</script>

<template>
    <div class="h-full rounded-lg bg-gray-800 p-6">
        <h2 class="mb-4 text-xl font-semibold text-white">
            Price History {{ ticker ? `- ${ticker.toUpperCase()}` : '' }}
        </h2>

        <div v-if="sortedRegisters.length === 0" class="flex h-64 items-center justify-center">
            <p class="text-gray-500">No price data available</p>
        </div>

        <div v-else class="relative">
            <svg
                :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
                class="w-full"
                style="max-height: 450px"
            >
                <!-- Grid lines -->
                <g class="grid-lines">
                    <line
                        v-for="label in yAxisLabels"
                        :key="label.value"
                        :x1="padding.left"
                        :y1="label.y"
                        :x2="chartWidth - padding.right"
                        :y2="label.y"
                        stroke="#374151"
                        stroke-width="1"
                        stroke-dasharray="4,4"
                    />
                </g>

                <!-- Area segments -->
                <g class="area-segments">
                    <path
                        v-for="(segment, i) in areaSegments"
                        :key="i"
                        :d="segment.path"
                        :fill="segment.color"
                    />
                </g>

                <!-- Main line -->
                <path
                    :d="pathData"
                    fill="none"
                    stroke="#10b981"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />

                <!-- Data points -->
                <g class="data-points">
                    <circle
                        v-for="(reg, i) in sortedRegisters"
                        :key="reg.id"
                        :cx="getX(i)"
                        :cy="getY(reg.price)"
                        :r="hoveredIndex === i ? 6 : 4"
                        :fill="getTendencyColor(reg.tendency)"
                        :stroke="hoveredIndex === i ? '#ffffff' : 'none'"
                        :stroke-width="hoveredIndex === i ? 2 : 0"
                        class="cursor-pointer transition-all duration-150"
                        @mouseenter="(e) => handleMouseMove(e, i)"
                        @mousemove="(e) => handleMouseMove(e, i)"
                        @mouseleave="handleMouseLeave"
                    />
                </g>

                <!-- Y-axis labels -->
                <g class="y-axis-labels">
                    <text
                        v-for="label in yAxisLabels"
                        :key="label.value"
                        :x="padding.left - 10"
                        :y="label.y"
                        text-anchor="end"
                        dominant-baseline="middle"
                        class="bg-red-300 fill-gray-400 text-xs"
                    >
                        {{ formatPrice(label.value) }}
                    </text>
                </g>

                <!-- X-axis labels -->
                <g class="x-axis-labels">
                    <text
                        v-for="label in xAxisLabels"
                        :key="label.date"
                        :x="label.x"
                        :y="chartHeight - padding.bottom + 20"
                        text-anchor="middle"
                        class="fill-gray-400 text-xs"
                    >
                        {{ label.date }}
                    </text>
                </g>

                <!-- Axis lines -->
                <line
                    :x1="padding.left"
                    :y1="chartHeight - padding.bottom"
                    :x2="chartWidth - padding.right"
                    :y2="chartHeight - padding.bottom"
                    stroke="#4b5563"
                    stroke-width="2"
                />
                <line
                    :x1="padding.left"
                    :y1="padding.top"
                    :x2="padding.left"
                    :y2="chartHeight - padding.bottom"
                    stroke="#4b5563"
                    stroke-width="2"
                />
            </svg>

            <!-- Tooltip -->
            <div
                v-if="tooltip.visible && hoveredIndex !== null"
                class="pointer-events-none absolute z-10 rounded-lg border border-gray-700 bg-gray-900 p-3 shadow-xl"
                :style="{
                    left: `${tooltip.x + 10}px`,
                    top: `${tooltip.y - 10}px`,
                    transform: 'translateY(-100%)'
                }"
            >
                <div class="space-y-1 text-sm">
                    <div class="font-semibold text-white">
                        {{ formatPrice(sortedRegisters[hoveredIndex].price) }}
                    </div>
                    <div class="flex items-center gap-2 text-xs text-gray-400">
                        <span
                            class="inline-block h-2 w-2 rounded-full"
                            :style="{
                                backgroundColor: getTendencyColor(
                                    sortedRegisters[hoveredIndex].tendency
                                )
                            }"
                        ></span>
                        {{ getTendencyLabel(sortedRegisters[hoveredIndex].tendency) }}
                    </div>
                    <div class="text-xs text-gray-500">
                        {{ formatDate(sortedRegisters[hoveredIndex].created_at) }}
                    </div>
                </div>
            </div>
        </div>

        <!-- Legend -->
        <div class="mt-4 flex items-center justify-center gap-6 text-xs">
            <div class="flex items-center gap-2">
                <span class="inline-block h-3 w-3 rounded-full bg-emerald-500"></span>
                <span class="text-gray-400">Upward</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="inline-block h-3 w-3 rounded-full bg-gray-400"></span>
                <span class="text-gray-400">Neutral</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="inline-block h-3 w-3 rounded-full bg-red-500"></span>
                <span class="text-gray-400">Downward</span>
            </div>
        </div>
    </div>
</template>
