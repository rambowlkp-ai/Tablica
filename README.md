# Tablica — ogłoszenia lokalne

Responsywna aplikacja do lokalnych ogłoszeń po polsku. Dodawanie ogłoszeń, wyszukiwanie, filtrowanie, zarządzanie własnymi wpisami oraz lokalny ekran konta działają bez backendu; dane są zapisywane w `localStorage` przeglądarki.

## Uruchomienie

Wymagany jest Node.js 18 lub nowszy.

```sh
npm install
npm run dev
```

Komendy pomocnicze:

```sh
npm test
npm run build
npm run preview
```

Profil i ogłoszenia są lokalne dla bieżącej przeglądarki i urządzenia. Formularz konta ma charakter demonstracyjny i nie wysyła danych do serwera.

## GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` buduje i publikuje stronę po pushu do `main` lub gałęzi wdrożeniowej oraz można go uruchomić ręcznie. Vite używa `/Tablica/` jako produkcyjnej ścieżki bazowej, a `public/404.html` przywraca ścieżki aplikacji, takie jak `/my` i `/account`, po odświeżeniu.

Po włączeniu Pages dla źródła **GitHub Actions** aplikacja jest dostępna pod adresem <https://rambowlkp-ai.github.io/Tablica/>.
