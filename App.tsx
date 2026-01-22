
import React, { useState, useEffect } from 'react';
import { DocType, LuminaDoc } from './types';
import Editor from './components/Editor';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [docs, setDocs] = useState<LuminaDoc[]>(() => {
    const saved = localStorage.getItem('lumina_premium_docs');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genPrompt, setGenPrompt] = useState('');
  const [hasKey, setHasKey] = useState(true);

  useEffect(() => {
    localStorage.setItem('lumina_premium_docs', JSON.stringify(docs));
  }, [docs]);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleOpenKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateWithIA = async () => {
    if (!genPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Tu és o motor do Lumina Office Pro. Gera um ficheiro profissional para o mercado de Angola.
        Contexto: Luanda, Kwanza (AOA), IVA 14%.
        Pedido: ${genPrompt}.
        Determina o tipo: DOCUMENT, SPREADSHEET ou SCORE.
        Responde APENAS em JSON: { "type": "DOCUMENT|SPREADSHEET|SCORE", "title": "Título do Mambo", "content": "conteúdo estruturado" }`,
        config: { 
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 1000 }
        }
      });
      
      const data = JSON.parse(response.text);
      const newDoc: LuminaDoc = {
        id: Math.random().toString(36).substr(2, 9),
        title: data.title || 'Novo Mambo',
        type: data.type as DocType,
        content: typeof data.content === 'string' ? data.content : JSON.stringify(data.content),
        updatedAt: Date.now()
      };
      setDocs([newDoc, ...docs]);
      setActiveId(newDoc.id);
      setGenPrompt('');
    } catch (e) {
      alert('Eish, deu mambo na rede. Verifica a tua net ou a chave IPK.');
    } finally {
      setIsGenerating(false);
    }
  };

  const createDoc = (type: DocType) => {
    const titles: Record<DocType, string> = {
      [DocType.DOCUMENT]: 'Novo Documento',
      [DocType.SPREADSHEET]: 'Contas do Kumbu',
      [DocType.PRESENTATION]: 'Exposição de Projecto',
      [DocType.SCORE]: 'Minha Música (Semba/Kizomba)',
      [DocType.UNIVERSAL]: 'Novo Ficheiro'
    };

    const newDoc: LuminaDoc = {
      id: Math.random().toString(36).substr(2, 9),
      title: titles[type],
      type,
      content: type === DocType.SPREADSHEET || type === DocType.PRESENTATION || type === DocType.SCORE ? '[]' : '',
      updatedAt: Date.now()
    };
    setDocs([newDoc, ...docs]);
    setActiveId(newDoc.id);
  };

  const activeDoc = docs.find(d => d.id === activeId);

  return (
    <div className="flex h-screen w-screen bg-[#020617] text-slate-100 overflow-hidden">
      {!hasKey && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter">LUMINA <span className="text-blue-500">PRO</span></h2>
            <p className="text-slate-400">Para desbloquear o motor de IA em Angola, precisas de activar a tua chave IPK (API Key).</p>
            <button 
              onClick={handleOpenKey}
              className="premium-gradient w-full py-4 rounded-2xl font-bold uppercase tracking-widest shadow-xl shadow-blue-500/20"
            >
              ACTIVAR CHAVE IPK
            </button>
            <p className="text-[10px] text-slate-500">Consulta a documentação em <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">ai.google.dev</a></p>
          </div>
        </div>
      )}

      {activeDoc ? (
        <Editor 
          doc={activeDoc} 
          onUpdate={(content) => setDocs(docs.map(d => d.id === activeId ? { ...d, content, updatedAt: Date.now() } : d))}
          onRename={(title) => setDocs(docs.map(d => d.id === activeId ? { ...d, title } : d))}
          onClose={() => setActiveId(null)}
        />
      ) : (
        <div className="flex-1 flex flex-col h-full">
          <header className="px-10 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
                  <span className="font-black text-white italic text-xl">L</span>
                </div>
                <h1 className="text-5xl font-extrabold tracking-tighter italic uppercase">Lumina<span className="text-blue-500 font-light">Kumbu</span></h1>
              </div>
              <p className="text-sm text-slate-400 font-medium max-w-md">O mambo está mais leve. Suíte de elite para a batalha diária em Luanda.</p>
            </div>
            
            <div className="flex items-center gap-4 bg-white/5 p-2 rounded-3xl border border-white/10 glass min-w-[300px]">
              <input 
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value)}
                placeholder="Ex: Faz uma factura proforma..."
                className="bg-transparent border-none px-4 py-3 text-sm flex-1 focus:outline-none placeholder:text-slate-600"
              />
              <button 
                onClick={generateWithIA}
                disabled={isGenerating}
                className="premium-gradient px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
              >
                {isGenerating ? 'A MANDAR VIR...' : 'GERAR Mambo'}
              </button>
            </div>
          </header>

          <main className="flex-1 px-10 overflow-auto custom-scrollbar pb-20 mt-8">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">Novo Txilo</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
              {[
                { type: DocType.DOCUMENT, label: 'Dossier', icon: '📄', desc: 'Actas e Relatórios' },
                { type: DocType.SPREADSHEET, label: 'Folha de Cálculo', icon: '📊', desc: 'Contas do Kumbu' },
                { type: DocType.PRESENTATION, label: 'Exposição', icon: '🖼️', desc: 'Pitch para Sócios' },
                { type: DocType.SCORE, label: 'Partitura', icon: '♪', desc: 'Música e Semba' },
              ].map((btn, i) => (
                <button 
                  key={btn.type}
                  onClick={() => createDoc(btn.type)}
                  className="animate-slide-up flex flex-col items-start p-8 bg-white/5 border border-white/5 rounded-[2.5rem] hover:border-blue-500 hover:bg-white/10 transition-all group relative overflow-hidden"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-500/10 transition-all" />
                  <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-3xl mb-8 shadow-2xl group-hover:scale-110 transition-transform group-hover:rotate-3">{btn.icon}</div>
                  <span className="font-black text-white text-xl tracking-tight">{btn.label}</span>
                  <span className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest group-hover:text-blue-400 transition-colors">{btn.desc}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-8">
              <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Teus Mambos Guardados</h2>
              <button onClick={() => setDocs([])} className="text-[10px] font-black text-red-500/50 hover:text-red-500 uppercase tracking-widest transition-colors">Limpar Tudo</button>
            </div>
            
            {docs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
                <div className="text-6xl mb-4 italic">📭</div>
                <p className="text-sm font-bold uppercase tracking-widest">Nada caxicado por aqui ainda.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {docs.map((doc, i) => (
                  <div 
                    key={doc.id}
                    onClick={() => setActiveId(doc.id)}
                    className="animate-slide-up glass p-6 rounded-[2rem] hover:bg-white/10 transition-all cursor-pointer group relative border border-white/5"
                    style={{ animationDelay: `${(i + 4) * 0.05}s` }}
                  >
                    <div className="flex justify-between items-start mb-8">
                      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">{doc.type === DocType.DOCUMENT ? '📄' : doc.type === DocType.SPREADSHEET ? '📊' : doc.type === DocType.PRESENTATION ? '🖼️' : '♪'}</div>
                      <span className="text-[9px] bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-full font-black uppercase tracking-widest">{doc.type}</span>
                    </div>
                    <h3 className="font-black text-white text-lg truncate mb-1 group-hover:text-blue-400 transition-colors">{doc.title}</h3>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.1em]">Actualizado: {new Date(doc.updatedAt).toLocaleDateString('pt-AO')}</p>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
};

export default App;
