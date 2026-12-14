import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Konfigurasi Supabase belum lengkap.");
}

const isNode =
  import.meta.env.SSR ||
  import.meta.env.MODE === "test";

let realtimeOptions = {};

if (isNode) {
  const { default: WebSocket } = await import("ws");

  realtimeOptions = {
    realtime: {
      transport: WebSocket,
    },
  };
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  realtimeOptions,
);