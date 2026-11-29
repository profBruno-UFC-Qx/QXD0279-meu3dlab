<script setup>
import { ref } from 'vue';
import CounterButton from './components/CounterButton.vue';
const counter = ref([1, 4, 9, 10])

function treatAdd(index) {
  console.log("treats")
  counter.value[index]++
}

</script>
<template>
  <h1>Start the count</h1>
  <CounterButton v-for="(value, index) in counter" :count=value @add="treatAdd(index)"></CounterButton>
</template>