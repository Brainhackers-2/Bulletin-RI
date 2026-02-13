
import React from 'react';
import { StudentInfo, UE, PaperConfig } from '../types';

interface EditorUIProps {
  student: StudentInfo;
  setStudent: (s: StudentInfo) => void;
  ues: UE[];
  setUes: (ues: UE[]) => void;
  summary: any;
  setSummary: (sum: any) => void;
  paper: PaperConfig;
  setPaper: (p: PaperConfig) => void;
}

const STUDENT_LABELS: Record<string, string> = {
  year: "Année académique",
  id: "Identifiant",
  fullName: "Prénom et Nom",
  gender: "Sexe",
  birth: "Date et Lieu de naissance",
  domain: "Domaine",
  mention: "Mention",
  specialty: "Spécialité",
  level: "Niveau d'étude"
};

export const EditorUI: React.FC<EditorUIProps> = ({ student, setStudent, ues, setUes, summary, setSummary, paper, setPaper }) => {
  
  const handleStudentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaper({ ...paper, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaperChange = (field: keyof PaperConfig, value: any) => {
    setPaper({ ...paper, [field]: value });
  };

  const handleGradeChange = (ueIdx: number, itemIdx: number, field: string, value: string) => {
    const newUes = [...ues];
    const val = parseFloat(value) || 0;
    
    // @ts-ignore
    newUes[ueIdx].items[itemIdx][field] = val;
    
    const item = newUes[ueIdx].items[itemIdx];
    const examFinal = item.rattrapage && item.rattrapage > 0 ? Math.max(item.exam, item.rattrapage) : item.exam;
    item.moy = (item.mcc * 0.4) + (examFinal * 0.6);
    
    const ueItems = newUes[ueIdx].items;
    const uePoints = ueItems.reduce((acc, it) => acc + (it.moy * it.coef), 0);
    const ueCoefs = ueItems.reduce((acc, it) => acc + it.coef, 0);
    newUes[ueIdx].moy = ueCoefs > 0 ? uePoints / ueCoefs : 0;
    
    if (newUes[ueIdx].moy >= 16) newUes[ueIdx].grade = "Très Bien";
    else if (newUes[ueIdx].moy >= 14) newUes[ueIdx].grade = "Bien";
    else if (newUes[ueIdx].moy >= 12) newUes[ueIdx].grade = "Assez Bien";
    else if (newUes[ueIdx].moy >= 10) newUes[ueIdx].grade = "Passable";
    else newUes[ueIdx].grade = "Ajourné";

    setUes(newUes);

    let totalPointsGlobal = 0;
    let totalCoefsGlobal = 0;
    newUes.forEach(u => {
      u.items.forEach(it => {
        totalPointsGlobal += (it.moy * it.coef);
        totalCoefsGlobal += it.coef;
      });
    });

    const globalAvg = totalCoefsGlobal > 0 ? totalPointsGlobal / totalCoefsGlobal : 0;
    
    let autoDecision = "Ajourné";
    if (globalAvg >= 16) autoDecision = "Très Bon travail";
    else if (globalAvg >= 14) autoDecision = "Bon travail";
    else if (globalAvg >= 12) autoDecision = "Assez Bien";
    else if (globalAvg >= 10) autoDecision = "Passable";

    setSummary({
      ...summary,
      avg: `${globalAvg.toFixed(2)}/20`,
      decision: autoDecision
    });
  };

  return (
    <div className="space-y-4 md:space-y-8 pb-10">
      <section className="bg-white p-4 md:p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-sm md:text-base font-bold text-[#1e3a8a] mb-4 uppercase tracking-wide">
          <i className="fa-solid fa-palette mr-2"></i> Configuration PDF
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="block text-[9px] font-bold text-slate-400 uppercase">Logo Établissement</label>
            <div className="flex items-center space-x-3">
              <img src={paper.logoUrl} alt="Logo" className="h-10 w-10 object-contain border rounded p-1 bg-slate-50" />
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" id="logo-upload" />
              <label htmlFor="logo-upload" className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded text-[10px] font-bold cursor-pointer">
                Modifier
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[9px] font-bold text-slate-400 uppercase">Taille Papier</label>
            <select value={paper.size} onChange={(e) => handlePaperChange('size', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="A4">A4 Standard</option>
              <option value="LETTER">Letter US</option>
              <option value="A5">A5 Compact</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[9px] font-bold text-slate-400 uppercase">Marges PDF (cm)</label>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center border rounded-lg bg-slate-50 px-2">
                <span className="text-[9px] text-slate-400 font-bold mr-2">G</span>
                <input type="number" step="0.1" value={paper.marginLeft} onChange={(e) => handlePaperChange('marginLeft', parseFloat(e.target.value))} className="w-full py-1.5 bg-transparent text-xs text-center" />
              </div>
              <div className="flex items-center border rounded-lg bg-slate-50 px-2">
                <span className="text-[9px] text-slate-400 font-bold mr-2">H</span>
                <input type="number" step="0.1" value={paper.marginTop} onChange={(e) => handlePaperChange('marginTop', parseFloat(e.target.value))} className="w-full py-1.5 bg-transparent text-xs text-center" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white p-4 md:p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-sm md:text-base font-bold text-[#1e3a8a] mb-4 uppercase tracking-wide">
          <i className="fa-solid fa-user-graduate mr-2"></i> Informations Étudiant
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {Object.keys(student).map((key) => (
            <div key={key} className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase truncate">
                {STUDENT_LABELS[key] || key}
              </label>
              <input 
                type="text" 
                name={key} 
                value={(student as any)[key]} 
                onChange={handleStudentChange} 
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 outline-none transition-all" 
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        {ues.map((ue, ueIdx) => (
          <div key={ue.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="min-w-0 flex-1">
                <span className="font-bold text-slate-700 text-xs md:text-sm block truncate">{ue.id} - {ue.name}</span>
                <div className="text-[8px] md:text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Grade: {ue.grade}</div>
              </div>
              <span className="bg-[#1e3a8a] text-white px-3 py-1 rounded-full text-[9px] md:text-xs font-bold shadow-sm">
                Moy: {ue.moy.toFixed(2)}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] md:text-xs text-left min-w-[700px]">
                <thead>
                  <tr className="text-slate-400 font-bold uppercase tracking-wider bg-slate-50/50">
                    <th className="p-3 border-b w-1/3">Matière</th>
                    <th className="p-3 border-b text-center">MCC (40%)</th>
                    <th className="p-3 border-b text-center">EX (60%)</th>
                    <th className="p-3 border-b text-center">RAT</th>
                    <th className="p-3 border-b text-center">COEF</th>
                    <th className="p-3 border-b text-center">MOY EC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ue.items.map((item, itIdx) => (
                    <tr key={itIdx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-semibold text-slate-700 break-words max-w-[150px]">{item.name}</td>
                      <td className="p-2 text-center">
                        <input type="number" step="0.1" value={item.mcc} onChange={(e) => handleGradeChange(ueIdx, itIdx, 'mcc', e.target.value)} className="w-14 px-1.5 py-1.5 border rounded-md text-center bg-white" />
                      </td>
                      <td className="p-2 text-center">
                        <input type="number" step="0.1" value={item.exam} onChange={(e) => handleGradeChange(ueIdx, itIdx, 'exam', e.target.value)} className="w-14 px-1.5 py-1.5 border rounded-md text-center bg-white" />
                      </td>
                      <td className="p-2 text-center">
                        <input type="number" step="0.1" value={item.rattrapage || 0} onChange={(e) => handleGradeChange(ueIdx, itIdx, 'rattrapage', e.target.value)} className="w-14 px-1.5 py-1.5 border rounded-md bg-amber-50 border-amber-200 text-amber-900 text-center" placeholder="-" />
                      </td>
                      <td className="p-2 text-center">
                         <input type="number" step="0.5" value={item.coef} onChange={(e) => handleGradeChange(ueIdx, itIdx, 'coef', e.target.value)} className="w-10 px-1.5 py-1.5 border border-blue-100 rounded-md font-bold text-blue-600 bg-blue-50 text-center" />
                      </td>
                      <td className="p-3 text-center font-bold text-blue-800 text-xs">{item.moy.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      <section className="bg-[#1e3a8a] text-white p-5 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-stretch gap-6">
        <div className="flex-1 space-y-1">
          <label className="block text-[8px] uppercase font-bold text-blue-300">Moyenne Générale</label>
          <div className="text-2xl md:text-4xl font-black">{summary.avg}</div>
        </div>
        <div className="flex-[2] space-y-2">
          <label className="block text-[8px] uppercase font-bold text-blue-300">Décision du Jury</label>
          <input 
            type="text" 
            value={summary.decision} 
            onChange={(e) => setSummary({...summary, decision: e.target.value})}
            className="bg-white/10 border border-white/20 text-white font-bold px-4 py-3 rounded-xl w-full outline-none focus:bg-white/20 transition-all text-xs"
          />
        </div>
        <div className="flex-1 space-y-2">
          <label className="block text-[8px] uppercase font-bold text-blue-300">Fait le</label>
          <input type="text" value={summary.date} onChange={(e) => setSummary({...summary, date: e.target.value})} className="bg-transparent border-b border-blue-400 text-sm md:text-base w-full outline-none py-1.5 focus:border-white" />
        </div>
      </section>
    </div>
  );
};
