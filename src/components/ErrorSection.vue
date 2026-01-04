<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
    errors: Map<string, string>
}>()

const items = computed(() => Array.from(props.errors.values()))
</script>

<template>
    <Transition name="scale-fade">
        <div
            v-if="items.length > 0"
            class="flex rounded-xl border border-[var(--primary-border)] bg-[var(--secondary-background)] shadow-lg"
        >
            <ul class="flex flex-col gap-2 p-4">
                <li
                    v-for="(msg, i) in items"
                    :key="i"
                    class="flex items-start gap-2 text-sm text-[var(--secondary-txt)]"
                >
                    <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--error-color)]" />
                    <span>{{ msg }}</span>
                </li>
            </ul>
        </div>
    </Transition>
</template>
