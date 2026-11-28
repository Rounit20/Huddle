const history = [];

export const chat = {
  async sendMessage(message) {
    history.push({ role: "user", content: message });

    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to get DevBot response");
    }

    const reply = data.reply || "";
    history.push({ role: "assistant", content: reply });

    return {
      response: {
        text: () => reply,
      },
    };
  },
};
