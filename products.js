// SHOP SETTINGS, TOP SLIDES AND REVIEWS. Products are added and changed on the admin page, not here.

const SHOP = {
  // Orders go to this number. Use country code, digits only, e.g. 92 then the number without the first 0.
  // While it is empty, WhatsApp opens and asks who to send the message to.
  whatsapp: "",
  // Full links to your pages, e.g. "https://www.instagram.com/yourname". An empty one is left out of the live site.
  instagram: "",
  tiktok: "",
  // true shows the "sample products" notice. Set to false before going live.
  preview: true,
};

// The big slides at the top of the page. They change every HERO_SECONDS.
// A slide is left out while its product is deleted, sold out or has no photo.
// product: the product's id. words: the stacked name, one entry per line.
const HERO_SECONDS = 5;
const HERO = [
  { product: "airpods-pro", words: ["Air", "Pods", "Pro"], text: "Put them in and the street goes quiet. Open the case and they connect to your iPhone." },
  { product: "clear-case", words: ["Clear", "Case"], text: "Your iPhone stays on show. MagSafe chargers still snap into place." },
  { product: "charger-20w", words: ["20W", "Plug"], text: "A small USB-C charger for the wall at home or the bag you carry." },
  { product: "magsafe-charger", words: ["Mag", "Safe"], text: "Bring it close to your iPhone and the magnets line it up for you." },
];

// Testimonials. The first three show on the home page, all of them on testimonial.html. THESE ARE MADE UP. Replace them with real customers' words,
// and leave out "sample: true" on the real ones. Samples disappear when preview is set to false.
const REVIEWS = [
  { name: "Ayesha K.", city: "Lahore", stars: 5, product: "Clear case with MagSafe", text: "The case fits perfectly and my phone still looks like my phone. Ordered on WhatsApp in two minutes.", sample: true },
  { name: "Hamza R.", city: "Karachi", stars: 5, product: "AirPods Pro", text: "Checked the serial number before paying and everything matched.", sample: true },
  { name: "Sana M.", city: "Islamabad", stars: 4, product: "MagSafe charger", text: "Charger works well. Delivery took a day longer than I hoped, but they kept me updated.", sample: true },
  { name: "Bilal A.", city: "Faisalabad", stars: 5, product: "20W USB-C charger", text: "Small, quick and does not get too hot. I bought a second one for the office.", sample: true },
  { name: "Maryam S.", city: "Multan", stars: 5, product: "Tempered glass", text: "They asked for my exact model first, so I got the right one.", sample: true },
  { name: "Usman T.", city: "Rawalpindi", stars: 4, product: "10,000 mAh power bank", text: "Gets me through a full day of travelling. A little heavy, but worth it.", sample: true },
  { name: "Fatima N.", city: "Peshawar", stars: 5, product: "Smoke case", text: "Dark enough to hide scratches, clear enough to see the logo. The buttons still click properly.", sample: true },
  { name: "Danish I.", city: "Sialkot", stars: 4, product: "USB-C cable", text: "Good cable for the price. I would like a two metre one as well.", sample: true },
  { name: "Zainab H.", city: "Hyderabad", stars: 5, product: "AirPods Pro", text: "They sent me a video of the sealed box before shipping. That made me comfortable paying.", sample: true },
  { name: "Ali H.", city: "Lahore", stars: 5, product: "Tempered glass", text: "Went on without a single bubble. Touch works exactly as before.", sample: true },
  { name: "Hina Q.", city: "Karachi", stars: 5, product: "MagSafe charger", text: "Snaps straight into place, even half asleep at night.", sample: true },
  { name: "Omar F.", city: "Quetta", stars: 4, product: "Smoke case", text: "Nice finish. Picks up a few fingerprints, but they wipe off.", sample: true },
  { name: "Rabia J.", city: "Gujranwala", stars: 5, product: "USB-C cable", text: "Feels solid and charges my phone quickly.", sample: true },
  { name: "Saad B.", city: "Islamabad", stars: 5, product: "AirPods Pro", text: "Sealed box, paired in seconds. Very happy.", sample: true },
  { name: "Noor E.", city: "Bahawalpur", stars: 4, product: "Clear case with MagSafe", text: "Great case. I wish it came in a matte version too.", sample: true },
  { name: "Imran W.", city: "Lahore", stars: 5, product: "10,000 mAh power bank", text: "Two full charges for my phone. It lives in my bag now.", sample: true },
  { name: "Mehwish D.", city: "Rawalpindi", stars: 5, product: "20W USB-C charger", text: "Much faster than my old charger.", sample: true },
  { name: "Kamran L.", city: "Sargodha", stars: 3, product: "USB-C cable", text: "Cable is fine, but the courier came late in the evening.", sample: true },
  { name: "Sidra G.", city: "Karachi", stars: 5, product: "Tempered glass", text: "Dropped my phone twice. The glass cracked, the screen did not.", sample: true },
  { name: "Taha Y.", city: "Abbottabad", stars: 5, product: "Clear case with MagSafe", text: "My wallet and charger both stick to it properly.", sample: true },
  { name: "Anum V.", city: "Faisalabad", stars: 4, product: "MagSafe charger", text: "Works as promised. A longer cable would be perfect.", sample: true },
  { name: "Faizan C.", city: "Multan", stars: 5, product: "Smoke case", text: "Looks better in hand than in the pictures.", sample: true },
  { name: "Iqra T.", city: "Lahore", stars: 5, product: "AirPods Pro", text: "Asked a lot of questions before buying and got an answer to each one.", sample: true },
  { name: "Junaid P.", city: "Sukkur", stars: 4, product: "10,000 mAh power bank", text: "Good power bank. The light shows how much is left, which helps.", sample: true },
  { name: "Kiran O.", city: "Islamabad", stars: 5, product: "20W USB-C charger", text: "Small enough for my handbag. Exactly what I wanted.", sample: true },
  { name: "Waqas U.", city: "Karachi", stars: 5, product: "Tempered glass", text: "Bought three for the family. All the right sizes.", sample: true },
  { name: "Laiba X.", city: "Gujrat", stars: 5, product: "USB-C cable", text: "Replaced my old cable. No loose connection any more.", sample: true },
  { name: "Adeel Z.", city: "Peshawar", stars: 4, product: "MagSafe charger", text: "Gets a little warm, but charges well overnight.", sample: true },
  { name: "Sumbal A.", city: "Hyderabad", stars: 5, product: "Clear case with MagSafe", text: "Three months in and still clear.", sample: true },
  { name: "Rehan S.", city: "Lahore", stars: 5, product: "Smoke case", text: "Paid cash at the door. Simple and easy.", sample: true },
];
