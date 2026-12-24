import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Play,
  Users,
  Trophy,
  SlidersHorizontal,
  Music,
  Volume2,
  VolumeX,
  LogOut,
  CheckCircle2,
  ArrowRight,
  Clock,
  Pause,
  Compass,
  Sparkles,
  Download,
} from 'lucide-react';
import { TEAMS, MISSIONS, SCORING } from './data/gameData';
import { audioEngine } from './utils/audioEngine';
import World3D from './components/World3D';
import ConfettiCanvas from './components/ConfettiCanvas';
import TeacherPanel from './components/TeacherPanel';
import LeaderboardModal from './components/LeaderboardModal';
import VictoryScreen from './components/VictoryScreen';
import Mission1EntityHunter from './components/missions/Mission1EntityHunter';
import Mission2AttributeCollector from './components/missions/Mission2AttributeCollector';
import Mission3RelationshipBuilder from './components/missions/Mission3RelationshipBuilder';
import Mission4CardinalityChallenge from './components/missions/Mission4CardinalityChallenge';
import Mission5ErdMasterBuilder from './components/missions/Mission5ErdMasterBuilder';

const STORAGE_KEY = 'erd_quest_mission_data_world_v1';
const DEFAULT_TIME_SEC = 20 * 60; // 20-minute classroom activity

function createInitialTeamStates() {
  const map = {};
  TEAMS.forEach((t) => {
    map[t.id] = {
      score: 0,
      completedMissions: [],
    };
  });
  return map;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.teamStates) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [screen, setScreen] = useState('welcome'); // welcome | groups | missions | play | victory
  const [activeTeamId, setActiveTeamId] = useState(saved?.activeTeamId || 'alpha');
  const [activeMission, setActiveMission] = useState(saved?.activeMission || 1);
  const [teamStates, setTeamStates] = useState(saved?.teamStates || createInitialTeamStates);

  // Classroom session & audio controls
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeftSec, setTimeLeftSec] = useState(DEFAULT_TIME_SEC);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [showTeacherAnswer, setShowTeacherAnswer] = useState(false);

  // Visual effects & toast notifications
  const [confettiKey, setConfettiKey] = useState(0);
  const [effectTrigger, setEffectTrigger] = useState({ id: 0, type: null });
  const [scoreToast, setScoreToast] = useState(null);

  // 3D Mission stage sync states
  const [mission1Selected, setMission1Selected] = useState([]);
  const [mission2Sync, setMission2Sync] = useState({ count: 0, hasPk: false });
  const [mission3Solved, setMission3Solved] = useState(false);
  const [mission4Type, setMission4Type] = useState('mandatory-one');
  const [mission5Progress, setMission5Progress] = useState(0);

  // Persist progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ teamStates, activeTeamId, activeMission })
      );
    } catch {
      // ignore
    }
  }, [teamStates, activeTeamId, activeMission]);

  // 20-minute countdown timer while actively playing
  useEffect(() => {
    if (screen === 'welcome' || isPaused || timeLeftSec <= 0) return undefined;
    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, isPaused, timeLeftSec]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => audioEngine.stopMusic();
  }, []);

  // Keyboard shortcut 'G' for Teacher Panel
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'g' || e.key === 'G') {
        setTeacherOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeTeam = useMemo(
    () => TEAMS.find((t) => t.id === activeTeamId) || TEAMS[0],
    [activeTeamId]
  );

  const activeTeamState = teamStates[activeTeamId] || { score: 0, completedMissions: [] };

  // Compute current leader for Victory 3D showcase
  const rankedTeams = useMemo(() => {
    return [...TEAMS]
      .map((t) => ({
        ...t,
        score: teamStates[t.id]?.score || 0,
        completedCount: teamStates[t.id]?.completedMissions?.length || 0,
      }))
      .sort((a, b) => b.score - a.score || b.completedCount - a.completedCount);
  }, [teamStates]);

  const winnerTeamId = rankedTeams[0]?.id || 'alpha';

  // Total distinct missions repaired across the whole class (for the 3D Data Core Tower!)
  const classCompletedMissionsCount = useMemo(() => {
    const set = new Set();
    Object.values(teamStates).forEach((st) => {
      (st.completedMissions || []).forEach((mId) => set.add(mId));
    });
    return set.size;
  }, [teamStates]);

  const showToast = useCallback((message, tone = 'success') => {
    setScoreToast({ id: Date.now(), message, tone });
    window.setTimeout(() => {
      setScoreToast((prev) => (prev && Date.now() - prev.id >= 2700 ? null : prev));
    }, 2800);
  }, []);

  const triggerEffect = useCallback((type) => {
    setEffectTrigger((prev) => ({ id: prev.id + 1, type }));
    if (type === 'celebrate') {
      setConfettiKey((k) => k + 1);
    }
  }, []);

  const awardPoints = useCallback(
    (points, reason = '') => {
      if (!points) return;
      setTeamStates((prev) => {
        const curr = prev[activeTeamId] || { score: 0, completedMissions: [] };
        return {
          ...prev,
          [activeTeamId]: {
            ...curr,
            score: curr.score + points,
          },
        };
      });
      const tm = TEAMS.find((t) => t.id === activeTeamId);
      showToast(`+${points} Markah untuk ${tm?.name || ''}${reason ? ` — ${reason}` : ''}`, 'success');
    },
    [activeTeamId, showToast]
  );

  const completeMission = useCallback(
    (missionId, basePoints = 0, reason = '') => {
      const alreadyDone = (teamStates[activeTeamId]?.completedMissions || []).includes(missionId);
      const missionBonus = alreadyDone ? 0 : SCORING.MISSION_COMPLETE;
      const totalAdded = (alreadyDone ? 0 : basePoints) + missionBonus;

      if (!alreadyDone) {
        setTeamStates((prev) => {
          const curr = prev[activeTeamId] || { score: 0, completedMissions: [] };
          if (curr.completedMissions.includes(missionId)) return prev;
          return {
            ...prev,
            [activeTeamId]: {
              score: curr.score + basePoints + SCORING.MISSION_COMPLETE,
              completedMissions: [...curr.completedMissions, missionId],
            },
          };
        });
      }

      if (totalAdded > 0) {
        const tm = TEAMS.find((t) => t.id === activeTeamId);
        showToast(
          `+${totalAdded} Markah untuk ${tm?.name || ''}${reason ? ` — ${reason}` : ''} (+${SCORING.MISSION_COMPLETE} Bonus Misi!)`,
          'success'
        );
      }
      setConfettiKey((k) => k + 1);
    },
    [activeTeamId, teamStates, showToast]
  );

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      audioEngine.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      audioEngine.setSfxEnabled(next);
      return next;
    });
  }, []);

  const handleStartGame = () => {
    audioEngine.playClick();
    if (!musicEnabled) {
      setMusicEnabled(true);
      audioEngine.setMusicEnabled(true);
    }
    setScreen('groups');
  };

  const handleSelectTeam = (teamId) => {
    audioEngine.playClick();
    setActiveTeamId(teamId);
    setMission1Selected([]);
  };

  const handleNextTeam = () => {
    audioEngine.playClick();
    const idx = TEAMS.findIndex((t) => t.id === activeTeamId);
    const next = TEAMS[(idx + 1) % TEAMS.length];
    setActiveTeamId(next.id);
    setMission1Selected([]);
    showToast(`Giliran seterusnya: ${next.emoji} ${next.name}!`, 'info');
  };

  const handleOpenMission = (missionId) => {
    audioEngine.playClick();
    setActiveMission(missionId);
    setMission1Selected([]);
    setMission3Solved(false);
    setShowTeacherAnswer(false);
    setScreen('play');
  };

  const handleNextMission = () => {
    audioEngine.playClick();
    setShowTeacherAnswer(false);
    if (activeMission < 5) {
      setActiveMission((m) => m + 1);
      setMission1Selected([]);
      setMission3Solved(false);
    } else {
      audioEngine.playVictory();
      triggerEffect('celebrate');
      setScreen('victory');
    }
  };

  const handleToggleM1Object = useCallback((objId) => {
    audioEngine.playPick();
    setMission1Selected((prev) =>
      prev.includes(objId) ? prev.filter((id) => id !== objId) : [...prev, objId]
    );
  }, []);

  const handleSyncM2 = useCallback((count, hasPk) => {
    setMission2Sync({ count, hasPk });
  }, []);

  const handleResetAllScores = () => {
    audioEngine.playClick();
    setTeamStates(createInitialTeamStates());
    setMission1Selected([]);
    setTimeLeftSec(DEFAULT_TIME_SEC);
    setShowTeacherAnswer(false);
    showToast('Semua markah kumpulan telah diset semula.', 'info');
  };

  const handleExitToWelcome = () => {
    audioEngine.playClick();
    setShowTeacherAnswer(false);
    setScreen('welcome');
  };

  const handleOpenVictory = () => {
    audioEngine.playVictory();
    triggerEffect('celebrate');
    setTeacherOpen(false);
    setScreen('victory');
  };

  const mins = String(Math.floor(timeLeftSec / 60)).padStart(2, '0');
  const secs = String(timeLeftSec % 60).padStart(2, '0');
  const currentMissionMeta = MISSIONS.find((m) => m.id === activeMission) || MISSIONS[0];

  return (
    <div className="app-shell">
      {/* Persistent Live 3D Cartoon Pastel School World */}
      <World3D
        screen={screen}
        activeMission={activeMission}
        activeTeamId={activeTeamId}
        winnerTeamId={winnerTeamId}
        completedMissionsCount={classCompletedMissionsCount}
        mission1Selected={mission1Selected}
        onSelectMission1Object={handleToggleM1Object}
        mission2AttrCount={mission2Sync.count}
        mission2HasPk={mission2Sync.hasPk}
        mission3Solved={mission3Solved}
        mission4ChallengeType={mission4Type}
        mission5Progress={mission5Progress}
        effectTrigger={effectTrigger}
      />

      {/* Celebration 2D Confetti Layer */}
      <ConfettiCanvas burstKey={confettiKey} />

      {/* Main Interactive UI Overlay */}
      <div className="ui-layer">
        {/* Top Persistent HUD */}
        <header className="top-hud">
          <div className="hud-group">
            <div
              className="brand-pill"
              onClick={handleExitToWelcome}
              style={{ cursor: 'pointer' }}
              title="Kembali ke Skrin Utama"
            >
              <div className="brand-icon">DB</div>
              <div>
                <div className="brand-title">ERD QUEST</div>
                <div className="brand-sub">Sains Komputer T5 • 2.1.1</div>
              </div>
            </div>

            {screen !== 'welcome' && (
              <div
                className="active-team-chip"
                style={{ '--team-color': activeTeam.color }}
              >
                <div className="team-avatar-dot">{activeTeam.emoji}</div>
                <div className="team-chip-meta">
                  <span className="team-chip-name">{activeTeam.name}</span>
                  <span className="team-chip-score">
                    {activeTeamState.score} Markah • {activeTeamState.completedMissions.length}/5 Misi
                  </span>
                </div>
                <button
                  id="hud-next-team-btn"
                  className="btn btn-sm"
                  style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                  onClick={handleNextTeam}
                  title="Tukar ke giliran kumpulan seterusnya"
                >
                  Gilir →
                </button>
              </div>
            )}
          </div>

          <div className="hud-group">
            {screen !== 'welcome' && (
              <div className={`timer-chip ${isPaused ? 'paused' : ''}`} title="Pemasa Aktiviti 20 Minit">
                <Clock size={16} />
                <span>
                  {mins}:{secs}
                </span>
                {isPaused && <span style={{ fontSize: '0.74rem' }}>(JEDA)</span>}
              </div>
            )}

            {screen !== 'welcome' && (
              <button
                id="hud-groups-btn"
                className="btn btn-sm"
                onClick={() => {
                  audioEngine.playClick();
                  setScreen('groups');
                }}
              >
                <Users size={15} /> PILIH KUMPULAN
              </button>
            )}

            <button
              id="hud-leaderboard-btn"
              className="btn btn-sm btn-warning"
              onClick={() => {
                audioEngine.playClick();
                setLeaderboardOpen(true);
              }}
            >
              <Trophy size={15} /> PAPAR MARKAH
            </button>

            <button
              id="hud-music-btn"
              className={`btn btn-icon ${musicEnabled ? 'btn-success' : ''}`}
              onClick={handleToggleMusic}
              title={musicEnabled ? 'Tutup Muzik Latar' : 'Buka Muzik Latar'}
              aria-label="Muzik Latar"
            >
              <Music size={18} />
            </button>

            <button
              id="hud-sfx-btn"
              className={`btn btn-icon ${sfxEnabled ? 'btn-primary' : ''}`}
              onClick={handleToggleSfx}
              title={sfxEnabled ? 'Tutup Kesan Bunyi' : 'Buka Kesan Bunyi'}
              aria-label="Kesan Bunyi"
            >
              {sfxEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              id="hud-teacher-btn"
              className="btn btn-sm btn-lavender"
              onClick={() => {
                audioEngine.playClick();
                setTeacherOpen(true);
              }}
              title="Buka Panel Kawalan Guru (Tekan kekunci G)"
            >
              <SlidersHorizontal size={15} /> Panel Guru
            </button>

            {screen !== 'welcome' && (
              <button
                id="hud-exit-btn"
                className="btn btn-sm btn-pink"
                onClick={handleExitToWelcome}
              >
                <LogOut size={15} /> KELUAR
              </button>
            )}
          </div>
        </header>

        {/* Live Floating Score Toast */}
        {scoreToast && (
          <div
            style={{
              position: 'fixed',
              top: 76,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 65,
              padding: '10px 20px',
              borderRadius: 999,
              background: scoreToast.tone === 'success' ? '#22c55e' : '#0ea5e9',
              color: '#ffffff',
              fontFamily: 'Fredoka, sans-serif',
              fontWeight: 700,
              fontSize: '0.98rem',
              boxShadow: '0 10px 26px rgba(15, 23, 42, 0.22)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              animation: 'popIn 0.22s ease-out',
              pointerEvents: 'none',
            }}
          >
            <Sparkles size={18} /> {scoreToast.message}
          </div>
        )}

        {/* Main Active Screen Content */}
        <main className="screen-viewport">
          {/* 1. WELCOME SCREEN */}
          {screen === 'welcome' && (
            <div className="welcome-stage">
              <div />
              <section className="welcome-hero-card">
                <div className="subject-tag">
                  🎓 SAINS KOMPUTER TINGKATAN 5 • TOPIK 2.1.1 MELAKAR ERD
                </div>
                <h1 className="welcome-title">ERD QUEST – MISSION DATA WORLD</h1>
                <p className="welcome-subtitle">
                  Selamat datang, <strong>Detektif Data</strong>! Sistem pangkalan data sekolah telah rosak.
                  Bekerjasama dalam 5 kumpulan untuk menyempurnakan 5 misi interaktif dan melakar{' '}
                  <strong>Rajah Hubungan Entiti (ERD)</strong> yang lengkap!
                </p>

                <div className="welcome-info-strip">
                  <div className="info-mini">
                    <div className="info-mini-label">Mod Kelas</div>
                    <div className="info-mini-val">5 Kumpulan • 20 Murid</div>
                  </div>
                  <div className="info-mini">
                    <div className="info-mini-label">Cabaran Misi</div>
                    <div className="info-mini-val">5 Misi Interaktif 3D</div>
                  </div>
                  <div className="info-mini">
                    <div className="info-mini-label">Tempoh Aktiviti</div>
                    <div className="info-mini-val">20 Minit Kolaboratif</div>
                  </div>
                </div>

                <div className="welcome-actions">
                  <button
                    id="welcome-start-btn"
                    className="btn btn-lg btn-success pulse-soft"
                    onClick={handleStartGame}
                  >
                    <Play size={22} /> MULA PERMAINAN
                  </button>
                  <button
                    id="welcome-groups-btn"
                    className="btn btn-lg btn-primary"
                    onClick={() => {
                      audioEngine.playClick();
                      setScreen('groups');
                    }}
                  >
                    <Users size={20} /> PILIH KUMPULAN
                  </button>
                  <button
                    id="welcome-leaderboard-btn"
                    className="btn btn-lg btn-warning"
                    onClick={() => {
                      audioEngine.playClick();
                      setLeaderboardOpen(true);
                    }}
                  >
                    <Trophy size={20} /> PAPAR MARKAH
                  </button>
                  {typeof window !== 'undefined' &&
                    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
                    <a
                      id="welcome-download-btn"
                      href="/downloads/ERD_Quest_Mission_Data_World.html"
                      download="ERD_Quest_Mission_Data_World.html"
                      className="btn btn-lg btn-teal"
                      style={{ textDecoration: 'none' }}
                      onClick={() => audioEngine.playClick()}
                    >
                      <Download size={20} /> MUAT TURUN (.HTML)
                    </a>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* 2. GROUP SELECTION SCREEN */}
          {screen === 'groups' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <section className="glass-card section-header-bar">
                <div>
                  <h1 className="section-heading">👥 Pilih Kumpulan Detektif Data</h1>
                  <p className="section-desc">
                    Setiap kumpulan terdiri daripada 4 orang murid. Bincang jawapan bersama sebelum menghantar!
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    id="groups-proceed-btn"
                    className="btn btn-success"
                    onClick={() => {
                      audioEngine.playClick();
                      setScreen('missions');
                    }}
                  >
                    <Compass size={18} /> Terus ke Senarai Misi ({activeTeam.name}) →
                  </button>
                </div>
              </section>

              <div className="teams-grid">
                {TEAMS.map((team) => {
                  const st = teamStates[team.id] || { score: 0, completedMissions: [] };
                  const isSel = team.id === activeTeamId;
                  const pct = Math.round((st.completedMissions.length / MISSIONS.length) * 100);
                  return (
                    <div
                      key={team.id}
                      id={`team-card-${team.id}`}
                      className={`team-card ${isSel ? 'selected' : ''}`}
                      style={{
                        '--team-color': team.color,
                        '--team-soft': team.soft,
                        '--team-dark': team.dark,
                      }}
                      onClick={() => handleSelectTeam(team.id)}
                    >
                      <div className="team-card-badge">{team.emoji}</div>
                      <h3 className="team-card-title">{team.name}</h3>
                      <div className="team-card-mascot">
                        {team.mascotName} • {team.membersCount} Murid
                      </div>
                      <div className="team-card-score">{st.score} Markah</div>

                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>

                      <div className="mission-dots">
                        {MISSIONS.map((m) => {
                          const done = st.completedMissions.includes(m.id);
                          return (
                            <span key={m.id} className={`mission-dot ${done ? 'done' : ''}`}>
                              {done ? '✓' : m.id}
                            </span>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${isSel ? 'btn-success' : 'btn-primary'}`}
                        style={{ width: '100%' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTeam(team.id);
                          setScreen('missions');
                        }}
                      >
                        {isSel ? '✓ Main Sekarang' : 'PILIH KUMPULAN'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. MISSION SELECTION SCREEN */}
          {screen === 'missions' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <section className="glass-card section-header-bar">
                <div>
                  <h1 className="section-heading">
                    🗺️ Peta Misi Data World — <span style={{ color: activeTeam.color }}>{activeTeam.name}</span>
                  </h1>
                  <p className="section-desc">
                    Teras Data Sekolah dibaik pulih: <strong>{classCompletedMissionsCount}/5 bahagian</strong>. Pilih misi untuk mula bermain!
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    id="missions-switch-team-btn"
                    className="btn"
                    onClick={() => {
                      audioEngine.playClick();
                      setScreen('groups');
                    }}
                  >
                    <Users size={16} /> PILIH KUMPULAN
                  </button>
                  <button
                    id="missions-victory-btn"
                    className="btn btn-warning"
                    onClick={handleOpenVictory}
                  >
                    <Trophy size={16} /> Pengumuman Pemenang
                  </button>
                </div>
              </section>

              <div className="missions-grid">
                {MISSIONS.map((m) => {
                  const isDone = activeTeamState.completedMissions.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      id={`mission-card-${m.id}`}
                      className={`mission-card ${isDone ? 'completed' : ''}`}
                      onClick={() => handleOpenMission(m.id)}
                    >
                      <div>
                        <span className="mission-num-badge" style={{ background: m.color }}>
                          {m.icon} {m.code}
                        </span>
                        <h3>{m.title}</h3>
                        <p>{m.objective}</p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className={`mission-status-pill ${isDone ? 'done' : ''}`}>
                          {isDone ? (
                            <>
                              <CheckCircle2 size={15} /> Selesai ({activeTeam.name})
                            </>
                          ) : (
                            'Belum Selesai • +20 Bonus'
                          )}
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${isDone ? 'btn-teal' : 'btn-primary'}`}
                          style={{ width: '100%' }}
                        >
                          {isDone ? 'Main Semula' : 'Mula Misi'} <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. INTERACTIVE 3D GAMEPLAY SCREEN */}
          {screen === 'play' && (
            <div className="gameplay-layout">
              {/* Top Mission Info Strip */}
              <section className="glass-card mission-banner">
                <div className="mission-banner-left">
                  <div
                    className="mission-badge-circle"
                    style={{ background: currentMissionMeta.color }}
                  >
                    {currentMissionMeta.icon}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h1 style={{ fontSize: '1.15rem', color: '#1e293b' }}>
                        {currentMissionMeta.code}: {currentMissionMeta.title}
                      </h1>
                      <span
                        style={{
                          padding: '2px 10px',
                          borderRadius: 999,
                          background: activeTeam.soft,
                          color: activeTeam.dark,
                          fontWeight: 800,
                          fontSize: '0.78rem',
                        }}
                      >
                        Giliran: {activeTeam.emoji} {activeTeam.name}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569' }}>
                      {currentMissionMeta.objective}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    id="play-back-missions-btn"
                    className="btn btn-sm"
                    onClick={() => {
                      audioEngine.playClick();
                      setScreen('missions');
                    }}
                  >
                    🗺️ Peta Misi
                  </button>
                  <button
                    id="play-next-team-btn"
                    className="btn btn-sm btn-teal"
                    onClick={handleNextTeam}
                  >
                    Tukar Kumpulan →
                  </button>
                </div>
              </section>

              {/* Active Mission Interactive Panel */}
              {activeMission === 1 && (
                <Mission1EntityHunter
                  key={`m1-${activeTeamId}`}
                  selectedIds={mission1Selected}
                  onToggleSelect={handleToggleM1Object}
                  onClearSelection={() => setMission1Selected([])}
                  onAwardPoints={awardPoints}
                  onCompleteMission={completeMission}
                  onTriggerEffect={triggerEffect}
                  onNextMission={handleNextMission}
                  isMissionDone={activeTeamState.completedMissions.includes(1)}
                  activeTeam={activeTeam}
                />
              )}

              {activeMission === 2 && (
                <Mission2AttributeCollector
                  key={`m2-${activeTeamId}`}
                  onSync3D={handleSyncM2}
                  onAwardPoints={awardPoints}
                  onCompleteMission={completeMission}
                  onTriggerEffect={triggerEffect}
                  onNextMission={handleNextMission}
                  isMissionDone={activeTeamState.completedMissions.includes(2)}
                  activeTeam={activeTeam}
                />
              )}

              {activeMission === 3 && (
                <Mission3RelationshipBuilder
                  key={`m3-${activeTeamId}`}
                  onSync3D={setMission3Solved}
                  onAwardPoints={awardPoints}
                  onCompleteMission={completeMission}
                  onTriggerEffect={triggerEffect}
                  onNextMission={handleNextMission}
                  isMissionDone={activeTeamState.completedMissions.includes(3)}
                  activeTeam={activeTeam}
                />
              )}

              {activeMission === 4 && (
                <Mission4CardinalityChallenge
                  key={`m4-${activeTeamId}`}
                  onSync3D={setMission4Type}
                  onAwardPoints={awardPoints}
                  onCompleteMission={completeMission}
                  onTriggerEffect={triggerEffect}
                  onNextMission={handleNextMission}
                  isMissionDone={activeTeamState.completedMissions.includes(4)}
                  activeTeam={activeTeam}
                />
              )}

              {activeMission === 5 && (
                <Mission5ErdMasterBuilder
                  key={`m5-${activeTeamId}`}
                  onSync3D={setMission5Progress}
                  onAwardPoints={awardPoints}
                  onCompleteMission={completeMission}
                  onTriggerEffect={triggerEffect}
                  onFinishGame={handleOpenVictory}
                  isMissionDone={activeTeamState.completedMissions.includes(5)}
                  activeTeam={activeTeam}
                />
              )}
            </div>
          )}

          {/* 5. FINAL RESULTS & WINNER ANNOUNCEMENT SCREEN */}
          {screen === 'victory' && (
            <VictoryScreen
              teamStates={teamStates}
              onRestart={() => {
                handleResetAllScores();
                setScreen('groups');
              }}
              onExit={handleExitToWelcome}
              onOpenLeaderboard={() => setLeaderboardOpen(true)}
              onBackToMissions={() => setScreen('missions')}
            />
          )}
        </main>
      </div>

      {/* Pause Overlay (controlled via Teacher Panel) */}
      {isPaused && !teacherOpen && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 460, textAlign: 'center' }}>
            <div style={{ fontSize: '2.6rem', marginBottom: 8 }}>⏸️</div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: 8 }}>Permainan Dijeda</h2>
            <p style={{ fontWeight: 700, color: '#475569', marginBottom: 18 }}>
              Masa aktiviti dihentikan sementara untuk perbincangan kelas bersama guru.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button
                id="pause-resume-btn"
                className="btn btn-success"
                onClick={() => {
                  audioEngine.playClick();
                  setIsPaused(false);
                }}
              >
                <Play size={18} /> Sambung Permainan
              </button>
              <button
                className="btn btn-lavender"
                onClick={() => setTeacherOpen(true)}
              >
                <SlidersHorizontal size={16} /> Panel Guru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Leaderboard Modal */}
      <LeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        teamStates={teamStates}
        activeTeamId={activeTeamId}
        onSelectTeam={handleSelectTeam}
        onOpenVictory={handleOpenVictory}
      />

      {/* Teacher Control Panel Drawer */}
      <TeacherPanel
        isOpen={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        isPaused={isPaused}
        onTogglePause={() => {
          audioEngine.playClick();
          setIsPaused((p) => !p);
        }}
        timeLeftSec={timeLeftSec}
        onResetTimer={() => {
          audioEngine.playClick();
          setTimeLeftSec(DEFAULT_TIME_SEC);
        }}
        activeTeamId={activeTeamId}
        onSelectTeam={handleSelectTeam}
        onNextTeam={handleNextTeam}
        onAwardExplanationBonus={() => {
          audioEngine.playBonus();
          triggerEffect('correct');
          awardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Penerangan Guru');
        }}
        activeMission={activeMission}
        onJumpMission={(mId) => {
          setTeacherOpen(false);
          handleOpenMission(mId);
        }}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
        onOpenVictory={handleOpenVictory}
        showTeacherAnswer={showTeacherAnswer}
        onToggleTeacherAnswer={() => setShowTeacherAnswer((v) => !v)}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        onResetAllScores={handleResetAllScores}
        teamStates={teamStates}
      />
    </div>
  );
}
