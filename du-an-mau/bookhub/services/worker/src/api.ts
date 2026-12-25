const BASE = process.env.API_URL ?? 'http://api:4000';

export async function api<T>(path: string, body?: object): Promise<T> {
  const reply = await fetch(`${BASE}/internal${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-worker-token': process.env.WORKER_TOKEN ?? '', ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!reply.ok) throw new Error(`API ${path} trả về ${reply.status}`);
  return (reply.status === 204 ? undefined : await reply.json()) as T;
}
