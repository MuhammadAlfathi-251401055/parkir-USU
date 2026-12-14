import CrudManager from "../../components/CrudManager";
import PermissionInput from "../../components/PermissionInput";
import { useAuth } from "../../context/AuthContext";
import { useParking } from "../../context/ParkingContext";
import { can, describePermissions, isSuper } from "../../utils/accounts";

const rank = (item) => (isSuper(item) ? 0 : item.role === "admin" ? 1 : 2);

// Kelola akun
function AdminUsers() {
  const { user, isSuperAdmin, users, saveUser, deleteUser } = useAuth();
  const { parkingList } = useParking();
  const officers = users.filter((item) => item.role === "officer");

  const visible = users
    .filter((item) => can(user, "read", item))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "id", { numeric: true }));

  const fields = [
    { name: "name", label: "Nama", maxLength: 60 },
    { name: "username", label: "Username", maxLength: 30 },
    {
      name: "password",
      label: (form) => (form.id ? "Password baru (kosongkan jika tetap)" : "Password"),
      type: "password",
      maxLength: 128,
    },
    {
      name: "role",
      label: "Peran",
      options: [
        ["officer", "Petugas"],
        ["admin", "Admin"],
      ],
      show: (form) => isSuperAdmin && !form.id,
    },
    {
      name: "parkingId",
      label: "Lokasi tugas",
      options: parkingList.map((item) => [item.id, item.name]),
      show: (form) => form.role === "officer",
    },
    {
      name: "permissions",
      show: (form) => isSuperAdmin && form.role === "admin" && form.level !== "super",
      render: (value, onChange) => (
        <PermissionInput value={value} officers={officers} onChange={onChange} />
      ),
    },
  ];

  const describe = (item) => {
    const detail = () => {
      if (isSuper(item)) return "Super Admin";
      if (item.role === "admin") return `Admin · ${describePermissions(item.permissions)}`;
      const parking = parkingList.find((entry) => entry.id === item.parkingId);
      return `Petugas · ${parking?.name ?? "Belum ada lokasi"}`;
    };
    return `${item.username} · ${detail()}`;
  };

  return (
    <CrudManager
      title="Akun"
      note={
        !isSuperAdmin &&
        `Akun sendiri selalu bisa diubah. Akun petugas: ${describePermissions(user.permissions)}.`
      }
      items={visible}
      fields={fields}
      emptyValues={{ role: "officer" }}
      onSave={saveUser}
      onDelete={deleteUser}
      describe={describe}
      mark={(item) => item.id === user.id && "Anda"}
      canAdd={can(user, "create")}
      canEdit={(item) => can(user, "update", item)}
      canDelete={(item) => item.id !== user.id && can(user, "delete", item)}
    />
  );
}

export default AdminUsers;
