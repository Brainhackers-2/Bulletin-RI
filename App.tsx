
import React, { useState, useCallback, useEffect } from 'react';
import { PreviewUI } from './components/PreviewUI';
import { EditorUI } from './components/EditorUI';
import { STUDENT, DATA_UES, SUMMARY, PAPER_CONFIG } from './constants';
import { StudentInfo, UE, PaperConfig } from './types';

// @ts-ignore
const { jsPDF } = window.jspdf;
// @ts-ignore
const html2canvas = window.html2canvas;

const STORAGE_KEYS = {
  STUDENT: 'isi_student_data',
  UES: 'isi_ues_data',
  SUMMARY: 'isi_summary_data',
  PAPER: 'isi_paper_config'
};

const App: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'preview'>('config');
  
  // Initialisation avec récupération du localStorage
  const [student, setStudent] = useState<StudentInfo>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENT);
    return saved ? JSON.parse(saved) : STUDENT;
  });
  
  const [ues, setUes] = useState<UE[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.UES);
    return saved ? JSON.parse(saved) : DATA_UES;
  });
  
  const [summary, setSummary] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUMMARY);
    return saved ? JSON.parse(saved) : SUMMARY;
  });
  
  const [paper, setPaper] = useState<PaperConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PAPER);
    return saved ? JSON.parse(saved) : PAPER_CONFIG;
  });

  // Sauvegarde automatique lors des changements
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(student));
  }, [student]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.UES, JSON.stringify(ues));
  }, [ues]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUMMARY, JSON.stringify(summary));
  }, [summary]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAPER, JSON.stringify(paper));
  }, [paper]);

  const handleReset = () => {
    if (window.confirm("Voulez-vous réinitialiser toutes les données aux valeurs par défaut de l'ISI ?")) {
      setStudent(STUDENT);
      setUes(DATA_UES);
      setSummary(SUMMARY);
      setPaper(PAPER_CONFIG);
      localStorage.clear();
    }
  };

  const handleDownloadPDF = useCallback(async () => {
    setIsExporting(true);
    try {
        const element = document.getElementById('bulletin-pdf-root');
        if (!element) return;

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            allowTaint: true
        });
        
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'px',
            format: paper.size.toLowerCase() as any
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Bulletin_${student.fullName.replace(/\s+/g, '_') || 'Etudiant'}.pdf`);
    } catch (error) {
        console.error("Erreur lors de la génération PDF :", error);
        alert("Erreur de génération. Vérifiez votre connexion.");
    } finally {
        setIsExporting(false);
    }
  }, [student.fullName, paper.size]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <header className="bg-[#1e3a8a] text-white py-3 px-4 md:py-4 md:px-8 shadow-lg sticky top-0 z-50 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center space-x-3 w-full sm:w-auto overflow-hidden">
          <div className="bg-white p-1.5 rounded-lg shrink-0">
            <i className="fa-solid fa-graduation-cap text-[#1e3a8a] text-xl"></i>
          </div>
          <div className="min-w-0 text-left">
            <h1 className="text-base md:text-lg font-bold leading-tight truncate">Groupe ISI</h1>
            <p className="text-[10px] text-blue-200 truncate uppercase tracking-tighter">Gestion Académique • Persistance Activée</p>
          </div>
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <button 
            onClick={handleReset}
            className="p-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-white transition-all text-sm"
            title="Réinitialiser les données"
          >
            <i className="fa-solid fa-rotate-left"></i>
          </button>
          <button 
            onClick={handleDownloadPDF}
            disabled={isExporting}
            className="flex-1 sm:flex-none bg-red-600 hover:bg-red-500 disabled:bg-red-400 text-white px-5 py-2.5 rounded-lg transition-all flex items-center justify-center space-x-2 text-sm font-bold shadow-md active:scale-95"
          >
            <i className={`fa-solid ${isExporting ? 'fa-spinner fa-spin' : 'fa-file-pdf'}`}></i>
            <span className="whitespace-nowrap">{isExporting ? 'Génération...' : 'Exporter PDF'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full p-3 md:p-8">
        <nav className="flex border-b border-slate-200 mb-6 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setActiveTab('config')}
            className={`px-4 md:px-8 py-3 font-bold text-[11px] md:text-sm uppercase tracking-wider transition-all border-b-2 whitespace-nowrap ${activeTab === 'config' ? 'border-[#1e3a8a] text-[#1e3a8a]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <i className="fa-solid fa-pen-to-square mr-2"></i>Saisie
          </button>
          <button 
            onClick={() => setActiveTab('preview')}
            className={`px-4 md:px-8 py-3 font-bold text-[11px] md:text-sm uppercase tracking-wider transition-all border-b-2 whitespace-nowrap ${activeTab === 'preview' ? 'border-[#1e3a8a] text-[#1e3a8a]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <i className="fa-solid fa-magnifying-glass mr-2"></i>Aperçu PDF
          </button>
        </nav>

        <div className="animate-fadeIn">
          {activeTab === 'config' && (
            <EditorUI 
              student={student} setStudent={setStudent}
              ues={ues} setUes={setUes}
              summary={summary} setSummary={setSummary}
              paper={paper} setPaper={setPaper}
            />
          )}

          {activeTab === 'preview' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded flex items-center gap-3">
                <i className="fa-solid fa-circle-info text-amber-600"></i>
                <p className="text-[10px] md:text-xs text-amber-800 font-medium">Les données sont sauvegardées automatiquement dans votre navigateur.</p>
              </div>
              <div className="overflow-x-auto pb-8 rounded-xl shadow-inner bg-slate-200/30 p-2 md:p-4">
                <div className="inline-block min-w-max">
                    <PreviewUI student={student} ues={ues} summary={summary} paper={paper} />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 text-[9px] uppercase tracking-[0.2em]">
        ISI Academic Export System • Les données restent enregistrées localement
      </footer>

      <style>{`
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
