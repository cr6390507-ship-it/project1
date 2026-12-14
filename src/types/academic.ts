export type Lang = 'ar' | 'en';

export type TabId =
  | 'dashboard'
  | 'reports'
  | 'offerings'
  | 'courses'
  | 'instructors'
  | 'students';

export interface Course {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  credits: number;
  level: number;
}

export interface Instructor {
  id: string;
  nameAr: string;
  nameEn: string;
  degreeAr: string;
  degreeEn: string;
  email: string;
  specAr: string;
  specEn: string;
}

export interface Student {
  id: string;
  univId: string;
  nameAr: string;
  nameEn: string;
  level: number;
}

export interface Offering {
  id: string;
  courseId: string;
  instructorId: string;
  section: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  offeringId: string;
  date: string;
}

export interface AcademicData {
  courses: Course[];
  instructors: Instructor[];
  students: Student[];
  offerings: Offering[];
  enrollments: Enrollment[];
}

export interface ToastMessage {
  id: number;
  text: string;
  isError?: boolean;
}
