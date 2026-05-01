<template>
  <div class="app-container">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
</script>

<style>
.app-container {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF5F5 0%, #FFF9F9 100%);
}
</style>
