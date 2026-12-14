import { MESSAGE_MAX } from "../config";
import { cleanText } from "./validate";

// Logika chat murni (tanpa penyimpanan)
export const CATEGORIES = [
  "Kesalahan informasi lokasi",
  "Status parkir",
  "Lokasi tidak ditemukan",
  "Koordinat",
  "Pertanyaan umum",
  "Saran",
  "Lainnya",
];

export const VISITOR = { id: "visitor", role: "visitor", name: "Pengguna" };

export const SUPPORT_STATUS = {
  waiting: "Menunggu",
  handling: "Sedang ditangani",
  done: "Selesai",
};

export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const makeMessage = (from, text, extra) => ({
  id: newId(),
  from: { id: from.id, role: from.role, name: from.name },
  text: cleanText(text, MESSAGE_MAX),
  at: new Date().toISOString(),
  readBy: [from.id],
  ...extra,
});

export const isUnread = (message, me) =>
  message.from.id !== me &&
  !message.readBy.includes(me) &&
  !message.readBy.includes("*");

export const unreadCount = (thread, me) =>
  thread.messages.filter((message) => isUnread(message, me)).length;

// Tandai sudah dibaca
export function markRead(threads, threadId, me) {
  const thread = threads.find((item) => item.id === threadId);
  if (!thread || !unreadCount(thread, me)) return threads;

  return threads.map((item) =>
    item === thread
      ? {
          ...item,
          messages: item.messages.map((message) =>
            isUnread(message, me)
              ? { ...message, readBy: [...message.readBy, me] }
              : message,
          ),
        }
      : item,
  );
}
