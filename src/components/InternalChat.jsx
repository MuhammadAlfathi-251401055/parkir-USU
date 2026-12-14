import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useParking } from "../context/ParkingContext";
import { internalActions, useInternalThreads } from "../hooks/useChats";
import { unreadCount } from "../utils/chat";
import { formatDateTime } from "../utils/time";
import { MessageForm, MessageList } from "./ChatMessages";
import ConfirmDialog from "./ConfirmDialog";
import JsonTransfer from "./JsonTransfer";

const linkButton = "min-h-11 rounded-lg px-3 text-sm font-semibold";
const GROUP = { id: "all", name: "Semua petugas (grup)" };

// Chat Admin dan Petugas
function InternalChat() {
  const { user, users } = useAuth();
  const { parkingList } = useParking();
  const threads = useInternalThreads();
  const [openId, setOpenId] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [report, setReport] = useState(false);

  const isAdmin = user.role === "admin";
  const me = { id: String(user.id), role: user.role, name: user.name };

  // Kontak yang boleh diakses
  const officers = users.filter((item) => item.role === "officer");
  const orphans = threads
    .map((thread) => thread.id)
    .filter(
      (id) =>
        id !== "all" && !officers.some((item) => `officer:${item.id}` === id),
    );
  const contacts = isAdmin
    ? [
        GROUP,
        ...officers.map((item) => ({
          id: `officer:${item.id}`,
          name: item.name,
        })),
        ...orphans.map((id) => ({ id, name: "Akun dihapus" })),
      ]
    : [{ id: `officer:${me.id}`, name: "Admin" }, GROUP];
  const messagesOf = (id) =>
    threads.find((item) => item.id === id)?.messages ?? [];

  const open = contacts.find((item) => item.id === openId);

  useEffect(() => {
    if (openId) internalActions.markRead(openId, String(user.id));
  }, [threads, openId, user.id]);

  const send = (text) => {
    const result = internalActions.send(
      open.id,
      text,
      me,
      report && !isAdmin
        ? {
            report: true,
            done: false,
            location:
              parkingList.find((item) => item.id === user.parkingId)?.name ??
              "Tanpa lokasi",
          }
        : undefined,
    );
    if (result.success) setReport(false);
    return result;
  };

  const allowed = (thread) =>
    isAdmin || contacts.some((item) => item.id === thread.id);
  const note = (
    <p className="text-xs text-muted">
      Pesan hanya tersimpan di browser ini. Untuk perangkat lain, ekspor JSON
      lalu impor di sana. Siapa pun yang memakai browser ini dapat membaca
      isinya, jadi keluar dari akun setelah selesai.
    </p>
  );

  if (!open) {
    return (
      <div className="space-y-4">
        {note}
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {contacts.map((contact) => {
            const messages = messagesOf(contact.id);
            const unread = unreadCount({ messages }, me.id);
            const last = messages.at(-1);
            return (
              <li key={contact.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(contact.id)}
                  className="block w-full p-4 text-left hover:bg-brand-soft"
                >
                  <span className="block text-sm font-semibold text-ink">
                    {contact.name}
                    {unread > 0 && (
                      <span className="text-danger"> · {unread} baru</span>
                    )}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted">
                    {last
                      ? `${last.text} · ${formatDateTime(last.at)}`
                      : "Belum ada pesan"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <JsonTransfer
          type="internal"
          threads={threads.filter(allowed)}
          exportLabel="Ekspor semua chat"
          onImport={internalActions.importFile}
        />
      </div>
    );
  }

  // Aksi per pesan (admin)
  const actions = (message) =>
    isAdmin && (
      <div className="-ml-3 flex flex-wrap">
        {message.report && (
          <button
            type="button"
            onClick={() => internalActions.toggleDone(open.id, message.id)}
            className={`${linkButton} text-brand hover:bg-white`}
          >
            {message.done ? "Buka lagi" : "Tandai selesai"}
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            window.confirm("Hapus pesan ini?") &&
            internalActions.removeMessage(open.id, message.id)
          }
          className={`${linkButton} text-danger hover:bg-white`}
        >
          Hapus
        </button>
      </div>
    );

  return (
    <section className="card space-y-4">
      <button
        type="button"
        onClick={() => setOpenId(null)}
        className={`-ml-3 ${linkButton} text-brand hover:bg-brand-soft`}
      >
        ← Semua chat
      </button>
      <h2 className="text-lg font-bold text-ink">{open.name}</h2>
      <MessageList
        messages={messagesOf(open.id)}
        me={me.id}
        actions={actions}
      />
      <MessageForm key={open.id} onSend={send}>
        {!isAdmin && (
          <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={report}
              onChange={(event) => setReport(event.target.checked)}
              className="h-4 w-4"
            />
            Kirim sebagai laporan masalah
          </label>
        )}
      </MessageForm>

      {/* Grup hanya boleh dihapus admin */}
      {(isAdmin || open.id !== "all") && messagesOf(open.id).length > 0 && (
        <button
          type="button"
          onClick={() => setConfirm(open)}
          className="btn btn-neutral text-danger"
        >
          Hapus percakapan
        </button>
      )}
      {note}

      {confirm && (
        <ConfirmDialog
          title={`Hapus chat "${confirm.name}"?`}
          confirmText="Hapus"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (internalActions.removeThread(confirm.id)) setOpenId(null);
            setConfirm(null);
          }}
        >
          <p>
            Semua pesan di chat ini dihapus dari penyimpanan browser ini,
            termasuk untuk akun lain yang memakai browser ini. File ekspor dan
            data di perangkat lain tidak ikut terhapus.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}

export default InternalChat;
