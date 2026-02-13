
import { UE, StudentInfo, PaperConfig } from './types';

export const STUDENT: StudentInfo = {
  year: "",
  id: "",
  fullName: "",
  gender: "",
  birth: "",
  domain: "",
  mention: "",
  specialty: "",
  level: ""
};

export const PAPER_CONFIG: PaperConfig = {
  size: 'A4',
  marginTop: 0.5,
  marginBottom: 0.5,
  marginLeft: 0.5,
  marginRight: 0.5,
  logoUrl: "https://tse3.mm.bing.net/th/id/OIP.yZRWju6SKpaq6k697e0NbAHaHa?rs=1&pid=ImgDetMain&o=7&rm=3"
};

export const DATA_UES: UE[] = [
  {
    id: "UE1 - ALA1101",
    name: "Algorithmique et Langage",
    moy: 0.00,
    grade: "Ajourné",
    items: [
      { name: "Algorithmique", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 },
      { name: "Langage C", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 }
    ]
  },
  {
    id: "UE2 - CGE1105",
    name: "Connaissances Générales",
    moy: 0.00,
    grade: "Ajourné",
    items: [
      { name: "Mathématiques Gén.", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 },
      { name: "Leadership & Dev.", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 },
      { name: "Anglais", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 }
    ]
  },
  {
    id: "UE3 - EMA1103",
    name: "Électronique et Maintenance",
    moy: 0.00,
    grade: "Ajourné",
    items: [
      { name: "Maintenance Info.", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 },
      { name: "Électricité", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 }
    ]
  },
  {
    id: "UE4 - RAR1102",
    name: "Réseaux et Architecture",
    moy: 0.00,
    grade: "Ajourné",
    items: [
      { name: "Fond. Réseaux CCNA1", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 },
      { name: "Architecture Ordi.", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 3 }
    ]
  },
  {
    id: "UE5 - SIN1104",
    name: "Système d'Information",
    moy: 0.00,
    grade: "Ajourné",
    items: [
      { name: "Analyse des SI", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 },
      { name: "Bureautique HTML/CSS", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 },
      { name: "Bureautique Word", mcc: 0.00, exam: 0.00, moy: 0.00, coef: 2 }
    ]
  }
];

export const SUMMARY = {
  totalCredits: "0/30",
  avg: "0.00/20",
  decision: "Ajourné",
  date: "07/04/2025"
};
