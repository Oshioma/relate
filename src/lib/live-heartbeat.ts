// How often a browser with a live meeting open stamps live_sessions.last_seen_at
// (touch_live_session). The end-stale-live-sessions Supabase cron job ends a
// session once nobody has stamped it for LIVE_STALE_AFTER_MINUTES — keep that
// in step with the interval in end_stale_live_sessions(). Browsers slow timers
// in background tabs to about once a minute, so a minute stays reliable.
export const LIVE_HEARTBEAT_MS = 60_000;
export const LIVE_STALE_AFTER_MINUTES = 15;

// The bit of the Supabase client sendLiveHeartbeat needs.
interface RpcClient {
  rpc(fn: string, args: Record<string, unknown>): PromiseLike<unknown>;
}

// Stamp "someone is still in this meeting". Supabase queries are lazy: the
// request is only sent once the query is awaited or .then() is called on it.
// `void supabase.rpc(...)` builds the query and throws it away without sending
// it, which is why last_seen_at was never stamped and the cron job ended every
// live meeting about 15 minutes after it started. So this always calls .then().
// A failed beat is ignored; the next one a minute later tries again.
export function sendLiveHeartbeat(client: RpcClient, sessionId: string): Promise<void> {
  return Promise.resolve(
    client.rpc("touch_live_session", { p_session_id: sessionId }).then(
      () => undefined,
      () => undefined
    )
  );
}
