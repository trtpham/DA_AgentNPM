<script setup lang="ts">
/** Chân dung vẽ từ tên: cùng một người luôn ra cùng một mặt, mũ và áo. */
const props = defineProps<{ name: string; slug?: string }>();
const seed = computed(() => [...props.name].reduce((sum, char) => (sum * 31 + char.codePointAt(0)!) % 9973, 7));
const COATS = ['#c8452e', '#17687f', '#24503a', '#5a3468', '#d08a1f', '#2f4a7a'];
const SKINS = ['#d9a77c', '#c98f62', '#e3b58c'];
const coat = computed(() => COATS[seed.value % COATS.length]);
const skin = computed(() => SKINS[seed.value % SKINS.length]);
const hat = computed(() => ['non', 'beo', 'luoi', 'khan'][seed.value % 4]);
</script>

<template>
  <span class="mat"><img v-if="slug" :src="photoOf(slug)" alt="" width="240" height="240" loading="lazy"><svg viewBox="0 0 200 200" role="img" :aria-label="`Hình vẽ ${name}`">
    <path d="M24 204C28 158 62 140 100 140S172 158 176 204Z" :fill="coat" /><path d="M82 140L100 166L118 140L112 132H88Z" fill="#fff" opacity=".85" />
    <path d="M86 112H114V140Q100 152 86 140Z" :fill="skin" /><path d="M86 122Q100 136 114 122V130Q100 144 86 130Z" fill="#000" opacity=".12" />
    <path d="M66 78C66 50 82 40 100 40S134 50 134 78V88C134 110 118 126 100 126S66 110 66 88Z" :fill="skin" />
    <path v-if="seed % 3 === 0" d="M64 84C56 40 144 40 136 84C138 100 140 118 146 128C132 126 130 108 130 84C118 78 112 70 108 62C96 74 82 80 70 82C70 108 68 126 54 128C60 118 62 100 64 84Z" fill="#2a2320" /><path v-else d="M64 82C60 44 140 44 136 82C132 68 122 62 100 62S68 68 64 82Z" fill="#2a2320" />
    <circle cx="86" cy="90" r="4" fill="#23292f" /><circle cx="114" cy="90" r="4" fill="#23292f" /><path d="M88 107Q100 117 112 107" fill="none" stroke="#7a3b2a" stroke-width="4" stroke-linecap="round" />
    <path v-if="hat === 'non'" d="M34 72L100 18L166 72Q100 88 34 72Z" fill="#f3dfa8" /><path v-if="hat === 'non'" d="M100 18L166 72Q138 80 100 80Z" fill="#dcc27f" />
    <template v-if="hat === 'beo'"><path d="M50 66Q100 54 150 66Q156 78 142 78Q100 66 58 78Q44 78 50 66Z" fill="#7d8a5a" /><path d="M70 64C70 34 130 34 130 64Q100 56 70 64Z" fill="#94a36c" /></template>
    <template v-if="hat === 'luoi'"><path d="M64 66C64 34 136 34 136 66Q100 58 64 66Z" :fill="coat" /><path d="M96 60Q148 56 166 72Q140 74 104 68Z" :fill="coat" /><path d="M96 60Q148 56 166 72Q140 74 104 68Z" fill="#000" opacity=".2" /></template>
    <template v-if="hat === 'khan'"><path d="M60 72C54 34 146 34 140 72Q100 50 60 72Z" fill="#23315c" /><path d="M60 72Q100 50 140 72L138 62Q100 42 62 62Z" fill="#e0574a" /><path d="M66 58l8 -8 8 6 8 -8 10 6 10 -6 8 8 8 -6 8 8" fill="none" stroke="#ffd36e" stroke-width="3" /></template>
  </svg></span>
</template>

<style scoped>
.mat { position: relative; display: block; overflow: hidden; aspect-ratio: 1; border-radius: 50%; background: var(--bien); }
img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
svg { position: relative; display: block; width: 100%; height: 100%; }
</style>
