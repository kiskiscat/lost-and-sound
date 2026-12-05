// @vitest-environment jsdom
import { render, fireEvent, screen } from '@testing-library/vue';
import App from '../src/App.vue';
import { it, expect, vi } from 'vitest';
it('responds to the primary control', async () => {
  render(App);
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('Connection interrupted'));
  await fireEvent.click(screen.getByRole('button', { name: 'Draw a recording' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Connection interrupted');
  network.mockRestore();
});
