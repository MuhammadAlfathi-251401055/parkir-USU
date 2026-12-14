import ChatUnavailable from "../../components/ChatUnavailable";

// Pesan petugas
function OfficerMessages() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink">Pesan</h1>
      <ChatUnavailable />
    </div>
  );
}

export default OfficerMessages;
