import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, KeyRound, Sparkles, GripVertical } from 'lucide-react';
import { MISSION_2_ATTRIBUTES, SCORING } from '../../data/gameData';
import { SingleEntityErdSvg } from '../ErdSymbols';
import { audioEngine } from '../../utils/audioEngine';

export default function Mission2AttributeCollector({
  onSync3D,
  onAwardPoints,
  onCompleteMission,
  onTriggerEffect,
  onNextMission,
  isMissionDone,
  activeTeam,
}) {
  const [droppedIds, setDroppedIds] = useState([]);
  const [primaryKey, setPrimaryKey] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  useEffect(() => {
    onSync3D(droppedIds.length, Boolean(primaryKey));
  }, [droppedIds.length, primaryKey, onSync3D]);

  const availableAttrs = MISSION_2_ATTRIBUTES.filter((a) => !droppedIds.includes(a.id));
  const droppedAttrs = droppedIds
    .map((id) => MISSION_2_ATTRIBUTES.find((a) => a.id === id))
    .filter(Boolean);

  const addAttribute = (id) => {
    if (droppedIds.includes(id)) return;
    audioEngine.playDrop();
    setSubmitted(false);
    setDroppedIds((prev) => [...prev, id]);
  };

  const removeAttribute = (id) => {
    audioEngine.playClick();
    setSubmitted(false);
    setDroppedIds((prev) => prev.filter((item) => item !== id));
    if (primaryKey === id) setPrimaryKey(null);
  };

  const handleTogglePk = (id) => {
    audioEngine.playPick();
    setSubmitted(false);
    setPrimaryKey((prev) => (prev === id ? null : id));
  };

  const handleDragStart = (e, id) => {
    audioEngine.playPick();
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropToEntity = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const id = e.dataTransfer.getData('text/plain');
    if (id) addAttribute(id);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const validIds = MISSION_2_ATTRIBUTES.filter((a) => a.valid).map((a) => a.id);
    const pkCandidates = MISSION_2_ATTRIBUTES.filter((a) => a.isPrimaryKeyCandidate).map((a) => a.id);

    const hasDistractor = droppedIds.includes('Warna_Baju');
    const missingValid = validIds.filter((id) => !droppedIds.includes(id));
    const hasValidPk = primaryKey && pkCandidates.includes(primaryKey);

    if (!hasDistractor && missingValid.length === 0 && hasValidPk) {
      audioEngine.playMissionComplete();
      onTriggerEffect('celebrate');
      const pts = SCORING.CORRECT_ANSWER * 2;
      const totalAdded = isMissionDone ? 0 : pts + SCORING.MISSION_COMPLETE;
      if (!isMissionDone) {
        onCompleteMission(2, pts, 'Misi 2: Atribut & Kunci Primer tepat!');
      }
      setFeedback({
        type: 'success',
        title: `HEBAT ${activeTeam.name}! Entiti MURID & Kunci Primer (${primaryKey}) Tepat! (+${totalAdded} Markah)`,
        desc: `Semua 5 atribut sah telah dimasukkan dan Kunci Primer (${primaryKey}) digariskan dalam rajah ERD! Kunci Primer ialah atribut unik untuk membezakan setiap rekod murid dalam pangkalan data.`,
      });
    } else {
      audioEngine.playWrong();
      onTriggerEffect('wrong');
      const tips = [];
      if (hasDistractor) {
        tips.push('"Warna_Baju" bukan atribut yang sesuai disimpan dalam rekod pangkalan data murid sekolah — klik untuk keluarkan.');
      }
      if (missingValid.length > 0) {
        tips.push(`Masih ada atribut sah MURID yang belum dimasukkan: ${missingValid.join(', ')}.`);
      }
      if (!primaryKey) {
        tips.push('Jangan lupa klik butang 🔑 Kunci Primer pada atribut yang UNIK (seperti ID_Murid atau No_Kad_Pengenalan) supaya ia digariskan!');
      } else if (!hasValidPk) {
        tips.push(`"${primaryKey}" tidak sesuai sebagai Kunci Primer kerana nilainya boleh berulang bagi murid berbeza. Pilih atribut yang UNIK seperti ID_Murid atau No_Kad_Pengenalan.`);
      }
      setFeedback({
        type: 'error',
        title: 'Semak semula atribut & Kunci Primer anda!',
        desc: tips.join(' '),
      });
    }
  };

  const handleRetry = () => {
    audioEngine.playClick();
    setDroppedIds([]);
    setPrimaryKey(null);
    setSubmitted(false);
    setFeedback(null);
  };

  return (
    <div className="glass-card mission-panel-dock">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.18rem', color: '#1e293b' }}>
            🧩 Seret & Lepas (atau klik) atribut yang betul ke dalam Entiti MURID, kemudian pilih 1 Kunci Primer
          </h2>
          <p style={{ fontSize: '0.86rem', fontWeight: 700, color: '#475569' }}>
            <strong>Atribut</strong> (bujur) menghuraikan ciri entiti. <strong>Kunci Primer</strong> ialah atribut unik dan mesti <u>digariskan</u> dalam ERD.
          </p>
        </div>
      </div>

      <div className="dnd-columns">
        {/* Column 1: Floating Attribute Cards */}
        <div className="dnd-box">
          <div className="dnd-box-title">
            <span>Kad Atribut Terapung</span>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Seret atau klik +</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {availableAttrs.length === 0 ? (
              <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b', textAlign: 'center', padding: 14 }}>
                Semua kad telah dipindahkan.
              </p>
            ) : (
              availableAttrs.map((attr) => (
                <div
                  key={attr.id}
                  id={`m2-source-${attr.id}`}
                  className="attr-pill"
                  draggable
                  onDragStart={(e) => handleDragStart(e, attr.id)}
                  onClick={() => addAttribute(attr.id)}
                  title="Seret ke kotak MURID atau klik untuk tambah"
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <GripVertical size={15} />
                    <span>{attr.label}</span>
                  </span>
                  <span style={{ fontSize: '0.74rem', opacity: 0.85 }}>+ Masuk</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: Drop Zone Entiti MURID */}
        <div
          id="m2-dropzone"
          className={`dnd-box ${isDragOver ? 'drag-over' : ''}`}
          style={{ borderColor: '#fb7185', background: isDragOver ? '#ffe4e6' : '#fff5f7' }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDropToEntity}
        >
          <div className="dnd-box-title" style={{ color: '#be123c' }}>
            <span>📦 ENTITI: MURID</span>
            <span style={{ fontSize: '0.78rem' }}>{droppedAttrs.length} atribut</span>
          </div>

          {droppedAttrs.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
                padding: 18,
                color: '#be123c',
                fontWeight: 800,
                fontSize: '0.88rem',
              }}
            >
              Lepaskan kad atribut MURID di sini!
              <br />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.8 }}>
                Kemudian klik ikon 🔑 untuk menanda Kunci Primer.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {droppedAttrs.map((attr) => {
                const isPk = primaryKey === attr.id;
                const isBad = submitted && !attr.valid;
                return (
                  <div
                    key={attr.id}
                    className={`attr-pill ${isPk ? 'pk-active' : ''} ${isBad ? 'distractor-flagged' : ''}`}
                    style={{ cursor: 'default' }}
                  >
                    <span className="attr-name-text">{attr.label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <button
                        id={`m2-pk-${attr.id}`}
                        type="button"
                        className={`pk-toggle-btn ${isPk ? 'active' : ''}`}
                        onClick={() => handleTogglePk(attr.id)}
                        title="Tandakan sebagai Kunci Primer"
                      >
                        <KeyRound size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                        {isPk ? 'Kunci Primer' : 'Jadikan PK'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAttribute(attr.id)}
                        style={{
                          background: 'rgba(255,255,255,0.8)',
                          borderRadius: 999,
                          width: 22,
                          height: 22,
                          fontSize: '0.78rem',
                          fontWeight: 900,
                          color: '#be123c',
                        }}
                        title="Keluarkan atribut"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Column 3: Live ERD Notation Preview */}
        <div className="dnd-box" style={{ borderStyle: 'solid', borderColor: '#bae6fd', background: '#ffffff' }}>
          <div className="dnd-box-title" style={{ color: '#0369a1' }}>
            <span>📐 Pratonton Rajah ERD</span>
            <span style={{ fontSize: '0.76rem', color: '#ca8a04' }}>
              {primaryKey ? `PK: ${primaryKey}` : 'Tiada PK dipilih'}
            </span>
          </div>
          <SingleEntityErdSvg entityName="MURID" attributes={droppedIds} primaryKey={primaryKey} />
        </div>
      </div>

      {feedback && (
        <div className={`feedback-box ${feedback.type}`}>
          <div className="feedback-text">
            <div className="feedback-title">{feedback.title}</div>
            <div className="feedback-desc">{feedback.desc}</div>
          </div>
          {feedback.type === 'success' && !bonusClaimed && (
            <button
              id="m2-bonus-btn"
              className="btn btn-sm btn-warning"
              onClick={() => {
                setBonusClaimed(true);
                audioEngine.playBonus();
                onTriggerEffect('correct');
                onAwardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Penerangan Kunci Primer Misi 2');
              }}
            >
              <Sparkles size={15} /> +{SCORING.EXPLANATION_BONUS} Bonus Penerangan Lisan
            </button>
          )}
        </div>
      )}

      <div className="mission-actions-row">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="m2-submit-btn" className="btn btn-success" onClick={handleSubmit}>
            <CheckCircle2 size={18} /> HANTAR JAWAPAN
          </button>
          <button id="m2-retry-btn" className="btn" onClick={handleRetry}>
            <RotateCcw size={16} /> ULANG SEMULA
          </button>
        </div>

        <button id="m2-next-btn" className="btn btn-primary" onClick={onNextMission}>
          MISI SETERUSNYA <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
