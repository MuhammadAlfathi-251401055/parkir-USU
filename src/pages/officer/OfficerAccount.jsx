import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const empty = { current: "", next: "", confirm: "" };

// Akun petugas: hanya password yang bisa diganti
function OfficerAccount() {
  const { user, changePassword } = useAuth();
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (name) => (event) => {
    setResult(null);
    setForm((current) => ({ ...current, [name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (form.next.length < 6 || form.next.length > 128) {
      setResult({ success: false, message: "Password baru 6-128 karakter." });
      return;
    }

    if (form.next !== form.confirm) {
      setResult({ success: false, message: "Konfirmasi password tidak sama." });
      return;
    }

    if (form.next === form.current) {
      setResult({
        success: false,
        message: "Password baru harus berbeda dari password saat ini.",
      });
      return;
    }

    setSaving(true);

    try {
      const response = await changePassword(form.current, form.next);

      setResult(response);

      if (response.success) setForm(empty);
    } catch (error) {
      console.error("Gagal mengganti password:", error);
      setResult({
        success: false,
        message: "Terjadi kesalahan saat mengganti password.",
      });
    } finally {
      setSaving(false);
    }
  };

  const password = (name, label, autoComplete) => (
    <label className="block text-sm font-medium text-muted">
      {label}
      <input
        type="password"
        autoComplete={autoComplete}
        maxLength={128}
        required
        className="field"
        value={form[name]}
        onChange={set(name)}
      />
    </label>
  );

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section>
        <h1 className="text-2xl font-bold text-ink">Akun</h1>
        <p className="mt-2 text-sm text-muted">
          Kelola keamanan akun Anda.
        </p>
      </section>

      {/* Data akun */}
      <section className="card max-w-xl space-y-3">
        <h2 className="font-bold text-ink">Data akun</h2>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Nama</dt>
            <dd className="min-w-0 wrap-break-words text-right font-medium text-ink">
              {user?.name}
            </dd>
          </div>

          <div className="flex justify-between gap-3">
            <dt className="text-muted">Username</dt>
            <dd className="min-w-0 wrap-break-words text-right font-medium text-ink">
              {user?.username}
            </dd>
          </div>
        </dl>

        <p className="text-xs text-muted">
          Username hanya bisa diubah oleh Admin.
        </p>
      </section>

      {/* Ganti password */}
      <form
        onSubmit={handleSubmit}
        className="card max-w-xl space-y-4"
      >
        <h2 className="font-bold text-ink">Ganti password</h2>

        <fieldset disabled={saving} className="space-y-4">
          {password("current", "Password saat ini", "current-password")}
          {password("next", "Password baru", "new-password")}
          {password("confirm", "Ulangi password baru", "new-password")}

          {result && (
            <p
              role={result.success ? "status" : "alert"}
              className={`text-sm ${
                result.success ? "text-brand" : "text-danger"
              }`}
            >
              {result.message}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            {saving ? "Menyimpan..." : "Simpan password"}
          </button>
        </fieldset>
      </form>
    </div>
  );
}

export default OfficerAccount;
