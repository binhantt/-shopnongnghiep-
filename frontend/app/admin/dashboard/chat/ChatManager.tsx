"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "bot";
  text: string;
  imageUrl?: string;
};

const INPUT_BG = "#f9fafb";
const BORDER = "#e5e7eb";
const ACCENT = "#16a34a";

function MarkdownText({ text }: Readonly<{ text: string }>) {
  const parts = text.split(/(!\[.*?\]\(.*?\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const imgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/);
        if (imgMatch) {
          return (
            <img
              key={i}
              src={imgMatch[2]}
              alt={imgMatch[1]}
              style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 8, margin: "4px 0" }}
            />
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function TypewriterText({ text }: Readonly<{ text: string }>) {
  const [displayed, setDisplayed] = useState("");
  const idxRef = useRef(0);

  useEffect(() => {
    idxRef.current = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      idxRef.current++;
      setDisplayed(text.slice(0, idxRef.current));
      if (idxRef.current >= text.length) clearInterval(interval);
    }, 15);
    return () => clearInterval(interval);
  }, [text]);

  return <MarkdownText text={displayed} />;
}

export function ChatManager() {
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pendingImageMime, setPendingImageMime] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("chat_admin_session_id");
    if (saved) {
      setSessionId(saved);
      fetch(`/api/chat-messages/by-session?sessionId=${encodeURIComponent(saved)}`)
        .then((r) => r.json())
        .then((data: { role: "user" | "bot"; content: string; imageUrl?: string }[]) => {
          if (Array.isArray(data) && data.length > 0) {
            setMessages(data.map((m) => ({ role: m.role, text: m.content, imageUrl: m.imageUrl })));
          }
        })
        .catch(() => {})
        .finally(() => setLoaded(true));
    } else {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if ((!text && !pendingImage) || loading) return;

    const msgImage = pendingImage;
    const msgMime = pendingImageMime;
    const msgText = text || "📷 Xem hình ảnh này";

    setInput("");
    setPendingImage(null);
    setPendingImageMime("");
    setMessages((prev) => [...prev, { role: "user", text: msgText, imageUrl: msgImage ?? undefined }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chatbot/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: msgText,
          sessionId: sessionId || undefined,
          imageData: msgImage || undefined,
          imageMime: msgMime || undefined,
        }),
      });
      const data = await res.json();
      if (data.sessionId) {
        setSessionId(data.sessionId);
        sessionStorage.setItem("chat_admin_session_id", data.sessionId);
      }
      setMessages((prev) => [...prev, { role: "bot", text: data.reply ?? "Không có phản hồi." }]);
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "❌ Mất kết nối. Vui lòng thử lại." }]);
    } finally {
      setLoading(false);
    }
  }, [input, pendingImage, pendingImageMime, loading, sessionId]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      setPendingImage(base64);
      setPendingImageMime(file.type);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  return (
    <div
      className="mx-5 mb-5 flex flex-col overflow-hidden rounded-lg border"
      style={{ borderColor: BORDER, backgroundColor: INPUT_BG, height: 400 }}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4"
        style={{ display: "flex", flexDirection: "column", gap: 8 }}
      >
        {loaded && messages.length === 0 && (
          <p className="py-10 text-center text-sm" style={{ color: "#9ca3af" }}>
            Nhập tin nhắn bên dưới để thử bot...
          </p>
        )}
        {!loaded && (
          <p className="py-10 text-center text-sm" style={{ color: "#9ca3af" }}>
            Đang tải lịch sử...
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", maxWidth: "85%", alignSelf: msg.role === "user" ? "flex-end" : "flex-start" }}>
            {msg.imageUrl && (
              <img
                src={msg.imageUrl}
                alt="Uploaded"
                style={{
                  maxWidth: "100%",
                  maxHeight: 160,
                  borderRadius: 8,
                  marginBottom: 4,
                  objectFit: "cover",
                }}
              />
            )}
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                fontSize: 13,
                lineHeight: 1.5,
                color: msg.role === "user" ? "white" : "#111827",
                backgroundColor: msg.role === "user" ? ACCENT : "#f3f4f6",
                borderBottomRightRadius: msg.role === "user" ? 4 : 12,
                borderBottomLeftRadius: msg.role === "bot" ? 4 : 12,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {msg.role === "bot" && i === messages.length - 1 && !loading
                ? <TypewriterText text={msg.text} />
                : <MarkdownText text={msg.text} />}
            </div>
          </div>
        ))}
        {loading && (
          <div
            style={{
              alignSelf: "flex-start",
              padding: "10px 14px",
              borderRadius: 12,
              fontSize: 13,
              color: "#6b7280",
              backgroundColor: "#f3f4f6",
            }}
          >
            Đang suy nghĩ...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="flex gap-2 p-3"
        style={{ borderTop: `1px solid ${BORDER}`, alignItems: "center" }}
      >
        <button
          onClick={() => {
            setMessages([]);
            setSessionId("");
            sessionStorage.removeItem("chat_admin_session_id");
          }}
          style={{
            height: 34, padding: "0 8px", borderRadius: 8,
            border: `1px solid ${BORDER}`, backgroundColor: "transparent",
            color: "#9ca3af", fontSize: 11, cursor: "pointer",
          }}
          title="Xóa lịch sử"
        >
          ✕
        </button>

        {pendingImage && (
          <div style={{ position: "relative", width: 32, height: 32 }}>
            <img
              src={`data:${pendingImageMime};base64,${pendingImage}`}
              alt="preview"
              style={{ width: 32, height: 32, borderRadius: 6, objectFit: "cover" }}
            />
            <button
              onClick={() => { setPendingImage(null); setPendingImageMime(""); }}
              style={{
                position: "absolute", top: -6, right: -6, width: 16, height: 16,
                borderRadius: "50%", border: "none", backgroundColor: "#991b1b",
                color: "white", fontSize: 10, cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", padding: 0,
              }}
            >
              ✕
            </button>
          </div>
        )}

        <button
          onClick={() => fileRef.current?.click()}
          style={{
            width: 34, height: 34, borderRadius: 8, border: `1px solid ${BORDER}`,
            backgroundColor: "transparent", color: "#6b7280",
            fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center",
            justifyContent: "center", padding: 0,
          }}
          title="Đính kèm ảnh"
        >
          📷
        </button>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Nhập tin nhắn..."
          style={{
            flex: 1, height: 38, borderRadius: 8, border: `1px solid ${BORDER}`,
            backgroundColor: "#ffffff", color: "#111827", padding: "0 12px",
            fontSize: 13, outline: "none",
          }}
        />
        <button
          onClick={send}
          disabled={loading || (!input.trim() && !pendingImage)}
          style={{
            height: 38, padding: "0 14px", borderRadius: 8, border: "none",
            backgroundColor: loading ? "#e5e7eb" : ACCENT,
            color: "white", fontSize: 13, fontWeight: 600,
            cursor: loading ? "default" : "pointer",
            opacity: loading || (!input.trim() && !pendingImage) ? 0.5 : 1,
          }}
        >
          Gửi
        </button>
      </div>
    </div>
  );
}
