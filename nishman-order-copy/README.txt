Nishman Order Copy 1.1.0
========================

INSTALACIJA
WordPress > Dodaci > Dodaj novi dodatak > Prenesi dodatak.
Odaberi nishman-order-copy-1.1.0.zip, instaliraj i aktiviraj.
Otvori WooCommerce > Narudžbe > pojedinačna narudžba.
Nema dodatnih postavki. Ako je narudžba već otvorena, osvježi stranicu.

UPOTREBA
Mala ikona desno od podatka kopira samo taj podatak, bez oznake polja.
Potvrda: zelena kvačica uz podatak i poruka „Kopirano.”

NAPLATA (Billing): ime i prezime, e-mail i telefon.
DOSTAVA (Shipping): ulica i kućni broj, dodatak adresi ako postoji,
poštanski broj. Mjesto nema tipku za kopiranje.
Ako WooCommerce prikazuje mjesto i poštanski broj zajedno u jednom
retku, tipka kopira samo poštanski broj.

UKUPNI IZNOS: tipka lijevo od oznake Order Total kopira iznos bez
valute i razmaka, npr. 13,50 umjesto 13,50 €. Decimalni i tisućni
separatori ostaju sačuvani. Tipka se obnavlja nakon AJAX izračuna.

Kopira prikazani tekst: zadržava + na početku telefona, hrvatska slova
i izvorni poštanski broj. Ne kopira mailto: ili tel: prefikse.
Tipke se prikazuju uz postojeće podatke, bez dupliciranja podataka.
Prazni podaci, nazivi polja, država, napomene i telefon dostave ne
dobivaju tipke. Crvene oznake sa slike nisu dio dodatka.

Nakon uređivanja adrese spremi narudžbu kako bi WooCommerce prikazao
osvježene podatke. Tipke kopiraju trenutno prikazan tekst.
Preglednik traži korisnički klik za pristup međuspremniku.
Ako preglednik blokira kopiranje, dodatak prikaže poruku za ručno
kopiranje; ne prikazuje lažnu potvrdu uspjeha.

TEHNIČKE INFORMACIJE
Za WooCommerce admin editor narudžbi (klasične i HPOS narudžbe).
WordPress 6.3+, PHP 7.4+, WooCommerce 8.2+.
Bez vanjskih skripti, API poziva, telemetrije i ovisnosti o drugim
Nishman dodacima. Koristi samo postojeći HTML u administraciji.
Ne mijenja narudžbe, statuse, zalihu, bazu, webshop niti e-mailove.
Ne stvara postavke ili tablice; brisanje nema dodatno čišćenje.
Radi sa standardnim WooCommerce poljima i formatom adrese za HR.
Ako drugi dodatak zamijeni HTML prikaza narudžbi, može trebati prilagodba.

Provjera pri izradi: Chromium test pet podataka i iznosa u stvarnom
međuspremniku, alternativno kopiranje, zabrana pristupa, ponovljeno
učitavanje, zamjena adrese, prazni podaci i mobilni raspored.
Testirano na lokalnom prikazu WooCommerce strukture; nije instalirano
ni testirano na produkcijskom nishman.hr.

Licenca: GPL-2.0-or-later.

PROMJENE 1.1.0
Uklonjena tipka uz mjesto. Novi izgled tipki. Dodano kopiranje ukupnog
iznosa narudžbe, uključujući iznos 0 i izračune preko AJAX-a.
