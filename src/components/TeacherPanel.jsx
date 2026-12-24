import React, { useState } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Eye,
  EyeOff,
  Music,
  Volume2,
  VolumeX,
  Users,
  Sparkles,
  Compass,
  Clock,
  Award,
  Download,
  FolderArchive,
} from 'lucide-react';
import { TEAMS, MISSIONS, SCORING } from '../data/gameData';
import { CompleteSolutionErdSvg } from './ErdSymbols';

export default function TeacherPanel({
  isOpen,
  onClose,
  isPaused,
  onTogglePause,
  timeLeftSec,
  onResetTimer,
  activeTeamId,
  onSelectTeam,
  onNextTeam,
  onAwardExplanationBonus,
  activeMission,
  onJumpMission,
  onOpenLeaderboard,
  onOpenVictory,
  showTeacherAnswer,
  onToggleTeacherAnswer,
  musicEnabled,
  onToggleMusic,
  sfxEnabled,
  onToggleSfx,
  onResetAllScores,
  teamStates,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const currentMissionInfo = MISSIONS.find((m) => m.id === activeMission) || MISSIONS[0];
  const mins = String(Math.floor(timeLeftSec / 60)).padStart(2, '0');
  const secs = String(timeLeftSec % 60).padStart(2, '0');
  const activeTeam = TEAMS.find((t) => t.id === activeTeamId) || TEAMS[0];

  return (
    <div className="teacher-drawer-backdrop" onClick={onClose} role="dialog" aria-label="Panel Kawalan Guru">
      <aside className="teacher-drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', color: '#1e293b' }}>Panel Kawalan Guru</h2>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>
              Kawalan sesi aktiviti berkumpulan 20 minit
            </p>
          </div>
          <button
            id="teacher-close-btn"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Tutup Panel Guru"
          >
            <X size={20} />
          </button>
        </div>

        {/* 1. Masa & Status Permainan */}
        <div className="teacher-section">
          <div className="teacher-section-title">
            <Clock size={17} color="#0ea5e9" /> Masa & Kawalan Permainan
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.45rem', fontWeight: 700, color: '#0369a1' }}>
              {mins}:{secs}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                id="teacher-pause-btn"
                className={`btn btn-sm ${isPaused ? 'btn-success' : 'btn-warning'}`}
                onClick={onTogglePause}
              >
                {isPaused ? <Play size={15} /> : <Pause size={15} />}
                {isPaused ? 'Sambung' : 'Jeda'}
              </button>
              <button
                id="teacher-reset-timer-btn"
                className="btn btn-sm"
                onClick={onResetTimer}
                title="Set semula pemasa 20 minit"
              >
                <RotateCcw size={14} /> 20m
              </button>
            </div>
          </div>
        </div>

        {/* 2. Pilih Kumpulan Aktif & Bonus Penerangan */}
        <div className="teacher-section">
          <div className="teacher-section-title">
            <Users size={17} color="#f43f5e" /> Kumpulan Aktif (Giliran)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
            {TEAMS.map((team) => {
              const score = teamStates[team.id]?.score || 0;
              const isAct = team.id === activeTeamId;
              return (
                <button
                  key={team.id}
                  id={`teacher-team-${team.id}`}
                  className="btn btn-sm"
                  onClick={() => onSelectTeam(team.id)}
                  style={{
                    justifyContent: 'space-between',
                    background: isAct ? team.color : '#ffffff',
                    color: isAct ? '#ffffff' : '#1e293b',
                    boxShadow: isAct ? `0 3px 0 ${team.dark}` : '0 3px 0 #cbd5e1',
                    padding: '8px 10px',
                  }}
                >
                  <span>
                    {team.emoji} {team.name.replace('TEAM ', '')}
                  </span>
                  <strong>{score}</strong>
                </button>
              );
            })}
            <button
              id="teacher-next-team-btn"
              className="btn btn-sm btn-teal"
              onClick={onNextTeam}
              style={{ padding: '8px 10px' }}
            >
              Gilir Seterusnya →
            </button>
          </div>

          <button
            id="teacher-bonus-btn"
            className="btn btn-sm btn-warning"
            onClick={onAwardExplanationBonus}
            style={{ width: '100%' }}
          >
            <Sparkles size={16} /> +{SCORING.EXPLANATION_BONUS} Bonus Penerangan ({activeTeam.name})
          </button>
        </div>

        {/* 3. Navigasi Misi */}
        <div className="teacher-section">
          <div className="teacher-section-title">
            <Compass size={17} color="#8b5cf6" /> Lompat ke Misi
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7 }}>
            {MISSIONS.map((m) => (
              <button
                key={m.id}
                id={`teacher-mission-${m.id}`}
                className={`btn btn-sm ${activeMission === m.id ? 'btn-lavender' : ''}`}
                onClick={() => onJumpMission(m.id)}
              >
                {m.icon} Misi {m.id}
              </button>
            ))}
            <button
              id="teacher-victory-btn"
              className="btn btn-sm btn-warning"
              onClick={onOpenVictory}
            >
              <Award size={15} /> Pemenang
            </button>
          </div>
        </div>

        {/* 4. Skema Jawapan Guru */}
        <div className="teacher-section">
          <div className="teacher-section-title">
            {showTeacherAnswer ? <Eye size={17} color="#eab308" /> : <EyeOff size={17} color="#64748b" />}
            Jawapan Betul ({currentMissionInfo.code})
          </div>
          <button
            id="teacher-toggle-answer-btn"
            className={`btn btn-sm ${showTeacherAnswer ? 'btn-pink' : 'btn-primary'}`}
            onClick={onToggleTeacherAnswer}
          >
            {showTeacherAnswer ? 'Sembunyikan Jawapan' : 'Tunjuk Jawapan Betul'}
          </button>
          {showTeacherAnswer && (
            <div className="teacher-answer-box">
              <div style={{ marginBottom: 6 }}>
                <strong>{currentMissionInfo.title}:</strong> {currentMissionInfo.teacherAnswer}
              </div>
              {activeMission === 5 && (
                <div style={{ background: '#fff', borderRadius: 12, padding: 6, marginTop: 8 }}>
                  <CompleteSolutionErdSvg />
                </div>
              )}
            </div>
          )}
        </div>

        {/* 5. Audio & Papan Markah */}
        <div className="teacher-section">
          <div className="teacher-section-title">
            <Music size={17} color="#10b981" /> Audio & Papan Markah
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              id="teacher-music-btn"
              className={`btn btn-sm ${musicEnabled ? 'btn-success' : ''}`}
              onClick={onToggleMusic}
            >
              <Music size={15} /> Muzik: {musicEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              id="teacher-sfx-btn"
              className={`btn btn-sm ${sfxEnabled ? 'btn-primary' : ''}`}
              onClick={onToggleSfx}
            >
              {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              SFX: {sfxEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <button
            id="teacher-leaderboard-btn"
            className="btn btn-sm btn-primary"
            onClick={() => {
              onClose();
              onOpenLeaderboard();
            }}
          >
            <Trophy size={16} /> PAPAR MARKAH
          </button>
        </div>

        {/* 5b. Muat Turun Permainan untuk Komputer Riba Kelas */}
        {typeof window !== 'undefined' &&
          (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
          <div className="teacher-section" style={{ borderColor: '#bae6fd', background: '#f0f9ff' }}>
            <div className="teacher-section-title">
              <Download size={17} color="#0284c7" /> Muat Turun ke Komputer Riba
            </div>
            <a
              id="teacher-download-html-btn"
              href="/downloads/ERD_Quest_Mission_Data_World.html"
              download="ERD_Quest_Mission_Data_World.html"
              className="btn btn-sm btn-teal"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> Fail Tunggal Offline (.html) — Terus Klik!
            </a>
            <a
              id="teacher-download-zip-btn"
              href="/downloads/erd-quest-source.zip"
              download="erd-quest-source.zip"
              className="btn btn-sm btn-primary"
              style={{ textDecoration: 'none' }}
            >
              <FolderArchive size={15} /> Kod Sumber Penuh React (.zip)
            </a>
          </div>
        )}

        {/* 6. Set Semula Markah */}
        <div className="teacher-section" style={{ borderColor: '#fecdd3', background: '#fff1f2' }}>
          {!confirmReset ? (
            <button
              id="teacher-reset-scores-btn"
              className="btn btn-sm btn-pink"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} /> Set Semula Semua Markah Kumpulan
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p style={{ fontSize: '0.84rem', fontWeight: 800, color: '#be123c' }}>
                Pasti mahu set semula markah dan status misi bagi semua 5 kumpulan?
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  id="teacher-confirm-reset-btn"
                  className="btn btn-sm btn-pink"
                  onClick={() => {
                    onResetAllScores();
                    setConfirmReset(false);
                  }}
                >
                  Ya, Set Semula
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
