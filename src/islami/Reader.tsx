import { useEffect, useState } from 'react';

// Data diambil dari commit tertentu agar isinya tidak berubah tanpa diketahui.
const BASE = 'https://raw.githubusercontent.com/rioastamal/quran-text/cc58f2439a4de1727eb7c5394f3b26d3bed10f5f';
const COUNTS = '7 286 200 176 120 165 206 75 129 109 123 111 43 52 99 128 111 110 98 135 112 78 118 64 77 227 93 88 69 60 34 30 73 54 45 83 182 88 75 85 54 53 89 59 37 35 38 29 18 45 60 49 62 55 78 96 29 22 24 13 14 11 11 18 12 12 30 52 52 44 28 28 20 56 40 31 50 40 46 42 29 19 36 25 22 17 19 26 30 20 15 21 11 8 8 19 5 8 8 11 11 8 3 9 5 4 7 3 6 3 5 4 5 6'.split(' ').map(Number);

const get = async (path: string) => {
  const res = await fetch(`${BASE}/${path}`);
  if (!res.ok) throw new Error(path);
  return (await res.text()).trim();
};

type Ayah = { ar: string; id: string };

function Tafsir({ surah, no }: { surah: number; no: number }) {
  const [text, setText] = useState('');
  const load = () => {
    setText('Memuat tafsir…');
    get(`tafsir/id/kemenag/${surah}/${no}.txt`).then((t) => setText(t.split('\\n').join('\n')), () => setText('Tafsir gagal dimuat.'));
  };
  return text ? <p className="tafsir">{text}</p> : <button onClick={load}>Lihat tafsir</button>;
}

export default function Reader({ surah }: { surah: number }) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [error, setError] = useState(false);
  const [size, setSize] = useState(2);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setAyahs([]);
    setError(false);
    (async () => {
      const all: Ayah[] = [];
      const total = COUNTS[surah - 1];
      for (let start = 1; start <= total && active; start += 20) {
        const batch = Array.from({ length: Math.min(20, total - start + 1) }, (_, i) => start + i);
        all.push(...(await Promise.all(batch.map(async (n) => {
          const [ar, id] = await Promise.all([get(`surah/${surah}/${n}.txt`), get(`translations/id/${surah}/${n}.txt`)]);
          return { ar, id };
        }))));
        if (active) setAyahs([...all]);
      }
    })().catch(() => active && setError(true));
    return () => { active = false; };
  }, [surah, attempt]);

  return (
    <>
      <p>
        <button onClick={() => setSize((s) => Math.max(1.5, s - 0.25))}>Huruf kecil</button>{' '}
        <button onClick={() => setSize((s) => Math.min(3.5, s + 0.25))}>Huruf besar</button>
      </p>
      {ayahs.map((a, i) => (
        <article key={`${surah}-${i}`}>
          <p className="ar" lang="ar" dir="rtl" style={{ fontSize: `${size}rem` }}>{a.ar}</p>
          <p>{i + 1}. {a.id}</p>
          <Tafsir surah={surah} no={i + 1} />
        </article>
      ))}
      {error ? (
        <p>Ayat gagal dimuat. Periksa internet, lalu <button onClick={() => setAttempt((n) => n + 1)}>coba lagi</button></p>
      ) : ayahs.length < COUNTS[surah - 1] && <p>Memuat ayat…</p>}
    </>
  );
}
