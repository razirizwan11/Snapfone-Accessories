// The sample products a new shop starts with. After that, products live in data/catalog.json and are changed on the admin page.
import lists from "./lists.json" with { type: "json" };
const phones = lists.phones, iphones = phones.filter((p) => p.startsWith("iPhone"));
export default [
  { id: "clear-case", name: "Clear case with MagSafe", note: "For iPhone, magnets built in", type: "cases", kind: "MagSafe", photo: "photos/case.webp", price: 2500, fits: iphones, hot: 2 },
  { id: "airpods-pro", name: "AirPods Pro", note: "With charging case", type: "audio", kind: "Noise-cancelling earbuds", photo: "photos/airpods.webp", price: 65000, genuine: true, fits: "all", hot: 4 },
  { id: "glass-protector", name: "Tempered glass", note: "Full-screen protector", type: "protectors", kind: "Tempered glass", art: "protector", price: 450, fits: phones },
  { id: "charger-20w", name: "20W USB-C charger", note: "Wall plug, cable sold separately", type: "charging", kind: "Type-C chargers", photo: "photos/charger.webp", price: 6500, genuine: true, fits: "all", hot: 1 },
  { id: "magsafe-charger", name: "MagSafe charger", note: "For iPhone, USB-C plug", type: "charging", kind: "Wireless chargers", photo: "photos/magsafe.webp", price: 9500, genuine: true, fits: iphones, hot: 3 },
  { id: "smoke-case", name: "Smoke case", note: "Tinted clear back", type: "cases", kind: "Clear", art: "case", tint: "#4a4e55", price: 950, fits: phones },
  { id: "cable-c", name: "USB-C cable", note: "1 metre, USB-C to USB-C", type: "charging", kind: "Type-C cables", art: "cable", price: 600, fits: "all" },
  { id: "power-bank", name: "10,000 mAh power bank", note: "USB-C in and out", type: "charging", kind: "10,000 mAh power banks", art: "powerbank", price: 4500, fits: "all" },
].map((p) => ({ ...p, sample: true }));
