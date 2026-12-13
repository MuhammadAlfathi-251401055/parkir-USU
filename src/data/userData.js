export const userData = [
  {
    id: 1,
    name: "Administrator",
    username: "admin",
    password: "admin123",
    role: "admin",
  },
  {
    id: 2,
    name: "Petugas 1",
    username: "petugas1",
    password: "petugas123",
    role: "officer",
    parkingId: 1,
  },
  {
    id: 3,
    name: "Petugas 2",
    username: "petugas2",
    password: "petugas123",
    role: "officer",
    parkingId: 2,
  },
  {
    id: 4,
    name: "Petugas 3",
    username: "petugas3",
    password: "petugas123",
    role: "officer",
    parkingId: 3,
  },
  {
    id: 5,
    name: "Petugas 4",
    username: "petugas4",
    password: "petugas123",
    role: "officer",
    parkingId: 4,
  },
  {
    id: 6,
    name: "Petugas 5",
    username: "petugas5",
    password: "petugas123",
    role: "officer",
    parkingId: 5,
  },
];

export const authenticateUser = (username, password, role) => {
  const user = userData.find(
    (item) =>
      item.username === username &&
      item.password === password &&
      item.role === role
  );

  if (!user) return null;

  return { ...user };
};