import test from "node:test";
import assert from "node:assert/strict";
import { filterListings, formatPrice, readListings, saveListings, LISTINGS_KEY } from "./listings.js";

const items = [
  { title: "Rower miejski", description: "Mało używany", location: "Łódź", category: "Sprzedaż", price: "500" },
  { title: "Korepetycje z matematyki", description: "Przygotowanie do matury", location: "Kraków", category: "Usługi", price: "" },
  { title: "Kanapa", description: "Do odbioru", location: "Łódź", category: "Oddam za darmo", price: "0" },
];

test("filters listings by category and Polish-language search", () => {
  assert.deepEqual(filterListings(items, "Sprzedaż", "").map((item) => item.title), ["Rower miejski"]);
  assert.deepEqual(filterListings(items, "Wszystko", "LODZ").map((item) => item.title), ["Rower miejski", "Kanapa"]);
  assert.deepEqual(filterListings(items, "Wszystko", "matury").map((item) => item.title), ["Korepetycje z matematyki"]);
});

test("formats paid, free, and negotiable prices", () => {
  assert.equal(formatPrice("1250"), "1 250 zł");
  assert.equal(formatPrice("0"), "Za darmo");
  assert.equal(formatPrice("250", true), "250 zł · do negocjacji");
  assert.equal(formatPrice(""), "Cena do uzgodnienia");
});

test("persists listing arrays and recovers from malformed local data", () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  saveListings(items, storage);
  assert.deepEqual(readListings(storage), items);
  data.set(LISTINGS_KEY, "{bad json");
  assert.deepEqual(readListings(storage), []);
});
