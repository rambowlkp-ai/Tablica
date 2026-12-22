export const CATEGORIES = [
  "Wszystko",
  "Sprzedaż",
  "Usługi",
  "Praca",
  "Oddam za darmo",
  "Nieruchomości",
  "Inne",
];

export const LISTINGS_KEY = "tablica-listings";
export const PROFILE_KEY = "tablica-profile";

export function readListings(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(LISTINGS_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveListings(listings, storage = globalThis.localStorage) {
  storage.setItem(LISTINGS_KEY, JSON.stringify(listings));
}

export function filterListings(listings, category, query) {
  const normalize = (value) => value
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
  const search = normalize(query.trim());
  return listings.filter((listing) => {
    const matchesCategory = category === "Wszystko" || listing.category === category;
    const searchable = normalize(`${listing.title} ${listing.description} ${listing.location} ${listing.category}`);
    return matchesCategory && (!search || searchable.includes(search));
  });
}

export function formatPrice(price, negotiable = false) {
  if (price === "" || price === null || price === undefined) return "Cena do uzgodnienia";
  if (Number(price) === 0) return "Za darmo";
  const formatted = new Intl.NumberFormat("pl-PL", { useGrouping: true }).format(Number(price));
  return `${formatted} zł${negotiable ? " · do negocjacji" : ""}`;
}
