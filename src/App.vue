<script setup lang="ts">
import { useRoom } from './useRoom';
import { onBeforeUnmount } from 'vue';
import { clues, rooms, playClue } from './recordings';
const { view, busy, error, act, roomId, roomLink } = useRoom();
let audio: AudioContext | null = null;
async function listen() {
  if (!view.value) return;
  try {
    if (audio) await audio.close();
    audio = new AudioContext();
    await playClue(audio, view.value.puzzle);
  } catch {
    error.value = 'Audio unavailable. Use the written clue below.';
  }
}
onBeforeUnmount(() => {
  if (audio) void audio.close();
});
</script>
<template>
  <main>
    <header>
      <small>Listening room</small>
      <h1>Lost & Sound</h1>
      <p>Pin a mystery sound to a room in the house.</p>
    </header>
    <section v-if="!roomId" class="stage">
      <h2>Somewhere in the house</h2>
      <p>Listen for a household object, then place a pin on the floor plan.</p>
      <button :disabled="busy" @click="act('')">Draw a recording</button>
    </section>
    <template v-else-if="view">
      <section class="stage">
        <h2>Recording 0{{ view.puzzle + 1 }}</h2>
        <button @click="listen">Listen to clue</button>
        <p>{{ clues[view.puzzle].text }}</p>
        <div class="floor">
          <button
            v-for="(room, i) in rooms"
            :key="room"
            :disabled="busy || !view.owner || view.guess !== null"
            @click="act('guess', { room: i })"
          >
            <span aria-hidden="true">{{ ['☕', '▤', '♢', '◯'][i] }}</span>
            {{ room }}
            <small v-if="view.counts">{{ view.counts[i] }} other pins</small>
          </button>
        </div>
      </section>
      <section class="panel" v-if="view.answer !== undefined">
        <h2>{{ view.source }}</h2>
        <p>Your pin: {{ rooms[view.guess!] }} · Source: {{ rooms[view.answer] }}</p>
        <div class="row">
          <a href="/">Draw another recording</a>
          <a :href="roomLink(roomId!)" target="_blank" rel="noreferrer">
            Share the solved map
          </a>
        </div>
      </section>
    </template>
    <p v-else>Opening room…</p>
    <p v-if="error" role="alert">{{ error }}</p>
  </main>
</template>
<style scoped>
.floor {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  border: 5px solid #e8debe;
  max-width: 540px;
}
.floor button {
  min-height: 84px;
  border-radius: 0;
  border: 3px solid #50685c;
  background: #d1d9bf;
}
.floor button:disabled {
  opacity: 1;
}
.floor span,
.floor small {
  display: block;
}
.floor span {
  font-size: 1.65rem;
}
</style>
