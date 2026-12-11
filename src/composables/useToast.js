import { ref } from 'vue';

const toasts = ref([]);
let seed = 0;

export function showToast(message, type = 'info') {
  const id = ++seed;
  toasts.value.push({ id, message, type });
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }, 2600);
}

export function useToast() {
  return { toasts, showToast };
}
