
import React, { useState, useCallback, useRef } from 'react';
import { CVData, LayoutType } from './types';
import { ResumeForm } from './components/ResumeForm';
import { ResumePreview } from './components/ResumePreview';
import { refineCVData, parseCVFromImage } from './services/geminiService';
import { Loader2, Download, Wand2, Eye, Edit3, ChevronRight, FileUp, Zap, BarChart3, Tag, Layout } from 'lucide-react';

const INITIAL_DATA: CVData = {
  personal: {
    fullName: '',
    phone: '',
    email: '',
    linkedin: '',
    location: '',
    professionalTitle: '',
    summary: '',
  },
  experience: [],
  education: [],
  certifications: [],
  skills: {
    technical: [],
    soft: [],
    languages: [],
  },
};

const LAYOUT_OPTIONS = [
  { id: LayoutType.MODERN_CORPORATE, name: 'Modern Corporate' },
  { id: LayoutType.EXECUTIVE_MINIMAL, name: 'Executive Minimal' },
  { id: LayoutType.TECH_FOCUS, name: 'Tech Developer' },
  { id: LayoutType.ACADEMIC_FORMAL, name: 'Academic Formal' },
  { id: LayoutType.CREATIVE_BOLD, name: 'Creative Bold' },
  { id: LayoutType.ATS_STANDARD, name: 'ATS Standard' },
  { id: LayoutType.DIRECTOR_TIMELINE, name: 'Director Timeline' },
  { id: LayoutType.STARTUP_MODERN, name: 'Startup Modern' },
  { id: LayoutType.MINIMALIST_SWISS, name: 'Minimalist Swiss' },
  { id: LayoutType.ELEGANT_SERIF, name: 'Elegant Serif' },
];

const App: React.FC = () => {
  const [cvData, setCvData] = useState<CVData>(INITIAL_DATA);
  const [isRefining, setIsRefining] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [layoutType, setLayoutType] = useState<LayoutType>(LayoutType.MODERN_CORPORATE);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpdateData = (newData: CVData) => {
    setCvData(newData);
  };

  const handleRefine = async () => {
    setIsRefining(true);
    try {
      const refined = await refineCVData(cvData);
      setCvData(refined);
      setActiveTab('preview');
    } catch (error) {
      console.error(error);
      alert('Error refining CV. Please check your connection or try again.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64Data = reader.result as string;
        const extractedData = await parseCVFromImage(base64Data, file.type);
        
        setCvData(prev => ({
          ...prev,
          ...extractedData,
          personal: {
            ...prev.personal,
            ...(extractedData.personal || {}),
          },
          skills: {
            ...prev.skills,
            ...(extractedData.skills || {}),
          },
          experience: extractedData.experience || prev.experience,
          education: extractedData.education || prev.education,
          certifications: extractedData.certifications || prev.certifications,
        }));
        
        setActiveTab('edit');
        alert('CV data imported successfully! You can now refine it with AI.');
      } catch (error) {
        console.error("Import error:", error);
        alert('Failed to parse the CV file. Please try a clearer image.');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-50 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">E</div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight hidden sm:block">Elite CV Architect</h1>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('edit')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'edit' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Edit3 size={16} />
            Edit
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Eye size={16} />
            Preview
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={handleImportClick}
            disabled={isImporting || isRefining}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm disabled:opacity-50"
          >
            {isImporting ? <Loader2 className="animate-spin" size={18} /> : <FileUp size={18} />}
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            onClick={handleRefine}
            disabled={isRefining || isImporting || !cvData.personal.fullName}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm disabled:opacity-50"
          >
            {isRefining ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
            <span className="hidden sm:inline">AI Refine</span>
          </button>
          
          {activeTab === 'preview' && (
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {isImporting && (
          <div className="no-print mb-8 p-12 bg-white border border-indigo-100 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 animate-pulse">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
              <Loader2 className="animate-spin" size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Scanning Document...</h2>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className={`no-print w-full lg:w-[450px] space-y-6 ${activeTab === 'preview' ? 'hidden lg:block' : ''}`}>
            <ResumeForm data={cvData} onUpdate={handleUpdateData} />
            {cvData.atsAnalysis && (
              <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 size={20} className="text-indigo-300" />
                    <h3 className="font-bold">ATS Score</h3>
                  </div>
                  <span className="text-2xl font-black text-white">{cvData.atsAnalysis.score}%</span>
                </div>
                <div className="w-full bg-indigo-950 rounded-full h-2">
                  <div className="bg-indigo-400 h-2 rounded-full transition-all duration-1000" style={{ width: `${cvData.atsAnalysis.score}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className={`flex-1 ${activeTab === 'edit' ? 'hidden lg:block' : 'w-full'}`}>
             {activeTab === 'preview' && (
               <div className="no-print space-y-6 mb-6">
                 <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-sm">
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                     <Layout size={14} />
                     Template Gallery
                   </div>
                   <div className="flex flex-wrap gap-2">
                     {LAYOUT_OPTIONS.map((opt) => (
                       <button
                          key={opt.id}
                          onClick={() => setLayoutType(opt.id)}
                          className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
                            layoutType === opt.id 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                          }`}
                       >
                         {opt.name}
                       </button>
                     ))}
                   </div>
                 </div>

                 {cvData.atsAnalysis && (
                   <div className="bg-white border border-indigo-100 p-5 rounded-2xl shadow-sm space-y-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Tag size={16} className="text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-900">Strategically Injected Keywords</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cvData.atsAnalysis.keywords.map((k, i) => (
                          <span key={i} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[11px] font-bold border border-indigo-100">
                            {k}
                          </span>
                        ))}
                      </div>
                   </div>
                 )}
               </div>
             )}
            
            <div className="bg-white shadow-2xl rounded-none md:rounded-xl overflow-hidden border border-slate-200 transition-all origin-top">
              <ResumePreview data={cvData} layout={layoutType} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
