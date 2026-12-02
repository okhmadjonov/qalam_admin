/**
 * Bir tabda logout/login qilinsa, boshqa ochiq tablar ham bundan xabar topadi.
 * Xabarda token yoki shaxsiy ma'lumot YUBORILMAYDI, faqat hodisa turi.
 */
export type SessionEvent = "login" | "logout";

const CHANNEL_NAME = "qalam-admin-session";

const channel: BroadcastChannel | null =
  typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

export function broadcastSessionEvent(event: SessionEvent): void {
  channel?.postMessage({ type: event });
}

export function subscribeSessionEvents(handler: (event: SessionEvent) => void): () => void {
  if (!channel) return () => undefined;

  const listener = (message: MessageEvent<unknown>) => {
    const data = message.data as { type?: unknown } | null;
    if (data?.type === "login" || data?.type === "logout") {
      handler(data.type);
    }
  };

  channel.addEventListener("message", listener);
  return () => channel.removeEventListener("message", listener);
}
