export type Professional = {
  id: string;
  name: string;
  city: string;
  specialty: "structural" | "contractor" | "inspector";
  isSample: true;
};

export const SAMPLE_PROFESSIONALS: Professional[] = [
  {
    id: "pro-lima-1",
    name: "Ana Quispe",
    city: "Lima",
    specialty: "structural",
    isSample: true,
  },
  {
    id: "pro-lima-2",
    name: "Carlos Mendoza",
    city: "Lima",
    specialty: "contractor",
    isSample: true,
  },
  {
    id: "pro-cbba-1",
    name: "María Rojas",
    city: "Cochabamba",
    specialty: "structural",
    isSample: true,
  },
  {
    id: "pro-cbba-2",
    name: "Luis Vargas",
    city: "Cochabamba",
    specialty: "inspector",
    isSample: true,
  },
];

export const SPECIALTIES = ["structural", "contractor", "inspector"] as const;
