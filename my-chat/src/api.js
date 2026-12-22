
const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function loadHistory(sessionId) {
  const res = await fetch(`${API}/history/${sessionId}`);

  if (!res.ok) {
    throw new Error("History failed");
  }

  return res.json();
}

export async function clearHistory(sessionId) {
  const res = await fetch(`${API}/history/${sessionId}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Clear failed");
  }
}

export async function streamChat(body, onText, signal) {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    throw new Error("Chat failed");
  }

  if (!res.body) {
    throw new Error("Streaming response is not available");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    onText(decoder.decode(value, { stream: true }));
  }

  const remaining = decoder.decode();
  if (remaining) onText(remaining);
}
