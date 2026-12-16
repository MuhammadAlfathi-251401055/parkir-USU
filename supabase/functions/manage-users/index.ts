import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const response = (body: object, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

const getEmail = (username: string) =>
  `${username.trim().toLowerCase()}@parkir-usu.example.com`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({
      success: false,
      message: "Metode tidak diizinkan.",
    }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("PARKING_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response({
      success: false,
      message: "Konfigurasi server belum lengkap.",
    }, 500);
  }

  const authorization = req.headers.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return response({
      success: false,
      message: "Sesi login tidak ditemukan.",
    }, 401);
  }

  const token = authorization.replace("Bearer ", "");

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  // Verifikasi identitas pengguna yang memanggil function.
  const {
    data: { user: caller },
    error: authError,
  } = await authClient.auth.getUser(token);

  if (authError || !caller) {
    return response({
      success: false,
      message: "Sesi login tidak valid.",
    }, 401);
  }

  // Pastikan pemanggil memiliki role Admin.
  const { data: callerProfile, error: callerError } = await adminClient
    .from("profiles")
    .select("role")
    .eq("id", caller.id)
    .single();

  if (callerError || callerProfile?.role !== "admin") {
    return response({
      success: false,
      message: "Anda tidak memiliki izin mengelola akun.",
    }, 403);
  }

  let values: {
    id?: string;
    action?: string;
    name?: string;
    username?: string;
    password?: string;
    parkingId?: number;
  };

  try {
    values = await req.json();
  } catch {
    return response({
      success: false,
      message: "Data permintaan tidak valid.",
    }, 400);
  }

  const action = values.action;
  const id = String(values.id ?? "").trim();

  if (!["create", "update", "delete"].includes(action ?? "")) {
    return response({
      success: false,
      message: "Operasi akun tidak valid.",
    }, 400);
  }

  // =========================
  // HAPUS AKUN PETUGAS
  // =========================
  if (action === "delete") {
    if (!id || id === caller.id) {
      return response({
        success: false,
        message: "Akun yang akan dihapus tidak valid.",
      }, 400);
    }

    const { data: target, error: targetError } = await adminClient
      .from("profiles")
      .select("id, role")
      .eq("id", id)
      .single();

    if (targetError || !target || target.role !== "officer") {
      return response({
        success: false,
        message: "Akun petugas tidak ditemukan atau tidak dapat dihapus.",
      }, 404);
    }

    // Profil otomatis terhapus melalui ON DELETE CASCADE.
    const { error: deleteError } =
      await adminClient.auth.admin.deleteUser(id);

    if (deleteError) {
      console.error("Gagal menghapus akun:", deleteError.message);

      return response({
        success: false,
        message: "Gagal menghapus akun petugas.",
      }, 400);
    }

    return response({
      success: true,
      message: "Akun petugas berhasil dihapus.",
    });
  }

  // =========================
  // VALIDASI TAMBAH DAN EDIT
  // =========================
  const name = String(values.name ?? "").trim();
  const username = String(values.username ?? "").trim().toLowerCase();
  const password = String(values.password ?? "");
  const parkingId = Number(values.parkingId);

  if (!name || name.length > 60) {
    return response({
      success: false,
      message: "Nama wajib diisi dan maksimal 60 karakter.",
    }, 400);
  }

  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return response({
      success: false,
      message: "Format username tidak valid.",
    }, 400);
  }

  if (
    (action === "create" || password !== "") &&
    (password.length < 6 || password.length > 128)
  ) {
    return response({
      success: false,
      message: "Password harus terdiri dari 6-128 karakter.",
    }, 400);
  }

  if (!Number.isSafeInteger(parkingId) || parkingId <= 0) {
    return response({
      success: false,
      message: "Lokasi tugas wajib dipilih.",
    }, 400);
  }

  const { data: parking, error: parkingError } = await adminClient
    .from("parking_locations")
    .select("id")
    .eq("id", parkingId)
    .maybeSingle();

  if (parkingError || !parking) {
    return response({
      success: false,
      message: "Lokasi parkir tidak ditemukan.",
    }, 400);
  }

  const email = getEmail(username);

  // =========================
  // TAMBAH AKUN PETUGAS
  // =========================
  if (action === "create") {
    const { data: created, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError || !created.user) {
      return response({
        success: false,
        message: createError?.message ?? "Gagal membuat akun.",
      }, 400);
    }

    const { error: insertError } = await adminClient
      .from("profiles")
      .insert({
        id: created.user.id,
        name,
        username,
        role: "officer",
        parking_id: parkingId,
      });

    if (insertError) {
      const { error: cleanupError } =
        await adminClient.auth.admin.deleteUser(created.user.id);

      if (cleanupError) {
        console.error("Gagal membersihkan akun Auth:", cleanupError.message);
      }

      console.error("Gagal menyimpan profil:", insertError.message);

      return response({
        success: false,
        message: insertError.code === "23505"
          ? "Username sudah dipakai."
          : "Gagal menyimpan profil petugas.",
      }, 400);
    }

    return response({
      success: true,
      message: "Akun petugas berhasil ditambahkan.",
    });
  }

  // =========================
  // EDIT AKUN PETUGAS
  // =========================
  if (!id || id === caller.id) {
    return response({
      success: false,
      message: "Akun yang akan diubah tidak valid.",
    }, 400);
  }

  const { data: existing, error: existingError } = await adminClient
    .from("profiles")
    .select("id, name, username, role, parking_id")
    .eq("id", id)
    .single();

  if (existingError || !existing || existing.role !== "officer") {
    return response({
      success: false,
      message: "Akun petugas tidak ditemukan atau tidak dapat diubah.",
    }, 404);
  }

  // Simpan perubahan profil.
  const { error: updateProfileError } = await adminClient
    .from("profiles")
    .update({
      name,
      username,
      parking_id: parkingId,
    })
    .eq("id", id);

  if (updateProfileError) {
    return response({
      success: false,
      message: updateProfileError.code === "23505"
        ? "Username sudah dipakai."
        : "Gagal memperbarui profil petugas.",
    }, 400);
  }

  // Sinkronkan email dan password Supabase Auth.
  const authUpdates: {
    email?: string;
    password?: string;
    email_confirm?: boolean;
  } = {};

  if (username !== existing.username.toLowerCase()) {
    authUpdates.email = email;
    authUpdates.email_confirm = true;
  }

  if (password) {
    authUpdates.password = password;
  }

  if (Object.keys(authUpdates).length > 0) {
    const { error: updateAuthError } =
      await adminClient.auth.admin.updateUserById(id, authUpdates);

    if (updateAuthError) {
      // Kembalikan profil jika perubahan Auth gagal.
      const { error: rollbackError } = await adminClient
        .from("profiles")
        .update({
          name: existing.name,
          username: existing.username,
          parking_id: existing.parking_id,
        })
        .eq("id", id);

      if (rollbackError) {
        console.error("Gagal mengembalikan profil:", rollbackError.message);
      }

      return response({
        success: false,
        message: "Gagal memperbarui autentikasi akun petugas.",
      }, 400);
    }
  }

  return response({
    success: true,
    message: "Akun petugas berhasil diperbarui.",
  });
});