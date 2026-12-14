import CrudManager from "../../components/CrudManager";
import { useAuth } from "../../context/AuthContext";
import { useParking } from "../../context/ParkingContext";
import { can } from "../../utils/accounts";

// Kelola akun
function AdminUsers() {
  const { user, users, saveUser, deleteUser } = useAuth();
  const { parkingList } = useParking();

  const visible = users
    .filter((item) => can(user, "read", item))
    .sort((a, b) => {
      const rank = (item) => item.role === "admin" ? 0 : 1;

      return (
        rank(a) - rank(b) ||
        a.name.localeCompare(b.name, "id", { numeric: true })
      );
    });

  const fields = [
    { name: "name", label: "Nama", maxLength: 60 },
    { name: "username", label: "Username", maxLength: 30 },
    {
      name: "password",
      label: (form) =>
        form.id
          ? "Password baru (kosongkan jika tetap)"
          : "Password",
      type: "password",
      maxLength: 128,
    },
    {
      name: "role",
      label: "Peran",
      options: [["officer", "Petugas"]],
      show: (form) => !form.id,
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

    const parking = parkingList.find(
      (entry) => entry.id === item.parkingId,
    );

    return `${item.username} · Petugas · ${
      parking?.name ?? "Belum ada lokasi"
    }`;
  };

  return (
    <CrudManager
      title="Akun"
      note="Admin memiliki kewenangan untuk mengelola seluruh akun petugas."
      items={visible}
      fields={fields}
      emptyValues={{ role: "officer" }}
      onSave={saveUser}
      onDelete={deleteUser}
      describe={describe}
      mark={(item) => item.id === user.id && "Anda"}
      canAdd={can(user, "create")}
      canEdit={(item) => can(user, "update", item)}
      canDelete={(item) =>
        item.id !== user.id && can(user, "delete", item)
      }
    />
  );
}

export default AdminUsers;