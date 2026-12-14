import ChatUnavailable from "../../components/ChatUnavailable";

// Pesan pengguna dan petugas
function AdminMessages() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink">Pesan</h1>
      <ChatUnavailable />
    </div>
  );
}

export default AdminMessages;
