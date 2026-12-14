import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { canHash, HASH_REQUIRED } from "../utils/crypto";
import BackLink from "../components/BackLink";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, login } = useAuth();
  const navigate = useNavigate();

  // Sudah login
  if (user) {
    return (
      <Navigate
        to={
          user.role === "admin"
            ? "/admin/dashboard"
            : "/officer/dashboard"
        }
        replace
      />
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const result = await login(username.trim(), password);

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate(
        result.user.role === "admin" ? "/admin/dashboard" : "/officer/dashboard",
        { replace: true },
      );
    } catch {
      setError("Terjadi kesalahan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="h-dvh overflow-y-auto bg-paper [scrollbar-gutter:stable]">
      <div className="flex min-h-full items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">

          {/* Header */}
          <section className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-brand">Login Parkir USU</h1>

            <p className="mt-2 text-sm text-muted">
              Masuk menggunakan akun petugas atau admin.
            </p>
          </section>

          {/* Form Login */}
          <section className="card sm:p-8">
            {!canHash() && (
              <p role="alert" className="mb-5 text-sm text-danger">
                {HASH_REQUIRED}
              </p>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-1 block text-sm font-medium text-ink"
                >
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  className="field mt-0"
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-medium text-ink"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    className="field mt-0 pr-12"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-muted hover:text-brand"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    disabled={loading}
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.8}
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.6 3.4M6.2 6.2C3.9 7.7 2.8 10 2.5 12c.6 1.5 3.5 7 9.5 7 1.3 0 2.5-.3 3.5-.8"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.8}
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Pesan Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-danger bg-red-50 px-4 py-3 text-sm text-danger"
                >
                  {error}
                </p>
              )}

              {/* Tombol Login */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? "Memeriksa akun..." : "Login"}
              </button>
            </form>

            {/* Kembali */}
            <div className="mt-6 flex flex-col items-center gap-1 border-t border-line pt-5">
              <BackLink to="/">Kembali ke Halaman Awal</BackLink>
              <Link
                to="/privacy"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline"
              >
                Privasi &amp; Persetujuan
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Login;
