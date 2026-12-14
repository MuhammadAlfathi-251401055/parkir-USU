import { useEffect, useState } from "react";
import { supportActions, useSupportThreads } from "../hooks/useChats";
import { CATEGORIES, SUPPORT_STATUS, unreadCount } from "../utils/chat";
import { formatDateTime } from "../utils/time";
import { MessageForm, MessageList } from "./ChatMessages";
import ConfirmDialog from "./ConfirmDialog";
import JsonTransfer from "./JsonTransfer";

const linkButton =
  "min-h-11 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft";

const transcript = (thread) =>
  [
    `${thread.subject} (${thread.category}) - ${SUPPORT_STATUS[thread.status]}`,
    ...thread.messages.map(
      (m) => `[${formatDateTime(m.at)}] ${m.from.name}: ${m.text}`,
    ),
  ].join("\n");

// Konfirmasi tutup dan hapus
function CloseDialog({ thread, onCancel, onConfirm }) {
  const [copied, setCopied] = useState("");
  const text = transcript(thread);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Tersalin.");
    } catch {
      setCopied("Tidak bisa menyalin otomatis. Blok teks lalu salin.");
    }
  };

  return (
    <ConfirmDialog
      title="Tutup & hapus percakapan?"
      confirmText="Tutup & Hapus"
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      <p>
        Riwayat percakapan dihapus dari penyimpanan aktif browser ini dan tidak
        bisa dikembalikan. File JSON yang sudah diekspor dan data di perangkat
        lain tidak ikut terhapus.
      </p>
      <label className="block font-medium">
        Salin informasi penting sebelum dihapus
        <textarea readOnly value={text} rows={4} className="field font-normal" />
      </label>
      <button type="button" onClick={copy} className="btn btn-outline">
        Salin percakapan
      </button>
      {copied && <p role="status">{copied}</p>}
    </ConfirmDialog>
  );
}

// Percakapan terbuka
function Thread({ thread, me, onBack }) {
  const [closing, setClosing] = useState(false);
  const isAdmin = me.role === "admin";

  useEffect(() => {
    supportActions.markRead(thread.id, me.id);
  }, [thread, me.id]);

  return (
    <section className="card space-y-4">
      <button type="button" onClick={onBack} className={`-ml-3 ${linkButton}`}>
        ← Semua percakapan
      </button>
      <div>
        <h2 className="text-lg font-bold break-words text-ink">
          {thread.subject}
        </h2>
        <p className="text-sm text-muted">
          {thread.category} · Dibuat {formatDateTime(thread.createdAt)}
        </p>
      </div>

      {isAdmin ? (
        <label className="block text-sm font-medium text-muted sm:max-w-xs">
          Status penanganan
          <select
            value={thread.status}
            onChange={(event) =>
              supportActions.setStatus(thread.id, event.target.value)
            }
            className="field"
          >
            {Object.entries(SUPPORT_STATUS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-sm text-ink">
          Status: <strong>{SUPPORT_STATUS[thread.status]}</strong>
        </p>
      )}

      <MessageList messages={thread.messages} me={me.id} />
      <MessageForm onSend={(text) => supportActions.send(thread.id, text, me)} />

      <div className="space-y-3 border-t border-line pt-4">
        <JsonTransfer
          type="support"
          threads={[thread]}
          exportLabel="Ekspor percakapan"
        />
        <button
          type="button"
          onClick={() => setClosing(true)}
          className="btn btn-danger"
        >
          Tutup & Hapus Percakapan
        </button>
      </div>

      {closing && (
        <CloseDialog
          thread={thread}
          onCancel={() => setClosing(false)}
          onConfirm={() => supportActions.remove(thread.id) && onBack()}
        />
      )}
    </section>
  );
}

// Form percakapan baru (pengguna)
function NewThread({ me, onCreated, onCancel }) {
  const [form, setForm] = useState({ subject: "", category: "", text: "" });
  const [error, setError] = useState("");
  const set = (name) => (event) =>
    setForm({ ...form, [name]: event.target.value });

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = supportActions.create(form, me);
    if (result.success) onCreated(result.id);
    else setError(result.message);
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <label className="block text-sm font-medium text-muted">
        Subjek
        <input
          value={form.subject}
          onChange={set("subject")}
          maxLength={120}
          className="field"
        />
      </label>
      <label className="block text-sm font-medium text-muted">
        Kategori
        <select value={form.category} onChange={set("category")} className="field">
          <option value="">Pilih…</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-muted">
        Pesan
        <textarea
          value={form.text}
          onChange={set("text")}
          maxLength={1000}
          rows={3}
          className="field"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary">
          Buat percakapan
        </button>
        <button type="button" onClick={onCancel} className="btn btn-neutral">
          Batal
        </button>
      </div>
    </form>
  );
}

// Daftar percakapan
function SupportChat({ me }) {
  const threads = useSupportThreads();
  const [openId, setOpenId] = useState(null);
  const [creating, setCreating] = useState(false);
  const open = threads.find((item) => item.id === openId);
  const isAdmin = me.role === "admin";

  if (open) {
    return (
      <Thread key={open.id} thread={open} me={me} onBack={() => setOpenId(null)} />
    );
  }

  return (
    <div className="space-y-4">
      {openId && (
        <p role="status" className="text-sm text-danger">
          Percakapan tersebut sudah dihapus.
        </p>
      )}

      {creating ? (
        <NewThread
          me={me}
          onCancel={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            setOpenId(id);
          }}
        />
      ) : (
        !isAdmin && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="btn btn-primary"
          >
            Percakapan baru
          </button>
        )
      )}

      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {!threads.length && (
          <li className="p-4 text-sm text-muted">Belum ada percakapan.</li>
        )}
        {threads.map((thread) => {
          const unread = unreadCount(thread, me.id);
          return (
            <li key={thread.id}>
              <button
                type="button"
                onClick={() => setOpenId(thread.id)}
                className="block w-full p-4 text-left hover:bg-brand-soft"
              >
                <span className="block text-sm font-semibold break-words text-ink">
                  {thread.subject}
                  {unread > 0 && (
                    <span className="text-danger"> · {unread} baru</span>
                  )}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {thread.category} · {SUPPORT_STATUS[thread.status]} ·{" "}
                  {formatDateTime(thread.messages.at(-1)?.at ?? thread.createdAt)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <JsonTransfer type="support" onImport={supportActions.importFile} />
      <p className="text-xs text-muted">
        Mengimpor file lama dapat memunculkan lagi percakapan yang sudah dihapus.
      </p>
    </div>
  );
}

export default SupportChat;
