import { useEffect, useRef, useState } from "react";
import { MESSAGE_MAX } from "../config";
import { formatDateTime } from "../utils/time";

// Daftar pesan; yang terbaru di bawah
export function MessageList({ messages, me, actions }) {
  const list = useRef(null);
  const last = messages.at(-1)?.id;

  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight;
  }, [last]);

  return (
    <ul
      ref={list}
      aria-label="Riwayat pesan"
      className="max-h-[55dvh] space-y-3 overflow-y-auto"
    >
      {!messages.length && (
        <li className="text-sm text-muted">Belum ada pesan.</li>
      )}
      {messages.map((message) => (
        <li
          key={message.id}
          className={`w-fit max-w-[85%] rounded-lg p-3 ${
            message.from.id === me ? "ml-auto bg-brand-soft" : "bg-mist-soft"
          }`}
        >
          <p className="text-xs font-semibold text-muted">
            {message.from.id === me ? "Anda" : message.from.name}
            {message.report &&
              ` · Laporan ${message.location ?? ""}${message.done ? " · Selesai" : ""}`}
          </p>
          <p className="mt-1 text-sm break-words whitespace-pre-wrap text-ink">
            {message.text}
          </p>
          <p className="mt-1 text-xs text-muted">
            {formatDateTime(message.at)}
          </p>
          {actions?.(message)}
        </li>
      ))}
    </ul>
  );
}

// Kotak tulis pesan
export function MessageForm({ onSend, children }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSend(text);
    if (result.success) setText("");
    setError(result.success ? "" : result.message);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="block text-sm font-medium text-muted">
        Pesan
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MESSAGE_MAX}
          rows={3}
          className="field"
        />
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary">
        Kirim
      </button>
    </form>
  );
}
