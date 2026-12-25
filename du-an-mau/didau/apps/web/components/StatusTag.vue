<script setup lang="ts">
import { BOOKING_LABELS, DEPARTURE_LABELS } from '@didau/rules';

const props = defineProps<{ status: string; of?: 'booking' | 'departure' }>();
const TONES: Record<string, string> = { held: 'vang', deposited: 'bien', paid: 'xanh', confirmed: 'xanh', departed: 'bien', open: 'vang' };
const label = computed(() => ({ ...(props.of === 'departure' ? DEPARTURE_LABELS : BOOKING_LABELS) } as Record<string, string>)[props.status] ?? props.status);
</script>

<template><span class="nhan" :class="TONES[status]">{{ label }}</span></template>
