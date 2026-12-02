export interface StudentPrayer {
  id: string;
  title: string;
  momentLabel: string;
  arabic: string;
  rumi: string;
  meaningEn: string;
  meaningMs: string;
  source: string;
}

export interface DhikrPreset {
  id: string;
  arabic: string;
  label: string;
  target: number;
}

export const STUDENT_PRAYERS: StudentPrayer[] = [
  {
    id: 'before-study',
    title: 'Doa Sebelum Belajar & Tambah Ilmu',
    momentLabel: 'Before Revision',
    arabic: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا',
    rumi: "Rabbi zidni 'ilman warzuqni fahman.",
    meaningEn: 'My Lord, increase me in knowledge and grant me true understanding.',
    meaningMs: 'Ya Tuhanku, tambahkanlah kepadaku ilmu dan kurniakanlah kefahaman yang baik.',
    source: 'Surah Taha 20:114 & Student Dua',
  },
  {
    id: 'musa-clarity',
    title: 'Doa Penerang Hati (Nabi Musa a.s.)',
    momentLabel: 'Clarity & Focus',
    arabic:
      'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي يَفْقَهُوا قَوْلِي',
    rumi: "Rabbishrah li sadri, wa yassir li amri, wahlul 'uqdatan min lisani, yafqahu qawli.",
    meaningEn:
      'My Lord, expand my chest for me, ease my task for me, and untie the knot from my tongue so they may understand my speech.',
    meaningMs:
      'Ya Tuhanku, lapangkanlah dadaku, permudahkanlah urusanku, dan lepaskanlah kekakuan daripada lidahku agar mereka memahami perkataanku.',
    source: 'Surah Taha 20:25–28',
  },
  {
    id: 'enter-exam-hall',
    title: 'Doa Masuk Dewan Peperiksaan',
    momentLabel: 'Entering Exam Hall',
    arabic:
      'رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَلْ لِي مِنْ لَدُنْكَ سُلْطَانًا نَصِيرًا',
    rumi: "Rabbi adkhilni mudkhala sidqin wa akhrijni mukhraja sidqin waj'al li min ladunka sultanan nasira.",
    meaningEn:
      'My Lord, cause me to enter a sound entrance and exit a sound exit, and grant me from Yourself a supporting authority.',
    meaningMs:
      'Ya Tuhanku, masukkanlah daku dengan masuk yang benar, keluarkanlah daku dengan keluar yang benar, dan kurniakanlah kekuatan yang menolong daripada sisi-Mu.',
    source: 'Surah Al-Isra 17:80',
  },
  {
    id: 'ease-exam',
    title: 'Doa Dipermudahkan Menjawab Soalan',
    momentLabel: 'During Paper',
    arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    rumi: "Allahumma la sahla illa ma ja'altahu sahlan, wa Anta taj'alul hazna idha shi'ta sahlan.",
    meaningEn:
      'O Allah, there is no ease except in what You have made easy, and You make the difficult easy whenever You will.',
    meaningMs:
      'Ya Allah, tiada kemudahan melainkan apa yang Engkau jadikan mudah, dan Engkau menjadikan perkara yang sukar itu mudah apabila Engkau menghendakinya.',
    source: 'Sahih Ibn Hibban',
  },
  {
    id: 'tawakkal',
    title: 'Doa Ketenangan, Ingatan & Tawakal',
    momentLabel: 'Calm & Tawakal',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ، بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ',
    rumi: "Hasbunallahu wa ni'mal wakil. Bismillahi tawakkaltu 'alallah.",
    meaningEn:
      'Sufficient for us is Allah, and He is the best Disposer of affairs. In the name of Allah, I place my trust in Allah.',
    meaningMs:
      'Cukuplah Allah menjadi penolong kami dan Dialah sebaik-baik pelindung. Dengan nama Allah, aku bertawakal kepada Allah.',
    source: 'Surah Ali-Imran 3:173 & Sunan Abi Dawud',
  },
];

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: 'ya-hayyu',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    label: 'Ya Hayyu Ya Qayyum',
    target: 33,
  },
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    label: 'SubhanAllahi wa bihamdihi',
    target: 33,
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    label: 'Salawat ke atas Nabi',
    target: 11,
  },
];
