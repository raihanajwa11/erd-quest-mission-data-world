import React from 'react';
import { Trophy, X, Award, CheckCircle2 } from 'lucide-react';
import { TEAMS, MISSIONS } from '../data/gameData';

export default function LeaderboardModal({
  isOpen,
  onClose,
  teamStates,
  activeTeamId,
  onSelectTeam,
  onOpenVictory,
}) {
  if (!isOpen) return null;

  const ranked = [...TEAMS]
    .map((team) => {
      const st = teamStates[team.id] || { score: 0, completedMissions: [] };
      return {
        ...team,
        score: st.score,
        completedMissions: st.completedMissions,
        progressPct: Math.round((st.completedMissions.length / MISSIONS.length) * 100),
      };
    })
    .sort((a, b) => b.score - a.score || b.completedMissions.length - a.completedMissions.length);

  const totalClassScore = ranked.reduce((sum, t) => sum + t.score, 0);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-label="Papan Markah Langsung">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 18,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #fde047, #f59e0b)',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                boxShadow: '0 4px 0 #b45309',
              }}
            >
              <Trophy size={26} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.55rem', color: '#1e293b' }}>Papan Markah Langsung</h2>
              <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#64748b' }}>
                Jumlah Keseluruhan Kelas: <strong style={{ color: '#0369a1' }}>{totalClassScore} markah</strong> • 5 Kumpulan (20 Murid)
              </p>
            </div>
          </div>

          <button id="leaderboard-close-btn" className="btn btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={20} />
          </button>
        </div>

        {/* Ranked Teams List */}
        <div>
          {ranked.map((team, index) => {
            const rank = index + 1;
            const isCurrent = team.id === activeTeamId;
            return (
              <div
                key={team.id}
                className={`leaderboard-row ${rank <= 3 ? `rank-${rank}` : ''}`}
                style={{
                  borderColor: isCurrent ? team.color : undefined,
                }}
              >
                <div className="rank-medal">
                  {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: team.soft,
                      border: `2.5px solid ${team.color}`,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '1.45rem',
                    }}
                  >
                    {team.emoji}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.08rem', color: '#1e293b' }}>
                        {team.name}
                      </strong>
                      {isCurrent && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            background: team.color,
                            color: '#fff',
                            padding: '2px 8px',
                            borderRadius: 999,
                          }}
                        >
                          AKTIF
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>
                      Maskot: {team.mascotName} • {team.completedMissions.length}/{MISSIONS.length} Misi Selesai
                    </div>
                  </div>
                </div>

                <div className="leaderboard-progress-col">
                  <div className="progress-track" style={{ marginBottom: 6 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${team.progressPct}%`, background: team.color }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {MISSIONS.map((m) => {
                      const done = team.completedMissions.includes(m.id);
                      return (
                        <span
                          key={m.id}
                          className={`mission-dot ${done ? 'done' : ''}`}
                          title={`${m.code}: ${m.title}`}
                        >
                          {done ? <CheckCircle2 size={13} /> : m.id}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontFamily: 'Fredoka, sans-serif',
                      fontSize: '1.45rem',
                      fontWeight: 700,
                      color: team.dark,
                      lineHeight: 1,
                    }}
                  >
                    {team.score}
                  </div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#64748b' }}>MARKAH</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Scoring Legend + Actions */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: '2px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#475569' }}>
            Skim Markah: Jawapan Betul <strong>+10</strong> • Bonus Penerangan <strong>+5</strong> • Lengkap Misi <strong>+20</strong> • Salah <strong>0</strong>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              id="leaderboard-victory-btn"
              className="btn btn-sm btn-warning"
              onClick={() => {
                onClose();
                onOpenVictory();
              }}
            >
              <Award size={16} /> Pengumuman Pemenang
            </button>
            <button
              id="leaderboard-done-btn"
              className="btn btn-sm btn-primary"
              onClick={onClose}
            >
              Teruskan Permainan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
