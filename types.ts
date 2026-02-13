
export interface GradeItem {
  name: string;
  mcc: number;
  exam: number;
  rattrapage?: number;
  moy: number;
  coef: number;
}

export interface UE {
  id: string;
  name: string;
  moy: number;
  grade: string;
  items: GradeItem[];
}

export interface StudentInfo {
  year: string;
  id: string;
  fullName: string;
  gender: string;
  birth: string;
  domain: string;
  mention: string;
  specialty: string;
  level: string;
}

export interface PaperConfig {
  size: 'A4' | 'LETTER' | 'A5' | 'A6' | 'A7';
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  logoUrl?: string;
}
