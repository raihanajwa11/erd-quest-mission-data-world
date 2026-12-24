import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, Sparkles, Info } from 'lucide-react';
import { MISSION_1_OBJECTS, SCORING } from '../../data/gameData';
import { audioEngine } from '../../utils/audioEngine';

export default function Mission1EntityHunter({
  selectedIds,
  onToggleSelect,
  onClearSelection,
  onAwardPoints,
  onCompleteMission,
  onTriggerEffect,
  onNextMission,
  isMissionDone,
  activeTeam,
}) {
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [explanationBonusClaimed, setExplanationBonusClaimed] = useState(false);

  const handleSubmit = () => {
    if (selectedIds.length === 0) {
      audioEngine.playWrong();
      setFeedback({
        type: 'info',
        title: 'Pilih sekurang-kurangnya satu objek dahulu!',
        desc: 'Klik objek 3D di atas atau kad di bawah untuk memilih objek yang mewakili Entiti dalam pangkalan data sekolah.',
      });
      return;
    }

    const correctEntities = MISSION_1_OBJECTS.filter((o) => o.isEntity).map((o) => o.id);
    const chosenCorrect = selectedIds.filter((id) => correctEntities.includes(id));
    const chosenWrong = selectedIds.filter((id) => !correctEntities.includes(id));
    const missed = correctEntities.filter((id) => !selectedIds.includes(id));

    setSubmitted(true);

    if (chosenWrong.length === 0 && missed.length === 0) {
      // Perfect answer!
      audioEngine.playMissionComplete();
      onTriggerEffect('celebrate');
      const pts = SCORING.CORRECT_ANSWER * 2; // 20 pts for perfect entity hunt
      const totalAdded = isMissionDone ? 0 : pts + SCORING.MISSION_COMPLETE;
      if (!isMissionDone) {
        onCompleteMission(1, pts, 'Misi 1: Semua 5 Entiti tepat!');
      }
      setFeedback({
        type: 'success',
        title: `TAHNIAH ${activeTeam.name}! Semua 5 Entiti Tepat! (+${totalAdded} Markah)`,
        desc: 'Entiti ialah objek atau konsep unik (orang, tempat, benda/konsep atau peristiwa) yang dikenal pasti dan disimpan sebagai data: Murid, Guru, Bilik Darjah, Mata Pelajaran, dan Pendaftaran Murid. Beg Sekolah bukan entiti sistem sekolah.',
      });
    } else {
      audioEngine.playWrong();
      onTriggerEffect('wrong');
      const partialPts = chosenWrong.length === 0 && chosenCorrect.length > 0 ? SCORING.CORRECT_ANSWER : 0;
      if (partialPts > 0 && !isMissionDone) {
        onAwardPoints(partialPts, 'Misi 1: Sebahagian entiti dikenal pasti');
      }

      const reasons = [];
      if (chosenWrong.includes('beg_sekolah')) {
        reasons.push(
          'Beg Sekolah BUKAN entiti pangkalan data sekolah kerana ia objek peribadi murid dan tidak disimpan sebagai jadual data sistem.'
        );
      }
      if (missed.length > 0) {
        const missedNames = MISSION_1_OBJECTS.filter((o) => missed.includes(o.id))
          .map((o) => o.name)
          .join(', ');
        reasons.push(`Masih ada entiti yang tertinggal: ${missedNames}. Ingat, peristiwa seperti Pendaftaran Murid juga ialah entiti!`);
      }

      setFeedback({
        type: 'error',
        title: 'Hampir tepat! Mari bincang semula dalam kumpulan.',
        desc: reasons.join(' '),
      });
    }
  };

  const handleRetry = () => {
    audioEngine.playClick();
    setSubmitted(false);
    setFeedback(null);
    onClearSelection();
  };

  const handleClaimExplanation = () => {
    if (explanationBonusClaimed) return;
    setExplanationBonusClaimed(true);
    audioEngine.playBonus();
    onTriggerEffect('correct');
    onAwardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Penerangan Misi 1');
  };

  return (
    <div className="glass-card mission-panel-dock compact-dock">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '1.22rem', color: '#1e293b' }}>
            🔍 Klik semua objek 3D yang mewakili ENTITI dalam pangkalan data sekolah
          </h2>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#475569', marginTop: 2 }}>
            <Info size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            <strong>Entiti</strong> ialah objek atau konsep unik (orang, tempat, benda atau peristiwa) yang dikenal pasti dan disimpan sebagai data.
          </p>
        </div>
        <span
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            background: '#e0f2fe',
            color: '#0369a1',
            fontWeight: 800,
            fontSize: '0.84rem',
          }}
        >
          Dipilih: {selectedIds.length} / 6 objek
        </span>
      </div>

      {/* Synchronized Interactive Object Cards (mirrors 3D raycasted scene!) */}
      <div className="m1-grid">
        {MISSION_1_OBJECTS.map((obj) => {
          const isSelected = selectedIds.includes(obj.id);
          let stateClass = isSelected ? 'selected' : '';
          if (submitted && isSelected) {
            stateClass = obj.isEntity ? 'result-correct' : 'result-wrong';
          }
          return (
            <button
              key={obj.id}
              id={`m1-obj-${obj.id}`}
              className={`m1-item-btn ${stateClass}`}
              onClick={() => {
                if (submitted) setSubmitted(false);
                onToggleSelect(obj.id);
              }}
            >
              <span className="m1-emoji">{obj.emoji}</span>
              <span className="m1-label">{obj.name}</span>
              <span className="m1-hint">{isSelected ? '✓ Dipilih' : obj.category}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className={`feedback-box ${feedback.type}`}>
          <div className="feedback-text">
            <div className="feedback-title">{feedback.title}</div>
            <div className="feedback-desc">{feedback.desc}</div>
          </div>
          {feedback.type === 'success' && !explanationBonusClaimed && (
            <button
              id="m1-bonus-btn"
              className="btn btn-sm btn-warning"
              onClick={handleClaimExplanation}
            >
              <Sparkles size={15} /> +{SCORING.EXPLANATION_BONUS} Bonus Penerangan Lisan
            </button>
          )}
        </div>
      )}

      <div className="mission-actions-row">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="m1-submit-btn" className="btn btn-success" onClick={handleSubmit}>
            <CheckCircle2 size={18} /> HANTAR JAWAPAN
          </button>
          <button id="m1-retry-btn" className="btn" onClick={handleRetry}>
            <RotateCcw size={16} /> ULANG SEMULA
          </button>
        </div>

        <button id="m1-next-btn" className="btn btn-primary" onClick={onNextMission}>
          MISI SETERUSNYA <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
