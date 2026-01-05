<script lang="ts" setup>
import { capitalize, defineProps } from 'vue'

import { formatTimeAgo } from '@/shared/helpers/time'
import { type StockRegister, Tendency } from '@/shared/types/stocks'

defineProps<{
    register: StockRegister
}>()

const tendencyClasses = (t: Tendency) => {
    switch (t) {
        case Tendency.Up:
            return 'bg-emerald-500/20 text-emerald-500'
        case Tendency.Down:
            return 'bg-red-500/20 text-red-500'
        default:
            return 'bg-gray-500/20 text-gray-500'
    }
}
</script>

<template>
    <div v-if="register" class="space-y-2">
        <div class="flex items-center gap-3">
            <span class="text-3xl font-bold">${{ register.price.toFixed(2) }} </span>
            <span
                :class="tendencyClasses(register.tendency)"
                class="rounded px-2 py-1 align-middle text-sm"
            >
                {{ capitalize(register.tendency) }}
            </span>
        </div>

        <p class="text-sm text-gray-400">
            Updated at {{ formatTimeAgo(new Date(register.created_at)) }}
        </p>
    </div>
</template>
