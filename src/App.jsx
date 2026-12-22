import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  filterListings,
  formatPrice,
  LISTINGS_KEY,
  PROFILE_KEY,
  readListings,
  saveListings,
} from "./listings.js";
import { getAppHref, getAppRoute } from "./routing.js";

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

const categorySymbols = {
  Sprzedaż: "◈",
  Usługi: "✳",
  Praca: "↗",
  "Oddam za darmo": "♡",
  Nieruchomości: "⌂",
  Inne: "•••",
};

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    tag: <><path d="M20 13 13 20 3 10V4h6l11 9Z" /><circle cx="7.5" cy="7.5" r=".7" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
  };
  return <svg {...common}>{paths[name] || paths.tag}</svg>;
}

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
}

function App() {
  const [route, setRoute] = useState(() => getAppRoute(window.location.pathname, BASE_PATH));
  const [listings, setListings] = useState(readListings);
  const [profile, setProfile] = useState(loadProfile);
  const [category, setCategory] = useState("Wszystko");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onPopState = () => setRoute(getAppRoute(window.location.pathname, BASE_PATH));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    saveListings(listings);
  }, [listings]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const visibleListings = useMemo(
    () => filterListings(listings, category, query),
    [listings, category, query],
  );
  const myListings = listings.filter((listing) => listing.ownerId === "local-user");

  function navigate(path) {
    const href = getAppHref(path, BASE_PATH);
    if (href !== window.location.pathname) window.history.pushState({}, "", href);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function go(event, path) {
    if (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
    }
    navigate(path);
  }

  function createListing(formData) {
    const listing = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      ownerId: "local-user",
      title: formData.get("title").trim(),
      category: formData.get("category"),
      price: formData.get("price"),
      negotiable: formData.get("negotiable") === "on",
      location: formData.get("location").trim(),
      description: formData.get("description").trim(),
      createdAt: new Date().toISOString(),
    };
    setListings((current) => [listing, ...current]);
    setCategory("Wszystko");
    setQuery("");
    setNotice("Ogłoszenie zostało dodane.");
    navigate("/");
  }

  function deleteListing(id) {
    setListings((current) => current.filter((listing) => listing.id !== id));
    setNotice("Ogłoszenie zostało usunięte.");
  }

  function saveProfile(nextProfile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    setProfile(nextProfile);
    setNotice("Zapisano lokalny profil.");
  }

  const activeTab = route === "/new" ? "Dodaj" : route === "/my" ? "Moje" : route === "/account" ? "Konto" : "Przeglądaj";

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href={getAppHref("/", BASE_PATH)} onClick={(event) => go(event, "/")} aria-label="Tablica — strona główna">
            <span className="brand-mark">T</span>
            <span className="brand-name">Tablica</span>
          </a>
          <nav className="desktop-nav" aria-label="Główna nawigacja">
            <NavLink href="/" active={activeTab === "Przeglądaj"} onClick={go}>Przeglądaj</NavLink>
            <NavLink href="/new" active={activeTab === "Dodaj"} onClick={go}>Dodaj</NavLink>
            <NavLink href="/my" active={activeTab === "Moje"} onClick={go}>Moje</NavLink>
            <NavLink href="/account" active={activeTab === "Konto"} onClick={go}>Konto</NavLink>
          </nav>
          <div className="header-actions">
            <a className="button button-primary header-add" href={getAppHref("/new", BASE_PATH)} onClick={(event) => go(event, "/new")}>
              <Icon name="plus" /> <span>Dodaj ogłoszenie</span>
            </a>
            <a className="button button-outline header-login" href={getAppHref("/account", BASE_PATH)} onClick={(event) => go(event, "/account")}>
              <Icon name="user" /> <span>{profile?.name || "Zaloguj"}</span>
            </a>
          </div>
        </div>
      </header>

      <main className="main-content">
        {route === "/new" ? (
          <NewListingPage onSubmit={createListing} onCancel={() => navigate("/")} />
        ) : route === "/my" ? (
          <MyListingsPage listings={myListings} onDelete={deleteListing} onAdd={() => navigate("/new")} />
        ) : route === "/account" ? (
          <AccountPage profile={profile} onSave={saveProfile} onLogout={() => {
            localStorage.removeItem(PROFILE_KEY);
            setProfile(null);
            setNotice("Wylogowano z profilu lokalnego.");
          }} />
        ) : (
          <BrowsePage
            listings={visibleListings}
            total={listings.length}
            category={category}
            setCategory={setCategory}
            query={query}
            setQuery={setQuery}
            onAdd={() => navigate("/new")}
          />
        )}
      </main>

      <MobileNav activeTab={activeTab} onNavigate={navigate} />
      {notice && <div className="toast" role="status">{notice}</div>}
      <footer className="site-footer">
        <span className="footer-brand"><span className="brand-mark brand-mark-small">T</span> Tablica</span>
        <span>Lokalnie. Prosto. Razem.</span>
      </footer>
    </div>
  );
}

function NavLink({ href, active, onClick, children }) {
  return <a className={`nav-link${active ? " active" : ""}`} href={getAppHref(href, BASE_PATH)} onClick={(event) => onClick(event, href)}>{children}</a>;
}

function BrowsePage({ listings, total, category, setCategory, query, setQuery, onAdd }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Icon name="sparkles" size={16} /> OGŁOSZENIA W TWOJEJ OKOLICY</div>
          <h1>Wszystko, czego szukasz —<br className="desktop-break" /> w jednym miejscu</h1>
          <p>Sprzedawaj, wynajmuj, oferuj usługi albo oddawaj za darmo.<br className="desktop-break" /> Dodanie ogłoszenia zajmuje minutę.</p>
        </div>
        <form className="hero-search" onSubmit={(event) => event.preventDefault()} role="search">
          <label className="search-field">
            <Icon name="search" size={22} />
            <input
              type="search"
              placeholder="Czego szukasz?"
              aria-label="Czego szukasz?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button className="clear-search" type="button" onClick={() => setQuery("")} aria-label="Wyczyść wyszukiwanie">×</button>}
          </label>
          <button className="button button-primary hero-add" type="button" onClick={onAdd}><Icon name="plus" /> Dodaj</button>
        </form>
        <span className="hero-decoration" aria-hidden="true" />
      </section>

      <section className="category-section" aria-label="Kategorie ogłoszeń">
        <div className="category-list">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              className={`category-chip${category === item ? " selected" : ""}`}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item !== "Wszystko" && <span className="category-symbol" aria-hidden="true">{categorySymbols[item]}</span>}
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="listings-section">
        <div className="section-heading">
          <div>
            <h2>{category === "Wszystko" ? "Najnowsze ogłoszenia" : category}</h2>
            <p className="listing-count">{listings.length} {pluralListings(listings.length)}</p>
          </div>
          {total > 0 && <span className="sort-label"><Icon name="clock" size={16} /> Najnowsze</span>}
        </div>
        {listings.length ? (
          <div className="listing-grid">
            {listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        ) : (
          <EmptyState
            title={query ? "Nie znaleźliśmy ogłoszeń" : category === "Wszystko" ? "Nie ma jeszcze żadnych ogłoszeń" : "Brak ogłoszeń w tej kategorii"}
            description={query ? "Spróbuj zmienić wyszukiwaną frazę lub kategorię." : "Bądź pierwszy — dodaj ogłoszenie i pokaż je wszystkim."}
            action="Dodaj ogłoszenie"
            onAction={onAdd}
            icon={query ? "search" : "tag"}
          />
        )}
      </section>
    </>
  );
}

function ListingCard({ listing, onDelete }) {
  const categoryIndex = Math.max(CATEGORIES.indexOf(listing.category), 1);
  return (
    <article className={`listing-card listing-tone-${categoryIndex}`}>
      <div className="listing-art" aria-hidden="true"><span>{categorySymbols[listing.category] || "✳"}</span><i /><b /></div>
      <div className="listing-body">
        <div className="listing-meta"><span className="listing-category">{listing.category}</span><span>{timeAgo(listing.createdAt)}</span></div>
        <h3>{listing.title}</h3>
        <p className="listing-description">{listing.description}</p>
        <div className="listing-location"><Icon name="pin" size={15} /> {listing.location}</div>
        <div className="listing-card-bottom">
          <strong>{formatPrice(listing.price, listing.negotiable)}</strong>
          {onDelete && <button className="icon-button delete-button" type="button" onClick={() => onDelete(listing.id)} aria-label={`Usuń ogłoszenie: ${listing.title}`}><Icon name="trash" size={18} /></button>}
        </div>
      </div>
    </article>
  );
}

function EmptyState({ title, description, action, onAction, icon = "tag" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={27} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <button className="button button-primary" type="button" onClick={onAction}>{action}</button>}
    </div>
  );
}

function NewListingPage({ onSubmit, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }
  return (
    <section className="form-page">
      <div className="page-intro">
        <span className="eyebrow eyebrow-light"><Icon name="sparkles" size={15} /> TWOJA OKOLICA, TWOJE OGŁOSZENIE</span>
        <h1>Dodaj ogłoszenie</h1>
        <p>Opowiedz, co masz do zaoferowania. To zajmie tylko chwilę.</p>
      </div>
      <form className="panel-form" onSubmit={handleSubmit}>
        <div className="form-section-title"><span className="step-number">1</span><div><h2>Podstawowe informacje</h2><p>Przyciągnij uwagę dobrym tytułem.</p></div></div>
        <label className="form-field">
          <span>Tytuł ogłoszenia <b>*</b></span>
          <input name="title" required minLength="4" maxLength="80" placeholder="np. Rower miejski w świetnym stanie" />
        </label>
        <div className="form-row">
          <label className="form-field">
            <span>Kategoria <b>*</b></span>
            <select name="category" required defaultValue="Sprzedaż">{CATEGORIES.filter((item) => item !== "Wszystko").map((item) => <option key={item}>{item}</option>)}</select>
          </label>
          <label className="form-field">
            <span>Cena <small>(zł)</small></span>
            <input name="price" type="number" min="0" step="1" placeholder="np. 250" />
          </label>
        </div>
        <label className="check-field"><input name="negotiable" type="checkbox" /><span>Cena do negocjacji</span></label>
        <label className="form-field">
          <span>Opis <b>*</b></span>
          <textarea name="description" required minLength="10" maxLength="1200" rows="5" placeholder="Napisz kilka słów o swoim ogłoszeniu..." />
          <small className="field-note">Dodaj szczegóły, które pomogą innym podjąć decyzję.</small>
        </label>
        <div className="form-section-title second-step"><span className="step-number">2</span><div><h2>Lokalizacja</h2><p>Pomóż sąsiadom znaleźć Twoje ogłoszenie.</p></div></div>
        <label className="form-field">
          <span>Miejscowość <b>*</b></span>
          <div className="input-with-icon"><Icon name="pin" size={18} /><input name="location" required maxLength="60" placeholder="np. Warszawa" /></div>
        </label>
        <div className="local-note"><Icon name="lock" size={17} /><span>Ogłoszenie zapisze się na tym urządzeniu. Nie potrzebujesz konta.</span></div>
        <div className="form-actions">
          <button className="button button-quiet" type="button" onClick={onCancel}>Anuluj</button>
          <button className="button button-primary" type="submit"><Icon name="plus" /> Opublikuj ogłoszenie</button>
        </div>
      </form>
    </section>
  );
}

function MyListingsPage({ listings, onDelete, onAdd }) {
  return (
    <section className="list-page">
      <div className="page-title-row">
        <div><span className="eyebrow eyebrow-orange">TWOJA TABLICA</span><h1>Moje ogłoszenia</h1><p>Ogłoszenia dodane z tego urządzenia.</p></div>
        {listings.length > 0 && <button className="button button-primary" type="button" onClick={onAdd}><Icon name="plus" /> Dodaj ogłoszenie</button>}
      </div>
      <div className="my-listing-count">{listings.length} {pluralListings(listings.length)}</div>
      {listings.length ? <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} onDelete={onDelete} />)}</div> : (
        <EmptyState title="Twoja tablica jest jeszcze pusta" description="Dodaj swoje pierwsze ogłoszenie — bez rejestracji i bez opłat." action="Dodaj ogłoszenie" onAction={onAdd} />
      )}
    </section>
  );
}

function AccountPage({ profile, onSave, onLogout }) {
  const [mode, setMode] = useState("login");
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email").trim();
    const name = data.get("name")?.trim() || email.split("@")[0];
    onSave({ name, email });
  }
  if (profile) {
    return (
      <section className="account-page">
        <div className="account-card account-profile">
          <div className="profile-avatar">{profile.name.charAt(0).toUpperCase()}</div>
          <span className="eyebrow eyebrow-orange">TWOJE KONTO</span>
          <h1>Cześć, {profile.name}!</h1>
          <p>{profile.email}</p>
          <div className="account-info"><Icon name="lock" size={18} /><span>To profil zapisany lokalnie na tym urządzeniu.</span></div>
          <button className="button button-outline" type="button" onClick={onLogout}>Wyloguj</button>
        </div>
      </section>
    );
  }
  return (
    <section className="account-page">
      <div className="account-card">
        <a className="brand account-brand" href={getAppHref("/", BASE_PATH)} aria-label="Tablica"><span className="brand-mark">T</span><span className="brand-name">Tablica</span></a>
        <span className="eyebrow eyebrow-orange">MIŁO CIĘ WIDZIEĆ</span>
        <h1>{mode === "login" ? "Witaj z powrotem" : "Dołącz do Tablicy"}</h1>
        <p className="account-subtitle">{mode === "login" ? "Zaloguj się, by mieć swoje ogłoszenia pod ręką." : "Załóż lokalny profil i miej wszystko w jednym miejscu."}</p>
        <div className="account-tabs" role="tablist" aria-label="Logowanie lub rejestracja">
          <button className={mode === "login" ? "selected" : ""} type="button" onClick={() => setMode("login")}>Zaloguj</button>
          <button className={mode === "register" ? "selected" : ""} type="button" onClick={() => setMode("register")}>Utwórz konto</button>
        </div>
        <form className="account-form" onSubmit={handleSubmit}>
          {mode === "register" && <label className="form-field"><span>Imię</span><input name="name" autoComplete="name" required placeholder="Jak mamy się do Ciebie zwracać?" /></label>}
          <label className="form-field"><span>Adres e-mail</span><input name="email" type="email" autoComplete="email" required placeholder="ty@przyklad.pl" /></label>
          <label className="form-field"><span>Hasło</span><input name="password" type="password" minLength="6" autoComplete={mode === "login" ? "current-password" : "new-password"} required placeholder="Minimum 6 znaków" /></label>
          <button className="button button-primary account-submit" type="submit">{mode === "login" ? "Zaloguj się" : "Utwórz konto"} <Icon name="arrow" size={18} /></button>
        </form>
        <div className="local-note account-note"><Icon name="lock" size={17} /><span>Tryb lokalny — dane nie są wysyłane na serwer.</span></div>
      </div>
    </section>
  );
}

function MobileNav({ activeTab, onNavigate }) {
  const items = [
    { label: "Przeglądaj", path: "/", icon: "home" },
    { label: "Moje", path: "/my", icon: "tag" },
    { label: "Dodaj", path: "/new", icon: "plus" },
    { label: "Konto", path: "/account", icon: "user" },
  ];
  return (
    <nav className="mobile-nav" aria-label="Nawigacja mobilna">
      {items.map((item) => <button
        key={item.path}
        className={`mobile-nav-item${activeTab === item.label ? " active" : ""}${item.label === "Dodaj" ? " mobile-add" : ""}`}
        type="button"
        onClick={() => onNavigate(item.path)}
      ><Icon name={item.icon} size={item.label === "Dodaj" ? 22 : 20} /><span>{item.label}</span></button>)}
    </nav>
  );
}

function pluralListings(count) {
  if (count === 1) return "ogłoszenie";
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)) return "ogłoszenia";
  return "ogłoszeń";
}

function timeAgo(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "przed chwilą";
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} godz. temu`;
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short" }).format(new Date(value));
}

export default App;
