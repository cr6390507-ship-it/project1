import { AcademicData } from '../types/academic';

export const STORAGE_KEY = 'it_dept_academic_data_v1';
export const LANG_STORAGE_KEY = 'it_dept_lang_v1';

export const defaultSeedData: AcademicData = {
  courses: [
    {
      id: 'c1',
      code: 'IT201',
      nameAr: 'هياكل البيانات والخوارزميات',
      nameEn: 'Data Structures & Algorithms',
      credits: 3,
      level: 3,
    },
    {
      id: 'c2',
      code: 'IT304',
      nameAr: 'نظم إدارة قواعد البيانات',
      nameEn: 'Database Management Systems',
      credits: 3,
      level: 5,
    },
    {
      id: 'c3',
      code: 'IT310',
      nameAr: 'شبكات الحاسب وأمن المعلومات',
      nameEn: 'Computer Networks & Security',
      credits: 4,
      level: 5,
    },
    {
      id: 'c4',
      code: 'IT402',
      nameAr: 'هندسة البرمجيات المتقدمة',
      nameEn: 'Advanced Software Engineering',
      credits: 3,
      level: 7,
    },
    {
      id: 'c5',
      code: 'IT415',
      nameAr: 'الذكاء الاصطناعي وتعلم الآلة',
      nameEn: 'Artificial Intelligence & ML',
      credits: 3,
      level: 7,
    },
  ],
  instructors: [
    {
      id: 'i1',
      nameAr: 'د. طارق المنصور',
      nameEn: 'Dr. Tariq Al-Mansoor',
      degreeAr: 'أستاذ مشارك',
      degreeEn: 'Associate Professor',
      email: 't.almansoor@univ.edu',
      specAr: 'قواعد البيانات والبيانات الضخمة',
      specEn: 'Databases & Big Data',
    },
    {
      id: 'i2',
      nameAr: 'د. سارة العتيبي',
      nameEn: 'Dr. Sarah Al-Otaibi',
      degreeAr: 'أستاذ مساعد',
      degreeEn: 'Assistant Professor',
      email: 's.alotaibi@univ.edu',
      specAr: 'هندسة البرمجيات والخوارزميات',
      specEn: 'Software Engineering & Algorithms',
    },
    {
      id: 'i3',
      nameAr: 'أ.د. خالد الهاشمي',
      nameEn: 'Prof. Khalid Al-Hashimi',
      degreeAr: 'أستاذ (بروفيسور)',
      degreeEn: 'Professor',
      email: 'k.alhashimi@univ.edu',
      specAr: 'الأمن السيبراني والشبكات',
      specEn: 'Cybersecurity & Networks',
    },
    {
      id: 'i4',
      nameAr: 'م. ريم الزهراني',
      nameEn: 'Eng. Reem Al-Zahrani',
      degreeAr: 'محاضر',
      degreeEn: 'Lecturer',
      email: 'r.alzahrani@univ.edu',
      specAr: 'الذكاء الاصطناعي والرؤية الحاسوبية',
      specEn: 'AI & Computer Vision',
    },
  ],
  students: [
    {
      id: 's1',
      univId: '202310412',
      nameAr: 'أحمد عبدالله القحطاني',
      nameEn: 'Ahmed Abdullah Al-Qahtani',
      level: 5,
    },
    {
      id: 's2',
      univId: '202310489',
      nameAr: 'نورة سعد الدوسري',
      nameEn: 'Noura Saad Al-Dosari',
      level: 5,
    },
    {
      id: 's3',
      univId: '202410115',
      nameAr: 'عمر فهد الشمري',
      nameEn: 'Omar Fahad Al-Shammari',
      level: 3,
    },
    {
      id: 's4',
      univId: '202410203',
      nameAr: 'لمى محمد الحربي',
      nameEn: 'Lama Mohammed Al-Harbi',
      level: 3,
    },
    {
      id: 's5',
      univId: '202210874',
      nameAr: 'يوسف إبراهيم الغامدي',
      nameEn: 'Yousef Ibrahim Al-Ghamdi',
      level: 7,
    },
    {
      id: 's6',
      univId: '202210912',
      nameAr: 'شهد عبدالعزيز المطيري',
      nameEn: 'Shahad Abdulaziz Al-Mutairi',
      level: 7,
    },
    {
      id: 's7',
      univId: '202310530',
      nameAr: 'فيصل ناصر السبيعي',
      nameEn: 'Faisal Nasser Al-Subaie',
      level: 5,
    },
  ],
  offerings: [
    { id: 'o1', courseId: 'c2', instructorId: 'i1', section: 'S1' },
    { id: 'o2', courseId: 'c2', instructorId: 'i2', section: 'S2' },
    { id: 'o3', courseId: 'c1', instructorId: 'i2', section: 'S1' },
    { id: 'o4', courseId: 'c1', instructorId: 'i4', section: 'S2' },
    { id: 'o5', courseId: 'c3', instructorId: 'i3', section: 'S1' },
    { id: 'o6', courseId: 'c4', instructorId: 'i1', section: 'S1' },
    { id: 'o7', courseId: 'c5', instructorId: 'i4', section: 'S1' },
  ],
  enrollments: [
    { id: 'e1', studentId: 's1', offeringId: 'o1', date: '2026-09-02' },
    { id: 'e2', studentId: 's1', offeringId: 'o5', date: '2026-09-02' },
    { id: 'e3', studentId: 's2', offeringId: 'o2', date: '2026-09-03' },
    { id: 'e4', studentId: 's2', offeringId: 'o5', date: '2026-09-03' },
    { id: 'e5', studentId: 's7', offeringId: 'o1', date: '2026-09-04' },
    { id: 'e6', studentId: 's3', offeringId: 'o3', date: '2026-09-02' },
    { id: 'e7', studentId: 's4', offeringId: 'o4', date: '2026-09-03' },
    { id: 'e8', studentId: 's5', offeringId: 'o6', date: '2026-09-01' },
    { id: 'e9', studentId: 's5', offeringId: 'o7', date: '2026-09-01' },
    { id: 'e10', studentId: 's6', offeringId: 'o7', date: '2026-09-02' },
    { id: 'e11', studentId: 's6', offeringId: 'o6', date: '2026-09-04' },
  ],
};

function isValidAcademicData(
  parsed: Partial<AcademicData> | null | undefined
): parsed is AcademicData {
  return Boolean(
    parsed &&
      Array.isArray(parsed.courses) &&
      Array.isArray(parsed.instructors) &&
      Array.isArray(parsed.students) &&
      Array.isArray(parsed.offerings) &&
      Array.isArray(parsed.enrollments)
  );
}

export function loadLocalData(): AcademicData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AcademicData>;
      if (isValidAcademicData(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default seed data if storage is unavailable or corrupted
  }

  return structuredClone(defaultSeedData);
}

export function saveLocalData(data: AcademicData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors silently
  }
}
