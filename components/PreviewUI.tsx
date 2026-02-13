
import React from 'react';
import { UE, StudentInfo, PaperConfig } from '../types';

interface PreviewUIProps {
  student: StudentInfo;
  ues: UE[];
  summary: any;
  paper: PaperConfig;
}

const fmt = (val: number) => val.toFixed(2).replace('.', ',');

export const PreviewUI: React.FC<PreviewUIProps> = ({ student, ues, summary, paper }) => {
  const hasRattrapage = ues.some(ue => ue.items.some(it => it.rattrapage && it.rattrapage > 0));

  const getPreviewWidth = () => {
    switch (paper.size) {
        case 'A4': return '1120px';
        case 'LETTER': return '1056px';
        case 'A5': return '794px';
        default: return '1120px';
    }
  };

  const marginStyle = {
    paddingTop: `${paper.marginTop * 10}px`,
    paddingBottom: `${paper.marginBottom * 10}px`,
    paddingLeft: `${paper.marginLeft * 10}px`,
    paddingRight: `${paper.marginRight * 10}px`,
    width: getPreviewWidth(),
  };

  return (
    <div id="bulletin-pdf-root" className="bg-white shadow-2xl border border-slate-300 transition-all duration-300 origin-top-left mx-auto text-slate-900" style={marginStyle}>
      {/* Header */}
      <div className="flex justify-between items-start mb-6 border-b-2 border-[#1e3a8a] pb-4">
        <div className="flex items-center space-x-4">
          {paper.logoUrl && (
             <img src={paper.logoUrl} alt="Logo ISI" className="h-16 w-auto object-contain" crossOrigin="anonymous" />
          )}
          <div className="border-l-2 border-slate-200 pl-4">
            <div className="text-[#1e3a8a] font-black text-2xl uppercase leading-none">Groupe ISI</div>
            <div className="text-[#1e3a8a] font-bold uppercase text-[10px] tracking-[0.2em] mt-1">{student.domain || "Enseignement Supérieur"}</div>
          </div>
        </div>
        <div className="bg-[#1e3a8a] text-white px-6 py-4 rounded-bl-3xl font-black text-xl uppercase tracking-tighter">
          Bulletin de notes
        </div>
      </div>

      {/* Student Info Grid */}
      <div className="grid grid-cols-3 gap-x-6 gap-y-2 mb-8 text-[11px] bg-slate-50 border border-slate-200 p-4 rounded-xl">
        {[
          ["Année académique", student.year],
          ["Identifiant", student.id],
          ["Domaine", student.domain],
          ["Prénom & Nom", student.fullName, true],
          ["Sexe", student.gender],
          ["Mention", student.mention],
          ["Niveau d'étude", student.level],
          ["Spécialité", student.specialty],
          ["Date/Lieu Naiss.", student.birth]
        ].map(([label, value, bold], i) => (
          <div key={i} className="flex flex-col border-b border-slate-200 pb-1 overflow-hidden">
            <span className="font-bold text-slate-400 text-[8px] uppercase tracking-widest truncate">{label}</span>
            <span className={`${bold ? 'font-black text-[#1e3a8a] uppercase' : 'font-medium'} truncate`}>{value || "-"}</span>
          </div>
        ))}
      </div>

      {/* Main Table */}
      <table className="w-full text-[10px] border-collapse border border-slate-400 mb-8 table-fixed">
        <thead className="bg-[#1e3a8a] text-white">
          <tr className="uppercase font-bold text-[8px]">
            <th className="border border-slate-400 p-2 text-left w-[25%]">Matières / Unités</th>
            <th className="border border-slate-400 p-2 w-[8%]">MCC 40%</th>
            <th className="border border-slate-400 p-2 w-[8%]">EX 60%</th>
            {hasRattrapage && <th className="border border-slate-400 p-2 w-[8%] bg-amber-600">RT</th>}
            <th className="border border-slate-400 p-2 w-[8%]">Moy EC</th>
            <th className="border border-slate-400 p-2 w-[5%]">Coef</th>
            <th className="border border-slate-400 p-2 w-[8%]">M×C</th>
            <th className="border border-slate-400 p-2 w-[10%]">Moy UE</th>
            <th className="border border-slate-400 p-2 w-[10%]">Grade</th>
            <th className="border border-slate-400 p-2 w-[10%]">Obs.</th>
          </tr>
        </thead>
        <tbody>
          {ues.map((ue) => (
            <React.Fragment key={ue.id}>
              <tr className="bg-[#e2e8f0] font-bold text-[#1e3a8a] text-[9px]">
                <td className="border border-slate-400 p-2 truncate" title={ue.name}>{ue.id} - {ue.name}</td>
                <td className="border border-slate-400 p-2" colSpan={hasRattrapage ? 5 : 4}></td>
                <td className="border border-slate-400 p-2 text-center bg-[#bbf7d0] text-black text-xs">{fmt(ue.moy)}</td>
                <td className="border border-slate-400 p-2 text-center text-[7px] uppercase">{ue.grade}</td>
                <td className="border border-slate-400 p-2 text-center text-[7px] uppercase">{ue.moy >= 10 ? 'Validé' : 'Ajourné'}</td>
              </tr>
              {ue.items.map((item, idx) => (
                <tr key={item.name} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                  <td className="border border-slate-400 p-2 pl-4 italic truncate" title={item.name}>{item.name}</td>
                  <td className="border border-slate-400 p-2 text-center">{fmt(item.mcc)}</td>
                  <td className="border border-slate-400 p-2 text-center">{fmt(item.exam)}</td>
                  {hasRattrapage && <td className="border border-slate-400 p-2 text-center font-bold bg-amber-50">{item.rattrapage ? fmt(item.rattrapage) : '-'}</td>}
                  <td className="border border-slate-400 p-2 text-center font-bold">{fmt(item.moy)}</td>
                  <td className="border border-slate-400 p-2 text-center">{item.coef}</td>
                  <td className="border border-slate-400 p-2 text-center">{fmt(item.moy * item.coef)}</td>
                  <td className="border border-slate-400 p-2"></td>
                  <td className="border border-slate-400 p-2"></td>
                  <td className="border border-slate-400 p-2"></td>
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>

      {/* Summary Footer */}
      <div className="grid grid-cols-3 gap-6 items-end mt-4">
        <div className="border-2 border-[#1e3a8a] p-4 rounded-xl bg-slate-50">
            <h4 className="font-black text-[#1e3a8a] text-[9px] uppercase border-b border-slate-200 mb-2 pb-1">Résultat Semestriel</h4>
            <div className="text-2xl font-black text-[#1e3a8a]">{summary.avg}</div>
            <div className="text-[10px] font-bold text-green-700 uppercase italic mt-1">{summary.decision}</div>
        </div>
        
        <div className="flex flex-col items-center">
            <div className="bg-slate-100 p-2 border border-slate-200 rounded mb-1">
                <i className="fa-solid fa-qrcode text-3xl"></i>
            </div>
            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Vérification QR</span>
        </div>

        <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-slate-400 mb-6">Le Secrétaire Général</div>
            <div className="font-black text-[11px] uppercase border-b border-slate-300 inline-block">{student.fullName}</div>
            <div className="text-[8px] text-slate-400 italic mt-1">Fait à Ziguinchor, le {summary.date}</div>
        </div>
      </div>
    </div>
  );
};
