import CrudManager from "../../components/CrudManager";
import { useAuth } from "../../context/AuthContext";
import { useParking } from "../../context/ParkingContext";

// Kelola akun admin dan petugas
function AdminUsers() {
  const { users, saveUser, deleteUser } = useAuth();
  const { parkingList } = useParking();

  const fields = [
    { name: "name", label: "Nama" },
    { name: "username", label: "Username" },
    {
      name: "password",
      label: "Password (kosongkan jika tidak diubah)",
      type: "password",
    },
    {
      name: "role",
      show: (form) => !form.id,
      label: "Peran",
      options: [
        ["admin", "Admin"],
        ["officer", "Petugas"],
      ],
    },
    {
      name: "parkingId",
      label: "Lokasi tugas",
      options: parkingList.map((item) => [item.id, item.name]),
      show: (form) => form.role === "officer",
    },
  ];

  const describe = (item) => {
    if (item.role === "admin") return `${item.username} · Admin`;

    const parking = parkingList.find((entry) => entry.id === item.parkingId);
    return `${item.username} · Petugas · ${parking?.name ?? "Belum ada lokasi"}`;
  };

  return (
    <CrudManager
      title="Akun"
      items={users}
      fields={fields}
      emptyValues={{ role: "officer" }}
      onSave={saveUser}
      onDelete={deleteUser}
      describe={describe}
    />
  );
}

export default AdminUsers;
