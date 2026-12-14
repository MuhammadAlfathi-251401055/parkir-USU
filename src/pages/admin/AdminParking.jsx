import CrudManager from "../../components/CrudManager";
import { useParking } from "../../context/ParkingContext";
import { isValidPoint } from "../../utils/geo";

const fields = [
  { name: "name", label: "Nama lokasi", maxLength: 80 },
  { name: "location", label: "Titik lokasi", type: "location" },
  { name: "notes", label: "Petunjuk akses", maxLength: 500 },
  { name: "photo", label: "Foto lokasi (opsional)", type: "image" },
];

const withLocation = (item) => ({
  ...item,
  location: isValidPoint(item) ? { lat: item.lat, lng: item.lng } : undefined,
});

// Kelola lokasi parkir
function AdminParking() {
  const { parkingList, saveParking, deleteParking } = useParking();

  return (
    <CrudManager
      title="Lokasi Parkir"
      items={parkingList.map(withLocation)}
      fields={fields}
      emptyValues={{}}
      onSave={saveParking}
      onDelete={deleteParking}
      describe={(item) => item.notes || "Belum ada petunjuk akses"}
    />
  );
}

export default AdminParking;
