export const roomId = new URLSearchParams(location.search).get('room');
export const accessKey = new URLSearchParams(location.hash.slice(1)).get('key') ?? '';
export function roomLink(id: string, key = '') {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('room', id);
  if (key) url.hash = new URLSearchParams({ key }).toString();
  return url.href;
}
export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api/rooms' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-room-key': accessKey },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(
      typeof detail.message === 'string' ? detail.message : 'The room could not be updated.',
    );
  }
  return response.json();
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : 'Could not connect.';
}
