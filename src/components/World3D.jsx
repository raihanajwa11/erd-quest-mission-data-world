import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { TEAMS, MISSION_1_OBJECTS } from '../data/gameData';

function makeLabelSprite(text, bgColor = '#ffffff', textColor = '#1e293b', borderColor = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Rounded pill
  const r = 36;
  const pad = 12;
  const w = canvas.width - pad * 2;
  const h = canvas.height - pad * 2;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + w - r, pad);
  ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
  ctx.lineTo(pad + w, pad + h - r);
  ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
  ctx.lineTo(pad + r, pad + h);
  ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 46px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.5, 0.7, 1);
  return sprite;
}

function makeBlockFaceTexture(text, bgColor = '#ffe4e6', textColor = '#881337', borderColor = '#fb7185') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 490, 234);

  ctx.fillStyle = textColor;
  ctx.font = 'bold 72px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCuteMascot(colorHex, mascotType = 'bot') {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.08,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.25, metalness: 0.3 });

  // Rounded chubby body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.45, 8, 16), bodyMat);
  body.position.y = 0.78;
  body.castShadow = true;
  group.add(body);

  // Belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), whiteMat);
  belly.position.set(0, 0.72, 0.24);
  belly.scale.set(0.95, 0.9, 0.6);
  group.add(belly);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 20), bodyMat);
  head.position.y = 1.58;
  head.castShadow = true;
  group.add(head);

  // Face visor / face plate
  const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), whiteMat);
  facePlate.position.set(0, 1.56, 0.25);
  facePlate.scale.set(1.05, 0.85, 0.65);
  group.add(facePlate);

  // Cute glossy eyes
  [-0.16, 0.16].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), darkMat);
    eye.position.set(x, 1.62, 0.48);
    group.add(eye);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), whiteMat);
    sparkle.position.set(x + 0.025, 1.65, 0.54);
    group.add(sparkle);
  });

  // Cheeks
  [-0.27, 0.27].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), blushMat);
    cheek.position.set(x, 1.49, 0.46);
    cheek.scale.set(1.2, 0.7, 0.5);
    group.add(cheek);
  });

  // Little arms & feet
  [-0.52, 0.52].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 10), bodyMat);
    arm.position.set(x, 0.92, 0.04);
    arm.rotation.z = x > 0 ? -0.55 : 0.55;
    arm.castShadow = true;
    group.add(arm);
  });
  [-0.22, 0.22].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), darkMat);
    foot.position.set(x, 0.16, 0.08);
    foot.scale.set(1, 0.7, 1.3);
    foot.castShadow = true;
    group.add(foot);
  });

  // Unique accessories per mascot type
  if (mascotType === 'bot') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), darkMat);
    stem.position.set(0, 2.2, 0);
    group.add(stem);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), goldMat);
    bulb.position.set(0, 2.4, 0);
    group.add(bulb);
  } else if (mascotType === 'cat' || mascotType === 'fox') {
    [-0.28, 0.28].forEach((x) => {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, mascotType === 'fox' ? 0.46 : 0.34, 12),
        bodyMat
      );
      ear.position.set(x, 2.1, 0);
      ear.rotation.z = x > 0 ? -0.25 : 0.25;
      group.add(ear);
    });
  } else if (mascotType === 'owl') {
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 8), goldMat);
    beak.position.set(0, 1.5, 0.55);
    beak.rotation.x = Math.PI / 2;
    group.add(beak);
    [-0.17, 0.17].forEach((x) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 16), goldMat);
      ring.position.set(x, 1.62, 0.5);
      group.add(ring);
    });
  } else if (mascotType === 'frog') {
    [-0.26, 0.26].forEach((x) => {
      const bump = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bodyMat);
      bump.position.set(x, 2.02, 0.16);
      group.add(bump);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), darkMat);
      pupil.position.set(x, 2.04, 0.31);
      group.add(pupil);
    });
  }

  return group;
}

function createCartoonTree(foliageColor = 0x86efac, scale = 1) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xd6a679, roughness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.5 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.1, 10), trunkMat);
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  tree.add(trunk);

  const spheres = [
    [0, 1.45, 0, 0.75],
    [-0.45, 1.25, 0.2, 0.48],
    [0.45, 1.28, -0.15, 0.52],
    [0.1, 1.95, 0.08, 0.5],
  ];
  spheres.forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), leafMat);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    tree.add(puff);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function createMission1ObjectMesh(objId) {
  const group = new THREE.Group();

  if (objId === 'murid') {
    const student = createCuteMascot(0x38bdf8, 'bot');
    student.scale.setScalar(0.55);
    // Cute yellow school backpack
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.48, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 })
    );
    pack.position.set(0, 0.52, -0.28);
    group.add(student, pack);
  } else if (objId === 'guru') {
    const teacher = createCuteMascot(0xa78bfa, 'owl');
    teacher.scale.setScalar(0.58);
    // Pointer stick
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 })
    );
    stick.position.set(0.45, 0.75, 0.2);
    stick.rotation.z = -0.5;
    group.add(teacher, stick);
  } else if (objId === 'bilik_darjah') {
    // Mini cute classroom building block with green chalkboard
    const room = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.85, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 })
    );
    room.position.y = 0.5;
    room.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.92, 0.5, 4),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.4 })
    );
    roof.position.y = 1.15;
    roof.rotation.y = Math.PI / 4;
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.4, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 })
    );
    board.position.set(0, 0.55, 0.41);
    group.add(room, roof, board);
  } else if (objId === 'mata_pelajaran') {
    // Floating open glowing textbook
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.85), pageMat);
    leftPage.position.set(-0.3, 0.65, 0);
    leftPage.rotation.z = 0.24;
    const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.85), pageMat);
    rightPage.position.set(0.3, 0.65, 0);
    rightPage.rotation.z = -0.24;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.92), coverMat);
    spine.position.set(0, 0.55, 0);
    group.add(spine, leftPage, rightPage);
  } else if (objId === 'beg_sekolah') {
    // Cute cartoon backpack
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
    const pocketMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.88, 0.42), bagMat);
    body.position.y = 0.56;
    body.castShadow = true;
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.42, 16), bagMat);
    topCap.rotation.x = Math.PI / 2;
    topCap.position.set(0, 0.96, 0);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.16), pocketMat);
    pocket.position.set(0, 0.42, 0.24);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.04, 8, 16, Math.PI),
      pocketMat
    );
    handle.position.set(0, 1.18, 0);
    group.add(body, topCap, pocket, handle);
  } else if (objId === 'pendaftaran_murid') {
    // Glowing clipboard / registration form tablet
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.05, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.3 })
    );
    board.position.y = 0.66;
    board.castShadow = true;
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.84, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    paper.position.set(0, 0.64, 0.06);
    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.14, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.3 })
    );
    clip.position.set(0, 1.14, 0.04);
    // Little check lines
    const lineMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9 });
    [0.82, 0.64, 0.46].forEach((y) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.02), lineMat);
      line.position.set(0, y, 0.09);
      group.add(line);
    });
    group.add(board, paper, clip);
  }

  return group;
}

export default function World3D({
  screen,
  activeMission,
  activeTeamId,
  winnerTeamId,
  completedMissionsCount = 0,
  mission1Selected = [],
  onSelectMission1Object,
  mission2AttrCount = 0,
  mission2HasPk = false,
  mission3Solved = false,
  mission4ChallengeType = 'mandatory-one',
  mission5Progress = 0,
  effectTrigger = { id: 0, type: null },
}) {
  const mountRef = useRef(null);

  // Store reactive props in refs for the animation loop without recreating WebGL context
  const stateRef = useRef({
    screen,
    activeMission,
    activeTeamId,
    winnerTeamId,
    completedMissionsCount,
    mission1Selected,
    mission2AttrCount,
    mission2HasPk,
    mission3Solved,
    mission4ChallengeType,
    mission5Progress,
  });

  const onSelectM1Ref = useRef(onSelectMission1Object);
  const triggerParticleRef = useRef(null);

  useEffect(() => {
    stateRef.current = {
      screen,
      activeMission,
      activeTeamId,
      winnerTeamId,
      completedMissionsCount,
      mission1Selected,
      mission2AttrCount,
      mission2HasPk,
      mission3Solved,
      mission4ChallengeType,
      mission5Progress,
    };
  }, [
    screen,
    activeMission,
    activeTeamId,
    winnerTeamId,
    completedMissionsCount,
    mission1Selected,
    mission2AttrCount,
    mission2HasPk,
    mission3Solved,
    mission4ChallengeType,
    mission5Progress,
  ]);

  useEffect(() => {
    onSelectM1Ref.current = onSelectMission1Object;
  }, [onSelectMission1Object]);

  useEffect(() => {
    if (effectTrigger?.id && triggerParticleRef.current) {
      triggerParticleRef.current(effectTrigger.type);
    }
  }, [effectTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.014);

    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(0, 7.5, 19);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Pastel Sky Dome Shader
    const skyGeo = new THREE.SphereGeometry(95, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x7dd3fc) },
        midColor: { value: new THREE.Color(0xd8f3ff) },
        bottomColor: { value: new THREE.Color(0xfef3c7) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.1, 0.25, h));
          col = mix(col, topColor, smoothstep(0.25, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Soft Pastel Lighting
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xfde68a, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sunLight.position.set(16, 26, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xc4b5fd, 0.55);
    rimLight.position.set(-14, 12, -12);
    scene.add(rimLight);

    // =====================================================
    // 1. MAIN FUTURISTIC PASTEL SCHOOL FLOATING ISLAND
    // =====================================================
    const campusGroup = new THREE.Group();
    scene.add(campusGroup);

    // Grassy rounded floating island
    const grassTop = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 10.6, 1.4, 36),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.65 })
    );
    grassTop.position.y = -0.7;
    grassTop.receiveShadow = true;
    campusGroup.add(grassTop);

    const islandUnder = new THREE.Mesh(
      new THREE.ConeGeometry(10.5, 6.2, 24),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 })
    );
    islandUnder.rotation.x = Math.PI;
    islandUnder.position.y = -4.5;
    campusGroup.add(islandUnder);

    // Pastel plaza circle
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.0, 0.18, 32),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 })
    );
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    campusGroup.add(plaza);

    // Futuristic School Main Building (back-center)
    const schoolBuilding = new THREE.Group();
    schoolBuilding.position.set(0, 0.15, -3.8);
    campusGroup.add(schoolBuilding);

    const mainHall = new THREE.Mesh(
      new THREE.CylinderGeometry(3.1, 3.4, 3.2, 24),
      new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.4 })
    );
    mainHall.position.y = 1.6;
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    schoolBuilding.add(mainHall);

    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(3.08, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.25, metalness: 0.1 })
    );
    domeCap.position.y = 3.15;
    domeCap.castShadow = true;
    schoolBuilding.add(domeCap);

    // Glowing turquoise entrance arch
    const door = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.75, 0.8, 8, 16),
      new THREE.MeshStandardMaterial({
        color: 0x5eead4,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.4,
        roughness: 0.2,
      })
    );
    door.position.set(0, 1.0, 3.15);
    schoolBuilding.add(door);

    // Left & Right Classroom Wings (Pastel Pink & Lavender)
    const leftWing = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 2.3, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 })
    );
    leftWing.position.set(-4.3, 1.15, 0.3);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    schoolBuilding.add(leftWing);

    const leftRoof = new THREE.Mesh(
      new THREE.BoxGeometry(3.7, 0.35, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 })
    );
    leftRoof.position.set(-4.3, 2.45, 0.3);
    schoolBuilding.add(leftRoof);

    const rightWing = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 2.3, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.4 })
    );
    rightWing.position.set(4.3, 1.15, 0.3);
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    schoolBuilding.add(rightWing);

    const rightRoof = new THREE.Mesh(
      new THREE.BoxGeometry(3.7, 0.35, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.35 })
    );
    rightRoof.position.set(4.3, 2.45, 0.3);
    schoolBuilding.add(rightRoof);

    // Cute Glowing Windows on wings
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      roughness: 0.15,
    });
    [-5.1, -3.5, 3.5, 5.1].forEach((x) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.12), winMat);
      win.position.set(x, 1.35, 1.56);
      schoolBuilding.add(win);
    });

    // Rooftop School Database Core Tower (repairs visually as missions finish!)
    const dataRings = [];
    for (let i = 0; i < 5; i++) {
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xfda4af,
        emissive: 0xf43f5e,
        emissiveIntensity: 0.25,
        roughness: 0.25,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95 - i * 0.1, 0.11, 12, 28), ringMat);
      ring.position.set(0, 6.4 + i * 0.42, 0);
      ring.rotation.x = Math.PI / 2;
      schoolBuilding.add(ring);
      dataRings.push(ring);
    }

    const coreCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
        roughness: 0.15,
      })
    );
    coreCrystal.position.set(0, 8.9, 0);
    schoolBuilding.add(coreCrystal);

    // Stylized Pastel Trees around island
    const treeSpecs = [
      [-8.2, 0, -2.5, 0x86efac, 1.1],
      [-7.4, 0, 2.8, 0xfda4af, 0.95],
      [8.1, 0, -2.2, 0x5eead4, 1.15],
      [7.2, 0, 3.1, 0xfde047, 0.92],
      [-5.6, 0, -6.8, 0x86efac, 1.0],
      [5.8, 0, -6.5, 0xc4b5fd, 1.05],
    ];
    treeSpecs.forEach(([x, y, z, col, sc]) => {
      const t = createCartoonTree(col, sc);
      t.position.set(x, y, z);
      campusGroup.add(t);
    });

    // Satellite Floating Pastel Platforms + Orbiting 3D ERD Symbols
    const floatingPlatforms = [];
    const platformConfigs = [
      { pos: [-14.5, 2.8, -6], color: 0xfda4af, shape: 'box' },
      { pos: [14.5, 3.2, -5.5], color: 0x86efac, shape: 'sphere' },
      { pos: [-12.5, 5.2, -13], color: 0x7dd3fc, shape: 'diamond' },
      { pos: [13, 5.4, -12.5], color: 0xc4b5fd, shape: 'diamond' },
    ];
    platformConfigs.forEach((cfg, idx) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(...cfg.pos);
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(2.0, 1.5, 0.65, 18),
        new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.45 })
      );
      pad.castShadow = true;
      pGroup.add(pad);

      let geo;
      if (cfg.shape === 'box') geo = new THREE.BoxGeometry(1.1, 0.72, 0.72);
      else if (cfg.shape === 'sphere') geo = new THREE.SphereGeometry(0.62, 18, 18);
      else geo = new THREE.OctahedronGeometry(0.75, 0);

      const sym = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: cfg.color,
          emissiveIntensity: 0.35,
          roughness: 0.2,
        })
      );
      sym.position.y = 1.55;
      pGroup.add(sym);

      scene.add(pGroup);
      floatingPlatforms.push({ group: pGroup, sym, baseY: cfg.pos[1], offset: idx * 1.6 });
    });

    // Fluffy Drifting Clouds
    const clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    for (let i = 0; i < 9; i++) {
      const cloud = new THREE.Group();
      const puffs = [
        [0, 0, 0, 1.2],
        [-1.0, -0.15, 0.2, 0.85],
        [1.05, -0.1, -0.15, 0.92],
        [0.3, 0.55, 0, 0.75],
      ];
      puffs.forEach(([x, y, z, r]) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), cloudMat);
        m.position.set(x, y, z);
        cloud.add(m);
      });
      cloud.position.set((i - 4) * 7.5, 11 + (i % 3) * 2.2, -16 - (i % 4) * 4);
      cloud.scale.setScalar(0.9 + (i % 3) * 0.22);
      scene.add(cloud);
      clouds.push({ mesh: cloud, speed: 0.32 + (i % 3) * 0.14 });
    }

    // Friendly Guide Mascot "Boti-DB" on welcome plaza
    const guideBot = createCuteMascot(0x38bdf8, 'bot');
    guideBot.position.set(0, 0.2, 3.8);
    guideBot.scale.setScalar(1.08);
    campusGroup.add(guideBot);

    // =====================================================
    // 2. TEAM MASCOT SHOWCASE STAGE (for Groups & Victory)
    // =====================================================
    const showcaseStage = new THREE.Group();
    showcaseStage.position.set(0, 0.25, 4.2);
    scene.add(showcaseStage);

    const podiumMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 2.0, 0.55, 28),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    podiumMesh.position.y = 0.28;
    podiumMesh.receiveShadow = true;
    showcaseStage.add(podiumMesh);

    const podiumRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.09, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.45 })
    );
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = 0.52;
    showcaseStage.add(podiumRing);

    const teamMascots = {};
    TEAMS.forEach((team) => {
      const m = createCuteMascot(team.hex, team.mascotType);
      m.position.y = 0.55;
      m.scale.setScalar(1.35);
      m.visible = false;
      showcaseStage.add(m);
      teamMascots[team.id] = m;
    });

    // Golden 3D Trophy for Victory screen
    const trophyGroup = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.72,
    });
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.35, 20), goldMat);
    tBase.position.y = 0.2;
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.75, 16), goldMat);
    tStem.position.y = 0.72;
    const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.4, 1.15, 24), goldMat);
    tCup.position.y = 1.62;
    [-0.85, 0.85].forEach((x) => {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 10, 20), goldMat);
      handle.position.set(x, 1.72, 0);
      trophyGroup.add(handle);
    });
    trophyGroup.add(tBase, tStem, tCup);
    trophyGroup.position.set(2.3, 0.4, 0.2);
    trophyGroup.visible = false;
    showcaseStage.add(trophyGroup);

    // =====================================================
    // 3. MISSION 1 INTERACTIVE 3D GALLERY (Clickable!)
    // =====================================================
    const mission1Group = new THREE.Group();
    mission1Group.position.set(0, 0.3, 4.0);
    mission1Group.visible = false;
    scene.add(mission1Group);

    const m1Interactables = [];
    const m1ItemEntries = [];

    MISSION_1_OBJECTS.forEach((obj, idx) => {
      const slot = new THREE.Group();
      const spreadX = (idx - 2.5) * 2.55;
      const curveZ = Math.abs(idx - 2.5) * 0.45;
      slot.position.set(spreadX, 0.6, curveZ);

      const pedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.0, 0.38, 22), pedMat);
      pedestal.position.y = 0.19;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      slot.add(pedestal);

      const selRingMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.2,
      });
      const selRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.08, 10, 28), selRingMat);
      selRing.rotation.x = Math.PI / 2;
      selRing.position.y = 0.36;
      slot.add(selRing);

      const model = createMission1ObjectMesh(obj.id);
      model.position.y = 0.42;
      slot.add(model);

      const label = makeLabelSprite(obj.name, '#ffffff', '#1e293b', '#38bdf8');
      label.position.set(0, 2.25, 0);
      slot.add(label);

      // Invisible hit collider for reliable clicking in 3D
      const hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 2.4, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.y = 1.2;
      hitBox.userData = { mission1Id: obj.id };
      slot.add(hitBox);
      m1Interactables.push(hitBox);

      mission1Group.add(slot);
      m1ItemEntries.push({ id: obj.id, slot, model, selRing, selRingMat, baseY: 0.42, idx });
    });

    // =====================================================
    // 4. MISSION 2 3D STUDENT + ORBITING ATTRIBUTE ORBS
    // =====================================================
    const mission2Group = new THREE.Group();
    mission2Group.position.set(0, 0.3, 4.8);
    mission2Group.visible = false;
    scene.add(mission2Group);

    const m2Student = createCuteMascot(0x38bdf8, 'bot');
    m2Student.position.set(-1.7, 0.25, 0);
    m2Student.scale.setScalar(1.25);
    mission2Group.add(m2Student);

    const m2EntityBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.4, 1.1),
      new THREE.MeshStandardMaterial({
        map: makeBlockFaceTexture('MURID', '#ffe4e6', '#881337', '#fb7185'),
        roughness: 0.3,
      })
    );
    m2EntityBox.position.set(1.7, 1.45, 0);
    m2EntityBox.castShadow = true;
    mission2Group.add(m2EntityBox);

    const m2Orbs = [];
    for (let i = 0; i < 6; i++) {
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0x86efac,
        emissive: 0x22c55e,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), orbMat);
      orb.visible = false;
      mission2Group.add(orb);
      m2Orbs.push({ mesh: orb, mat: orbMat, angle: (i / 6) * Math.PI * 2 });
    }

    // =====================================================
    // 5. MISSION 3 3D MURID <-> DIAMOND <-> KELAS
    // =====================================================
    const mission3Group = new THREE.Group();
    mission3Group.position.set(0, 1.1, 4.8);
    mission3Group.visible = false;
    scene.add(mission3Group);

    const m3Left = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.45, 1.0),
      new THREE.MeshStandardMaterial({
        map: makeBlockFaceTexture('MURID', '#ffe4e6', '#881337', '#fb7185'),
        roughness: 0.3,
      })
    );
    m3Left.position.set(-3.4, 1.0, 0);
    m3Left.castShadow = true;
    mission3Group.add(m3Left);

    const m3Right = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.45, 1.0),
      new THREE.MeshStandardMaterial({
        map: makeBlockFaceTexture('KELAS', '#ffe4e6', '#881337', '#fb7185'),
        roughness: 0.3,
      })
    );
    m3Right.position.set(3.4, 1.0, 0);
    m3Right.castShadow = true;
    mission3Group.add(m3Right);

    const m3Beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 6.2, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.45,
      })
    );
    m3Beam.rotation.z = Math.PI / 2;
    m3Beam.position.set(0, 1.0, 0);
    mission3Group.add(m3Beam);

    const m3DiamondMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.15,
    });
    const m3Diamond = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), m3DiamondMat);
    m3Diamond.position.set(0, 1.0, 0);
    m3Diamond.scale.set(1.2, 0.95, 0.7);
    mission3Group.add(m3Diamond);

    // =====================================================
    // 6. MISSION 4 3D CARDINALITY VISUALIZER
    // =====================================================
    const mission4Group = new THREE.Group();
    mission4Group.position.set(0, 0.9, 5.0);
    mission4Group.visible = false;
    scene.add(mission4Group);

    const m4LeftBlock = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.15, 0.9),
      new THREE.MeshStandardMaterial({
        map: makeBlockFaceTexture('MURID', '#ffe4e6', '#881337', '#fb7185'),
        roughness: 0.3,
      })
    );
    m4LeftBlock.position.set(-3.2, 1.2, 0);
    mission4Group.add(m4LeftBlock);

    const m4RightPawns = [];
    for (let i = 0; i < 3; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: i === 1 ? 0x38bdf8 : 0x5eead4,
        roughness: 0.3,
        transparent: true,
        opacity: 1,
      });
      const pawn = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.55, 8, 16), pMat);
      pawn.position.set(2.4 + (i - 1) * 1.15, 1.2, (i - 1) * 0.25);
      mission4Group.add(pawn);
      m4RightPawns.push({ mesh: pawn, mat: pMat });
    }

    const m4Links = [];
    for (let i = 0; i < 3; i++) {
      const link = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 4.8, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xeab308,
          emissiveIntensity: 0.4,
        })
      );
      link.rotation.z = Math.PI / 2 + (i - 1) * 0.14;
      link.position.set(-0.3, 1.2 + (i - 1) * 0.38, 0);
      mission4Group.add(link);
      m4Links.push(link);
    }

    // =====================================================
    // 7. 3D PARTICLE BURST SYSTEM (Stars / Confetti)
    // =====================================================
    const particles = [];
    const particleGroup = new THREE.Group();
    scene.add(particleGroup);
    const pGeo = new THREE.OctahedronGeometry(0.16, 0);

    const spawnBurst = (type) => {
      const count = type === 'celebrate' ? 48 : 22;
      const palette =
        type === 'wrong'
          ? [0xfb7185, 0xfde047]
          : type === 'correct'
          ? [0x4ade80, 0x38bdf8, 0xfde047]
          : [0x38bdf8, 0xfb7185, 0xfde047, 0x4ade80, 0xa78bfa];

      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          emissive: palette[i % palette.length],
          emissiveIntensity: 0.45,
          roughness: 0.25,
        });
        const mesh = new THREE.Mesh(pGeo, mat);
        mesh.position.set((Math.random() - 0.5) * 3, 2.2 + Math.random() * 1.4, 4.5);
        particleGroup.add(mesh);
        particles.push({
          mesh,
          vx: (Math.random() - 0.5) * 8.5,
          vy: 3.5 + Math.random() * 5.5,
          vz: (Math.random() - 0.5) * 6.5,
          life: 1.5 + Math.random() * 0.8,
        });
      }
    };
    triggerParticleRef.current = spawnBurst;

    // =====================================================
    // RAYCASTING FOR DIRECT 3D CLICKS (MISSION 1)
    // =====================================================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredM1Id = null;

    const getPointerCoords = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e) => {
      if (stateRef.current.screen !== 'play' || stateRef.current.activeMission !== 1) {
        hoveredM1Id = null;
        renderer.domElement.style.cursor = 'default';
        return;
      }
      getPointerCoords(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(m1Interactables, false);
      if (hits.length > 0) {
        hoveredM1Id = hits[0].object.userData.mission1Id;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredM1Id = null;
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handlePointerDown = (e) => {
      if (stateRef.current.screen !== 'play' || stateRef.current.activeMission !== 1) return;
      getPointerCoords(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(m1Interactables, false);
      if (hits.length > 0 && onSelectM1Ref.current) {
        onSelectM1Ref.current(hits[0].object.userData.mission1Id);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // =====================================================
    // ANIMATION LOOP
    // =====================================================
    const clock = new THREE.Clock();
    const targetCamPos = new THREE.Vector3(0, 7.2, 18.5);
    const targetLookAt = new THREE.Vector3(0, 2.2, 0);
    const currentLookAt = new THREE.Vector3(0, 2.2, 0);
    let animFrameId = 0;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const st = stateRef.current;

      // Update Data Core Tower rings based on completed missions
      dataRings.forEach((ring, idx) => {
        ring.rotation.z = t * (0.5 + idx * 0.18) * (idx % 2 === 0 ? 1 : -1);
        const repaired = idx < st.completedMissionsCount;
        ring.material.color.setHex(repaired ? 0x4ade80 : 0xfda4af);
        ring.material.emissive.setHex(repaired ? 0x16a34a : 0xf43f5e);
        ring.material.emissiveIntensity = repaired ? 0.55 : 0.25 + Math.sin(t * 3 + idx) * 0.1;
      });
      coreCrystal.rotation.y = t * 1.1;
      coreCrystal.position.y = 8.8 + Math.sin(t * 2.2) * 0.22;

      // Floating platforms & clouds
      floatingPlatforms.forEach((p) => {
        p.group.position.y = p.baseY + Math.sin(t * 1.1 + p.offset) * 0.45;
        p.sym.rotation.y = t * 0.9 + p.offset;
        p.sym.rotation.x = Math.sin(t * 0.7 + p.offset) * 0.25;
      });
      clouds.forEach((c) => {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > 34) c.mesh.position.x = -34;
      });

      // Determine visible sub-stages and smooth camera goal
      const isPlay = st.screen === 'play';
      const m = st.activeMission;

      guideBot.visible = st.screen === 'welcome' || st.screen === 'missions';
      showcaseStage.visible = st.screen === 'groups' || st.screen === 'victory';
      trophyGroup.visible = st.screen === 'victory';
      mission1Group.visible = isPlay && m === 1;
      mission2Group.visible = isPlay && m === 2;
      mission3Group.visible = isPlay && m === 3;
      mission4Group.visible = isPlay && m === 4;

      if (guideBot.visible) {
        guideBot.position.y = 0.25 + Math.sin(t * 2.6) * 0.18;
        guideBot.rotation.y = Math.sin(t * 1.2) * 0.35;
      }

      if (showcaseStage.visible) {
        const displayId = st.screen === 'victory' ? st.winnerTeamId || st.activeTeamId : st.activeTeamId;
        const activeTeamObj = TEAMS.find((tm) => tm.id === displayId) || TEAMS[0];
        podiumRing.material.color.setHex(activeTeamObj.hex);
        podiumRing.material.emissive.setHex(activeTeamObj.hex);

        TEAMS.forEach((tm) => {
          const mesh = teamMascots[tm.id];
          mesh.visible = tm.id === displayId;
          if (mesh.visible) {
            const jumpAmp = st.screen === 'victory' ? 0.45 : 0.16;
            mesh.position.y = 0.55 + Math.abs(Math.sin(t * 3.2)) * jumpAmp;
            mesh.rotation.y = Math.sin(t * 1.4) * 0.45;
          }
        });

        if (trophyGroup.visible) {
          trophyGroup.rotation.y = t * 1.25;
          trophyGroup.position.y = 0.5 + Math.sin(t * 2.5) * 0.15;
        }
      }

      // Mission 1 animated gallery
      if (mission1Group.visible) {
        m1ItemEntries.forEach((entry) => {
          const isSel = st.mission1Selected.includes(entry.id);
          const isHov = hoveredM1Id === entry.id;
          entry.model.position.y = entry.baseY + Math.sin(t * 2.4 + entry.idx) * 0.12 + (isSel ? 0.25 : 0);
          entry.model.rotation.y = t * 0.75 + entry.idx * 0.6;
          const targetScale = isSel ? 1.18 : isHov ? 1.12 : 1.0;
          entry.model.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
          entry.selRingMat.color.setHex(isSel ? 0x22c55e : isHov ? 0xfacc15 : 0x38bdf8);
          entry.selRingMat.emissive.setHex(isSel ? 0x16a34a : isHov ? 0xeab308 : 0x0ea5e9);
          entry.selRingMat.emissiveIntensity = isSel ? 0.75 : 0.25;
        });
      }

      // Mission 2 orbiting attribute orbs
      if (mission2Group.visible) {
        m2Student.position.y = 0.25 + Math.sin(t * 2.8) * 0.14;
        m2Student.rotation.y = 0.35 + Math.sin(t * 1.1) * 0.2;
        m2EntityBox.position.y = 1.45 + Math.sin(t * 2.0) * 0.12;
        m2EntityBox.rotation.y = -0.25 + Math.sin(t * 0.8) * 0.15;
        m2Orbs.forEach((o, i) => {
          o.mesh.visible = i < st.mission2AttrCount;
          if (o.mesh.visible) {
            const a = o.angle + t * 1.25;
            o.mesh.position.set(1.7 + Math.cos(a) * 1.9, 1.5 + Math.sin(a * 1.5) * 0.55, Math.sin(a) * 1.4);
            const isPkOrb = i === 0 && st.mission2HasPk;
            o.mat.color.setHex(isPkOrb ? 0xfde047 : 0x86efac);
            o.mat.emissive.setHex(isPkOrb ? 0xeab308 : 0x22c55e);
          }
        });
      }

      // Mission 3 relationship diamond
      if (mission3Group.visible) {
        m3Left.position.y = 1.0 + Math.sin(t * 2.0) * 0.1;
        m3Right.position.y = 1.0 + Math.sin(t * 2.0 + 1.0) * 0.1;
        m3Diamond.rotation.y = t * (st.mission3Solved ? 2.2 : 0.9);
        m3Diamond.scale.setScalar(st.mission3Solved ? 1.18 + Math.sin(t * 5) * 0.06 : 1.0);
        m3DiamondMat.color.setHex(st.mission3Solved ? 0x4ade80 : 0x7dd3fc);
        m3DiamondMat.emissive.setHex(st.mission3Solved ? 0x16a34a : 0x0ea5e9);
      }

      // Mission 4 visual cardinality pawns
      if (mission4Group.visible) {
        const cType = st.mission4ChallengeType;
        const isMany = cType === 'mandatory-many' || cType === 'optional-many';
        const isOpt = cType === 'optional-one' || cType === 'optional-many';
        m4RightPawns.forEach((p, idx) => {
          p.mesh.visible = isMany ? true : idx === 1;
          p.mesh.position.y = 1.2 + Math.sin(t * 2.8 + idx) * 0.14;
          p.mat.opacity = isOpt ? 0.55 + Math.sin(t * 3.2) * 0.35 : 1.0;
        });
        m4Links.forEach((lnk, idx) => {
          lnk.visible = isMany ? true : idx === 1;
        });
      }

      // Smooth Camera Choreography per Screen
      if (st.screen === 'welcome') {
        targetCamPos.set(Math.sin(t * 0.22) * 4.5, 7.0, 18.0);
        targetLookAt.set(0, 2.6, -1.0);
      } else if (st.screen === 'groups') {
        targetCamPos.set(0, 3.8, 12.2);
        targetLookAt.set(0, 1.5, 4.2);
      } else if (st.screen === 'missions') {
        targetCamPos.set(Math.sin(t * 0.18) * 3.0, 9.8, 17.5);
        targetLookAt.set(0, 2.2, -1.5);
      } else if (st.screen === 'victory') {
        targetCamPos.set(Math.sin(t * 0.35) * 1.8, 2.4, 12.6);
        targetLookAt.set(0.6, -0.35, 4.2);
      } else if (isPlay && m === 1) {
        targetCamPos.set(0, 4.2, 14.5);
        targetLookAt.set(0, 1.4, 4.0);
      } else if (isPlay && m === 2) {
        targetCamPos.set(0, 3.6, 12.4);
        targetLookAt.set(0, 1.4, 4.8);
      } else if (isPlay && m === 3) {
        targetCamPos.set(0, 3.8, 13.0);
        targetLookAt.set(0, 1.8, 4.8);
      } else if (isPlay && m === 4) {
        targetCamPos.set(0, 3.8, 12.6);
        targetLookAt.set(0, 1.6, 5.0);
      } else {
        // Mission 5: grand view of school data tower repairing
        targetCamPos.set(Math.sin(t * 0.16) * 2.8, 6.2, 15.8);
        targetLookAt.set(0, 3.5, -2.5);
      }

      camera.position.lerp(targetCamPos, 0.055);
      currentLookAt.lerp(targetLookAt, 0.07);
      camera.lookAt(currentLookAt);

      // Update 3D burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vy -= 9.8 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += 5 * dt;
        p.mesh.rotation.y += 4 * dt;
        const sc = Math.max(p.life / 1.8, 0.01);
        p.mesh.scale.setScalar(sc);
        if (p.life <= 0) {
          particleGroup.remove(p.mesh);
          p.mesh.material.dispose();
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="world-canvas-container" aria-label="Persekitaran 3D Mission Data World" />;
}
