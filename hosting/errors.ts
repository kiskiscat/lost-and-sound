export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function requireInput(ok: unknown, message: string): asserts ok {
  if (!ok) throw new ApiError(400, message);
}
export function requireRole(ok: boolean) {
  if (!ok) throw new ApiError(403, 'Use your personal link.');
}
