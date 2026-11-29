<script setup>
import { ref } from 'vue';

const props = defineProps(['count'])
const emit = defineEmits(['add'])

function add(){
  console.log("click works, emiting add")
  emit('add')
}
</script>

<template>
  <h1>Initial count {{ props.count }}</h1>
  <button @click="add()">{{ props.count }}</button>
</template>