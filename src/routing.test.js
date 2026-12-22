import test from "node:test";
import assert from "node:assert/strict";
import { getAppHref, getAppRoute } from "./routing.js";

test("maps routes to and from the GitHub Pages repository base path", () => {
  assert.equal(getAppHref("/", "/Tablica"), "/Tablica/");
  assert.equal(getAppHref("/my", "/Tablica"), "/Tablica/my");
  assert.equal(getAppRoute("/Tablica/", "/Tablica"), "/");
  assert.equal(getAppRoute("/Tablica/my", "/Tablica"), "/my");
});

test("keeps local development routes at the origin root", () => {
  assert.equal(getAppHref("/new", ""), "/new");
  assert.equal(getAppRoute("/account", ""), "/account");
});
