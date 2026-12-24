import { weekdayOf } from "./sathchalo";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatPkr(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) grouped += ",";
    grouped += digits[i];
  }
  return `${sign}PKR ${grouped}`;
}

export function formatDate(isoDate: string): string {
  const weekday = weekdayOf(isoDate);
  if (!weekday) return isoDate;
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${weekday}, ${day} ${MONTHS[month - 1]} ${year}`;
}
