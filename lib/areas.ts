export interface Area {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const AREAS: Area[] = [
  { id: "surjani-town", name: "Surjani Town", x: 6, y: 5 },
  { id: "north-nazimabad", name: "North Nazimabad", x: 13, y: 7 },
  { id: "nazimabad", name: "Nazimabad", x: 15, y: 10 },
  { id: "gulberg", name: "Gulberg", x: 16, y: 12 },
  { id: "gulshan-e-iqbal", name: "Gulshan-e-Iqbal", x: 22, y: 10 },
  { id: "nipa", name: "NIPA", x: 20, y: 13 },
  { id: "scheme-33", name: "Scheme 33", x: 26, y: 7 },
  { id: "gulistan-e-johar", name: "Gulistan-e-Johar", x: 28, y: 12 },
  { id: "malir", name: "Malir", x: 32, y: 14 },
  { id: "airport", name: "Jinnah Airport", x: 25, y: 16 },
  { id: "bahadurabad", name: "Bahadurabad", x: 21, y: 17 },
  { id: "tariq-road", name: "Tariq Road", x: 20, y: 19 },
  { id: "saddar", name: "Saddar", x: 15, y: 20 },
  { id: "lyari", name: "Lyari", x: 13, y: 21 },
  { id: "tower", name: "Tower", x: 15, y: 24 },
  { id: "clifton", name: "Clifton", x: 19, y: 23 },
  { id: "dha", name: "DHA", x: 22, y: 25 },
  { id: "sea-view", name: "Sea View", x: 21, y: 28 },
  { id: "korangi", name: "Korangi", x: 27, y: 20 },
  { id: "landhi", name: "Landhi", x: 31, y: 20 },
];

export function getArea(areaId: string): Area | undefined {
  return AREAS.find((a) => a.id === areaId);
}
