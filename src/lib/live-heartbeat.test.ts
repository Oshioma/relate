import { test } from "node:test";
import assert from "node:assert/strict";
import { sendLiveHeartbeat } from "./live-heartbeat";

// A stand-in for a Supabase query: like the real one, it only "sends" when
// .then() is called on it.
function lazyClient(fail = false) {
  const sent: { fn: string; args: Record<string, unknown> }[] = [];
  return {
    sent,
    rpc(fn: string, args: Record<string, unknown>) {
      const query: PromiseLike<unknown> = {
        then(onOk, onErr) {
          sent.push({ fn, args });
          const result = fail ? Promise.reject(new Error("offline")) : Promise.resolve({ error: null });
          return result.then(onOk, onErr);
        },
      };
      return query;
    },
  };
}

test("the heartbeat actually sends touch_live_session", async () => {
  const client = lazyClient();
  await sendLiveHeartbeat(client, "session-1");
  assert.deepEqual(client.sent, [{ fn: "touch_live_session", args: { p_session_id: "session-1" } }]);
});

test("a failed heartbeat doesn't throw", async () => {
  const client = lazyClient(true);
  await sendLiveHeartbeat(client, "session-1");
  assert.equal(client.sent.length, 1);
});
