export type SubjectId =
  | 'bm'
  | 'bi'
  | 'pi'
  | 'math'
  | 'sej'
  | 'bio'
  | 'fiz'
  | 'kim'
  | 'addmath';

export interface SpmSubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  codePrefix: string;
  notePlaceholder: string;
  starterPrompts: string[];
}

export interface SpmPaper {
  id: string;
  subjectId: SubjectId;
  code: string;
  title: string;
  dateLabel: string;
  isoDate: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
}

export interface SpmExamDay {
  isoDate: string;
  dateLabel: string;
  restDaysBefore: number;
  papers: SpmPaper[];
}

export const STUDENT_PROFILE = {
  name: 'Adam Rayyan',
  classroom: '5 Theta',
  examTitle: 'Jadual SPM 2026 Saya',
  sourceAttribution: 'Lembaga Peperiksaan, KPM — Jadual Waktu Peperiksaan SPM 2026',
} as const;

export const SPM_SUBJECTS: SpmSubjectMeta[] = [
  {
    id: 'bm',
    name: 'Bahasa Melayu',
    shortName: 'BM',
    codePrefix: '1103',
    notePlaceholder:
      'Catat format karangan berpandu & respons terbuka, teknik rumusan, serta peribahasa penting...',
    starterPrompts: [
      'Format Karangan Respons Terhad & Terbuka',
      'Teknik Rumusan 8 markah isi + 2 kesimpulan',
      'Novel & Antologi Tingkatan 4–5',
    ],
  },
  {
    id: 'bi',
    name: 'Bahasa Inggeris',
    shortName: 'English',
    codePrefix: '1119',
    notePlaceholder:
      'Jot down essay structures (review, report, story), high-band vocabulary, and listening cues...',
    starterPrompts: [
      'Part 2 & Part 3 Writing idioms and cohesive devices',
      'Listening Part 1–4 focus keywords',
      'Reading inference & gapped text tips',
    ],
  },
  {
    id: 'pi',
    name: 'Pendidikan Islam',
    shortName: 'P. Islam',
    codePrefix: '1223',
    notePlaceholder:
      'Ringkaskan ayat hafazan & kefahaman, hadis pilihan, hukum tajwid, ibadat, serta tokoh Islam...',
    starterPrompts: [
      'Hadis Pilihan Tingkatan 4 & 5',
      'Hukum Muamalat, Munakahat & Jenayah',
      'Tamadun & Tokoh Islam (Imam Syafie, Salahuddin)',
    ],
  },
  {
    id: 'math',
    name: 'Matematik',
    shortName: 'Math',
    codePrefix: '1449',
    notePlaceholder:
      'Senaraikan rumus graf fungsi, penjelmaan, kebarangkalian, sukatan serakan, dan cukai/insurans...',
    starterPrompts: [
      'Matriks & Persamaan Serentak Kertas 2',
      'Graf Gerakan & Pelan dan Dongakan',
      'Matematik Pengguna: Percukaian & Insurans',
    ],
  },
  {
    id: 'sej',
    name: 'Sejarah',
    shortName: 'Sejarah',
    codePrefix: '1249',
    notePlaceholder:
      'Susun garis masa kemerdekaan, Perlembagaan Persekutuan, pembentukan Malaysia, dan isi KBAT...',
    starterPrompts: [
      'Bab 1–5 Tingkatan 4: Kesultanan Melayu & Nasionalisme',
      'Perlembagaan, Pilihan Raya & Kemerdekaan 1957',
      'Pembentukan Malaysia 1963 & Dasar Luar',
    ],
  },
  {
    id: 'bio',
    name: 'Biologi',
    shortName: 'Biologi',
    codePrefix: '4551',
    notePlaceholder:
      'Nota respirasi sel, fotosintesis, koordinasi saraf & hormon, pewarisan genetik, dan ekosistem...',
    starterPrompts: [
      'Mitosis vs Meiosis & Pewarisan Mendel',
      'Mekanisme Pengawalaturan Suhu & Osmoregulasi',
      'Struktur Esei Kertas 2 (Fakta + Huraian + Contoh)',
    ],
  },
  {
    id: 'fiz',
    name: 'Fizik',
    shortName: 'Fizik',
    codePrefix: '4531',
    notePlaceholder:
      'Catat formula daya & gerakan, Prinsip Archimedes & Bernoulli, gelombang, elektrik, dan fizik nuklear...',
    starterPrompts: [
      'Hukum Newton, Momentum & Impuls (F = ma)',
      'Gelombang, Pembiasan Cahaya & Kanta',
      'Aruhan Elektromagnet & Transformator',
    ],
  },
  {
    id: 'kim',
    name: 'Kimia',
    shortName: 'Kimia',
    codePrefix: '4541',
    notePlaceholder:
      'Hafal persamaan kimia seimbang, pengiraan mol, tindak balas redoks, termokimia, dan sebatian karbon...',
    starterPrompts: [
      'Pengiraan Mol & Stoikiometri (n = m/M, MV/1000)',
      'Siri Elektrokimia & Sel Kimia vs Elektrolisis',
      'Sebatian Karbon: Alkana, Alkena, Alkohol, Ester',
    ],
  },
  {
    id: 'addmath',
    name: 'Matematik Tambahan',
    shortName: 'Add Math',
    codePrefix: '3472',
    notePlaceholder:
      'Rumus pembezaan, pengamiran, janjang aritmetik & geometri, vektor, dan taburan normal...',
    starterPrompts: [
      'Pembezaan: Titik Pusingan & Kadar Perubahan',
      'Pengamiran: Luas di Bawah Lengkung & Isipadu',
      'Taburan Kebarangkalian Binomial & Normal (Skor-Z)',
    ],
  },
];

export const SPM_EXAM_DAYS: SpmExamDay[] = [
  {
    isoDate: '2026-11-23',
    dateLabel: 'Isnin, 23 November 2026',
    restDaysBefore: 0,
    papers: [
      {
        id: '1103-4',
        subjectId: 'bm',
        code: '1103/4',
        title: 'Bahasa Melayu Kertas 4 (Ujian Mendengar)',
        dateLabel: 'Isnin, 23 November 2026',
        isoDate: '2026-11-23',
        timeLabel: '9:00 pagi – 9:30 pagi',
        startIso: '2026-11-23T09:00:00+08:00',
        endIso: '2026-11-23T09:30:00+08:00',
      },
      {
        id: '1103-1',
        subjectId: 'bm',
        code: '1103/1',
        title: 'Bahasa Melayu Kertas 1',
        dateLabel: 'Isnin, 23 November 2026',
        isoDate: '2026-11-23',
        timeLabel: '10:45 pagi – 12:45 tengah hari',
        startIso: '2026-11-23T10:45:00+08:00',
        endIso: '2026-11-23T12:45:00+08:00',
      },
      {
        id: '1103-2',
        subjectId: 'bm',
        code: '1103/2',
        title: 'Bahasa Melayu Kertas 2',
        dateLabel: 'Isnin, 23 November 2026',
        isoDate: '2026-11-23',
        timeLabel: '2:30 petang – 5:00 petang',
        startIso: '2026-11-23T14:30:00+08:00',
        endIso: '2026-11-23T17:00:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-11-24',
    dateLabel: 'Selasa, 24 November 2026',
    restDaysBefore: 0,
    papers: [
      {
        id: '1119-4',
        subjectId: 'bi',
        code: '1119/4',
        title: 'Bahasa Inggeris Kertas 4 (Ujian Mendengar)',
        dateLabel: 'Selasa, 24 November 2026',
        isoDate: '2026-11-24',
        timeLabel: '9:00 pagi – 9:40 pagi',
        startIso: '2026-11-24T09:00:00+08:00',
        endIso: '2026-11-24T09:40:00+08:00',
      },
      {
        id: '1119-1',
        subjectId: 'bi',
        code: '1119/1',
        title: 'Bahasa Inggeris Kertas 1',
        dateLabel: 'Selasa, 24 November 2026',
        isoDate: '2026-11-24',
        timeLabel: '11:00 pagi – 12:30 tengah hari',
        startIso: '2026-11-24T11:00:00+08:00',
        endIso: '2026-11-24T12:30:00+08:00',
      },
      {
        id: '1119-2',
        subjectId: 'bi',
        code: '1119/2',
        title: 'Bahasa Inggeris Kertas 2',
        dateLabel: 'Selasa, 24 November 2026',
        isoDate: '2026-11-24',
        timeLabel: '2:30 petang – 4:00 petang',
        startIso: '2026-11-24T14:30:00+08:00',
        endIso: '2026-11-24T16:00:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-11-25',
    dateLabel: 'Rabu, 25 November 2026',
    restDaysBefore: 0,
    papers: [
      {
        id: '1223-1',
        subjectId: 'pi',
        code: '1223/1',
        title: 'Pendidikan Islam Kertas 1',
        dateLabel: 'Rabu, 25 November 2026',
        isoDate: '2026-11-25',
        timeLabel: '8:15 pagi – 10:45 pagi',
        startIso: '2026-11-25T08:15:00+08:00',
        endIso: '2026-11-25T10:45:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-11-26',
    dateLabel: 'Khamis, 26 November 2026',
    restDaysBefore: 0,
    papers: [
      {
        id: '1449-1',
        subjectId: 'math',
        code: '1449/1',
        title: 'Matematik Kertas 1',
        dateLabel: 'Khamis, 26 November 2026',
        isoDate: '2026-11-26',
        timeLabel: '8:15 pagi – 9:45 pagi',
        startIso: '2026-11-26T08:15:00+08:00',
        endIso: '2026-11-26T09:45:00+08:00',
      },
      {
        id: '1449-2',
        subjectId: 'math',
        code: '1449/2',
        title: 'Matematik Kertas 2',
        dateLabel: 'Khamis, 26 November 2026',
        isoDate: '2026-11-26',
        timeLabel: '10:45 pagi – 1:15 petang',
        startIso: '2026-11-26T10:45:00+08:00',
        endIso: '2026-11-26T13:15:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-11-30',
    dateLabel: 'Isnin, 30 November 2026',
    restDaysBefore: 3,
    papers: [
      {
        id: '1249-1',
        subjectId: 'sej',
        code: '1249/1',
        title: 'Sejarah Kertas 1',
        dateLabel: 'Isnin, 30 November 2026',
        isoDate: '2026-11-30',
        timeLabel: '8:15 pagi – 9:15 pagi',
        startIso: '2026-11-30T08:15:00+08:00',
        endIso: '2026-11-30T09:15:00+08:00',
      },
      {
        id: '1249-2',
        subjectId: 'sej',
        code: '1249/2',
        title: 'Sejarah Kertas 2',
        dateLabel: 'Isnin, 30 November 2026',
        isoDate: '2026-11-30',
        timeLabel: '10:30 pagi – 1:00 petang',
        startIso: '2026-11-30T10:30:00+08:00',
        endIso: '2026-11-30T13:00:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-12-02',
    dateLabel: 'Rabu, 2 Disember 2026',
    restDaysBefore: 1,
    papers: [
      {
        id: '4551-1',
        subjectId: 'bio',
        code: '4551/1',
        title: 'Biologi Kertas 1',
        dateLabel: 'Rabu, 2 Disember 2026',
        isoDate: '2026-12-02',
        timeLabel: '8:15 pagi – 9:30 pagi',
        startIso: '2026-12-02T08:15:00+08:00',
        endIso: '2026-12-02T09:30:00+08:00',
      },
      {
        id: '4551-2',
        subjectId: 'bio',
        code: '4551/2',
        title: 'Biologi Kertas 2',
        dateLabel: 'Rabu, 2 Disember 2026',
        isoDate: '2026-12-02',
        timeLabel: '10:45 pagi – 1:15 petang',
        startIso: '2026-12-02T10:45:00+08:00',
        endIso: '2026-12-02T13:15:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-12-03',
    dateLabel: 'Khamis, 3 Disember 2026',
    restDaysBefore: 0,
    papers: [
      {
        id: '4531-1',
        subjectId: 'fiz',
        code: '4531/1',
        title: 'Fizik Kertas 1',
        dateLabel: 'Khamis, 3 Disember 2026',
        isoDate: '2026-12-03',
        timeLabel: '8:15 pagi – 9:30 pagi',
        startIso: '2026-12-03T08:15:00+08:00',
        endIso: '2026-12-03T09:30:00+08:00',
      },
      {
        id: '4531-2',
        subjectId: 'fiz',
        code: '4531/2',
        title: 'Fizik Kertas 2',
        dateLabel: 'Khamis, 3 Disember 2026',
        isoDate: '2026-12-03',
        timeLabel: '10:30 pagi – 1:00 petang',
        startIso: '2026-12-03T10:30:00+08:00',
        endIso: '2026-12-03T13:00:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-12-15',
    dateLabel: 'Selasa, 15 Disember 2026',
    restDaysBefore: 11,
    papers: [
      {
        id: '4541-1',
        subjectId: 'kim',
        code: '4541/1',
        title: 'Kimia Kertas 1',
        dateLabel: 'Selasa, 15 Disember 2026',
        isoDate: '2026-12-15',
        timeLabel: '8:15 pagi – 9:30 pagi',
        startIso: '2026-12-15T08:15:00+08:00',
        endIso: '2026-12-15T09:30:00+08:00',
      },
      {
        id: '4541-2',
        subjectId: 'kim',
        code: '4541/2',
        title: 'Kimia Kertas 2',
        dateLabel: 'Selasa, 15 Disember 2026',
        isoDate: '2026-12-15',
        timeLabel: '10:45 pagi – 1:15 petang',
        startIso: '2026-12-15T10:45:00+08:00',
        endIso: '2026-12-15T13:15:00+08:00',
      },
    ],
  },
  {
    isoDate: '2026-12-17',
    dateLabel: 'Khamis, 17 Disember 2026',
    restDaysBefore: 1,
    papers: [
      {
        id: '3472-1',
        subjectId: 'addmath',
        code: '3472/1',
        title: 'Matematik Tambahan Kertas 1',
        dateLabel: 'Khamis, 17 Disember 2026',
        isoDate: '2026-12-17',
        timeLabel: '8:15 pagi – 10:15 pagi',
        startIso: '2026-12-17T08:15:00+08:00',
        endIso: '2026-12-17T10:15:00+08:00',
      },
      {
        id: '3472-2',
        subjectId: 'addmath',
        code: '3472/2',
        title: 'Matematik Tambahan Kertas 2',
        dateLabel: 'Khamis, 17 Disember 2026',
        isoDate: '2026-12-17',
        timeLabel: '2:30 petang – 5:00 petang',
        startIso: '2026-12-17T14:30:00+08:00',
        endIso: '2026-12-17T17:00:00+08:00',
      },
    ],
  },
];

export const ALL_SPM_PAPERS: SpmPaper[] = SPM_EXAM_DAYS.flatMap((day) => day.papers);
