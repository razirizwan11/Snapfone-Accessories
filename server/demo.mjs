// Twenty made-up products that fill the shop for a demo. They are added once, so a product that is deleted on the admin page
// stays deleted. All are marked "sample", so they disappear when preview is set to false in products.js.
const pics = (name, count) => Array.from({ length: count }, (_, i) => `photos/demo-${name}-${i + 1}.webp`);
const add = (id, name, note, type, kind, price, pic, count, more = {}) => {
  const [photo, ...rest] = pics(pic, count);
  return { id, name, note, type, kind, price, fits: "all", genuine: false, photo, ...(rest.length ? { more: rest } : {}), ...more, sample: true };
};
export default [
  add("apple-airtag", "Apple AirTag", "Find your keys or bag with your iPhone", "more", "Smart trackers", 9500, "airtag", 3, { genuine: true }),
  add("slim-power-bank", "Slim power bank", "10,000 mAh, charges three devices", "charging", "10,000 mAh power banks", 2250, "powerbank", 3, { was: 4500, hot: 6 }),
  add("over-ear-headphones", "Over-ear headphones", "Soft cushions and a folding band", "audio", "Bluetooth headphones", 5500, "headphones", 2, { was: 7500 }),
  add("leather-case-tan", "Leather case", "Tan leather that ages well", "cases", "Leather", 2800, "leather", 2, { fits: ["iPhone 16", "iPhone 15"] }),
  add("round-smartwatch", "Round smartwatch", "Steps, calls and messages on your wrist", "watches", "Round dial smartwatches", 7999, "watch", 2, { was: 9999, hot: 5 }),
  add("privacy-glass", "Privacy glass", "Only you can see your screen", "protectors", "Privacy", 950, "privacy", 2, { was: 1400, fits: ["iPhone 17 Pro", "iPhone 16", "iPhone 15"] }),
  add("silicone-case", "Silicone case", "Soft touch, raised edge around the camera", "cases", "Silicone", 1800, "silicone", 3, { was: 2400, fits: ["iPhone 16"] }),
  add("true-wireless-earbuds", "True wireless earbuds", "Small case, touch controls", "audio", "Wireless earbuds", 3999, "buds", 2),
  add("gan-charger-45w", "45W fast charger", "One charger for phone, tablet and laptop", "charging", "Type-C chargers", 3800, "gan", 2, { was: 4750 }),
  add("rose-gold-smartwatch", "Rose gold smartwatch", "Light on the wrist, pink strap", "watches", "Women's smartwatches", 8500, "rose", 2),
  add("magnetic-case-mint", "Magnetic case, mint", "Works with MagSafe chargers", "cases", "MagSafe", 2200, "magcase", 2, { fits: ["iPhone 16"] }),
  add("braided-type-c-cable", "Braided Type-C cable", "2 metres, does not tangle", "charging", "Type-C cables", 850, "ccable", 2),
  add("bluetooth-speaker", "Bluetooth speaker", "Small, loud and easy to carry", "audio", "Speakers", 3500, "speaker", 1),
  add("camera-lens-rings", "Camera lens rings", "Set of three, gold edge", "protectors", "Camera lens", 600, "lens", 2, { fits: ["iPhone 17 Pro"] }),
  add("square-smartwatch", "Square smartwatch", "Big screen, heart rate and sport modes", "watches", "Square dial smartwatches", 6500, "square", 2, { was: 8000 }),
  add("dual-car-charger", "Dual car charger", "Charge two phones on the road", "charging", "Car chargers", 1450, "car", 2),
  add("wireless-mic-set", "Wireless mic set", "Two clip mics, Type-C receiver", "more", "Wireless mics", 4200, "mic", 2, { was: 5600 }),
  add("power-bank-20000", "Big power bank", "20,000 mAh, for long trips", "charging", "20,000 mAh power banks", 5200, "bank20", 2),
  add("desk-phone-stand", "Desk phone stand", "Metal, tilts to any angle", "more", "Phone holders", 1600, "holder", 2),
  add("mini-sound-bar", "Mini sound bar", "Clear sound for your desk or TV", "audio", "Sound bars", 6800, "soundbar", 2, { was: 8500 }),
];
