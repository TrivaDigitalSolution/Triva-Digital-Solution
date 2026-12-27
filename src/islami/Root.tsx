import { useState } from 'react';
import App from '../App';
import { SURAHS } from './data';
import Reader from './Reader';
import './islami.css';

export default function Root() {
  const [page, setPage] = useState<'quran' | 'channel'>('quran');
  const [surah, setSurah] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [last, setLast] = useState(() => {
    try { return Number(localStorage.getItem('terakhir')) || 0; } catch { return 0; }
  });

  const open = (no: number) => {
    setSurah(no);
    setLast(no);
    try { localStorage.setItem('terakhir', String(no)); } catch { /* penyimpanan diblokir */ }
    window.scrollTo(0, 0);
  };

  if (page === 'channel') {
    return (
      <>
        <App />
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
            {SURAHS[last - 1] && <p><button onClick={() => open(last)}>Lanjutkan membaca {SURAHS[last - 1]}</button></p>}
            <input aria-label="Cari surah" placeholder="Cari nama atau nomor surah" value={query} onChange={(e) => setQuery(e.target.value)} />
            <ul>
              {list.map((s) => (
                <li key={s.no}>
                  <button onClick={() => open(s.no)}>
                    <span>{s.no}. {s.name}</span>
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
            <Reader surah={surah} />
          </>
        )}
      </main>
    </div>
  );
}
