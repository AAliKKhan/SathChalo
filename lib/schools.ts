import { Area } from "./areas";

export interface School extends Area {}

export const SCHOOLS: School[] = [
  { id: "mama-parsi", name: "The Mama Parsi Girls' Secondary School", x: 18.5, y: 15.2 },
  { id: "kgs-college", name: "Karachi Grammar School (College)", x: 19.2, y: 22.8 },
  { id: "st-patricks", name: "St. Patrick's High School", x: 18.8, y: 16.5 },
  { id: "st-josephs", name: "St. Joseph's Convent School", x: 19.0, y: 16.8 },
  { id: "bvs-parsi", name: "BVS Parsi High School", x: 18.2, y: 15.5 },
  { id: "the-city-school-paf", name: "The City School (PAF Chapter)", x: 23.5, y: 12.8 },
  { id: "beaconhouse-pechs", name: "Beaconhouse School System (PECHS)", x: 22.0, y: 13.5 },
  { id: "karachi-public-paf", name: "Karachi Public School (PAF)", x: 24.0, y: 13.0 },
  { id: "dawood-public", name: "Dawood Public School", x: 21.5, y: 15.0 },
  { id: "habib-public", name: "Habib Public School", x: 17.5, y: 18.5 },
  { id: "foundation-public", name: "Foundation Public School", x: 20.8, y: 11.2 },
  { id: "generation-school", name: "Generation's School", x: 12.5, y: 8.5 },
  { id: "nixor-college", name: "Nixor College", x: 20.5, y: 25.5 },
  { id: "cedar-college", name: "Cedar College", x: 19.8, y: 24.2 },
  { id: "alpha-college", x: 21.2, y: 23.8, name: "Alpha College" },
];

export function getSchool(id: string): School | undefined {
  return SCHOOLS.find((s) => s.id === id);
}
