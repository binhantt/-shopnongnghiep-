"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Message = {
  role: "user" | "bot";
  text: string;
  imageUrl?: string;
};

const ACCENT = "#16a34a";
const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BG = "#f9fafb";

function MarkdownText({ text }: Readonly<{ text: string }>) {
  // Chỉ xử lý ảnh markdown ![alt](url)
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

export function SupportBot() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("chat_session_id") ?? "" : "",
  );
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "👋 Chào bạn! Tôi là trợ lý hỗ trợ của GreenHarvest. Bạn cần giúp gì ạ?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pendingImageMime, setPendingImageMime] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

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
        sessionStorage.setItem("chat_session_id", data.sessionId);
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
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 9999,
          width: 52,
          height: 52,
          borderRadius: "50%",
          backgroundColor: ACCENT,
          color: "white",
          border: "none",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
        }}
        aria-label="Hỗ trợ"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 84,
            right: 20,
            zIndex: 9999,
            width: 360,
            maxWidth: "calc(100vw - 40px)",
            height: 480,
            maxHeight: "calc(100vh - 120px)",
            borderRadius: 14,
            backgroundColor: CARD_BG,
            border: `1px solid ${BORDER}`,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxShadow: "0 8px 40px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${BORDER}` }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#111827" }}>🤖 Bot hỗ trợ</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#9ca3af" }}>GreenHarvest</p>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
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
                  color: "#9ca3af",
                  backgroundColor: "#f3f4f6",
                }}
              >
                Đang suy nghĩ...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: "10px 12px", borderTop: `1px solid ${BORDER}`, display: "flex", gap: 8, alignItems: "center" }}>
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
                backgroundColor: "transparent", color: "#9ca3af",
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
                backgroundColor: INPUT_BG, color: "#111827", padding: "0 12px",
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
      )}
    </>
  );
}
