import assert from "node:assert/strict";
import test from "node:test";
import { createOrderAlertTabs } from "../src/lib/order-alert-tabs";
import type { OrderAlertFeed } from "../src/lib/order-alert-feed";

const empty = (through: number, baseline = false): OrderAlertFeed => ({
  baseline, hasMore: false, orders: [], cursor: "private-cursor",
  emptyWindow: { from: through - 40_000, through },
});
const payment = { id: "private-id", totalCents: 500, currency: "EUR", paidAt: new Date().toISOString() };

function fixture() {
  const messages: unknown[] = [];
  let time = 100_000;
  const listeners = new Set<{ name: string; onmessage: BroadcastChannel["onmessage"] }>();
  const connect = (name: string) => {
    const channel = {
      name, onmessage: null as BroadcastChannel["onmessage"],
      postMessage(data: unknown) {
        messages.push(data);
        for (const other of listeners) {
          if (other !== channel && name === other.name) {
            other.onmessage?.call(other as unknown as BroadcastChannel, new MessageEvent("message", { data }));
          }
        }
      },
      close() { listeners.delete(channel); },
    };
    listeners.add(channel);
    return channel;
  };
  const tab = (visible: boolean) => {
    const timers: number[] = [];
    const tabs = createOrderAlertTabs(delay => timers.push(delay), () => visible, connect, () => time);
    return { ...tabs, timers, read(key: string | null, feed: OrderAlertFeed) { tabs.begin(); tabs.checked(key, feed); } };
  };
  return { tab, messages, advance: (ms: number) => { time += ms; } };
}

test("only hidden tabs of the same administrator share contiguous empty checks", () => {
  const { tab, messages } = fixture();
  const main = tab(true), otherWindow = tab(true), hidden = tab(false), different = tab(false);
  main.read("one", empty(100_000, true));
  otherWindow.read("one", empty(100_000, true));
  hidden.read("one", empty(100_000, true));
  different.read("two", empty(100_000, true));
  assert.deepEqual(messages, []);
  main.read("one", empty(110_000));
  main.read("one", empty(110_000)); // replay
  assert.deepEqual(hidden.timers, [11_000]);
  assert.deepEqual(different.timers, []);
  assert.deepEqual(otherWindow.timers, []);
  main.read("one", { ...empty(120_000), orders: [payment] });
  assert.deepEqual(hidden.timers, [11_000, 0], "fetch the payment through the authenticated route immediately");
  assert.deepEqual(messages, [{ from: 70_000, through: 110_000 }, { from: 70_000, through: 110_000 }, "poll"]);
});

test("missing checks, partial feeds and in-flight requests keep each tab polling independently", () => {
  const { tab } = fixture();
  const main = tab(true), hidden = tab(false);
  hidden.read("one", empty(100_000, true));
  main.read("one", { ...empty(110_000), emptyWindow: { from: 101_000, through: 110_000 } });
  main.read("one", empty(200_000));
  hidden.read("one", { ...empty(110_000), hasMore: true });
  main.read("one", empty(120_000));
  hidden.read("one", { ...empty(120_000), orders: [payment] });
  main.read("one", empty(130_000));
  hidden.begin();
  main.read("one", empty(140_000));
  assert.deepEqual(hidden.timers, []);
  hidden.read("one", empty(140_000));
  main.read("one", empty(150_000));
  main.close();
  assert.deepEqual(hidden.timers, [11_000, 0], "an interrupted connection requests an independent check");
});

test("hidden tabs retain a deadline for direct checks and fall back without channel support", () => {
  const { tab, advance } = fixture();
  const main = tab(true), hidden = tab(false);
  hidden.read("one", empty(100_000, true));
  for (let i = 1; i <= 6; i++) {
    advance(10_000);
    main.read("one", empty(100_000 + i * 10_000));
  }
  assert.deepEqual(hidden.timers, [11_000, 11_000, 11_000, 11_000, 10_000]);
  hidden.read(null, empty(160_000));
  const unsupported = createOrderAlertTabs(() => assert.fail(), () => false, () => { throw Error("blocked"); });
  unsupported.checked("one", empty(170_000));
  unsupported.close();
});
