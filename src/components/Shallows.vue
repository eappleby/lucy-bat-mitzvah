<script setup>
import { copy, mainPhoto, photoSrc } from '../content.js'
import { openLightbox } from '../lib/state.js'
import LucyPeek from './LucyPeek.vue'
</script>

<template>
  <section class="zone shallows" data-zone="The shallows">
    <img class="swim swim--right shallows__school" src="/art/fish-blue-school.webp" alt="" />
    <div class="zone__inner shallows__grid">
      <LucyPeek id="portrait" dir="right" :x="0.92" :y="0.6" :reach="0.75" />
      <button class="portrait" :aria-label="'Open photo: ' + mainPhoto.caption" @click="openLightbox([mainPhoto], 0)">
        <img :src="photoSrc(mainPhoto.id)" :style="{ objectPosition: mainPhoto.pos }" :alt="mainPhoto.caption" />
      </button>

      <div class="shallows__text">
        <h2 class="zone__title">{{ copy.shallows.heading }}</h2>
        <p v-for="line in copy.shallows.body" :key="line" class="zone__body">{{ line }}</p>
      </div>
    </div>
  </section>
</template>
