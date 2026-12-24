export const SCORING = {
  CORRECT_ANSWER: 10,
  EXPLANATION_BONUS: 5,
  MISSION_COMPLETE: 20,
  WRONG_ANSWER: 0,
};

export const TEAMS = [
  {
    id: 'alpha',
    name: 'TEAM ALPHA',
    mascotName: 'Astro Bot',
    mascotType: 'bot',
    emoji: '🤖',
    color: '#0ea5e9',
    hex: 0x38bdf8,
    soft: '#e0f2fe',
    dark: '#0369a1',
    membersCount: 4,
    motto: 'Pantas & Tepat Menjejak Data!',
  },
  {
    id: 'bravo',
    name: 'TEAM BRAVO',
    mascotName: 'Kucing Siber',
    mascotType: 'cat',
    emoji: '🐱',
    color: '#f43f5e',
    hex: 0xfb7185,
    soft: '#ffe4e6',
    dark: '#be123c',
    membersCount: 4,
    motto: 'Kreatif Membina Hubungan!',
  },
  {
    id: 'charlie',
    name: 'TEAM CHARLIE',
    mascotName: 'Burung Data',
    mascotType: 'owl',
    emoji: '🦉',
    color: '#eab308',
    hex: 0xfbbf24,
    soft: '#fef9c3',
    dark: '#a16207',
    membersCount: 4,
    motto: 'Bijaksana Menilai Atribut!',
  },
  {
    id: 'delta',
    name: 'TEAM DELTA',
    mascotName: 'Katak Piksel',
    mascotType: 'frog',
    emoji: '🐸',
    color: '#10b981',
    hex: 0x34d399,
    soft: '#dcfce7',
    dark: '#047857',
    membersCount: 4,
    motto: 'Lompatan Kekardinalan Hebat!',
  },
  {
    id: 'echo',
    name: 'TEAM ECHO',
    mascotName: 'Rubah Bintang',
    mascotType: 'fox',
    emoji: '🦊',
    color: '#8b5cf6',
    hex: 0xa78bfa,
    soft: '#ede9fe',
    dark: '#6d28d9',
    membersCount: 4,
    motto: 'Arkitek Utama ERD Sekolah!',
  },
];

export const MISSIONS = [
  {
    id: 1,
    code: 'MISI 1',
    title: 'PEMBURU ENTITI',
    englishTitle: 'Entity Hunter',
    objective:
      'Mengenal pasti entiti yang unik (orang, tempat, konsep atau peristiwa) dalam sistem pangkalan data sekolah.',
    color: '#f43f5e',
    softBg: '#ffe4e6',
    icon: '🔍',
    teacherAnswer:
      'Entiti yang betul (5): Murid (orang), Guru (orang), Bilik Darjah (tempat), Mata Pelajaran (konsep/benda), dan Pendaftaran Murid (peristiwa). Beg Sekolah BUKAN entiti pangkalan data sekolah kerana tidak direkod sebagai jadual data.',
  },
  {
    id: 2,
    code: 'MISI 2',
    title: 'PENGUMPUL ATRIBUT',
    englishTitle: 'Attribute Collector',
    objective:
      'Memadankan atribut bagi entiti MURID dan menentukan Kunci Primer (digariskan dalam ERD).',
    color: '#10b981',
    softBg: '#dcfce7',
    icon: '🧩',
    teacherAnswer:
      'Atribut sah bagi MURID (5): ID_Murid, Nama_Murid, Kelas, Tarikh_Lahir, No_Kad_Pengenalan. Warna_Baju BUKAN atribut sistem sekolah. Kunci Primer yang diterima: ID_Murid atau No_Kad_Pengenalan (unik bagi setiap murid dan digariskan dalam rajah ERD).',
  },
  {
    id: 3,
    code: 'MISI 3',
    title: 'PEMBINA PERHUBUNGAN',
    englishTitle: 'Relationship Builder',
    objective:
      'Menghubungkan entiti MURID dan KELAS menggunakan kata kerja yang tepat dalam simbol bentuk permata.',
    color: '#0ea5e9',
    softBg: '#e0f2fe',
    icon: '💎',
    teacherAnswer:
      'Perhubungan yang betul: "Ditempatkan dalam" (MURID ditempatkan dalam KELAS). Perhubungan sentiasa dilabelkan dengan kata kerja dan diwakilkan dalam bentuk permata (diamond).',
  },
  {
    id: 4,
    code: 'MISI 4',
    title: 'CABARAN KEKARDINALAN',
    englishTitle: 'Cardinality Challenge',
    objective:
      'Memahami Kekardinalan Minimum dan Kekardinalan Maksimum serta memadankan 4 simbol kekardinalan ERD.',
    color: '#eab308',
    softBg: '#fef9c3',
    icon: '⚡',
    teacherAnswer:
      '1) Mandatori Satu (||): min 1, maks 1. 2) Mandatori Banyak (|<): min 1, maks banyak. 3) Opsyenal Satu (O|): min 0, maks 1. 4) Opsyenal Banyak (O<): min 0, maks banyak.',
  },
  {
    id: 5,
    code: 'MISI 5',
    title: 'PEMBINA UTAMA ERD',
    englishTitle: 'ERD Master Builder',
    objective:
      'Melakar ERD lengkap bagi senario Sistem Pendaftaran Murid (Entiti, Atribut, Kunci Primer, Perhubungan & Kekardinalan).',
    color: '#8b5cf6',
    softBg: '#ede9fe',
    icon: '🏆',
    teacherAnswer:
      'Entiti: MURID & KELAS. Atribut MURID: ID_Murid (Kunci Primer digariskan), Nama_Murid, Kelas. Atribut KELAS: Kod_Kelas (Kunci Primer digariskan), Nama_Kelas. Perhubungan: "Ditempatkan dalam". Kekardinalan: MURID (Mandatori Banyak |<) — KELAS (Mandatori Satu ||).',
  },
];

export const MISSION_1_OBJECTS = [
  {
    id: 'murid',
    name: 'Murid',
    category: 'Orang',
    emoji: '🧑‍🎓',
    isEntity: true,
    explanation:
      'BETUL! MURID ialah entiti (kategori orang) yang mempunyai maklumat unik seperti ID dan nama untuk disimpan dalam pangkalan data.',
  },
  {
    id: 'guru',
    name: 'Guru',
    category: 'Orang',
    emoji: '👩‍🏫',
    isEntity: true,
    explanation:
      'BETUL! GURU ialah entiti (kategori orang) yang maklumatnya seperti No_Kakitangan dan Nama_Guru disimpan sebagai rekod.',
  },
  {
    id: 'bilik_darjah',
    name: 'Bilik Darjah',
    category: 'Tempat',
    emoji: '🏫',
    isEntity: true,
    explanation:
      'BETUL! BILIK DARJAH / KELAS ialah entiti (kategori tempat) yang mempunyai kod kelas dan nama kelas tersendiri.',
  },
  {
    id: 'mata_pelajaran',
    name: 'Mata Pelajaran',
    category: 'Konsep / Benda',
    emoji: '📘',
    isEntity: true,
    explanation:
      'BETUL! MATA PELAJARAN ialah entiti (konsep akademik) yang mempunyai kod subjek dan nama subjek untuk direkodkan.',
  },
  {
    id: 'beg_sekolah',
    name: 'Beg Sekolah',
    category: 'Objek Peribadi',
    emoji: '🎒',
    isEntity: false,
    explanation:
      'BUKAN ENTITI PANGKALAN DATA SEKOLAH! Walaupun beg sekolah ialah objek fizikal, sistem pendaftaran sekolah tidak menyimpan jadual data bagi beg sekolah murid.',
  },
  {
    id: 'pendaftaran_murid',
    name: 'Pendaftaran Murid',
    category: 'Peristiwa',
    emoji: '📋',
    isEntity: true,
    explanation:
      'BETUL! PENDAFTARAN MURID ialah entiti (kategori peristiwa/transaksi) yang merekod tarikh dan maklumat pendaftaran murid.',
  },
];

export const MISSION_2_ATTRIBUTES = [
  {
    id: 'ID_Murid',
    label: 'ID_Murid',
    valid: true,
    isPrimaryKeyCandidate: true,
    hint: 'Nombor pengenalan unik murid di sekolah',
    explanation:
      'ID_Murid ialah atribut sah dan sangat sesuai sebagai Kunci Primer kerana nilainya unik bagi setiap murid.',
  },
  {
    id: 'Nama_Murid',
    label: 'Nama_Murid',
    valid: true,
    isPrimaryKeyCandidate: false,
    hint: 'Nama penuh murid',
    explanation:
      'Nama_Murid ialah atribut bagi MURID, tetapi bukan Kunci Primer kerana dua murid mungkin berkongsi nama yang sama.',
  },
  {
    id: 'Kelas',
    label: 'Kelas',
    valid: true,
    isPrimaryKeyCandidate: false,
    hint: 'Nama tingkatan/kelas murid',
    explanation:
      'Kelas ialah atribut sah bagi MURID, tetapi dikongsi oleh ramai murid jadi tidak unik.',
  },
  {
    id: 'Tarikh_Lahir',
    label: 'Tarikh_Lahir',
    valid: true,
    isPrimaryKeyCandidate: false,
    hint: 'Tarikh kelahiran murid',
    explanation:
      'Tarikh_Lahir ialah atribut sah bagi MURID, tetapi lebih daripada seorang murid boleh lahir pada tarikh yang sama.',
  },
  {
    id: 'Warna_Baju',
    label: 'Warna_Baju',
    valid: false,
    isPrimaryKeyCandidate: false,
    hint: 'Warna pakaian harian',
    explanation:
      'Warna_Baju TIDAK berkaitan dengan rekod rasmi entiti MURID dalam sistem pangkalan data sekolah.',
  },
  {
    id: 'No_Kad_Pengenalan',
    label: 'No_Kad_Pengenalan',
    valid: true,
    isPrimaryKeyCandidate: true,
    hint: 'Nombor MyKad / Kad Pengenalan unik',
    explanation:
      'No_Kad_Pengenalan ialah atribut sah dan bersifat unik (tiada murid berkongsi nombor sama), maka ia juga boleh dijadikan Kunci Primer!',
  },
];

export const MISSION_3_DATA = {
  entityLeft: 'MURID',
  entityRight: 'KELAS',
  prompt:
    'Pilih kata kerja perhubungan yang paling tepat untuk menyatukan entiti MURID dengan entiti KELAS dalam bentuk permata ERD.',
  options: [
    {
      id: 'ditempatkan_dalam',
      label: 'Ditempatkan dalam',
      isCorrect: true,
      explanation:
        'TEPAT SEKALI! Setiap MURID "ditempatkan dalam" sebuah KELAS. Perhubungan menghubungkan dua entiti dan sentiasa dilabelkan dengan kata kerja di dalam simbol permata (diamond).',
    },
    {
      id: 'meminjam',
      label: 'Meminjam',
      isCorrect: false,
      explanation:
        'Kurang tepat. Kata kerja "Meminjam" sesuai untuk perhubungan seperti MURID meminjam BUKU atau BARANG sukan, bukan KELAS.',
    },
    {
      id: 'mengajar',
      label: 'Mengajar',
      isCorrect: false,
      explanation:
        'Kurang tepat. Kata kerja "Mengajar" digunakan bagi entiti GURU mengajar MATAPELAJARAN atau KELAS.',
    },
    {
      id: 'mendaftar',
      label: 'Mendaftar',
      isCorrect: false,
      explanation:
        'Hampir! Dalam buku teks Sains Komputer Tingkatan 5, "Mendaftar" biasanya digunakan untuk MURID mendaftar MATAPELAJARAN atau KELAB, manakala penempatan murid ke bilik darjah ialah "Ditempatkan dalam".',
    },
  ],
  followUpQuestion: {
    question:
      'Soalan Bonus Pemahaman (+5 Markah): Mengapakah simbol bentuk PERMATA (Diamond) dilabelkan dengan kata kerja dalam ERD?',
    options: [
      {
        id: 'a',
        text: 'Untuk menunjukkan tindakan atau perkaitan bagaimana dua entiti berkongsi maklumat.',
        isCorrect: true,
      },
      {
        id: 'b',
        text: 'Untuk menggantikan nama kunci primer pada sesuatu entiti.',
        isCorrect: false,
      },
      {
        id: 'c',
        text: 'Untuk menyenaraikan semua atribut komposit dalam jadual.',
        isCorrect: false,
      },
    ],
  },
};

export const CARDINALITY_TYPES = [
  {
    id: 'mandatory-one',
    name: 'Mandatori Satu',
    shortDesc: 'Minimum = 1, Maksimum = 1',
    detail: 'Minimum dan maksimum data adalah satu.',
    color: '#0ea5e9',
    soft: '#e0f2fe',
  },
  {
    id: 'mandatory-many',
    name: 'Mandatori Banyak',
    shortDesc: 'Minimum = 1, Maksimum = Banyak',
    detail: 'Minimum data adalah satu dan maksimum data adalah banyak.',
    color: '#f43f5e',
    soft: '#ffe4e6',
  },
  {
    id: 'optional-one',
    name: 'Opsyenal Satu',
    shortDesc: 'Minimum = 0, Maksimum = 1',
    detail: 'Minimum data adalah kosong dan maksimum data adalah satu.',
    color: '#10b981',
    soft: '#dcfce7',
  },
  {
    id: 'optional-many',
    name: 'Opsyenal Banyak',
    shortDesc: 'Minimum = 0, Maksimum = Banyak',
    detail: 'Minimum data adalah kosong dan maksimum data adalah banyak.',
    color: '#8b5cf6',
    soft: '#ede9fe',
  },
];

export const MISSION_4_CHALLENGES = [
  {
    id: 1,
    correctType: 'mandatory-one',
    badge: 'Cabaran 1 / 4',
    title: 'Penempatan Seorang Murid ke Kelas',
    scenario:
      'Setiap seorang MURID wajib ditempatkan dalam sekurang-kurangnya SATU KELAS dan maksimum hanya SATU KELAS sahaja pada satu sesi persekolahan.',
    visualCaption: '1 MURID ──▶ Tepat 1 KELAS (Minimum: 1, Maksimum: 1)',
    minLabel: 'Minimum: 1 (Wajib ada kelas)',
    maxLabel: 'Maksimum: 1 (Satu kelas sahaja)',
    explanation:
      'Ini ialah MANDATORI SATU (||) kerana kekardinalan minimum ialah satu dan kekardinalan maksimum juga ialah satu.',
  },
  {
    id: 2,
    correctType: 'mandatory-many',
    badge: 'Cabaran 2 / 4',
    title: 'Bilangan Murid dalam Sebuah Kelas Aktif',
    scenario:
      'Setiap KELAS aktif mestilah mempunyai sekurang-kurangnya SEORANG MURID dan boleh menempatkan RAMAI MURID (contohnya 30 orang murid).',
    visualCaption: '1 KELAS ──▶ 1 atau Ramai MURID (Minimum: 1, Maksimum: Banyak)',
    minLabel: 'Minimum: 1 (Sekurang-kurangnya seorang)',
    maxLabel: 'Maksimum: Banyak (Ramai murid)',
    explanation:
      'Ini ialah MANDATORI BANYAK (|<) kerana kekardinalan minimum ialah satu (bar tegak) dan kekardinalan maksimum ialah banyak (kaki gagak).',
  },
  {
    id: 3,
    correctType: 'optional-one',
    badge: 'Cabaran 3 / 4',
    title: 'Pelantikan Ketua Kelas',
    scenario:
      'Seorang MURID mungkin TIDAK dilantik menjadi Ketua Kelas (kosong) atau dilantik mengetuai paling banyak SATU KELAS sahaja.',
    visualCaption: '1 MURID ──▶ 0 atau 1 KELAS (Minimum: 0, Maksimum: 1)',
    minLabel: 'Minimum: 0 (Opsyenal / tidak wajib)',
    maxLabel: 'Maksimum: 1 (Paling banyak satu)',
    explanation:
      'Ini ialah OPSYENAL SATU (O|) kerana kekardinalan minimum ialah kosong (bulatan) dan kekardinalan maksimum ialah satu (bar tegak).',
  },
  {
    id: 4,
    correctType: 'optional-many',
    badge: 'Cabaran 4 / 4',
    title: 'Kelas Baharu Sebelum Agihan Murid',
    scenario:
      'Sebuah KELAS baharu yang baru dibuka mungkin BELUM mempunyai sebarang MURID lagi (kosong) atau boleh menempatkan RAMAI MURID apabila pendaftaran dibuka.',
    visualCaption: '1 KELAS Baharu ──▶ 0 atau Ramai MURID (Minimum: 0, Maksimum: Banyak)',
    minLabel: 'Minimum: 0 (Boleh kosong dahulu)',
    maxLabel: 'Maksimum: Banyak (Ramai murid)',
    explanation:
      'Ini ialah OPSYENAL BANYAK (O<) kerana kekardinalan minimum ialah kosong (bulatan) dan kekardinalan maksimum ialah banyak (kaki gagak).',
  },
];

export const MISSION_5_DATA = {
  scenarioTitle: 'Senario Sistem Pendaftaran Murid Sekolah',
  scenarioText:
    'Sebuah institusi pendidikan ingin membangunkan sistem pangkalan data untuk menguruskan pendaftaran murid. Sistem ini menyimpan maklumat murid dan maklumat kelas. Setiap murid mempunyai ID murid yang unik, nama dan kelas. Setiap kelas mempunyai kod kelas yang unik dan nama kelas.',
  entityPool: [
    { id: 'MURID', label: 'MURID', valid: true },
    { id: 'KELAS', label: 'KELAS', valid: true },
    { id: 'KANTIN', label: 'KANTIN', valid: false },
    { id: 'BAS_SEKOLAH', label: 'BAS SEKOLAH', valid: false },
  ],
  attributePool: [
    { id: 'ID_Murid', label: 'ID_Murid', owner: 'MURID', isPk: true },
    { id: 'Nama_Murid', label: 'Nama_Murid', owner: 'MURID', isPk: false },
    { id: 'Kelas', label: 'Kelas', owner: 'MURID', isPk: false },
    { id: 'Kod_Kelas', label: 'Kod_Kelas', owner: 'KELAS', isPk: true },
    { id: 'Nama_Kelas', label: 'Nama_Kelas', owner: 'KELAS', isPk: false },
    { id: 'Hobi', label: 'Hobi', owner: null, isPk: false },
    { id: 'Warna_Kasut', label: 'Warna_Kasut', owner: null, isPk: false },
  ],
  relationshipPool: [
    { id: 'ditempatkan_dalam', label: 'ditempatkan dalam', valid: true },
    { id: 'membeli', label: 'membeli', valid: false },
    { id: 'memandu', label: 'memandu', valid: false },
  ],
  solution: {
    entityLeft: 'MURID',
    entityRight: 'KELAS',
    leftAttributes: ['ID_Murid', 'Nama_Murid', 'Kelas'],
    leftPk: 'ID_Murid',
    rightAttributes: ['Kod_Kelas', 'Nama_Kelas'],
    rightPk: 'Kod_Kelas',
    relationship: 'ditempatkan dalam',
    leftCardinality: 'mandatory-many', // di sebelah MURID (1 KELAS mempunyai 1..banyak MURID)
    rightCardinality: 'mandatory-one', // di sebelah KELAS (1 MURID ditempatkan dalam 1..1 KELAS)
    explanation:
      'Dalam ERD Sistem Pendaftaran Murid: Entiti MURID (Kunci Primer: ID_Murid digariskan; atribut: Nama_Murid, Kelas) dihubungkan dengan Entiti KELAS (Kunci Primer: Kod_Kelas digariskan; atribut: Nama_Kelas) melalui perhubungan bentuk permata "ditempatkan dalam". Setiap MURID ditempatkan dalam tepat satu KELAS (Mandatori Satu || di hujung KELAS), manakala setiap KELAS menempatkan sekurang-kurangnya seorang atau ramai MURID (Mandatori Banyak |< di hujung MURID).',
  },
};
