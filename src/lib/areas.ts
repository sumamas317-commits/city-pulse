import { metresBetween } from "./geo";

/* Approximate centres, used only to name the area nearest to a report. */
const AREAS: [name: string, ur: string, lat: number, lng: number][] = [
  ["Saddar", "صدر", 24.8556, 67.0225], ["Clifton", "کلفٹن", 24.8138, 67.03], ["Defence", "ڈیفنس", 24.804, 67.064],
  ["Lyari", "لیاری", 24.8685, 66.998], ["Kemari", "کیماڑی", 24.826, 66.98], ["Garden", "گارڈن", 24.877, 67.024],
  ["PECHS", "پی ای سی ایچ ایس", 24.869, 67.062], ["Shahrah-e-Faisal", "شاہراہ فیصل", 24.8702, 67.0801],
  ["Bahadurabad", "بہادرآباد", 24.8825, 67.069], ["Gulshan-e-Iqbal", "گلشن اقبال", 24.9204, 67.088],
  ["Gulistan-e-Johar", "گلستان جوہر", 24.913, 67.131], ["Liaquatabad", "لیاقت آباد", 24.906, 67.048],
  ["Nazimabad", "ناظم آباد", 24.91, 67.031], ["North Nazimabad", "نارتھ ناظم آباد", 24.9372, 67.0423],
  ["Federal B Area", "فیڈرل بی ایریا", 24.931, 67.074], ["North Karachi", "نارتھ کراچی", 24.983, 67.065],
  ["Surjani Town", "سرجانی ٹاؤن", 25.027, 67.06], ["Naya Nazimabad", "نیا ناظم آباد", 24.995, 67.028],
  ["Orangi Town", "اورنگی ٹاؤن", 24.948, 66.99], ["SITE", "سائٹ", 24.903, 66.996], ["Baldia Town", "بلدیہ ٹاؤن", 24.918, 66.97],
  ["Korangi", "کورنگی", 24.8383, 67.129], ["Landhi", "لانڈھی", 24.844, 67.19], ["Shah Faisal Colony", "شاہ فیصل کالونی", 24.879, 67.148],
  ["Malir", "ملیر", 24.893, 67.198], ["Airport", "ایئرپورٹ", 24.9008, 67.1681], ["Scheme 33", "اسکیم 33", 24.965, 67.14],
  ["Bahria Town", "بحریہ ٹاؤن", 25.005, 67.31], ["Hawke's Bay", "ہاکس بے", 24.86, 66.86],
];

const FALLBACK = { name: "Karachi", ur: "کراچی" };

export function areaName(lat: number, lng: number): string {
  let best = FALLBACK.name;
  let distance = 8000;
  for (const [name, , aLat, aLng] of AREAS) {
    const d = metresBetween({ lat, lng }, { lat: aLat, lng: aLng });
    if (d < distance) [best, distance] = [name, d];
  }
  return best;
}

export const areaUr = (name: string) => AREAS.find((a) => a[0] === name)?.[1] ?? FALLBACK.ur;
