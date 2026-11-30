// Every request gets a deadline: a stalled email service must release the form.
export async function withRequestDeadline(request, timeoutMs) {
  const controller = new AbortController();
  let timeout;
  const deadline = new Promise((_, reject) => {
    timeout = setTimeout(() => {
      controller.abort();
      reject(new Error("The request took too long."));
    }, timeoutMs);
  });
  try {
    return await Promise.race([
      Promise.resolve().then(() => request(controller.signal)),
      deadline,
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

// Statuses where the site's own sender has judged the letter itself; the
// relay would only repeat the verdict.
const FINAL = new Set([400, 413, 429]);

// First the site's own sender (api/contact.js, Resend). When it is not set up
// (503), not deployed (404, e.g. vite preview) or failing, the letter goes
// through the FormSubmit relay instead. Either way, only a confirmed delivery
// resolves; anything else throws with a reason.
export async function deliverContactMessage(
  { letter, relay },
  { fetcher = fetch, deliveryTimeout = 12000 } = {},
) {
  let response = null;
  try {
    response = await withRequestDeadline(
      (signal) =>
        fetcher("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(letter),
          signal,
        }),
      deliveryTimeout,
    );
  } catch {
    response = null;
  }
  if (response?.ok) {
    const result = await response.json().catch(() => ({}));
    if (result.success === true) return "letter";
  } else if (response && FINAL.has(response.status)) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "The letter could not be sent.");
  }
  await sendThroughRelay(relay, { fetcher, deliveryTimeout });
  return "relay";
}

export async function sendThroughRelay(payload, { fetcher = fetch, deliveryTimeout = 12000 } = {}) {
  const delivery = withRequestDeadline(async (signal) => {
    const response = await fetcher(
      "https://formsubmit.co/ajax/saswatasg@gmail.com",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal,
      },
    );
    if (!response.ok)
      throw new Error("The message service could not send your message.");
    const result = await response.json();
    if (result.success !== true && result.success !== "true")
      throw new Error("The message service did not confirm delivery.");
  }, deliveryTimeout);
  await delivery;
}
