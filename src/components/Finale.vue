<script setup>
import { copy } from '../content.js'
import LucyPeek from './LucyPeek.vue'
</script>

<template>
  <section class="zone finale is-deep" data-zone="The sea floor">
    <div class="zone__inner finale__inner">
      <LucyPeek id="clam" :y="0.05" />
      <img class="finale__clam" src="/art/clam.webp" alt="" />
      <h2 class="finale__title">{{ copy.finale.heading }}</h2>
      <p class="finale__body">{{ copy.finale.body }}</p>

      <section class="stay" aria-labelledby="stay-heading">
        <h2 id="stay-heading" class="stay__heading">{{ copy.stay.heading }}</h2>
        <p class="stay__name"><a :href="copy.stay.siteUrl" target="_blank" rel="noopener">{{ copy.stay.name }}</a></p>
        <a class="stay__address" :href="copy.stay.mapUrl" target="_blank" rel="noopener">{{ copy.stay.address }}</a>
        <p class="stay__book">Call <a :href="'tel:' + copy.stay.phone.replace(/\D/g, '')">{{ copy.stay.phone }}</a> and give the code "{{ copy.stay.code }}"</p>
      </section>
    </div>

    <LucyPeek id="sand" :x="0.35" :y="0.07" />
    <div class="floor__sand" aria-hidden="true">
      <img class="floor__art floor__art--a" src="/art/seaweed-a.webp" alt="" loading="lazy" />
      <LucyPeek id="floor" :y="0.07" />
      <img class="floor__art floor__art--b" src="/art/shell-big.webp" alt="" loading="lazy" />
      <img class="floor__art floor__art--c" src="/art/coral-mix.webp" alt="" loading="lazy" />
      <img class="floor__art floor__art--d" src="/art/starfish.webp" alt="" loading="lazy" />
      <img class="floor__art floor__art--e" src="/art/seaweed-pearls.webp" alt="" loading="lazy" />
      <img class="floor__art floor__art--f" src="/art/shell-purple.webp" alt="" loading="lazy" />
    </div>
  </section>
</template>
