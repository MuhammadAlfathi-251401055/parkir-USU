import { jsonList, load, remove as removeKey, scrubBackup, update, useStored } from "../utils/store";
import {
  CATEGORIES,
  SUPPORT_STATUS,
  VISITOR,
  isThread,
  makeMessage,
  markRead,
  mergeThreads,
  newId,
  parseImport,
} from "../utils/chat";
import { userData } from "../data/userData";
import { ACCOUNTS_KEY, isAdmin, parseAccounts, sessionUser } from "../utils/accounts";
import { cleanText } from "../utils/validate";
import { MESSAGE_MAX } from "../config";

const SUPPORT = "parking_support";
const INTERNAL = "parking_internal";
const parseSupport = jsonList(() => [], isThread("support"));
const parseInternal = jsonList(() => [], isThread("internal"));

const FULL = { success: false, message: "Gagal menyimpan. Pesan belum tercatat." };
const EMPTY = { success: false, message: "Pesan wajib diisi." };
const DENIED = { success: false, message: "Akses ditolak." };
const EXPIRED = { success: false, message: "Sesi berakhir. Silakan login ulang." };

// Impor file JSON ke salah satu penyimpanan chat
function importInto(key, parse, type, text, allow = () => true) {
  try {
    const incoming = parseImport(text, type).filter(allow);
    let added = 0;
    const saved = update(key, parse, (current) => {
      const result = mergeThreads(current, incoming);
      added = result.added;
      return result.threads;
    });
    if (!saved) return FULL;
    return {
      success: true,
      message: added
        ? `${added} pesan baru diimpor.`
        : "Tidak ada pesan baru di file ini.",
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Chat Admin dan Pengguna (sementara)
const changeSupport = (change) => update(SUPPORT, parseSupport, change);
const patchSupport = (id, change) =>
  changeSupport((list) =>
    list.map((item) => (item.id === id ? change(item) : item)),
  );
const withStatus = (status) => ({ status, statusAt: new Date().toISOString() });

// Pengirim dan pembaca Bantuan
const asAdmin = () => isAdmin(sessionUser());
const readerAllowed = (me) => me === VISITOR.id || (me === "admin" && asAdmin());

function supportSender(from) {
  if (from?.role === "visitor") return VISITOR;
  if (from?.role !== "admin") return null;
  const actor = sessionUser();
  return isAdmin(actor) ? { id: "admin", role: "admin", name: actor.name } : null;
}

export const supportActions = {
  create({ subject, category, text }, from) {
    if (supportSender(from)?.role !== "visitor") return DENIED;
    const title = cleanText(subject, 120);
    if (!title) return { success: false, message: "Subjek wajib diisi." };
    if (!CATEGORIES.includes(category)) {
      return { success: false, message: "Pilih kategori." };
    }
    if (!cleanText(text, MESSAGE_MAX)) return EMPTY;

    const now = new Date().toISOString();
    const thread = {
      id: newId(),
      subject: title,
      category,
      createdAt: now,
      ...withStatus("waiting"),
      messages: [makeMessage(VISITOR, text)],
    };
    return changeSupport((list) => [thread, ...list])
      ? { success: true, id: thread.id }
      : FULL;
  },
  send(id, text, from) {
    const sender = supportSender(from);
    if (!sender) return from?.role === "admin" && !sessionUser() ? EXPIRED : DENIED;
    if (!cleanText(text, MESSAGE_MAX)) return EMPTY;
    if (!load(SUPPORT, parseSupport).some((item) => item.id === id)) {
      return { success: false, message: "Percakapan sudah dihapus." };
    }
    const saved = patchSupport(id, (item) => ({
      ...item,
      // Status ikut berubah
      ...(sender.role === "admin" &&
        item.status === "waiting" &&
        withStatus("handling")),
      ...(sender.role === "visitor" &&
        item.status === "done" &&
        withStatus("waiting")),
      messages: [...item.messages, makeMessage(sender, text)],
    }));
    return saved ? { success: true } : FULL;
  },
  setStatus: (id, status) =>
    asAdmin() &&
    Object.hasOwn(SUPPORT_STATUS, status) &&
    patchSupport(id, (item) => ({ ...item, ...withStatus(status) })),
  // Hapus permanen
  remove(id) {
    const done = changeSupport((list) => list.filter((item) => item.id !== id));
    if (done) scrubBackup(SUPPORT, (list) => list.filter((item) => item?.id !== id));
    return done;
  },
  removeAll() {
    const done = changeSupport(() => []);
    if (done) removeKey(`${SUPPORT}__rusak`);
    return done;
  },
  markRead: (id, me) =>
    readerAllowed(me) && changeSupport((list) => markRead(list, id, me)),
  importFile: (text) => importInto(SUPPORT, parseSupport, "support", text),
};

export const useSupportThreads = () => useStored(SUPPORT, parseSupport);

// Chat Admin dan Petugas (permanen)
const changeInternal = (change) => update(INTERNAL, parseInternal, change);

// Hak akses percakapan
const isThreadId = (id) =>
  typeof id === "string" && (id === "all" || /^officer:.+/.test(id));

const canUseThread = (id, actor) =>
  isThreadId(id) &&
  (isAdmin(actor) ||
    (actor?.role === "officer" && ["all", `officer:${actor.id}`].includes(id)));

const hasOfficer = (id) =>
  load(ACCOUNTS_KEY, parseAccounts).some(
    (item) => item.role === "officer" && `officer:${item.id}` === id,
  );

const withoutMessage = (item, messageId) =>
  Array.isArray(item?.messages)
    ? { ...item, messages: item.messages.filter((message) => message.id !== messageId) }
    : item;

export const internalActions = {
  send(id, text, from, extra) {
    const actor = sessionUser();
    if (!actor) return EXPIRED;
    if (!cleanText(text, MESSAGE_MAX)) return EMPTY;
    if (
      !canUseThread(id, actor) ||
      String(actor.id) !== from?.id ||
      actor.role !== from.role
    ) {
      return DENIED;
    }
    if (isAdmin(actor) && id !== "all" && !hasOfficer(id)) {
      return { success: false, message: "Akun petugas tidak ditemukan." };
    }

    // Pengirim dari sesi
    const sender = { id: String(actor.id), role: actor.role, name: actor.name };
    const meta =
      actor.role === "officer" && extra?.report
        ? { report: true, done: false, location: cleanText(extra.location, 200) || "Tanpa lokasi" }
        : undefined;
    const message = makeMessage(sender, text, meta);

    const saved = changeInternal((list) =>
      list.some((item) => item.id === id)
        ? list.map((item) =>
            item.id === id ? { ...item, messages: [...item.messages, message] } : item,
          )
        : [...list, { id, messages: [message] }],
    );
    return saved ? { success: true } : FULL;
  },
  // Grup hanya bisa dihapus Admin
  removeThread(id) {
    const actor = sessionUser();
    if (!canUseThread(id, actor) || (id === "all" && !isAdmin(actor))) return false;
    const done = changeInternal((list) => list.filter((item) => item.id !== id));
    if (done) scrubBackup(INTERNAL, (list) => list.filter((item) => item?.id !== id));
    return done;
  },
  // Hapus pesan
  removeMessage(id, messageId) {
    if (!isAdmin(sessionUser())) return false;
    const done = changeInternal((list) =>
      list
        .map((item) => (item.id === id ? withoutMessage(item, messageId) : item))
        .filter((item) => item.id !== id || item.messages.length > 0),
    );
    if (done) {
      scrubBackup(INTERNAL, (list) =>
        list.map((item) => (item?.id === id ? withoutMessage(item, messageId) : item)),
      );
    }
    return done;
  },
  toggleDone: (id, messageId) =>
    isAdmin(sessionUser()) &&
    changeInternal((list) =>
      list.map((item) =>
        item.id === id
          ? {
              ...item,
              messages: item.messages.map((message) =>
                message.id === messageId && message.report
                  ? { ...message, done: !message.done }
                  : message,
              ),
            }
          : item,
      ),
    ),
  markRead(id, me) {
    const actor = sessionUser();
    return (
      Boolean(actor) &&
      String(actor.id) === String(me) &&
      canUseThread(id, actor) &&
      changeInternal((list) => markRead(list, id, String(me)))
    );
  },
  // Impor
  importFile(text) {
    const actor = sessionUser();
    if (!actor) return EXPIRED;
    return importInto(INTERNAL, parseInternal, "internal", text, (thread) =>
      canUseThread(thread.id, actor),
    );
  },
};

export const useInternalThreads = () => useStored(INTERNAL, parseInternal);

// Migrasi pesan lama
export function migrateOldMessages() {
  const read = (key) => {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(list)) throw new Error("bukan daftar");
    return list;
  };

  try {
    const keys = ["parking_notices", "parking_reports"];
    if (keys.every((key) => localStorage.getItem(key) === null)) return;

    const [notices, reports] = keys.map(read);
    const accounts = JSON.parse(localStorage.getItem("parking_accounts")) ?? userData;
    const convert = (item, prefix, from, extra) => ({
      id: `lama-${prefix}-${item.id}`,
      from,
      text: String(item.message),
      at: new Date(item.id).toISOString(),
      readBy: ["*"],
      ...extra,
    });
    const incoming = [
      ...notices.map((item) => ({
        id: item.officerId === "all" ? "all" : `officer:${item.officerId}`,
        messages: [
          convert(item, "n", { id: "admin", role: "admin", name: "Admin" }),
        ],
      })),
      ...reports.map((item) => {
        const officer = accounts.find((account) => account.name === item.officer);
        const id = String(officer?.id ?? item.officer);
        return {
          id: `officer:${id}`,
          messages: [
            convert(
              item,
              "r",
              { id, role: "officer", name: item.officer || "Petugas" },
              { report: true, done: Boolean(item.done), location: item.parkingName },
            ),
          ],
        };
      }),
    ].filter((thread) => isThread("internal")(thread));

    // Bersihkan data lama
    if (changeInternal((list) => mergeThreads(list, incoming).threads)) {
      keys.forEach((key) => localStorage.removeItem(key));
    }
  } catch {
    // data lama tetap utuh
  }
}
