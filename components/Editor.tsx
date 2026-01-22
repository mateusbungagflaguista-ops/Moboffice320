
import React, { useState, useEffect } from 'react';
import { LuminaDoc, DocType } from '../types';
import { luminaTransform } from '../services/geminiService';
import MusicEditor from './MusicEditor';
import SpreadsheetEditor from './SpreadsheetEditor';
import PresentationEditor from './PresentationEditor';

interface EditorProps {
  doc: LuminaDoc;
  onUpdate: (content: string) => void;
  onRename: (title: string) => void;
  onClose: () => void;
}

const Editor: React.FC<EditorProps> = ({ doc, onUpdate, onRename, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const handleMagic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !isOnline) return;
    setIsProcessing(true);
    const result = await luminaTransform(doc.content, prompt);
    onUpdate(result);
    setPrompt('');
    setIsProcessing(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#020617]">
      <header className="h-24 border-b border-white/5 flex items-center justify-between px-8 bg-slate-950/50 backdrop-blur-3xl z-20">
        <div className="flex items-center gap-6 flex-1">
          <button onClick={onClose} title="Bazar" className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-slate-400 hover:text-white group">
            <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div className="flex flex-col">
            <input 
              value={doc.title} 
              onChange={(e) => onRename(e.target.value)}
              className="text-xl font-black bg-transparent border-none focus:outline-none text-white w-full max-w-xl placeholder:text-slate-700 italic tracking-tight"
              placeholder="Ficheiro sem nome..."
            />
            <div className="flex items-center gap-2 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Txilo {doc.type} Mode</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => window.print()} title="Mandar para Papel" className="hidden md:flex p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-slate-400 hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
          </button>
          <button onClick={onClose} className="premium-gradient text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:brightness-110 shadow-xl shadow-blue-500/10 transition-all active:scale-95">BAZAR</button>
        </div>
      </header>

      <div className="flex-1 overflow-auto custom-scrollbar p-6 md:p-12 flex flex-col items-center bg-[#020617] bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent)]">
        <div className="w-full max-w-5xl animate-slide-up">
          <div className="w-full bg-white text-slate-900 shadow-[0_0_100px_rgba(0,0,0,0.5)] rounded-[3rem] p-12 md:p-24 min-h-[90vh] relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 p-12 text-[10px] font-black text-slate-200 uppercase tracking-[0.4em] pointer-events-none no-print select-none">Lumina Kumbu Pro</div>
            {doc.type === DocType.SCORE ? (
              <MusicEditor content={doc.content} onChange={onUpdate} />
            ) : doc.type === DocType.SPREADSHEET ? (
              <SpreadsheetEditor content={doc.content} onChange={onUpdate} />
            ) : doc.type === DocType.PRESENTATION ? (
              <PresentationEditor content={doc.content} onChange={onUpdate} />
            ) : (
              <textarea
                className="w-full h-full min-h-[700px] resize-none focus:outline-none text-slate-800 text-xl md:text-2xl leading-[2] font-serif placeholder:text-slate-100"
                placeholder="Escreve aqui o teu mambo, solta a criatividade..."
                value={doc.content}
                onChange={(e) => onUpdate(e.target.value)}
              />
            )}
          </div>
        </div>
      </div>

      {isOnline && (
        <div className="px-8 pb-10 fixed bottom-0 left-0 right-0 flex justify-center pointer-events-none">
          <form 
            onSubmit={handleMagic}
            className="w-full max-w-4xl glass text-white shadow-2xl rounded-[2.5rem] p-4 flex items-center gap-4 pointer-events-auto border border-white/20 backdrop-blur-2xl"
          >
            <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center text-xs font-black italic shadow-lg">IA</div>
            <input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Arruma o texto, traduz para Kimbundu ou calcula o IVA 14%..."
              className="flex-1 bg-transparent border-none px-4 py-3 text-sm focus:outline-none placeholder:text-slate-500 font-medium"
              disabled={isProcessing}
            />
            <button 
              type="submit"
              className="bg-white text-slate-900 px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all disabled:opacity-50"
            >
              {isProcessing ? 'CALMA...' : 'DAR TOQUE'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Editor;
