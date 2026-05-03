export type Difficulty = 'helppo' | 'keskitaso' | 'vaikea';

export type Exercise = {
  id: number;
  title: string;
  description: string;
  hint: string;
  difficulty: Difficulty;
  topic: string;
  solution: string;
};

export const EXERCISES: Exercise[] = [
  {
    id: 1,
    title: 'Kaikki asiakkaat',
    description: 'Hae kaikki sarakkeet kaikilta asiakkailta.',
    hint: 'Käytä SELECT * FROM Asiakas',
    difficulty: 'helppo',
    topic: 'SELECT',
    solution: 'SELECT * FROM Asiakas',
  },
  {
    id: 2,
    title: 'Tuotteiden nimet ja hinnat',
    description: 'Hae kaikkien tuotteiden nimet ja hinnat.',
    hint: 'Valitse vain nimi- ja hinta-sarakkeet.',
    difficulty: 'helppo',
    topic: 'SELECT',
    solution: 'SELECT nimi, hinta FROM Tuote',
  },
  {
    id: 3,
    title: 'Helsingissä asuvat',
    description: 'Hae kaikkien Helsingissä asuvien asiakkaiden nimet.',
    hint: 'Käytä WHERE-ehtoa kaupungin suodattamiseen.',
    difficulty: 'helppo',
    topic: 'WHERE',
    solution: "SELECT nimi FROM Asiakas WHERE kaupunki = 'Helsinki'",
  },
  {
    id: 4,
    title: 'Kalliit tuotteet',
    description: 'Hae tuotteet, joiden hinta on yli 500 euroa.',
    hint: 'WHERE hinta > 500',
    difficulty: 'helppo',
    topic: 'WHERE',
    solution: 'SELECT * FROM Tuote WHERE hinta > 500',
  },
  {
    id: 5,
    title: 'Aakkosjärjestys',
    description: 'Hae kaikki asiakkaat nimen mukaan aakkosjärjestyksessä.',
    hint: 'ORDER BY nimi ASC',
    difficulty: 'helppo',
    topic: 'ORDER BY',
    solution: 'SELECT * FROM Asiakas ORDER BY nimi ASC',
  },
  {
    id: 6,
    title: 'Halvimmasta kalleimpaan',
    description: 'Hae tuotteet hinnan mukaan halvimmasta kalleimpaan.',
    hint: 'ORDER BY hinta ASC',
    difficulty: 'helppo',
    topic: 'ORDER BY',
    solution: 'SELECT * FROM Tuote ORDER BY hinta ASC',
  },
  {
    id: 7,
    title: 'Hintaväli',
    description: 'Hae tuotteet, joiden hinta on välillä 50–200 euroa.',
    hint: 'Käytä BETWEEN tai kahta ehtoa AND-operaattorilla.',
    difficulty: 'helppo',
    topic: 'WHERE',
    solution: 'SELECT * FROM Tuote WHERE hinta BETWEEN 50 AND 200',
  },
  {
    id: 8,
    title: 'Asiakkaiden lukumäärä',
    description: 'Laske asiakkaiden kokonaismäärä.',
    hint: 'Käytä COUNT(*)-funktiota.',
    difficulty: 'helppo',
    topic: 'COUNT',
    solution: 'SELECT COUNT(*) FROM Asiakas',
  },
  {
    id: 9,
    title: 'Tuotteet kategorioittain (JOIN)',
    description: 'Hae jokaisen tuotteen nimi ja sen kategorian nimi.',
    hint: 'Yhdistä Tuote ja Kategoria taulut JOIN-lauseella.',
    difficulty: 'keskitaso',
    topic: 'JOIN',
    solution:
      'SELECT Tuote.nimi, Kategoria.nimi FROM Tuote JOIN Kategoria ON Tuote.kategoria_id = Kategoria.id',
  },
  {
    id: 10,
    title: 'Asiakkaiden tilaukset',
    description: 'Hae jokaisen tilauksen päivämäärä ja asiakkaan nimi.',
    hint: 'JOIN Tilaus ja Asiakas asiakas_id:n kautta.',
    difficulty: 'keskitaso',
    topic: 'JOIN',
    solution:
      'SELECT Tilaus.pvm, Asiakas.nimi FROM Tilaus JOIN Asiakas ON Tilaus.asiakas_id = Asiakas.id',
  },
  {
    id: 11,
    title: 'Tilausrivien tuotteet (3 taulua)',
    description:
      'Hae jokaisen tilausrivin tilausnumero, tuotteen nimi ja määrä.',
    hint: 'Yhdistä TilausRivi → Tuote.',
    difficulty: 'keskitaso',
    topic: 'JOIN',
    solution:
      'SELECT TilausRivi.tilaus_id, Tuote.nimi, TilausRivi.maara FROM TilausRivi JOIN Tuote ON TilausRivi.tuote_id = Tuote.id',
  },
  {
    id: 12,
    title: 'Asiakkaan ostokset (3 taulua)',
    description:
      'Hae asiakkaan nimi, tilauksen päivämäärä ja tuotteen nimi kaikista tilausriveistä.',
    hint: 'Tarvitset 4 JOIN: Asiakas → Tilaus → TilausRivi → Tuote.',
    difficulty: 'vaikea',
    topic: 'JOIN',
    solution:
      'SELECT Asiakas.nimi, Tilaus.pvm, Tuote.nimi FROM Asiakas JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id JOIN TilausRivi ON TilausRivi.tilaus_id = Tilaus.id JOIN Tuote ON Tuote.id = TilausRivi.tuote_id',
  },
  {
    id: 13,
    title: 'Tilauksia per asiakas',
    description:
      'Laske kuinka monta tilausta jokaisella asiakkaalla on. Näytä asiakkaan nimi ja tilausten määrä.',
    hint: 'GROUP BY ja COUNT(*).',
    difficulty: 'keskitaso',
    topic: 'GROUP BY',
    solution:
      'SELECT Asiakas.nimi, COUNT(*) FROM Asiakas JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id GROUP BY Asiakas.id',
  },
  {
    id: 14,
    title: 'Tuotteita per kategoria',
    description: 'Hae kategorian nimi ja siihen kuuluvien tuotteiden lukumäärä.',
    hint: 'GROUP BY Kategoria.nimi.',
    difficulty: 'keskitaso',
    topic: 'GROUP BY',
    solution:
      'SELECT Kategoria.nimi, COUNT(*) FROM Kategoria JOIN Tuote ON Tuote.kategoria_id = Kategoria.id GROUP BY Kategoria.id',
  },
  {
    id: 15,
    title: 'Keskihinta kategorioittain',
    description:
      'Laske jokaisen kategorian tuotteiden keskimääräinen hinta. Näytä kategorian nimi ja keskihinta.',
    hint: 'AVG(hinta) ja GROUP BY.',
    difficulty: 'keskitaso',
    topic: 'GROUP BY',
    solution:
      'SELECT Kategoria.nimi, AVG(Tuote.hinta) FROM Kategoria JOIN Tuote ON Tuote.kategoria_id = Kategoria.id GROUP BY Kategoria.id',
  },
  {
    id: 16,
    title: 'Myydyt kappaleet tuotteittain',
    description:
      'Laske jokaisesta tuotteesta myytyjen kappaleiden kokonaismäärä. Näytä tuotteen nimi ja summa.',
    hint: 'SUM(maara) ja JOIN Tuote.',
    difficulty: 'keskitaso',
    topic: 'GROUP BY',
    solution:
      'SELECT Tuote.nimi, SUM(TilausRivi.maara) FROM Tuote JOIN TilausRivi ON TilausRivi.tuote_id = Tuote.id GROUP BY Tuote.id',
  },
  {
    id: 17,
    title: 'Aktiiviset asiakkaat (HAVING)',
    description:
      'Hae asiakkaat, joilla on enemmän kuin 1 tilaus. Näytä nimi ja tilausten määrä.',
    hint: 'GROUP BY ja HAVING COUNT(*) > 1.',
    difficulty: 'vaikea',
    topic: 'HAVING',
    solution:
      'SELECT Asiakas.nimi, COUNT(*) FROM Asiakas JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id GROUP BY Asiakas.id HAVING COUNT(*) > 1',
  },
  {
    id: 18,
    title: 'Suositut kategoriat',
    description:
      'Hae kategoriat, joissa on vähintään 4 tuotetta. Näytä kategorian nimi ja tuotteiden määrä.',
    hint: 'HAVING COUNT(*) >= 4.',
    difficulty: 'vaikea',
    topic: 'HAVING',
    solution:
      'SELECT Kategoria.nimi, COUNT(*) FROM Kategoria JOIN Tuote ON Tuote.kategoria_id = Kategoria.id GROUP BY Kategoria.id HAVING COUNT(*) >= 4',
  },
  {
    id: 19,
    title: 'Asiakkaat jotka tilasivat tietokoneen (alikysely)',
    description:
      'Hae niiden asiakkaiden nimet, jotka ovat tilanneet tuotteen "Kannettava tietokone". Käytä alikyselyä.',
    hint: 'WHERE id IN (SELECT ...).',
    difficulty: 'vaikea',
    topic: 'Subquery',
    solution:
      "SELECT nimi FROM Asiakas WHERE id IN (SELECT Tilaus.asiakas_id FROM Tilaus JOIN TilausRivi ON TilausRivi.tilaus_id = Tilaus.id JOIN Tuote ON Tuote.id = TilausRivi.tuote_id WHERE Tuote.nimi = 'Kannettava tietokone')",
  },
  {
    id: 20,
    title: 'Tuotteet joita ei ole koskaan tilattu',
    description:
      'Hae kaikki tuotteet, joita ei löydy yhdeltäkään tilausriviltä. Käytä alikyselyä NOT IN -operaattorilla.',
    hint: 'WHERE id NOT IN (SELECT tuote_id FROM TilausRivi).',
    difficulty: 'vaikea',
    topic: 'Subquery',
    solution:
      'SELECT * FROM Tuote WHERE id NOT IN (SELECT tuote_id FROM TilausRivi)',
  },
  {
    id: 21,
    title: 'Yli keskihinnan',
    description:
      'Hae tuotteet, joiden hinta on suurempi kuin kaikkien tuotteiden keskihinta.',
    hint: 'WHERE hinta > (SELECT AVG(hinta) FROM Tuote).',
    difficulty: 'vaikea',
    topic: 'Subquery',
    solution: 'SELECT * FROM Tuote WHERE hinta > (SELECT AVG(hinta) FROM Tuote)',
  },
  {
    id: 22,
    title: 'LEFT JOIN: kaikki asiakkaat ja tilaukset',
    description:
      'Hae kaikki asiakkaat ja heidän tilauksensa päivämäärät. Näytä myös asiakkaat, joilla ei ole yhtään tilausta.',
    hint: 'LEFT JOIN Asiakas → Tilaus.',
    difficulty: 'keskitaso',
    topic: 'LEFT JOIN',
    solution:
      'SELECT Asiakas.nimi, Tilaus.pvm FROM Asiakas LEFT JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id',
  },
  {
    id: 23,
    title: 'Asiakkaat ilman tilauksia',
    description:
      'Hae niiden asiakkaiden nimet, joilla ei ole yhtään tilausta. Käytä LEFT JOIN ja IS NULL.',
    hint: 'LEFT JOIN ja WHERE Tilaus.id IS NULL.',
    difficulty: 'vaikea',
    topic: 'LEFT JOIN / NULL',
    solution:
      'SELECT Asiakas.nimi FROM Asiakas LEFT JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id WHERE Tilaus.id IS NULL',
  },
  {
    id: 24,
    title: 'Asiakkaat ilman sähköpostia (IS NULL)',
    description: 'Hae kaikki asiakkaat, joilla ei ole sähköpostiosoitetta.',
    hint: 'WHERE email IS NULL.',
    difficulty: 'helppo',
    topic: 'NULL',
    solution: 'SELECT * FROM Asiakas WHERE email IS NULL',
  },
  {
    id: 25,
    title: 'Tuotteet ilman kategoriaa',
    description:
      'Hae tuotteet, joilla ei ole määriteltyä kategoriaa (kategoria_id on NULL).',
    hint: 'WHERE kategoria_id IS NULL.',
    difficulty: 'helppo',
    topic: 'NULL',
    solution: 'SELECT * FROM Tuote WHERE kategoria_id IS NULL',
  },
  {
    id: 26,
    title: 'UNION: kaupungit ja maat',
    description:
      'Hae yhteen listaan kaikki asiakkaiden kaupungit ja toimittajien maat. Käytä UNION.',
    hint: 'SELECT kaupunki FROM Asiakas UNION SELECT maa FROM Toimittaja.',
    difficulty: 'keskitaso',
    topic: 'UNION',
    solution: 'SELECT kaupunki FROM Asiakas UNION SELECT maa FROM Toimittaja',
  },
  {
    id: 27,
    title: 'UNION ALL: nimet',
    description:
      'Hae kaikki nimet sekä Asiakas- että Toimittaja-tauluista, mukaan lukien duplikaatit.',
    hint: 'UNION ALL.',
    difficulty: 'keskitaso',
    topic: 'UNION',
    solution: 'SELECT nimi FROM Asiakas UNION ALL SELECT nimi FROM Toimittaja',
  },
  {
    id: 28,
    title: 'Tilausten kokonaisarvo',
    description:
      'Laske jokaisen tilauksen kokonaisarvo (maara * hinta yhteensä). Näytä tilausnumero ja summa.',
    hint: 'SUM(TilausRivi.maara * Tuote.hinta) ja GROUP BY tilaus_id.',
    difficulty: 'vaikea',
    topic: 'Aggregate',
    solution:
      'SELECT Tilaus.id, SUM(TilausRivi.maara * Tuote.hinta) FROM Tilaus JOIN TilausRivi ON TilausRivi.tilaus_id = Tilaus.id JOIN Tuote ON Tuote.id = TilausRivi.tuote_id GROUP BY Tilaus.id',
  },
  {
    id: 29,
    title: 'Top-asiakas',
    description:
      'Hae asiakas, joka on tehnyt eniten tilauksia. Näytä nimi ja tilausten määrä, järjestä laskevasti ja rajaa yhteen riviin.',
    hint: 'ORDER BY COUNT(*) DESC LIMIT 1.',
    difficulty: 'vaikea',
    topic: 'GROUP BY',
    solution:
      'SELECT Asiakas.nimi, COUNT(*) FROM Asiakas JOIN Tilaus ON Tilaus.asiakas_id = Asiakas.id GROUP BY Asiakas.id ORDER BY COUNT(*) DESC LIMIT 1',
  },
  {
    id: 30,
    title: '90-luvulla syntyneet',
    description:
      'Hae asiakkaat, jotka ovat syntyneet vuosina 1990–1999, järjestettyinä syntymävuoden mukaan.',
    hint: 'WHERE syntymavuosi BETWEEN 1990 AND 1999 ORDER BY syntymavuosi.',
    difficulty: 'helppo',
    topic: 'WHERE',
    solution:
      'SELECT * FROM Asiakas WHERE syntymavuosi BETWEEN 1990 AND 1999 ORDER BY syntymavuosi',
  },
];
