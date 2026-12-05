import type { RoomView } from '../shared/types';
import { roomId, roomLink, request, message } from './client';
import { onMounted, onBeforeUnmount, ref, computed } from 'vue';
export function useRoom() {
  const view = ref<RoomView | null>(null);
  const actionError = ref('');
  const readError = ref('');
  const error = computed({
    get: () => actionError.value || readError.value,
    set: (value: string) => {
      actionError.value = value;
    },
  });
  const busy = ref(false);
  let timer: ReturnType<typeof setTimeout>;
  let alive = true;
  let revision = 0;
  async function refresh() {
    if (!roomId) return;
    const version = ++revision;
    try {
      const next = await request<RoomView>('/' + encodeURIComponent(roomId));
      if (alive && version === revision) {
        view.value = next;
        readError.value = '';
      }
    } catch (e) {
      if (alive && version === revision) readError.value = message(e);
    }
  }
  async function poll() {
    await refresh();
    if (alive) timer = setTimeout(poll, 900);
  }
  onMounted(() => {
    if (roomId) void poll();
  });
  onBeforeUnmount(() => {
    alive = false;
    clearTimeout(timer);
  });
  async function act(action: string, body?: unknown) {
    if (busy.value) return;
    busy.value = true;
    error.value = '';
    try {
      if (!roomId) {
        const created = await request<{ id: string; key: string }>('', 'POST', body);
        location.assign(roomLink(created.id, created.key));
      } else {
        await request('/' + encodeURIComponent(roomId) + '/' + action, 'POST', body);
        await refresh();
      }
    } catch (e) {
      error.value = message(e);
    } finally {
      busy.value = false;
    }
  }
  return { view, busy, error, act, roomId, roomLink };
}
