# Nishman Order Copy

Mali WordPress/WooCommerce dodatak za kopiranje podataka iz administracije narudžbi. Verzija **1.1.0**.

- Naplata: ime i prezime, e-mail i telefon.
- Dostava: ulica, dodatak adresi i poštanski broj. Mjesto nema tipku.
- Ukupni iznos: tipka lijevo od **Order Total**, kopira npr. `13,50` bez znaka €.
- Zaobljene SVG tipke s hover efektom, fokusom za tipkovnicu i potvrdom uspjeha.
- Podržava klasični editor i HPOS; ponovno dodaje tipku nakon WooCommerce AJAX izračuna.

## Instalacija i nadogradnja

Preuzmi [instalacijski ZIP](dist/nishman-order-copy-1.1.0.zip). U WordPressu otvori **Dodaci → Dodaj novi → Prenesi dodatak** i odaberi ZIP. Ako je 1.0.0 već instaliran, odaberi **Zamijeni trenutni prenesenim**. Osvježi narudžbu nakon nadogradnje.

Nema postavki. Plugin ne mijenja podatke narudžbe ili bazu i ne koristi vanjske servise. Minimum: WordPress 6.3, PHP 7.4, WooCommerce 8.2. Koristi standardni WooCommerce HTML narudžbe; prilagođeni zamjenski editori mogu zahtijevati prilagodbu.

## Provjere

```sh
npm ci
npx playwright install chromium
npm test
```

Za postojeći Chromium možeš zadati `CHROMIUM_PATH=/putanja/do/chromium npm test`.
Testovi koriste izmišljene podatke i stvarni međuspremnik Chromiuma. Pokrivaju pet podataka, iznos bez valute, izostanak tipke za mjesto, AJAX zamjenu iznosa, nulu, tipkovnicu, fallback kopiranje, blokiran međuspremnik i mobilni raspored. `npm run check:php` provjerava sintaksu za PHP 7.4; ne zamjenjuje izvršavanje u WordPressu.

Provjereno lokalno na HTML strukturi WooCommercea. Nije automatski instalirano niti provjereno na produkcijskom nishman.hr.

Izvorni kod: `nishman-order-copy/`. Izrada instalacijskog ZIP-a: `python3 scripts/package.py`.

Licenca: GPL-2.0-or-later.
