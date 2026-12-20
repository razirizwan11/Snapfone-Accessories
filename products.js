// SHOP SETTINGS, TOP SLIDES AND REVIEWS. Products are added and changed on the admin page, not here.

const SHOP = {
  // Orders go to this number. Use country code, digits only, e.g. 92 then the number without the first 0.
  // While it is empty, WhatsApp opens and asks who to send the message to.
  whatsapp: "923102605661",
  // Full links to your pages, e.g. "https://www.instagram.com/yourname". An empty one is left out of the live site.
  instagram: "",
  tiktok: "",
  // true is the DEMO: made-up products and reviews show, with no label on them. Set to false before real customers
  // use the shop, and everything marked "sample: true" disappears.
  preview: true,
};

// The big slides at the top of the page. They change every HERO_SECONDS.
// A slide is left out while its product is deleted, sold out or has no photo.
// product: the product's id. words: the stacked name, one entry per line.
const HERO_SECONDS = 5;
const HERO = [
  { product: "airpods-pro", words: ["Air", "Pods", "Pro"], text: "Put them in and the street goes quiet<br>Open the case and they connect to your iPhone" },
  // This slide is about the Apple section, not one product. It shows while at least one genuine Apple product is in stock.
  { id: "seal", photo: "photos/seal.webp", name: "Certified genuine Apple products", words: ["Certified", "Genuine", "Apple"], ghost: ["Genuine", "Apple"], text: "Buy original Apple products, never copies or replicas<br>Look for the gold star", link: "shop.html?type=apple", button: "Browse Apple" },
  { product: "clear-case", words: ["Clear", "Case"], text: "Your iPhone stays on show<br>MagSafe chargers still snap into place" },
  { product: "charger-20w", words: ["20W", "Plug"], text: "A small USB-C charger for the wall at home or the bag you carry" },
  { product: "magsafe-charger", words: ["Mag", "Safe"], text: "Bring it close to your iPhone and the magnets line it up for you" },
];

// "Our promise", the last part of the home page. open: true is the card that starts open.
// The ones marked sample are NOT AGREED YET. Set your real terms, then remove "sample: true". Samples disappear when preview is false.
const PROMISES = [
  { icon: "returns", title: "Easy returns", text: "Message us on WhatsApp and we arrange it<br>Keep the product unused and in its box", sample: true },
  { icon: "replace", title: "2-day returns", text: "Don't like it, or it doesn't feel right? Return it within 2 days" },
  { icon: "delivery", title: "Cash on delivery", text: "Order on WhatsApp and pay in cash when it reaches your door", link: "shop.html", button: "Start shopping", open: true },
  { icon: "steps", title: "How to order", steps: true },
];

// Testimonials. The first three show on the home page, all of them on testimonial.html. THESE ARE MADE UP. Replace them with real customers' words,
// and leave out "sample: true" on the real ones. Samples disappear when preview is set to false.
const REVIEWS = [
  { name: "Ayesha K", city: "Lahore", stars: 5, product: "Clear case with MagSafe", text: "Case bilkul perfect fit aaya hai\nPhone ka colour bhi nazar aata hai aur grip bhi achi hai\nThank you!", sample: true },
  { name: "Hamza R", city: "Karachi", stars: 5, product: "AirPods Pro", text: "Yaar sound zabardast hai\nBike pe bhi bahar ka shor nahi aata\nPaisa vasool", sample: true },
  { name: "Sana M", city: "Islamabad", stars: 4, product: "MagSafe charger", text: "Charger is very good, magnet strong hai\nDelivery ek din late thi lekin WhatsApp pe batate rahe", sample: true },
  { name: "Bilal A", city: "Faisalabad", stars: 5, product: "20W USB-C charger", text: "Chota sa hai aur garam bhi nahi hota\nOffice ke liye doosra bhi mangwa liya", sample: true },
  { name: "Maryam S", city: "Multan", stars: 5, product: "Tempered glass", text: "Pehle mera phone model poocha, phir bheja\nPehli dafa online se sahi size mila hai", sample: true },
  { name: "Usman T", city: "Rawalpindi", stars: 4, product: "10,000 mAh power bank", text: "Load shedding mein kaam aata hai bhai\nThora heavy hai but poora din nikal jata hai", sample: true },
  { name: "Fatima N", city: "Peshawar", stars: 5, product: "Smoke case", text: "Bohat pyara cover hai, scratches bhi nahi dikhte\nMeri behan ne bhi yehi order kiya", sample: true },
  { name: "Danish I", city: "Sialkot", stars: 4, product: "USB-C cable", text: "Good cable for the price\nBhai 2 metre wali bhi rakh lein please", sample: true },
  { name: "Zainab H", city: "Hyderabad", stars: 5, product: "AirPods Pro", text: "Packing bohat achi thi\nAbbu ko gift kiye, unko bohat pasand aaye", sample: true },
  { name: "Ali H", city: "Lahore", stars: 5, product: "Tempered glass", text: "Khud ghar pe lagaya, ek bhi bubble nahi aaya\nTouch bhi smooth hai", sample: true },
  { name: "Hina Q", city: "Karachi", stars: 5, product: "MagSafe charger", text: "Raat ko andhere mein bhi khud hi chipak jata hai\nBest cheez li hai is saal", sample: true },
  { name: "Omar F", city: "Quetta", stars: 4, product: "Smoke case", text: "Finishing achi hai\nFingerprints lagte hain thore, lekin kapre se saaf ho jate hain", sample: true },
  { name: "Rabia J", city: "Gujranwala", stars: 5, product: "USB-C cable", text: "Market se jo cable leti thi do hafte mein kharab ho jati thi\nYeh ab tak theek chal rahi hai", sample: true },
  { name: "Saad B", city: "Islamabad", stars: 5, product: "AirPods Pro", text: "Box khola, phone ke paas rakha, foran connect\nBohat khush hoon", sample: true },
  { name: "Noor E", city: "Bahawalpur", stars: 4, product: "Clear case with MagSafe", text: "Cover acha hai MashaAllah\nMatte wala bhi aa jaye to woh bhi lungi", sample: true },
  { name: "Imran W", city: "Lahore", stars: 5, product: "10,000 mAh power bank", text: "Lahore se Karachi train mein gaya, do dafa phone full charge hua\nRecommended", sample: true },
  { name: "Mehwish D", city: "Rawalpindi", stars: 5, product: "20W USB-C charger", text: "Purane charger se bohat tez hai\nSubah tayyar hote hote phone charge ho jata hai", sample: true },
  { name: "Kamran S", city: "Sargodha", stars: 3, product: "USB-C cable", text: "Cable theek hai, koi masla nahi\nBas rider raat ko 9 baje aaya", sample: true },
  { name: "Sidra G", city: "Karachi", stars: 5, product: "Tempered glass", text: "Phone do dafa gira\nGlass toota, screen bach gayi Alhamdulillah\nDobara yehi loongi", sample: true },
  { name: "Taha M", city: "Abbottabad", stars: 5, product: "Clear case with MagSafe", text: "Wallet aur charger dono sahi chipakte hain\nSolid cheez hai", sample: true },
  { name: "Anum F", city: "Faisalabad", stars: 4, product: "MagSafe charger", text: "Jaisa bataya tha waisa hi nikla\nBas wire thori lambi hoti to maza aa jata", sample: true },
  { name: "Faizan A", city: "Multan", stars: 5, product: "Smoke case", text: "Pictures se zyada acha hai haath mein\nDost pooch rahe hain kahan se liya", sample: true },
  { name: "Iqra T", city: "Lahore", stars: 5, product: "AirPods Pro", text: "Itne sawal kiye maine, har ek ka jawab diya\nBohat cooperative log hain", sample: true },
  { name: "Junaid K", city: "Sukkur", stars: 4, product: "10,000 mAh power bank", text: "Achi power bank hai\nLights se pata chal jata hai kitni charging baqi hai", sample: true },
  { name: "Kiran N", city: "Islamabad", stars: 5, product: "20W USB-C charger", text: "Handbag mein aaram se aa jata hai\nExactly what I wanted", sample: true },
  { name: "Waqas M", city: "Karachi", stars: 5, product: "Tempered glass", text: "Ghar walon ke liye teen mangwaye, teeno sahi aaye\nCash on delivery ne kaam asaan kar diya", sample: true },
  { name: "Laiba R", city: "Gujrat", stars: 5, product: "USB-C cable", text: "Pehle wali cable ko pakar ke charge karna parta tha\nAb woh jhanjhat khatam", sample: true },
  { name: "Adeel K", city: "Peshawar", stars: 4, product: "MagSafe charger", text: "Thora garam hota hai lekin subah tak full charge\nOverall acha hai", sample: true },
  { name: "Sumbal A", city: "Hyderabad", stars: 5, product: "Clear case with MagSafe", text: "Teen mahine ho gaye, abhi tak peela nahi hua\nWarna sab ho jate hain", sample: true },
  { name: "Rehan S", city: "Lahore", stars: 5, product: "Smoke case", text: "WhatsApp pe order kiya, ghar pe cash diya\nItna simple\nShukriya Snapfone", sample: true },
];
