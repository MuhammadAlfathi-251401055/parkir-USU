import { useInternalThreads, useSupportThreads } from "./useChats";
import { unreadCount } from "../utils/chat";

const total = (threads, me) =>
  threads.reduce((sum, thread) => sum + unreadCount(thread, me), 0);

// Pesan belum dibaca
export function useInternalUnread(user) {
  const threads = useInternalThreads();
  const visible =
    user?.role === "admin"
      ? threads
      : threads.filter((t) => ["all", `officer:${user?.id}`].includes(t.id));
  return total(visible, String(user?.id));
}

export const useSupportUnread = (me) => total(useSupportThreads(), me);
