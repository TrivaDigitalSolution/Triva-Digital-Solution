import { lazy, Suspense, useState } from 'react';

const App = lazy(() => import('../App'));
import { AYAHS, SURAHS } from './data';
import './islami.css';

export default function Root() {
  const [page, setPage] = useState<'quran' | 'channel'>('quran');
  const [surah, setSurah] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  if (page === 'channel') {
    return (
      <>
        <Suspense fallback={<div className="isl-loading" role="status">Memuat channel...</div>}>
          <App />
        </Suspense>
        <button className="isl-back" onClick={() => setPage('quran')}>Kembali ke Al-Qur’an</button>
      </>
    );
  }

  const list = SURAHS.map((name, i) => ({ name, no: i + 1 }))
    .filter((s) => `${s.no} ${s.name}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="isl">
      <header>
        <strong>Triva Qur’an</strong>
        <button onClick={() => setPage('channel')}>Channel Kami</button>
      </header>
      <main>
        {surah === null ? (
          <>
            <h1>Baca Al-Qur’an</h1>
            <input aria-label="Cari surah" placeholder="Cari nama atau nomor surah" value={query} onChange={(e) => setQuery(e.target.value)} />
            <ul>
              {list.map((s) => (
                <li key={s.no}>
                  <button disabled={!AYAHS[s.no]} onClick={() => setSurah(s.no)}>
                    <span>{s.no}. {s.name}</span>
                    {!AYAHS[s.no] && <small>Segera hadir</small>}
                  </button>
                </li>
              ))}
            </ul>
            {list.length === 0 && <p>Surah tidak ditemukan. Coba nama atau nomor lain.</p>}
          </>
        ) : (
          <>
            <button onClick={() => setSurah(null)}>Daftar surah</button>
            <h1>{SURAHS[surah - 1]}</h1>
            {AYAHS[surah].map((a, i) => (
              <article key={i}>
                <p className="ar" lang="ar" dir="rtl">{a.ar}</p>
                <p>{i + 1}. {a.id}</p>
              </article>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
