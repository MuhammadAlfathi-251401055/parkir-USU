import CrudManager from "../../components/CrudManager";
import { useParking } from "../../context/ParkingContext";

const fields = [
  { name: "name", label: "Nama lokasi" },
  { name: "location", label: "Titik lokasi", type: "location" },
  { name: "notes", label: "Petunjuk akses" },
  { name: "photo", label: "Foto lokasi (opsional)", type: "image" },
];

// Kelola lokasi parkir
function AdminParking() {
  const { parkingList, saveParking, deleteParking } = useParking();

  return (
    <CrudManager
      title="Lokasi Parkir"
      items={parkingList.map((item) => ({
        ...item,
        location: { lat: item.lat, lng: item.lng },
      }))}
      fields={fields}
      emptyValues={{}}
      onSave={saveParking}
      onDelete={deleteParking}
      describe={(item) => item.notes || "Belum ada petunjuk akses"}
    />
  );
}

export default AdminParking;
