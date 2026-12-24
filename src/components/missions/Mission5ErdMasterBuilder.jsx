import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, Award, KeyRound, Sparkles, GripVertical } from 'lucide-react';
import { MISSION_5_DATA, CARDINALITY_TYPES, SCORING } from '../../data/gameData';
import { CardinalitySymbol, CompleteSolutionErdSvg } from '../ErdSymbols';
import { audioEngine } from '../../utils/audioEngine';

export default function Mission5ErdMasterBuilder({
  onSync3D,
  onAwardPoints,
  onCompleteMission,
  onTriggerEffect,
  onFinishGame,
  isMissionDone,
  activeTeam,
}) {
  const [entityLeft, setEntityLeft] = useState(null);
  const [entityRight, setEntityRight] = useState(null);
  const [leftAttrs, setLeftAttrs] = useState([]);
  const [rightAttrs, setRightAttrs] = useState([]);
  const [leftPk, setLeftPk] = useState(null);
  const [rightPk, setRightPk] = useState(null);
  const [relationship, setRelationship] = useState(null);
  const [leftCard, setLeftCard] = useState('mandatory-one');
  const [rightCard, setRightCard] = useState('mandatory-one');

  // Click-to-place helper for smooth touch/projector usage alongside Drag & Drop
  const [selectedTool, setSelectedTool] = useState(null);
  const [dragOverZone, setDragOverZone] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  useEffect(() => {
    const progress =
      (entityLeft ? 1 : 0) +
      (entityRight ? 1 : 0) +
      (relationship ? 1 : 0) +
      (leftAttrs.length > 0 ? 1 : 0) +
      (rightAttrs.length > 0 ? 1 : 0);
    onSync3D(progress);
  }, [entityLeft, entityRight, relationship, leftAttrs.length, rightAttrs.length, onSync3D]);

  const usedEntities = [entityLeft, entityRight].filter(Boolean);
  const usedAttrs = [...leftAttrs, ...rightAttrs];

  const handleDragStart = (e, kind, id) => {
    audioEngine.playPick();
    e.dataTransfer.setData('application/json', JSON.stringify({ kind, id }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const applyPlacement = (zone, kind, id) => {
    if (zone === 'entityLeft' && kind === 'entity') {
      if (entityRight === id) setEntityRight(null);
      setEntityLeft(id);
      audioEngine.playDrop();
    } else if (zone === 'entityRight' && kind === 'entity') {
      if (entityLeft === id) setEntityLeft(null);
      setEntityRight(id);
      audioEngine.playDrop();
    } else if (zone === 'leftAttrs' && kind === 'attr') {
      setRightAttrs((prev) => prev.filter((a) => a !== id));
      if (rightPk === id) setRightPk(null);
      setLeftAttrs((prev) => (prev.includes(id) ? prev : [...prev, id]));
      audioEngine.playDrop();
    } else if (zone === 'rightAttrs' && kind === 'attr') {
      setLeftAttrs((prev) => prev.filter((a) => a !== id));
      if (leftPk === id) setLeftPk(null);
      setRightAttrs((prev) => (prev.includes(id) ? prev : [...prev, id]));
      audioEngine.playDrop();
    } else if (zone === 'relationship' && kind === 'rel') {
      setRelationship(id);
      audioEngine.playDrop();
    }
    setSelectedTool(null);
  };

  const handleZoneDrop = (e, zone) => {
    e.preventDefault();
    setDragOverZone(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data?.kind && data?.id) {
        applyPlacement(zone, data.kind, data.id);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const handleZoneClick = (zone) => {
    if (!selectedTool) return;
    applyPlacement(zone, selectedTool.kind, selectedTool.id);
  };

  const handleSubmit = () => {
    // Support BOTH orientations: (MURID left, KELAS right) OR (KELAS left, MURID right)
    const isStandardOrder = entityLeft === 'MURID' && entityRight === 'KELAS';
    const isSwappedOrder = entityLeft === 'KELAS' && entityRight === 'MURID';
    const entitiesOk = isStandardOrder || isSwappedOrder;

    const muridAttrsPlaced = isStandardOrder ? leftAttrs : isSwappedOrder ? rightAttrs : [];
    const kelasAttrsPlaced = isStandardOrder ? rightAttrs : isSwappedOrder ? leftAttrs : [];
    const muridPkPlaced = isStandardOrder ? leftPk : isSwappedOrder ? rightPk : null;
    const kelasPkPlaced = isStandardOrder ? rightPk : isSwappedOrder ? leftPk : null;
    const muridCardPlaced = isStandardOrder ? leftCard : isSwappedOrder ? rightCard : null;
    const kelasCardPlaced = isStandardOrder ? rightCard : isSwappedOrder ? leftCard : null;

    const muridTarget = ['ID_Murid', 'Nama_Murid', 'Kelas'];
    const kelasTarget = ['Kod_Kelas', 'Nama_Kelas'];

    const attrsOk =
      entitiesOk &&
      muridTarget.every((a) => muridAttrsPlaced.includes(a)) &&
      muridAttrsPlaced.length === muridTarget.length &&
      kelasTarget.every((a) => kelasAttrsPlaced.includes(a)) &&
      kelasAttrsPlaced.length === kelasTarget.length;

    const pkOk = entitiesOk && muridPkPlaced === 'ID_Murid' && kelasPkPlaced === 'Kod_Kelas';
    const relOk = relationship === 'ditempatkan_dalam';
    const cardOk =
      entitiesOk &&
      (muridCardPlaced === 'mandatory-many' || muridCardPlaced === 'optional-many') &&
      kelasCardPlaced === 'mandatory-one';

    const checklist = [
      { label: 'Entiti (MURID & KELAS)', ok: entitiesOk },
      { label: 'Atribut bagi kedua-dua entiti', ok: attrsOk },
      { label: 'Kunci Primer digariskan (ID_Murid & Kod_Kelas)', ok: pkOk },
      { label: 'Perhubungan bentuk permata (ditempatkan dalam)', ok: relOk },
      { label: 'Kekardinalan tepat (Mandatori Banyak & Mandatori Satu)', ok: cardOk },
    ];

    const passedCount = checklist.filter((c) => c.ok).length;
    const earnedPts = passedCount * SCORING.CORRECT_ANSWER;
    const completedNow = passedCount >= 4;
    const totalAwarded = isMissionDone
      ? 0
      : earnedPts + (completedNow ? SCORING.MISSION_COMPLETE : 0);

    if (completedNow) {
      audioEngine.playMissionComplete();
      onTriggerEffect('celebrate');
      if (!isMissionDone) {
        onCompleteMission(5, earnedPts, `Misi 5 ERD Master (${passedCount}/5 kriteria tepat)`);
      }
    } else {
      audioEngine.playWrong();
      onTriggerEffect('wrong');
      if (!isMissionDone && earnedPts > 0) {
        onAwardPoints(earnedPts, `Misi 5 ERD Master (${passedCount}/5 kriteria tepat)`);
      }
    }

    setEvaluation({
      checklist,
      passedCount,
      earnedPts,
      totalAwarded,
      completed: completedNow,
    });
  };

  const handleReset = () => {
    audioEngine.playClick();
    setEntityLeft(null);
    setEntityRight(null);
    setLeftAttrs([]);
    setRightAttrs([]);
    setLeftPk(null);
    setRightPk(null);
    setRelationship(null);
    setLeftCard('mandatory-one');
    setRightCard('mandatory-one');
    setSelectedTool(null);
    setEvaluation(null);
  };

  const relLabel =
    MISSION_5_DATA.relationshipPool.find((r) => r.id === relationship)?.label || null;

  return (
    <div className="glass-card mission-panel-dock tall-dock">
      {/* Scenario Prompt */}
      <div
        style={{
          padding: '11px 15px',
          borderRadius: 16,
          background: '#ede9fe',
          border: '2px solid #c4b5fd',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <h2 style={{ fontSize: '1.12rem', color: '#4c1d95' }}>
            🏆 {MISSION_5_DATA.scenarioTitle}
          </h2>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6d28d9' }}>
            Seret & Lepas (atau klik komponen → klik zon di kanvas)
          </span>
        </div>
        <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#3b0764', marginTop: 4, lineHeight: 1.45 }}>
          &ldquo;{MISSION_5_DATA.scenarioText}&rdquo;
        </p>
      </div>

      {/* Main Drag & Drop Builder Workspace */}
      <div className="m5-workspace">
        {/* Left Palette Toolbox */}
        <div className="m5-toolbox">
          <div className="m5-palette-section">
            <h4>1. Entiti (Segi Empat Tepat)</h4>
            <div className="m5-chip-wrap">
              {MISSION_5_DATA.entityPool.map((ent) => {
                const isUsed = usedEntities.includes(ent.id);
                const isPicked = selectedTool?.kind === 'entity' && selectedTool.id === ent.id;
                return (
                  <div
                    key={ent.id}
                    id={`m5-ent-${ent.id}`}
                    className="entity-chip"
                    draggable={!isUsed}
                    onDragStart={(e) => handleDragStart(e, 'entity', ent.id)}
                    onClick={() => {
                      if (isUsed) return;
                      audioEngine.playPick();
                      setSelectedTool(isPicked ? null : { kind: 'entity', id: ent.id });
                    }}
                    style={{
                      opacity: isUsed ? 0.45 : 1,
                      outline: isPicked ? '3px solid #0ea5e9' : undefined,
                      padding: '6px 11px',
                      fontSize: '0.84rem',
                    }}
                  >
                    <GripVertical size={13} /> {ent.label}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="m5-palette-section">
            <h4>2. Atribut (Bujur) — Klik 🔑 di kanvas untuk Kunci Primer</h4>
            <div className="m5-chip-wrap">
              {MISSION_5_DATA.attributePool.map((attr) => {
                const isUsed = usedAttrs.includes(attr.id);
                const isPicked = selectedTool?.kind === 'attr' && selectedTool.id === attr.id;
                return (
                  <div
                    key={attr.id}
                    id={`m5-attr-${attr.id}`}
                    className="attr-pill"
                    draggable={!isUsed}
                    onDragStart={(e) => handleDragStart(e, 'attr', attr.id)}
                    onClick={() => {
                      if (isUsed) return;
                      audioEngine.playPick();
                      setSelectedTool(isPicked ? null : { kind: 'attr', id: attr.id });
                    }}
                    style={{
                      opacity: isUsed ? 0.45 : 1,
                      outline: isPicked ? '3px solid #0ea5e9' : undefined,
                      padding: '6px 11px',
                      fontSize: '0.82rem',
                    }}
                  >
                    {attr.label}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="m5-palette-section">
            <h4>3. Perhubungan (Permata)</h4>
            <div className="m5-chip-wrap">
              {MISSION_5_DATA.relationshipPool.map((rel) => {
                const isUsed = relationship === rel.id;
                const isPicked = selectedTool?.kind === 'rel' && selectedTool.id === rel.id;
                return (
                  <div
                    key={rel.id}
                    id={`m5-rel-${rel.id}`}
                    className="diamond-chip"
                    draggable
                    onDragStart={(e) => handleDragStart(e, 'rel', rel.id)}
                    onClick={() => {
                      audioEngine.playPick();
                      setSelectedTool(isPicked ? null : { kind: 'rel', id: rel.id });
                    }}
                    style={{
                      opacity: isUsed ? 0.55 : 1,
                      outline: isPicked ? '3px solid #0ea5e9' : undefined,
                      padding: '6px 11px',
                      fontSize: '0.82rem',
                    }}
                  >
                    ◆ {rel.label}
                  </div>
                );
              })}
            </div>
          </div>

          {selectedTool && (
            <div
              style={{
                padding: '7px 10px',
                borderRadius: 12,
                background: '#e0f2fe',
                color: '#0369a1',
                fontSize: '0.8rem',
                fontWeight: 800,
              }}
            >
              Dipilih: <strong>{selectedTool.id}</strong> — klik kotak sasaran di kanvas ERD!
            </div>
          )}
        </div>

        {/* Right Interactive ERD Construction Canvas */}
        <div className="m5-canvas-board">
          <div className="m5-diagram-row">
            {/* LEFT ENTITY COLUMN */}
            <div className="m5-entity-column">
              <div
                id="m5-slot-entity-left"
                className={`m5-slot-rect ${entityLeft ? 'filled' : ''}`}
                style={{
                  borderColor: dragOverZone === 'entityLeft' ? '#0ea5e9' : undefined,
                  cursor: selectedTool?.kind === 'entity' ? 'pointer' : 'default',
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('entityLeft');
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleZoneDrop(e, 'entityLeft')}
                onClick={() => handleZoneClick('entityLeft')}
              >
                {entityLeft ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span>{entityLeft}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEntityLeft(null);
                      }}
                      style={{
                        background: '#fff',
                        color: '#be123c',
                        borderRadius: 999,
                        width: 22,
                        height: 22,
                        fontWeight: 900,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  'Lepas Entiti 1 (Segi Empat)'
                )}
              </div>

              <div
                id="m5-slot-attrs-left"
                className="m5-slot-attrs"
                style={{
                  borderColor: dragOverZone === 'leftAttrs' ? '#0ea5e9' : undefined,
                  cursor: selectedTool?.kind === 'attr' ? 'pointer' : 'default',
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('leftAttrs');
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleZoneDrop(e, 'leftAttrs')}
                onClick={() => handleZoneClick('leftAttrs')}
              >
                {leftAttrs.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#15803d', margin: 'auto' }}>
                    Lepas Atribut Entiti 1 di sini
                  </span>
                ) : (
                  leftAttrs.map((a) => {
                    const isPk = leftPk === a;
                    return (
                      <div
                        key={a}
                        className={`attr-pill ${isPk ? 'pk-active' : ''}`}
                        style={{ padding: '5px 9px', fontSize: '0.8rem', cursor: 'default' }}
                      >
                        <span className="attr-name-text">{a}</span>
                        <button
                          id={`m5-lpk-${a}`}
                          type="button"
                          className={`pk-toggle-btn ${isPk ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            audioEngine.playPick();
                            setLeftPk(isPk ? null : a);
                          }}
                          title="Tanda sebagai Kunci Primer"
                        >
                          <KeyRound size={10} /> PK
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLeftAttrs((prev) => prev.filter((x) => x !== a));
                            if (leftPk === a) setLeftPk(null);
                          }}
                          style={{ background: 'transparent', color: '#be123c', fontWeight: 900, fontSize: '0.82rem' }}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Cardinality on Left Entity side */}
              <div style={{ width: '100%', textAlign: 'center' }}>
                <label
                  htmlFor="m5-card-left"
                  style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: '#475569', marginBottom: 4 }}
                >
                  Kekardinalan sebelah {entityLeft || 'Entiti 1'}:
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                  <CardinalitySymbol type={leftCard} direction="left" width={64} height={28} />
                  <select
                    id="m5-card-left"
                    className="m5-card-select"
                    value={leftCard}
                    onChange={(e) => setLeftCard(e.target.value)}
                  >
                    {CARDINALITY_TYPES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CENTER RELATIONSHIP DIAMOND */}
            <div className="m5-center-rel">
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0369a1' }}>PERHUBUNGAN (PERMATA)</div>
              <div
                id="m5-slot-rel"
                className={`m5-diamond-slot ${relationship ? 'filled' : ''}`}
                style={{
                  borderColor: dragOverZone === 'relationship' ? '#0ea5e9' : undefined,
                  cursor: selectedTool?.kind === 'rel' ? 'pointer' : 'default',
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('relationship');
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleZoneDrop(e, 'relationship')}
                onClick={() => handleZoneClick('relationship')}
              >
                {relLabel ? (
                  <div>
                    <div>◆ {relLabel}</div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRelationship(null);
                      }}
                      style={{
                        marginTop: 4,
                        fontSize: '0.72rem',
                        background: '#fff',
                        color: '#0369a1',
                        padding: '2px 8px',
                        borderRadius: 999,
                      }}
                    >
                      Tukar
                    </button>
                  </div>
                ) : (
                  'Lepas Kata Kerja Perhubungan'
                )}
              </div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textAlign: 'center' }}>
                Pastikan Kunci Primer digariskan (klik 🔑 PK)
              </div>
            </div>

            {/* RIGHT ENTITY COLUMN */}
            <div className="m5-entity-column">
              <div
                id="m5-slot-entity-right"
                className={`m5-slot-rect ${entityRight ? 'filled' : ''}`}
                style={{
                  borderColor: dragOverZone === 'entityRight' ? '#0ea5e9' : undefined,
                  cursor: selectedTool?.kind === 'entity' ? 'pointer' : 'default',
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('entityRight');
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleZoneDrop(e, 'entityRight')}
                onClick={() => handleZoneClick('entityRight')}
              >
                {entityRight ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span>{entityRight}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEntityRight(null);
                      }}
                      style={{
                        background: '#fff',
                        color: '#be123c',
                        borderRadius: 999,
                        width: 22,
                        height: 22,
                        fontWeight: 900,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  'Lepas Entiti 2 (Segi Empat)'
                )}
              </div>

              <div
                id="m5-slot-attrs-right"
                className="m5-slot-attrs"
                style={{
                  borderColor: dragOverZone === 'rightAttrs' ? '#0ea5e9' : undefined,
                  cursor: selectedTool?.kind === 'attr' ? 'pointer' : 'default',
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone('rightAttrs');
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleZoneDrop(e, 'rightAttrs')}
                onClick={() => handleZoneClick('rightAttrs')}
              >
                {rightAttrs.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#15803d', margin: 'auto' }}>
                    Lepas Atribut Entiti 2 di sini
                  </span>
                ) : (
                  rightAttrs.map((a) => {
                    const isPk = rightPk === a;
                    return (
                      <div
                        key={a}
                        className={`attr-pill ${isPk ? 'pk-active' : ''}`}
                        style={{ padding: '5px 9px', fontSize: '0.8rem', cursor: 'default' }}
                      >
                        <span className="attr-name-text">{a}</span>
                        <button
                          id={`m5-rpk-${a}`}
                          type="button"
                          className={`pk-toggle-btn ${isPk ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            audioEngine.playPick();
                            setRightPk(isPk ? null : a);
                          }}
                          title="Tanda sebagai Kunci Primer"
                        >
                          <KeyRound size={10} /> PK
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRightAttrs((prev) => prev.filter((x) => x !== a));
                            if (rightPk === a) setRightPk(null);
                          }}
                          style={{ background: 'transparent', color: '#be123c', fontWeight: 900, fontSize: '0.82rem' }}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Cardinality on Right Entity side */}
              <div style={{ width: '100%', textAlign: 'center' }}>
                <label
                  htmlFor="m5-card-right"
                  style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: '#475569', marginBottom: 4 }}
                >
                  Kekardinalan sebelah {entityRight || 'Entiti 2'}:
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                  <select
                    id="m5-card-right"
                    className="m5-card-select"
                    value={rightCard}
                    onChange={(e) => setRightCard(e.target.value)}
                  >
                    {CARDINALITY_TYPES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <CardinalitySymbol type={rightCard} direction="right" width={64} height={28} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ONLY revealed AFTER submission! */}
      {evaluation && (
        <div className={`feedback-box ${evaluation.completed ? 'success' : 'error'}`} style={{ flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: 10 }}>
            <div className="feedback-title">
              {evaluation.completed
                ? `🎉 SYABAS ${activeTeam.name}! ERD Lengkap Berjaya Dibina (${evaluation.passedCount}/5 Kriteria Tepat • +${evaluation.totalAwarded} Markah)`
                : `Semakan ERD ${activeTeam.name}: ${evaluation.passedCount}/5 Kriteria Tepat (+${evaluation.totalAwarded} Markah)`}
            </div>
            {!bonusClaimed && (
              <button
                id="m5-bonus-btn"
                className="btn btn-sm btn-warning"
                onClick={() => {
                  setBonusClaimed(true);
                  audioEngine.playBonus();
                  onTriggerEffect('correct');
                  onAwardPoints(SCORING.EXPLANATION_BONUS, 'Bonus Pembentangan ERD Misi 5');
                }}
              >
                <Sparkles size={15} /> +{SCORING.EXPLANATION_BONUS} Bonus Pembentangan Kumpulan
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {evaluation.checklist.map((item) => (
              <span
                key={item.label}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  background: item.ok ? '#bbf7d0' : '#fecdd3',
                  color: item.ok ? '#14532d' : '#881337',
                }}
              >
                {item.ok ? '✓' : '✗'} {item.label}
              </span>
            ))}
          </div>

          {/* Model ERD Answer & Explanation revealed AFTER submission */}
          <div
            style={{
              width: '100%',
              background: '#ffffff',
              borderRadius: 16,
              padding: 12,
              border: '2px solid #cbd5e1',
              marginTop: 4,
            }}
          >
            <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, color: '#0369a1', marginBottom: 6 }}>
              📐 Jawapan Model ERD Rasmi (Sistem Pendaftaran Murid):
            </div>
            <CompleteSolutionErdSvg />
            <p style={{ fontSize: '0.86rem', fontWeight: 700, color: '#334155', marginTop: 6, lineHeight: 1.45 }}>
              <strong>Penerangan:</strong> {MISSION_5_DATA.solution.explanation}
            </p>
          </div>
        </div>
      )}

      <div className="mission-actions-row">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="m5-submit-btn" className="btn btn-success" onClick={handleSubmit}>
            <CheckCircle2 size={18} /> HANTAR JAWAPAN
          </button>
          <button id="m5-retry-btn" className="btn" onClick={handleReset}>
            <RotateCcw size={16} /> ULANG SEMULA
          </button>
        </div>

        <button id="m5-finish-btn" className="btn btn-warning" onClick={onFinishGame}>
          <Award size={18} /> MISI SETERUSNYA (PENGUMUMAN PEMENANG)
        </button>
      </div>
    </div>
  );
}
