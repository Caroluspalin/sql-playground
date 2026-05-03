# SQL Treeni

Selainpohjainen SQL-harjoitusalusta. Kaikki ajetaan paikallisesti — ei taustapalvelinta, ei tietokantayhteyksiä. SQLite pyörii suoraan selaimessa [sql.js](https://github.com/sql-js/sql.js):n (WebAssembly) avulla.

## Ominaisuudet

- **6 taulun verkkokauppaskeema** suomenkielisellä testidatalla (asiakkaat, tuotteet, kategoriat, tilaukset, tilausrivit, toimittajat)
- **30 progressiivista tehtävää** kolmella vaikeustasolla (helppo / keskitaso / vaikea)
- Aiheet: `WHERE`, `ORDER BY`, `JOIN` (2 ja 3+ taulua), `GROUP BY`, `COUNT/SUM/AVG`, `HAVING`, alikyselyt, `UNION`, `LEFT JOIN`, `IS NULL`
- **Skeemaselain**, jossa sarakkeet, tyypit sekä PK- ja FK-merkinnät
- **Taulujen esikatselu** ruudun yläreunassa
- **SQL-editori** suomenkielisillä virheilmoituksilla, suoritus `Ctrl/Cmd + Enter`
- **Automaattinen tarkistus** vertaa tulosta mallivastaukseen
- **Edistymisen seuranta** (tallennetaan `localStorage`-muistiin)
- Tumma teema, monospace-fontti

## Käynnistys

```bash
npm install
npm run dev
```

Tuotantoversio:

```bash
npm run build
npm run preview
```

## Teknologiat

- React 18 + TypeScript
- Vite
- Tailwind CSS
- sql.js (ladataan CDN:stä, ei npm-riippuvuutta)

## Skeema

| Taulu        | Sarakkeet                                                |
| ------------ | -------------------------------------------------------- |
| `Asiakas`    | id, nimi, kaupunki, syntymavuosi, email                  |
| `Kategoria`  | id, nimi                                                 |
| `Tuote`      | id, nimi, hinta, kategoria_id → Kategoria                |
| `Tilaus`     | id, asiakas_id → Asiakas, pvm                            |
| `TilausRivi` | id, tilaus_id → Tilaus, tuote_id → Tuote, maara          |
| `Toimittaja` | id, nimi, maa, email                                     |

Osa `email`- ja `kategoria_id`-kentistä on tarkoituksella `NULL`, jotta `IS NULL` -tehtäviä voi harjoitella.

## Projektirakenne

```
src/
  App.tsx          # pääkomponentti (UI, editori, tarkistus)
  db.ts            # skeema + siemen­data
  exercises.ts     # 30 tehtävää mallivastauksineen
  main.tsx
  index.css
index.html         # lataa sql.js:n CDN:stä
```

## Vinkit

- `Ctrl/Cmd + Enter` suorittaa kyselyn
- Klikkaa tehtävää oikeasta laidasta ladataksesi sen editoriin
- 💡 Vihje-painike paljastaa avainsanat tehtävän ratkaisemiseen
- "Nollaa"-painike yläpalkissa tyhjentää edistymisen
