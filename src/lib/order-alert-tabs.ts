import type { OrderAlertFeed } from "./order-alert-feed";

type Channel = Pick<BroadcastChannel, "postMessage" | "onmessage" | "close">;

/** Every tab establishes its own authenticated baseline and keeps its cursor.
 * A visible tab can confirm an empty interval for hidden tabs. No order data,
 * cursors or account details cross tabs. If a check fails or has results,
 * waiting tabs immediately fetch their own feed with their original cursor. */
export function createOrderAlertTabs(
  schedule: (delay: number) => void,
  visible = () => document.visibilityState === "visible",
  connect: (name: string) => Channel = name => new BroadcastChannel(name),
  now = () => Date.now(),
) {
  let channel: Channel | undefined;
  let group = "";
  let through = 0;
  let deadline = 0;
  let waiting = false;
  let publishing = false;

  function send(message: unknown) {
    try { channel?.postMessage(message); } catch { /* The other tabs retain their timers. */ }
  }
  function release() {
    if (publishing) send("poll");
    publishing = false;
  }
  function close() {
    release();
    channel?.close();
    channel = undefined;
    group = "";
    through = 0;
    waiting = false;
  }
  function receive({ data }: MessageEvent) {
    if (data === "poll") {
      if (waiting) { waiting = false; through = 0; schedule(0); }
      return;
    }
    if (visible() || !through || !Number.isSafeInteger(data?.from) || !Number.isSafeInteger(data?.through)) return;
    const remaining = deadline - now();
    // No gaps, replays or arbitrarily long windows. Never advance the local
    // cursor, even when another admin tab has confirmed an idle interval.
    if (remaining <= 0 || data.from > through || data.through <= through || data.through - through > 30_000) return;
    through = data.through;
    waiting = true;
    // Allow one second for the visible tab's 10s check. If it disappears,
    // this timer takes over. Recheck our own session at least once a minute.
    schedule(Math.min(11_000, remaining));
  }
  function begin() { through = 0; waiting = false; }
  function checked(key: string | null, feed: OrderAlertFeed) {
    if (!key || key !== group) {
      close();
      if (!key) return;
      try {
        channel = connect("monkey-alerts:" + key);
        channel.onmessage = receive;
        group = key;
      } catch { close(); return; }
    }
    if (!feed.emptyWindow || feed.orders.length || feed.hasMore) { release(); return; }
    const { from, through: end } = feed.emptyWindow;
    through = end;
    deadline = now() + 60_000;
    if (visible() && !feed.baseline) {
      publishing = true;
      send({ from, through: end });
    }
  }
  return { begin, checked, release, close };
}
