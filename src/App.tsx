import { useEffect, useMemo, useState, useCallback } from 'react';
import { SCHEMA_SQL, SEED_SQL, TABLE_NAMES, type ColumnInfo, type TableInfo } from './db';
import { EXERCISES, type Exercise } from './exercises';

type QueryResult = {
  columns: string[];
  values: any[][];
};

type RunOutcome =
  | { kind: 'ok'; results: QueryResult[] }
  | { kind: 'error'; message: string };

const STORAGE_KEY = 'sqltrain_completed_v1';

function difficultyColor(d: Exercise['difficulty']) {
  if (d === 'helppo') return 'bg-emerald-900/60 text-emerald-300 border border-emerald-700';
  if (d === 'keskitaso') return 'bg-amber-900/60 text-amber-300 border border-amber-700';
  return 'bg-rose-900/60 text-rose-300 border border-rose-700';
}

function translateError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('no such table')) {
    const match = msg.match(/no such table:\s*(\S+)/i);
    return `Taulua ei löydy: ${match?.[1] ?? ''}. Tarkista taulun nimi (huom. isot/pienet kirjaimet).`;
  }
  if (m.includes('no such column')) {
    const match = msg.match(/no such column:\s*(\S+)/i);
    return `Saraketta ei löydy: ${match?.[1] ?? ''}. Tarkista sarakkeen nimi.`;
  }
  if (m.includes('syntax error')) {
    return `Syntaksivirhe SQL-lauseessa. Tarkista pilkut, sulut ja avainsanat.\n${msg}`;
  }
  if (m.includes('ambiguous column')) {
    return `Monitulkintainen sarakeviittaus. Käytä etuliitettä, esim. Asiakas.id.\n${msg}`;
  }
  if (m.includes('misuse of aggregate')) {
    return `Aggregaattifunktion virheellinen käyttö. Tarkista GROUP BY ja HAVING.\n${msg}`;
  }
  return `Virhe: ${msg}`;
}

function compareResults(a: QueryResult, b: QueryResult, ordered: boolean): boolean {
  if (a.columns.length !== b.columns.length) return false;
  if (a.values.length !== b.values.length) return false;
  const norm = (rows: any[][]) =>
    rows.map((r) => r.map((v) => (v === null ? '∅NULL∅' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v))).join(''));
  const an = norm(a.values);
  const bn = norm(b.values);
  if (ordered) {
    for (let i = 0; i < an.length; i++) if (an[i] !== bn[i]) return false;
    return true;
  }
  const sa = [...an].sort();
  const sb = [...bn].sort();
  for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return false;
  return true;
}

export default function App() {
  const [SQL, setSQL] = useState<any>(null);
  const [db, setDb] = useState<any>(null);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [tablePreviews, setTablePreviews] = useState<Record<string, QueryResult>>({});
  const [query, setQuery] = useState<string>('SELECT * FROM Asiakas LIMIT 10;');
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [activeExerciseId, setActiveExerciseId] = useState<number>(1);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [completed, setCompleted] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return new Set(JSON.parse(raw));
    } catch {}
    return new Set();
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const init = (window as any).initSqlJs;
      if (!init) {
        setOutcome({ kind: 'error', message: 'sql.js -kirjastoa ei voitu ladata.' });
        return;
      }
      const SQLLib = await init({
        locateFile: (file: string) =>
          `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
      });
      if (cancelled) return;
      const newDb = new SQLLib.Database();
      newDb.run(SCHEMA_SQL);
      newDb.run(SEED_SQL);
      setSQL(SQLLib);
      setDb(newDb);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!db) return;
    const infos: TableInfo[] = TABLE_NAMES.map((name) => {
      const cols: ColumnInfo[] = [];
      const pragma = db.exec(`PRAGMA table_info(${name})`);
      const fkPragma = db.exec(`PRAGMA foreign_key_list(${name})`);
      const fkMap = new Map<string, { table: string; column: string }>();
      if (fkPragma[0]) {
        for (const row of fkPragma[0].values) {
          const fromCol = row[3] as string;
          const toTable = row[2] as string;
          const toCol = row[4] as string;
          fkMap.set(fromCol, { table: toTable, column: toCol });
        }
      }
      if (pragma[0]) {
        for (const row of pragma[0].values) {
          const colName = row[1] as string;
          cols.push({
            name: colName,
            type: row[2] as string,
            notnull: !!row[3],
            pk: !!row[5],
            fk: fkMap.get(colName),
          });
        }
      }
      return { name, columns: cols };
    });
    setTables(infos);

    const previews: Record<string, QueryResult> = {};
    for (const t of TABLE_NAMES) {
      const res = db.exec(`SELECT * FROM ${t} LIMIT 5`);
      if (res[0]) previews[t] = { columns: res[0].columns, values: res[0].values };
      else previews[t] = { columns: [], values: [] };
    }
    setTablePreviews(previews);
  }, [db]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  }, [completed]);

  const activeExercise = useMemo(
    () => EXERCISES.find((e) => e.id === activeExerciseId) ?? EXERCISES[0],
    [activeExerciseId]
  );

  const runQuery = useCallback(() => {
    if (!db) return;
    setStatusMessage(null);
    setShowHint(false);
    try {
      const res = db.exec(query);
      const results: QueryResult[] = res.map((r: any) => ({
        columns: r.columns,
        values: r.values,
      }));
      setOutcome({ kind: 'ok', results });
      checkExerciseSolution(results);
    } catch (e: any) {
      setOutcome({ kind: 'error', message: translateError(e.message ?? String(e)) });
    }
  }, [db, query, activeExercise]);

  const checkExerciseSolution = (userResults: QueryResult[]) => {
    if (!db || !activeExercise) return;
    if (userResults.length === 0) return;
    try {
      const expected = db.exec(activeExercise.solution);
      if (!expected[0]) return;
      const exp: QueryResult = { columns: expected[0].columns, values: expected[0].values };
      const user = userResults[userResults.length - 1];
      const ordered = /order\s+by/i.test(activeExercise.solution);
      if (compareResults(user, exp, ordered)) {
        if (!completed.has(activeExercise.id)) {
          setCompleted((prev) => new Set([...prev, activeExercise.id]));
        }
        setStatusMessage('✓ Oikein! Tehtävä suoritettu.');
      } else {
        setStatusMessage('Tulos ei vastaa odotettua. Yritä uudelleen tai katso vihje.');
      }
    } catch {}
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runQuery();
    }
  };

  const loadExercise = (ex: Exercise) => {
    setActiveExerciseId(ex.id);
    setQuery(`-- ${ex.title}\n-- ${ex.description}\n\n`);
    setOutcome(null);
    setStatusMessage(null);
    setShowHint(false);
  };

  const resetProgress = () => {
    if (confirm('Nollataanko kaikki edistyminen?')) {
      setCompleted(new Set());
    }
  };

  if (!db) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-400">
        Ladataan SQL-tietokantaa...
      </div>
    );
  }

  const lastResult =
    outcome?.kind === 'ok' && outcome.results.length > 0
      ? outcome.results[outcome.results.length - 1]
      : null;

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-200">
      <header className="border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold">
            <span className="text-cyan-400">SQL</span> Treeni
          </h1>
          <span className="text-xs text-zinc-500">
            sql.js · WebAssembly · selainpohjainen
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-zinc-400">
            Edistyminen:{' '}
            <span className="text-emerald-400 font-bold">{completed.size}</span>
            <span className="text-zinc-600"> / {EXERCISES.length}</span>
          </div>
          <div className="w-40 h-2 bg-zinc-800 rounded">
            <div
              className="h-2 bg-emerald-500 rounded transition-all"
              style={{ width: `${(completed.size / EXERCISES.length) * 100}%` }}
            />
          </div>
          <button
            onClick={resetProgress}
            className="text-xs text-zinc-500 hover:text-rose-400"
          >
            Nollaa
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: schema */}
        <aside className="w-72 border-r border-zinc-800 overflow-y-auto p-3 shrink-0">
          <h2 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
            Skeema
          </h2>
          <div className="space-y-3">
            {tables.map((t) => (
              <div key={t.name} className="bg-zinc-900 rounded border border-zinc-800">
                <div className="px-2 py-1.5 border-b border-zinc-800 font-bold text-cyan-300 text-sm">
                  {t.name}
                </div>
                <div className="p-2 space-y-0.5">
                  {t.columns.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center gap-1.5 text-xs"
                    >
                      <span className="text-zinc-200 flex-1 truncate">{c.name}</span>
                      <span className="text-zinc-500 text-[10px]">{c.type}</span>
                      {c.pk && (
                        <span className="text-[9px] px-1 rounded bg-amber-900/60 text-amber-300 border border-amber-700">
                          PK
                        </span>
                      )}
                      {c.fk && (
                        <span
                          className="text-[9px] px-1 rounded bg-violet-900/60 text-violet-300 border border-violet-700"
                          title={`→ ${c.fk.table}.${c.fk.column}`}
                        >
                          FK
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center: tables previews + editor + result */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Mini data grids */}
          <section className="border-b border-zinc-800 overflow-x-auto p-3 shrink-0">
            <h2 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
              Taulujen esikatselu (5 ensimmäistä riviä)
            </h2>
            <div className="flex gap-3">
              {TABLE_NAMES.map((name) => {
                const p = tablePreviews[name];
                if (!p) return null;
                return (
                  <div
                    key={name}
                    className="bg-zinc-900 rounded border border-zinc-800 shrink-0"
                  >
                    <div className="px-2 py-1 border-b border-zinc-800 text-xs font-bold text-cyan-300">
                      {name}
                    </div>
                    <div className="overflow-auto max-h-40">
                      <table className="text-[10px]">
                        <thead className="bg-zinc-800/50">
                          <tr>
                            {p.columns.map((c) => (
                              <th
                                key={c}
                                className="px-2 py-1 text-left text-zinc-400 font-normal whitespace-nowrap"
                              >
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {p.values.map((row, i) => (
                            <tr key={i} className="border-t border-zinc-800/50">
                              {row.map((v, j) => (
                                <td
                                  key={j}
                                  className="px-2 py-0.5 whitespace-nowrap text-zinc-300"
                                >
                                  {v === null ? (
                                    <span className="text-zinc-600 italic">NULL</span>
                                  ) : (
                                    String(v)
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SQL editor */}
          <section className="p-3 border-b border-zinc-800 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs uppercase tracking-wider text-zinc-500">
                SQL-editori
              </h2>
              <div className="text-xs text-zinc-500">
                Suorita:{' '}
                <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded border border-zinc-700 text-zinc-300">
                  Ctrl
                </kbd>
                {' + '}
                <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded border border-zinc-700 text-zinc-300">
                  Enter
                </kbd>
              </div>
            </div>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded p-3 font-mono text-sm text-zinc-100 focus:outline-none focus:border-cyan-600 resize-none"
              placeholder="Kirjoita SQL-kysely..."
            />
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={runQuery}
                className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 rounded text-sm font-bold text-white"
              >
                Suorita ▶
              </button>
              <button
                onClick={() => {
                  setQuery('');
                  setOutcome(null);
                  setStatusMessage(null);
                }}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-sm text-zinc-300"
              >
                Tyhjennä
              </button>
              {statusMessage && (
                <div
                  className={`text-sm ml-2 ${
                    statusMessage.startsWith('✓')
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {statusMessage}
                </div>
              )}
            </div>
          </section>

          {/* Result */}
          <section className="flex-1 overflow-auto p-3">
            <h2 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
              Tulos
            </h2>
            {!outcome && (
              <div className="text-zinc-600 text-sm">
                Suorita kysely nähdäksesi tuloksen.
              </div>
            )}
            {outcome?.kind === 'error' && (
              <div className="bg-rose-950/40 border border-rose-800 rounded p-3 text-rose-300 text-sm whitespace-pre-wrap font-mono">
                {outcome.message}
              </div>
            )}
            {outcome?.kind === 'ok' && lastResult && (
              <div>
                <div className="text-xs text-zinc-500 mb-2">
                  {lastResult.values.length} riviä · {lastResult.columns.length}{' '}
                  saraketta
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded overflow-auto">
                  <table className="text-sm w-full">
                    <thead className="bg-zinc-800/50 sticky top-0">
                      <tr>
                        {lastResult.columns.map((c, i) => (
                          <th
                            key={i}
                            className="px-3 py-2 text-left text-cyan-300 font-bold whitespace-nowrap border-b border-zinc-800"
                          >
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {lastResult.values.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-zinc-800/50 hover:bg-zinc-800/30"
                        >
                          {row.map((v, j) => (
                            <td
                              key={j}
                              className="px-3 py-1.5 whitespace-nowrap text-zinc-200"
                            >
                              {v === null ? (
                                <span className="text-zinc-600 italic">NULL</span>
                              ) : (
                                String(v)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {outcome?.kind === 'ok' && !lastResult && (
              <div className="text-emerald-400 text-sm">
                Kysely suoritettu, ei palautettavia rivejä.
              </div>
            )}
          </section>
        </main>

        {/* Right: exercises */}
        <aside className="w-96 border-l border-zinc-800 overflow-y-auto shrink-0 flex flex-col">
          <div className="p-3 border-b border-zinc-800">
            <h2 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
              Aktiivinen tehtävä
            </h2>
            <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-zinc-500">#{activeExercise.id}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${difficultyColor(activeExercise.difficulty)}`}
                >
                  {activeExercise.difficulty}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                  {activeExercise.topic}
                </span>
                {completed.has(activeExercise.id) && (
                  <span className="text-emerald-400 text-xs ml-auto">✓ Tehty</span>
                )}
              </div>
              <div className="font-bold text-sm text-zinc-100 mb-1">
                {activeExercise.title}
              </div>
              <div className="text-sm text-zinc-300 mb-3">
                {activeExercise.description}
              </div>
              <button
                onClick={() => setShowHint((v) => !v)}
                className="text-xs px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-amber-300"
              >
                {showHint ? 'Piilota vihje' : '💡 Näytä vihje'}
              </button>
              {showHint && (
                <div className="mt-2 text-xs text-amber-200/80 bg-amber-950/30 border border-amber-900/50 rounded p-2 font-mono">
                  {activeExercise.hint}
                </div>
              )}
            </div>
          </div>

          <div className="p-3 flex-1">
            <h2 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
              Kaikki tehtävät ({EXERCISES.length})
            </h2>
            <div className="space-y-1">
              {EXERCISES.map((ex) => {
                const done = completed.has(ex.id);
                const active = ex.id === activeExerciseId;
                return (
                  <button
                    key={ex.id}
                    onClick={() => loadExercise(ex)}
                    className={`w-full text-left p-2 rounded border text-sm flex items-center gap-2 ${
                      active
                        ? 'bg-cyan-950/40 border-cyan-700'
                        : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className={`w-5 text-xs ${done ? 'text-emerald-400' : 'text-zinc-600'}`}
                    >
                      {done ? '✓' : ex.id}
                    </span>
                    <span className="flex-1 truncate text-zinc-200">
                      {ex.title}
                    </span>
                    <span
                      className={`text-[9px] px-1 py-0.5 rounded ${difficultyColor(ex.difficulty)}`}
                    >
                      {ex.difficulty[0].toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
