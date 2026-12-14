/* Seed data (used ONLY by seed.js — the website itself never reads this file).
   12 realistic stays + sample visitor reviews. */
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70`;
const PHOTOS = [
  "photo-1566073771259-6a8506099945",
  "photo-1582719478250-c89cae4dc85b",
  "photo-1520250497591-112f2f40a3f4",
  "photo-1542314831-068cd1dbfeeb",
  "photo-1571896349842-33c89424de2d",
  "photo-1551882547-ff40c63fe5fa",
  "photo-1564501049412-61c2a3083791",
  "photo-1445019980597-93fa8acb246c",
];
const gallery = (i) => [0, 1, 2, 3].map((k) => img(PHOTOS[(i + k) % PHOTOS.length]));

const AMEN = ["Infinity pool", "Spa & wellness", "Free Wi-Fi", "Daily breakfast", "Airport transfer", "Fitness studio", "Sea view", "Bar & lounge"];
const amen = (i) => AMEN.slice(i % 3, (i % 3) + 6);

// [name, city, country, pricePerNight, avgRating, tag, reviewCount, description]
const rows = [
  ["Azure Cliff Resort", "Santorini", "Greece", 420, 4.9, "Beachfront", 214, "Whitewashed suites carved into the caldera cliff, each with a private terrace facing the Aegean sunset. Start with breakfast above the clouds and finish with wine in the village below."],
  ["Palm Haven Villas", "Malé", "Maldives", 780, 4.8, "Overwater", 176, "Overwater villas with glass floors, a private deck and direct lagoon access. Snorkel the house reef in the morning and dine on the sandbank at night."],
  ["Nile Pearl Suites", "Alexandria", "Egypt", 160, 4.6, "City", 131, "Elegant suites on the Corniche with sweeping Mediterranean views, minutes from the Bibliotheca Alexandrina and the old seafood cafés."],
  ["Coral Bay Retreat", "Sharm El Sheikh", "Egypt", 210, 4.7, "Beachfront", 158, "A calm beachfront retreat beside Ras Mohammed reefs, with a private jetty, dive centre and sunset lounge on the Red Sea."],
  ["Rice Terrace Lodge", "Ubud", "Indonesia", 190, 4.8, "Nature", 142, "Open-air bamboo lodges overlooking emerald rice terraces. Morning yoga, jungle spa rituals and cooking classes with local chefs."],
  ["Skyline Grand", "Dubai", "UAE", 350, 4.5, "City", 289, "A 60-floor tower in Downtown with a sky-high infinity pool, rooftop bar and views of the Burj Khalifa fountains from every room."],
  ["Maison Lumière", "Paris", "France", 460, 4.9, "Boutique", 97, "A Haussmann townhouse turned boutique hotel in Le Marais — twelve individually designed rooms, a candle-lit salon and a courtyard garden."],
  ["Desert Rose Camp", "Siwa", "Egypt", 130, 4.4, "Nature", 64, "Mud-brick eco lodges beside a quiet oasis lake. Stargazing nights, salt-lake floating and sunrise dune walks."],
  ["Alpine Haven Chalet", "Zermatt", "Switzerland", 540, 4.8, "Mountain", 121, "A timber chalet with a Matterhorn view, wood-fired sauna and ski-in ski-out access. Fondue by the fireplace included on arrival."],
  ["Kyoto Machiya House", "Kyoto", "Japan", 295, 4.7, "Boutique", 88, "A restored wooden machiya in Gion with tatami rooms, a private tea garden and kaiseki breakfast prepared by the host family."],
  ["Marrakech Riad Jasmine", "Marrakech", "Morocco", 175, 4.6, "Boutique", 109, "A hidden riad in the medina with a plunge pool, zellige courtyard and rooftop terrace overlooking the Atlas mountains."],
  ["Amalfi Terrace Hotel", "Positano", "Italy", 510, 4.9, "Beachfront", 153, "Pastel-coloured rooms stacked above the Tyrrhenian Sea, lemon-scented terraces and a private boat to Capri on request."],
];

const hotels = rows.map((r, i) => ({
  name: r[0],
  city: r[1],
  country: r[2],
  pricePerNight: r[3],
  avgRating: r[4],
  tag: r[5],
  reviewCount: r[6],
  imageUrl: img(PHOTOS[i % PHOTOS.length]),
  gallery: gallery(i),
  amenities: amen(i),
  description: r[7],
}));

// [hotel name, username, email, rating, comment]
const reviews = [
  ["Azure Cliff Resort", "Laila M.", "laila@example.com", 5, "Spotless rooms, a stunning view and a staff that remembered our names."],
  ["Azure Cliff Resort", "Daniel K.", "daniel@example.com", 5, "Worth every dollar. Breakfast on the terrace was the highlight of the trip."],
  ["Palm Haven Villas", "Sara A.", "sara@example.com", 4, "Easy check-in, peaceful location, and the spa was exactly what we needed."],
  ["Palm Haven Villas", "Omar H.", "omar@example.com", 5, "Waking up above the lagoon felt unreal. The snorkelling right from the deck is incredible."],
  ["Nile Pearl Suites", "Mona S.", "mona@example.com", 5, "Perfect location on the Corniche, and the sea view from our suite was unbeatable."],
  ["Nile Pearl Suites", "Karim F.", "karim@example.com", 4, "Great value for the city. Breakfast could offer more options but the staff were lovely."],
  ["Coral Bay Retreat", "Youssef T.", "youssef@example.com", 5, "The house reef is amazing — we dived every morning. Very friendly dive team."],
  ["Rice Terrace Lodge", "Emma W.", "emma@example.com", 5, "Peaceful, beautiful and the yoga sessions at sunrise were the best part of our Bali trip."],
  ["Skyline Grand", "Ahmed R.", "ahmed@example.com", 4, "Incredible views and a huge pool. A little busy at check-in but the rooms are top class."],
  ["Maison Lumière", "Claire D.", "claire@example.com", 5, "Charming, quiet and perfectly located. Felt like staying in a friend's Parisian home."],
  ["Desert Rose Camp", "Nour E.", "nour@example.com", 4, "The stars at night are unforgettable. Basic but magical, and the food was delicious."],
  ["Alpine Haven Chalet", "Lukas B.", "lukas@example.com", 5, "The sauna after a day on the slopes was perfect. Matterhorn view from bed!"],
  ["Kyoto Machiya House", "Hana Y.", "hana@example.com", 5, "An authentic experience — the tea garden and the breakfast were beautiful."],
  ["Amalfi Terrace Hotel", "Giulia P.", "giulia@example.com", 5, "Every terrace has a view you will never forget. The boat trip to Capri was a highlight."],
];

// [hotel name, customerName, email, phone, offsetInDays, offsetOutDays, guests, status, reference]
const bookings = [
  ["Azure Cliff Resort", "Guest Traveler", "guest@stayscape.com", "+201001234567", 5, 8, 2, "confirmed", "SS-4821"],
  ["Nile Pearl Suites", "Nour El-Din", "nour@example.com", "+201112223334", 12, 16, 3, "confirmed", "SS-5194"],
  ["Coral Bay Retreat", "Mariam Adel", "mariam@example.com", "+201223334445", 20, 23, 2, "confirmed", "SS-6308"],
  ["Maison Lumière", "Guest Traveler", "guest@stayscape.com", "+201001234567", -18, -14, 2, "completed", "SS-3107"],
  ["Skyline Grand", "Tarek Mansour", "tarek@example.com", "+201098765432", 9, 11, 4, "cancelled", "SS-2745"],
];

module.exports = { hotels, reviews, bookings };
