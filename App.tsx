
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

  useEffect(() => {
    localStorage.setItem('lumina_premium_docs', JSON.stringify(docs));
  }, [docs]);

  const generateWithIA = async () => {
    if (!genPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Gere um ficheiro profissional para o sistema Lumina Office. 
        Pedido do utilizador: ${genPrompt}. 
        Determine o tipo (DOCUMENT, SPREADSHEET ou SCORE). 
        Se for SPREADSHEET ou SCORE, retorne apenas o JSON puro da estrutura (array de strings ou array de notas). 
        Se for DOCUMENT, retorne o texto formatado.
        Responda obrigatoriamente neste formato JSON: { "type": "DOCUMENT|SPREADSHEET|SCORE", "title": "Título", "content": "conteúdo ou json string" }`,
        config: { responseMimeType: "application/json" }
      });
      
      const data = JSON.parse(response.text);
      const newDoc: LuminaDoc = {
        id: Math.random().toString(36).substr(2, 9),
        title: data.title || 'Ficheiro Gerado',
        type: data.type as DocType,
        content: data.content,
        updatedAt: Date.now()
      };
      setDocs([newDoc, ...docs]);
      setActiveId(newDoc.id);
      setGenPrompt('');
    } catch (e) {
      alert('Erro ao gerar documento. Verifique a sua ligação.');
    } finally {
      setIsGenerating(false);
    }
  };

  const createDoc = (type: DocType) => {
    const titles: Record<DocType, string> = {
      [DocType.DOCUMENT]: 'Novo Documento',
      [DocType.SPREADSHEET]: 'Nova Folha de Cálculo',
      [DocType.PRESENTATION]: 'Nova Apresentação',
      [DocType.SCORE]: 'Nova Partitura',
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
    <div className="flex h-screen w-screen bg-[#0f172a] text-slate-100 overflow-hidden">
      {activeDoc ? (
        <Editor 
          doc={activeDoc} 
          onUpdate={(content) => setDocs(docs.map(d => d.id === activeId ? { ...d, content, updatedAt: Date.now() } : d))}
          onRename={(title) => setDocs(docs.map(d => d.id === activeId ? { ...d, title } : d))}
          onClose={() => setActiveId(null)}
        />
      ) : (
        <div className="flex-1 flex flex-col h-full">
          <header className="px-10 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <span className="font-black text-white italic">L</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tighter italic">LUMINA<span className="text-blue-500 font-light">PRO</span></h1>
              </div>
              <p className="text-sm text-slate-400 font-medium max-w-md">Suíte de escritório inteligente e offline, desenhada para a excelência em Angola.</p>
            </div>
            
            <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10 glass">
              <input 
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value)}
                placeholder="Ex: Criar factura para prestação de serviços..."
                className="bg-transparent border-none px-4 py-2 text-sm w-64 focus:outline-none"
              />
              <button 
                onClick={generateWithIA}
                disabled={isGenerating}
                className="premium-gradient px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50"
              >
                {isGenerating ? 'A GERAR...' : 'GERAR COM IA'}
              </button>
            </div>
          </header>

          <main className="flex-1 px-10 overflow-auto custom-scrollbar pb-20">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {[
                { type: DocType.DOCUMENT, label: 'Documento', icon: '📄', desc: 'Relatórios e Cartas' },
                { type: DocType.SPREADSHEET, label: 'Folha de Cálculo', icon: '📊', desc: 'Gestão e Finanças' },
                { type: DocType.PRESENTATION, label: 'Apresentação', icon: '🖼️', desc: 'Slides e Pitch' },
                { type: DocType.SCORE, label: 'Partitura', icon: '♪', desc: 'Composição Musical' },
              ].map((btn, i) => (
                <button 
                  key={btn.type}
                  onClick={() => createDoc(btn.type)}
                  className="animate-slide-up flex flex-col items-start p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:border-blue-500 hover:bg-white/10 transition-all group"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-xl group-hover:scale-110 transition-transform">{btn.icon}</div>
                  <span className="font-bold text-white text-lg">{btn.label}</span>
                  <span className="text-xs text-slate-500 mt-1">{btn.desc}</span>
                </button>
              ))}
            </div>

            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em] mb-8">Ficheiros Guardados no Dispositivo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {docs.map((doc, i) => (
                <div 
                  key={doc.id}
                  onClick={() => setActiveId(doc.id)}
                  className="animate-slide-up glass p-6 rounded-[1.5rem] hover:bg-white/10 transition-all cursor-pointer group relative"
                  style={{ animationDelay: `${(i + 4) * 0.05}s` }}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-xl">{doc.type === DocType.DOCUMENT ? '📄' : doc.type === DocType.SPREADSHEET ? '📊' : doc.type === DocType.PRESENTATION ? '🖼️' : '♪'}</div>
                    <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded font-bold uppercase">{doc.type}</span>
                  </div>
                  <h3 className="font-bold text-white truncate mb-2">{doc.title}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Última edição em {new Date(doc.updatedAt).toLocaleDateString('pt-AO')}</p>
                </div>
              ))}
            </div>
          </main>
        </div>
      )}
    </div>
  );
};

export default App;
