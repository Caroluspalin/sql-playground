export const SCHEMA_SQL = `
CREATE TABLE Asiakas (
  id INTEGER PRIMARY KEY,
  nimi TEXT NOT NULL,
  kaupunki TEXT NOT NULL,
  syntymavuosi INTEGER,
  email TEXT
);

CREATE TABLE Kategoria (
  id INTEGER PRIMARY KEY,
  nimi TEXT NOT NULL
);

CREATE TABLE Tuote (
  id INTEGER PRIMARY KEY,
  nimi TEXT NOT NULL,
  hinta REAL NOT NULL,
  kategoria_id INTEGER,
  FOREIGN KEY (kategoria_id) REFERENCES Kategoria(id)
);

CREATE TABLE Tilaus (
  id INTEGER PRIMARY KEY,
  asiakas_id INTEGER NOT NULL,
  pvm TEXT NOT NULL,
  FOREIGN KEY (asiakas_id) REFERENCES Asiakas(id)
);

CREATE TABLE TilausRivi (
  id INTEGER PRIMARY KEY,
  tilaus_id INTEGER NOT NULL,
  tuote_id INTEGER NOT NULL,
  maara INTEGER NOT NULL,
  FOREIGN KEY (tilaus_id) REFERENCES Tilaus(id),
  FOREIGN KEY (tuote_id) REFERENCES Tuote(id)
);

CREATE TABLE Toimittaja (
  id INTEGER PRIMARY KEY,
  nimi TEXT NOT NULL,
  maa TEXT NOT NULL,
  email TEXT
);
`;

export const SEED_SQL = `
INSERT INTO Kategoria (id, nimi) VALUES
  (1, 'Elektroniikka'),
  (2, 'Vaatteet'),
  (3, 'Kirjat'),
  (4, 'Kodinkoneet');

INSERT INTO Asiakas (id, nimi, kaupunki, syntymavuosi, email) VALUES
  (1, 'Matti Virtanen', 'Helsinki', 1985, 'matti.virtanen@email.fi'),
  (2, 'Liisa Korhonen', 'Tampere', 1990, 'liisa.korhonen@email.fi'),
  (3, 'Pekka Mäkinen', 'Turku', 1978, 'pekka.makinen@email.fi'),
  (4, 'Anna Nieminen', 'Oulu', 1995, 'anna.nieminen@email.fi'),
  (5, 'Juha Heikkinen', 'Helsinki', 1982, NULL),
  (6, 'Sanna Laine', 'Espoo', 1988, 'sanna.laine@email.fi'),
  (7, 'Mikko Salonen', 'Vantaa', 1975, 'mikko.salonen@email.fi'),
  (8, 'Tiina Aalto', 'Tampere', 1992, 'tiina.aalto@email.fi'),
  (9, 'Jukka Lahti', 'Jyväskylä', 1980, 'jukka.lahti@email.fi'),
  (10, 'Kaisa Ranta', 'Kuopio', 1998, 'kaisa.ranta@email.fi'),
  (11, 'Olli Saari', 'Lahti', 1970, NULL),
  (12, 'Helena Koskinen', 'Helsinki', 1986, 'helena.koskinen@email.fi'),
  (13, 'Antti Rinne', 'Pori', 1991, 'antti.rinne@email.fi'),
  (14, 'Marja Hakala', 'Joensuu', 1983, 'marja.hakala@email.fi'),
  (15, 'Timo Toivonen', 'Vaasa', 1979, 'timo.toivonen@email.fi'),
  (16, 'Riikka Mattila', 'Espoo', 2000, 'riikka.mattila@email.fi');

INSERT INTO Tuote (id, nimi, hinta, kategoria_id) VALUES
  (1, 'Kannettava tietokone', 1299.00, 1),
  (2, 'Älypuhelin', 799.00, 1),
  (3, 'Langattomat kuulokkeet', 149.90, 1),
  (4, 'Tabletti', 499.00, 1),
  (5, 'Talvitakki', 199.00, 2),
  (6, 'Farkut', 79.90, 2),
  (7, 'Villasukat', 14.90, 2),
  (8, 'Huppari', 49.90, 2),
  (9, 'Romaani: Tuntematon sotilas', 24.90, 3),
  (10, 'Keittokirja', 32.50, 3),
  (11, 'Lastenkirja', 12.90, 3),
  (12, 'Tietokirja: Suomen historia', 39.90, 3),
  (13, 'Jääkaappi', 899.00, 4),
  (14, 'Pesukone', 549.00, 4),
  (15, 'Mikroaaltouuni', 129.00, 4),
  (16, 'Kahvinkeitin', 79.00, 4),
  (17, 'Pölynimuri', 199.00, NULL);

INSERT INTO Toimittaja (id, nimi, maa, email) VALUES
  (1, 'Nordic Tech Oy', 'Suomi', 'myynti@nordictech.fi'),
  (2, 'Stockholm Fashion AB', 'Ruotsi', 'info@stockholmfashion.se'),
  (3, 'Berlin Books GmbH', 'Saksa', 'kontakt@berlinbooks.de'),
  (4, 'Helsinki Home Oy', 'Suomi', 'asiakas@helsinkihome.fi'),
  (5, 'Tallinn Trade OÜ', 'Viro', NULL);

INSERT INTO Tilaus (id, asiakas_id, pvm) VALUES
  (1, 1, '2024-01-15'),
  (2, 2, '2024-01-20'),
  (3, 3, '2024-02-03'),
  (4, 1, '2024-02-12'),
  (5, 4, '2024-02-25'),
  (6, 5, '2024-03-05'),
  (7, 6, '2024-03-10'),
  (8, 2, '2024-03-15'),
  (9, 7, '2024-03-22'),
  (10, 8, '2024-04-01'),
  (11, 9, '2024-04-08'),
  (12, 3, '2024-04-14'),
  (13, 10, '2024-04-20'),
  (14, 11, '2024-05-02'),
  (15, 12, '2024-05-09'),
  (16, 1, '2024-05-15'),
  (17, 13, '2024-05-22'),
  (18, 14, '2024-06-01'),
  (19, 6, '2024-06-08'),
  (20, 15, '2024-06-15'),
  (21, 4, '2024-06-22'),
  (22, 8, '2024-07-01'),
  (23, 12, '2024-07-10'),
  (24, 2, '2024-07-18'),
  (25, 9, '2024-07-25'),
  (26, 5, '2024-08-02');

INSERT INTO TilausRivi (id, tilaus_id, tuote_id, maara) VALUES
  (1, 1, 1, 1),
  (2, 1, 3, 2),
  (3, 2, 5, 1),
  (4, 2, 7, 3),
  (5, 3, 13, 1),
  (6, 4, 2, 1),
  (7, 4, 4, 1),
  (8, 5, 9, 2),
  (9, 5, 10, 1),
  (10, 6, 6, 2),
  (11, 6, 8, 1),
  (12, 7, 14, 1),
  (13, 7, 16, 1),
  (14, 8, 11, 4),
  (15, 8, 12, 1),
  (16, 9, 1, 1),
  (17, 9, 2, 1),
  (18, 10, 15, 2),
  (19, 11, 5, 1),
  (20, 11, 6, 1),
  (21, 11, 7, 5),
  (22, 12, 9, 1),
  (23, 13, 4, 1),
  (24, 13, 3, 1),
  (25, 14, 16, 2),
  (26, 15, 13, 1),
  (27, 15, 14, 1),
  (28, 16, 2, 2),
  (29, 17, 8, 3),
  (30, 18, 12, 1),
  (31, 18, 9, 2),
  (32, 19, 1, 1),
  (33, 20, 17, 1),
  (34, 21, 5, 1),
  (35, 21, 6, 2),
  (36, 22, 11, 2),
  (37, 23, 15, 1),
  (38, 24, 3, 1),
  (39, 25, 7, 4),
  (40, 25, 8, 1),
  (41, 26, 4, 1),
  (42, 26, 16, 1);
`;

export type ColumnInfo = {
  name: string;
  type: string;
  pk: boolean;
  notnull: boolean;
  fk?: { table: string; column: string };
};

export type TableInfo = {
  name: string;
  columns: ColumnInfo[];
};

export const TABLE_NAMES = [
  'Asiakas',
  'Kategoria',
  'Tuote',
  'Tilaus',
  'TilausRivi',
  'Toimittaja',
];
