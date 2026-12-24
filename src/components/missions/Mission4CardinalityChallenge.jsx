import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, Sparkles } from 'lucide-react';
import { CARDINALITY_TYPES, MISSION_4_CHALLENGES, SCORING } from '../../data/gameData';
import { CardinalitySymbol } from '../ErdSymbols';
import { audioEngine } from '../../utils/audioEngine';

export default function Mission4CardinalityChallenge({
  onSync3D,
  onAwardPoints,
  onCompleteMission,
  onTriggerEffect,
  onNextMission,
  isMissionDone,
  activeTeam,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedType, setSelectedType] = useState(null);
  const [answeredMap, setAnsweredMap] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  const current = MISSION_4_CHALLENGES[stepIdx];
  const currentResult = answeredMap[current.id];
  const allSolved = MISSION_4_CHALLENGES.every((c) => answeredMap[c.id]?.correct);

  useEffect(() => {
    onSync3D(current.correctType);
  }, [current.correctType, onSync3D]);

  const handleSubmit = () => {
    if (!selectedType) {
      audioEngine.playWrong();
      setFeedback({
        type: 'info',
        title: 'Pilih satu simbol kekardinalan terlebih dahulu!',
        desc: 'Perhatikan Kekardinalan Minimum (simbol dalam) dan Kekardinalan Maksimum (simbol luar).',
      });
      return;
    }

    const isCorrect = selectedType === current.correctType;
    const prevWasCorrect = answeredMap[current.id]?.correct;

    if (isCorrect) {
      audioEngine.playCorrect();
      onTriggerEffect('correct');
      const nextMap = { ...answeredMap, [current.id]: { selected: selectedType, correct: true } };
      setAnsweredMap(nextMap);

      const solvedNow = MISSION_4_CHALLENGES.every((c) => nextMap[c.id]?.correct);
      const ptsThisStep = prevWasCorrect ? 0 : SCORING.CORRECT_ANSWER;

      if (solvedNow && !isMissionDone) {
        audioEngine.playMissionComplete();
        onTriggerEffect('celebrate');
        onCompleteMission(4, ptsThisStep, 'Semua 4 Cabaran Kekardinalan Selesai!');
      } else if (ptsThisStep > 0) {
        onAwardPoints(ptsThisStep, `Misi 4 Cabaran ${current.id}: Tepat!`);
      }

      setFeedback({
        type: 'success',
        title: solvedNow
          ? `CEMERLANG ${activeTeam.name}! Semua 4 Cabaran Kekardinalan Selesai! (+${ptsThisStep + (isMissionDone ? 0 : SCORING.MISSION_COMPLETE)} Markah)`
          : `TEPAT! (+${ptsThisStep} Markah)`,
        desc: current.explanation,
      });
    } else {
      audioEngine.playWrong();
      onTriggerEffect('wrong');
      setAnsweredMap((prev) => ({
        ...prev,
        [current.id]: { selected: selectedType, correct: false },
      }));
      const pickedInfo = CARDINALITY_TYPES.find((t) => t.id === selectedType);
      setFeedback({
        type: 'error',
        title: `Pilihan "${pickedInfo?.name}" kurang tepat bagi situasi ini.`,
        desc: `Petunjuk: ${current.minLabel} dan ${current.maxLabel}. Ingat: Bar (|) = 1, Bulatan (O) = 0, Kaki Gagak (<) = Banyak.`,
      });
    }
  };

  const handleGoChallenge = (idx) => {
    audioEngine.playClick();
    setStepIdx(idx);
    const saved = answeredMap[MISSION_4_CHALLENGES[idx].id];
    setSelectedType(saved?.selected || null);
    setFeedback(null);
  };

  const handleRetry = () => {
    audioEngine.playClick();
    setStepIdx(0);
    setSelectedType(null);
    setAnsweredMap({});
    setFeedback(null);
  };

  return (
    <div className="glass-card mission-panel-dock">
      {/* Progress Tabs for 4 Cardinality Challenges */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          {MISSION_4_CHALLENGES.map((ch, i) => {
            const done = answeredMap[ch.id]?.correct;
            const active = i === stepIdx;
            return (
              <button
                key={ch.id}
                id={`m4-tab-${ch.id}`}
                className={`btn btn-sm ${active ? 'btn-primary' : done ? 'btn-success' : ''}`}
                onClick={() => handleGoChallenge(i)}
              >
                {done ? '✓ ' : ''}Cabaran {ch.id}
              </button>
            );
          })}
        </div>

        <span
          style={{
            padding: '5px 12px',
            borderRadius: 999,
            background: '#fef9c3',
            color: '#a16207',
            fontWeight: 800,
            fontSize: '0.82rem',
          }}
        >
          {Object.values(answeredMap).filter((v) => v.correct).length} / 4 Selesai
        </span>
      </div>

      {/* Scenario Card */}
      <div
        style={{
          padding: '13px 16px',
          borderRadius: 18,
          background: '#f8fafc',
          border: '2px solid #bae6fd',
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: '1.15rem', color: '#1e293b' }}>
            ⚡ {current.badge}: {current.title}
          </h2>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 800,
              color: '#0369a1',
              background: '#e0f2fe',
              padding: '4px 10px',
              borderRadius: 999,
            }}
          >
            {current.visualCaption}
          </span>
        </div>
        <p style={{ fontSize: '0.94rem', fontWeight: 700, color: '#334155', marginTop: 6, lineHeight: 1.45 }}>
          {current.scenario}
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f766e' }}>
            • Kekardinalan Minimum: {current.minLabel}
          </span>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#be123c' }}>
            • Kekardinalan Maksimum: {current.maxLabel}
          </span>
        </div>
      </div>

      {/* 4 Interactive Cardinality Symbol Cards */}
      <div className="choice-grid-4">
        {CARDINALITY_TYPES.map((card) => {
          const isSel = selectedType === card.id;
          let cls = isSel ? 'selected' : '';
          if (currentResult && isSel) {
            cls = currentResult.correct ? 'correct' : 'wrong';
          }
          return (
            <button
              key={card.id}
              id={`m4-choice-${card.id}`}
              className={`choice-card ${cls}`}
              onClick={() => {
                audioEngine.playClick();
                setSelectedType(card.id);
              }}
            >
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 14,
                  background: card.soft,
                  border: `2px solid ${card.color}`,
                }}
              >
                <CardinalitySymbol type={card.id} color="#ef4444" width={88} height={36} />
              </div>
              <strong style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1rem', color: '#1e293b' }}>
                {card.name}
              </strong>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#475569' }}>
                {card.shortDesc}
              </span>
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
          {currentResult?.correct && stepIdx < MISSION_4_CHALLENGES.length - 1 && (
            <button
              id="m4-next-challenge-btn"
              className="btn btn-sm btn-primary"
              onClick={() => handleGoChallenge(stepIdx + 1)}
            >
              Cabaran Seterusnya →
            </button>
          )}
          {allSolved && !bonusClaimed && (
            <button
              id="m4-bonus-btn"
              className="btn btn-sm btn-warning"
              onClick={() => {
                setBonusClaimed(true);
                audioEngine.playBonus();
                onTriggerEffect('correct');
                onAwardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Penerangan Kekardinalan Misi 4');
              }}
            >
              <Sparkles size={15} /> +{SCORING.EXPLANATION_BONUS} Bonus Penerangan
            </button>
          )}
        </div>
      )}

      <div className="mission-actions-row">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="m4-submit-btn" className="btn btn-success" onClick={handleSubmit}>
            <CheckCircle2 size={18} /> HANTAR JAWAPAN
          </button>
          <button id="m4-retry-btn" className="btn" onClick={handleRetry}>
            <RotateCcw size={16} /> ULANG SEMULA
          </button>
        </div>

        <button id="m4-next-btn" className="btn btn-primary" onClick={onNextMission}>
          MISI SETERUSNYA <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
