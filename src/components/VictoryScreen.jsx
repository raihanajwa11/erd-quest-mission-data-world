import React from 'react';
import { Trophy, RotateCcw, LogOut, Sparkles } from 'lucide-react';
import { TEAMS, MISSIONS } from '../data/gameData';

export default function VictoryScreen({
  teamStates,
  onRestart,
  onExit,
  onOpenLeaderboard,
  onBackToMissions,
}) {
  const ranked = [...TEAMS]
    .map((team) => {
      const st = teamStates[team.id] || { score: 0, completedMissions: [] };
      return {
        ...team,
        score: st.score,
        completedCount: st.completedMissions.length,
      };
    })
    .sort((a, b) => b.score - a.score || b.completedCount - a.completedCount);

  const champion = ranked[0];
  const second = ranked[1];
  const third = ranked[2];
  const totalClassPoints = ranked.reduce((s, t) => s + t.score, 0);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 6 }}>
      <section className="glass-card victory-dock">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 16px',
            borderRadius: 999,
            background: '#fef9c3',
            color: '#a16207',
            fontWeight: 800,
            fontSize: '0.88rem',
            marginBottom: 8,
          }}
        >
          <Sparkles size={16} /> SISTEM PANGKALAN DATA SEKOLAH BERJAYA DIPULIHKAN!
        </div>

        <h1 style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', color: '#1e293b', marginBottom: 4 }}>
          🏆 JUARA DETEKTIF DATA: <span style={{ color: champion.color }}>{champion.name}</span>
        </h1>
        <p style={{ fontWeight: 700, color: '#475569', fontSize: '0.98rem' }}>
          Tahniah kepada semua 5 kumpulan! Jumlah keseluruhan markah kelas: <strong>{totalClassPoints} markah</strong>.
        </p>

        {/* Top 3 Podium */}
        <div className="podium-grid">
          {/* 2nd Place */}
          <div className="podium-col">
            <div style={{ fontSize: '1.65rem', marginBottom: 4 }}>🥈 {second.emoji}</div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: second.dark }}>
              {second.name}
            </div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', fontWeight: 700, color: '#1e293b' }}>
              {second.score} markah
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>
              {second.completedCount}/{MISSIONS.length} Misi Selesai
            </div>
          </div>

          {/* 1st Place Champion */}
          <div className="podium-col first pulse-soft">
            <div style={{ fontSize: '2.1rem', marginBottom: 4 }}>👑 {champion.emoji}</div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: '1.22rem', color: '#854d0e' }}>
              {champion.name}
            </div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>
              {champion.score} markah
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#a16207' }}>
              Maskot: {champion.mascotName} • {champion.completedCount}/{MISSIONS.length} Misi
            </div>
          </div>

          {/* 3rd Place */}
          <div className="podium-col">
            <div style={{ fontSize: '1.65rem', marginBottom: 4 }}>🥉 {third.emoji}</div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: third.dark }}>
              {third.name}
            </div>
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.35rem', fontWeight: 700, color: '#1e293b' }}>
              {third.score} markah
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>
              {third.completedCount}/{MISSIONS.length} Misi Selesai
            </div>
          </div>
        </div>

        {/* 4th & 5th places compact strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
          }}
        >
          {ranked.slice(3).map((team, idx) => (
            <div
              key={team.id}
              style={{
                padding: '7px 14px',
                borderRadius: 14,
                background: '#f1f5f9',
                border: '2px solid #e2e8f0',
                fontSize: '0.86rem',
                fontWeight: 800,
                color: '#334155',
              }}
            >
              #{idx + 4} {team.emoji} {team.name}: <strong>{team.score} markah</strong> ({team.completedCount}/5 misi)
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button id="victory-leaderboard-btn" className="btn btn-primary" onClick={onOpenLeaderboard}>
            <Trophy size={18} /> PAPAR MARKAH
          </button>
          <button id="victory-missions-btn" className="btn btn-teal" onClick={onBackToMissions}>
            Kembali ke Senarai Misi
          </button>
          <button id="victory-restart-btn" className="btn btn-warning" onClick={onRestart}>
            <RotateCcw size={18} /> ULANG SEMULA
          </button>
          <button id="victory-exit-btn" className="btn btn-pink" onClick={onExit}>
            <LogOut size={18} /> KELUAR
          </button>
        </div>
      </section>
    </div>
  );
}
