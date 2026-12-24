import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, Sparkles } from 'lucide-react';
import { MISSION_3_DATA, SCORING } from '../../data/gameData';
import { audioEngine } from '../../utils/audioEngine';

export default function Mission3RelationshipBuilder({
  onSync3D,
  onAwardPoints,
  onCompleteMission,
  onTriggerEffect,
  onNextMission,
  isMissionDone,
  activeTeam,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [bonusSelected, setBonusSelected] = useState(null);
  const [bonusDone, setBonusDone] = useState(false);

  useEffect(() => {
    onSync3D(solved);
  }, [solved, onSync3D]);

  const activeOption = MISSION_3_DATA.options.find((o) => o.id === selectedId);

  const handleSubmit = () => {
    if (!selectedId) {
      audioEngine.playWrong();
      setFeedback({
        type: 'info',
        title: 'Sila pilih satu kata kerja perhubungan dahulu!',
        desc: 'Bincang dalam kumpulan: apakah kata kerja yang menghubungkan entiti MURID dan KELAS?',
      });
      return;
    }

    setSubmitted(true);
    if (activeOption.isCorrect) {
      setSolved(true);
      audioEngine.playMissionComplete();
      onTriggerEffect('celebrate');
      const totalAdded = isMissionDone ? 0 : SCORING.CORRECT_ANSWER + SCORING.MISSION_COMPLETE;
      if (!isMissionDone) {
        onCompleteMission(3, SCORING.CORRECT_ANSWER, 'Misi 3: Perhubungan tepat!');
      }
      setFeedback({
        type: 'success',
        title: `SYABAS ${activeTeam.name}! Perhubungan "Ditempatkan dalam" Tepat! (+${totalAdded} Markah)`,
        desc: activeOption.explanation,
      });
    } else {
      audioEngine.playWrong();
      onTriggerEffect('wrong');
      setFeedback({
        type: 'error',
        title: `Pilihan "${activeOption.label}" belum tepat.`,
        desc: activeOption.explanation,
      });
    }
  };

  const handleAnswerBonus = (opt) => {
    if (bonusDone) return;
    setBonusSelected(opt.id);
    setBonusDone(true);
    if (opt.isCorrect) {
      audioEngine.playBonus();
      onTriggerEffect('correct');
      onAwardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Penerangan Misi 3');
    } else {
      audioEngine.playWrong();
    }
  };

  const handleRetry = () => {
    audioEngine.playClick();
    setSelectedId(null);
    setSubmitted(false);
    setSolved(false);
    setFeedback(null);
  };

  return (
    <div className="glass-card mission-panel-dock">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: '#1e293b' }}>
            💎 Pilih Perhubungan (Kata Kerja) yang tepat antara MURID dan KELAS
          </h2>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#475569' }}>
            {MISSION_3_DATA.prompt}
          </p>
        </div>
      </div>

      {/* Visual ERD Diamond Connector Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          margin: '14px 0',
          padding: '12px 16px',
          borderRadius: 20,
          background: '#f8fafc',
          border: '2px solid #e2e8f0',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            padding: '12px 26px',
            borderRadius: 12,
            background: '#ffe4e6',
            border: '3px solid #fb7185',
            fontFamily: 'Fredoka, sans-serif',
            fontWeight: 700,
            fontSize: '1.15rem',
            color: '#881337',
          }}
        >
          MURID
        </div>

        <div style={{ width: 42, height: 4, background: '#ef4444', borderRadius: 4 }} />

        <div
          style={{
            minWidth: 185,
            padding: '12px 20px',
            borderRadius: 18,
            background: solved ? '#bbf7d0' : '#bae6fd',
            border: `3px solid ${solved ? '#16a34a' : '#0284c7'}`,
            fontFamily: 'Fredoka, sans-serif',
            fontWeight: 700,
            fontSize: '1.02rem',
            color: solved ? '#14532d' : '#0c4a6e',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(14, 165, 233, 0.18)',
          }}
        >
          ◆ {activeOption ? activeOption.label : 'Pilih Kata Kerja...'}
        </div>

        <div style={{ width: 42, height: 4, background: '#ef4444', borderRadius: 4 }} />

        <div
          style={{
            padding: '12px 26px',
            borderRadius: 12,
            background: '#ffe4e6',
            border: '3px solid #fb7185',
            fontFamily: 'Fredoka, sans-serif',
            fontWeight: 700,
            fontSize: '1.15rem',
            color: '#881337',
          }}
        >
          KELAS
        </div>
      </div>

      {/* 4 Relationship Options */}
      <div className="choice-grid-4">
        {MISSION_3_DATA.options.map((opt) => {
          const isSel = selectedId === opt.id;
          let cls = isSel ? 'selected' : '';
          if (submitted && isSel) {
            cls = opt.isCorrect ? 'correct' : 'wrong';
          }
          return (
            <button
              key={opt.id}
              id={`m3-opt-${opt.id}`}
              className={`choice-card ${cls}`}
              onClick={() => {
                audioEngine.playClick();
                setSubmitted(false);
                setSelectedId(opt.id);
              }}
            >
              <span style={{ fontSize: '1.45rem' }}>💎</span>
              <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1.04rem', fontWeight: 700 }}>
                {opt.label}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b' }}>Kata Kerja ERD</span>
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
        </div>
      )}

      {/* Optional +5 Explanation Bonus Question unlocked upon solving */}
      {solved && (
        <div
          style={{
            marginTop: 12,
            padding: '12px 16px',
            borderRadius: 18,
            background: '#fefce8',
            border: '2.5px solid #fde047',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'Fredoka, sans-serif',
              fontWeight: 700,
              color: '#854d0e',
              marginBottom: 8,
            }}
          >
            <Sparkles size={16} /> {MISSION_3_DATA.followUpQuestion.question}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {MISSION_3_DATA.followUpQuestion.options.map((opt) => {
              const isChosen = bonusSelected === opt.id;
              let bg = '#ffffff';
              let border = '#fde047';
              if (bonusDone && isChosen) {
                bg = opt.isCorrect ? '#dcfce7' : '#ffe4e6';
                border = opt.isCorrect ? '#22c55e' : '#f43f5e';
              }
              return (
                <button
                  key={opt.id}
                  id={`m3-bonus-${opt.id}`}
                  disabled={bonusDone}
                  onClick={() => handleAnswerBonus(opt)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 14,
                    background: bg,
                    border: `2px solid ${border}`,
                    textAlign: 'left',
                    fontSize: '0.83rem',
                    fontWeight: 800,
                    color: '#1e293b',
                    fontFamily: 'Nunito, sans-serif',
                  }}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
          {bonusDone && (
            <p style={{ marginTop: 8, fontSize: '0.84rem', fontWeight: 800, color: '#15803d' }}>
              {MISSION_3_DATA.followUpQuestion.options.find((o) => o.id === bonusSelected)?.isCorrect
                ? `🎉 Tepat! +${SCORING.EXPLANATION_BONUS} markah bonus penerangan diberikan kepada ${activeTeam.name}!`
                : '💡 Ingat: Permata berlabel kata kerja menunjukkan perkaitan bagaimana dua entiti berkongsi maklumat.'}
            </p>
          )}
        </div>
      )}

      <div className="mission-actions-row">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="m3-submit-btn" className="btn btn-success" onClick={handleSubmit}>
            <CheckCircle2 size={18} /> HANTAR JAWAPAN
          </button>
          <button id="m3-retry-btn" className="btn" onClick={handleRetry}>
            <RotateCcw size={16} /> ULANG SEMULA
          </button>
        </div>

        <button id="m3-next-btn" className="btn btn-primary" onClick={onNextMission}>
          MISI SETERUSNYA <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
