
import React, { useState } from 'react';

interface Note {
  p: number; // pitch (altura)
  d: string; // duration symbol (figura)
  c: string; // clef (clave)
  a?: string; // accidental (acidente)
  v?: string; // dynamics (dinâmica)
  r?: boolean; // isRest (é pausa)
}

const MusicEditor: React.FC<{ content: string; onChange: (v: string) => void }> = ({ content, onChange }) => {
  const notes: Note[] = content ? JSON.parse(content) : [];
  const [selectedDur, setSelectedDur] = useState('q');
  const [selectedClef, setSelectedClef] = useState('G');
  const [selectedAcc, setSelectedAcc] = useState<string | undefined>(undefined);
  const [isRestMode, setIsRestMode] = useState(false);

  const add = (pitch: number) => {
    const newNotes = [...notes, { 
      p: pitch, 
      d: selectedDur, 
      c: selectedClef, 
      a: selectedAcc,
      r: isRestMode 
    }];
    onChange(JSON.stringify(newNotes));
  };

  const pop = (idx: number) => {
    onChange(JSON.stringify(notes.filter((_, i) => i !== idx)));
  };

  const symbols = {
    figures: { w: '𝅝', h: '𝅗𝅥', q: '𝅘𝅥', e: '𝅘𝅥𝅮', s: '𝅘𝅥𝅯' },
    rests: { w: '𝄻', h: '𝄼', q: '𝄽', e: '𝄾', s: '𝄿' },
    clefs: { G: '𝄞', F: '𝄢', C: '𝄡' },
    accidentals: { flat: '♭', natural: '♮', sharp: '♯' },
    dynamics: { pp: '𝆫', p: '𝆰', mp: '𝆱', mf: '𝆲', f: '𝆴', ff: '𝆵' }
  };

  return (
    <div className="w-full space-y-8 py-6">
      {/* Toolbar Superior - Paleta de Ferramentas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100 no-print">
        
        {/* Claves e Modos */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuração</label>
          <div className="flex gap-2">
            {Object.entries(symbols.clefs).map(([k, s]) => (
              <button 
                key={k} 
                onClick={() => setSelectedClef(k)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-3xl transition-all ${selectedClef === k ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400 hover:border-slate-300 border border-slate-200'}`}
              >
                {s}
              </button>
            ))}
            <div className="w-px h-10 bg-slate-200 mx-1" />
            <button 
              onClick={() => setIsRestMode(!isRestMode)}
              className={`flex-1 rounded-xl font-bold text-[10px] uppercase tracking-tighter transition-all border ${isRestMode ? 'bg-amber-500 border-amber-600 text-white shadow-inner' : 'bg-white border-slate-200 text-slate-500'}`}
            >
              {isRestMode ? 'Modo Pausa ATIVO' : 'Inserir Notas'}
            </button>
          </div>
        </div>

        {/* Figuras e Acidentes */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duração e Acidentes</label>
          <div className="flex gap-2">
            <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-sm overflow-x-auto custom-scrollbar">
              {Object.entries(symbols.figures).map(([k, s]) => (
                <button 
                  key={k} 
                  onClick={() => setSelectedDur(k)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-2xl transition-all ${selectedDur === k && !isRestMode ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  {isRestMode ? symbols.rests[k as keyof typeof symbols.rests] : s}
                </button>
              ))}
            </div>
            <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-sm">
              {Object.entries(symbols.accidentals).map(([k, s]) => (
                <button 
                  key={k} 
                  onClick={() => setSelectedAcc(selectedAcc === k ? undefined : k)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${selectedAcc === k ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Área da Pauta Musical */}
      <div className="relative group cursor-crosshair bg-white py-12 px-4 rounded-3xl border border-slate-100 shadow-inner overflow-x-auto custom-scrollbar min-h-[300px]">
        {/* Staff Lines (5 linhas) */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 space-y-[14px]">
          {[1,2,3,4,5].map(i => <div key={i} className="h-[1.5px] bg-slate-300 w-full" />)}
        </div>

        {/* Clave Ativa na Pauta */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[100px] text-slate-900 leading-none select-none">
          {symbols.clefs[selectedClef as keyof typeof symbols.clefs]}
        </div>

        {/* Interaction Canvas */}
        <div className="relative z-10 flex items-center gap-10 pl-32 pr-10 min-w-max h-48">
          {notes.map((n, i) => (
            <div 
              key={i} 
              onClick={() => pop(i)}
              className="relative w-12 group/note flex justify-center"
            >
              {/* Acidente visual */}
              {n.a && (
                <span className="absolute -left-4 text-2xl text-slate-700" style={{ top: `${45 - (n.p * 7)}px` }}>
                  {symbols.accidentals[n.a as keyof typeof symbols.accidentals]}
                </span>
              )}
              {/* Nota ou Pausa */}
              <div 
                className={`absolute text-6xl transition-all cursor-pointer ${n.r ? 'text-amber-600' : 'text-slate-900'} group-hover/note:text-red-500 group-hover/note:scale-110`}
                style={{ top: `${30 - (n.p * 7)}px` }}
              >
                {n.r ? symbols.rests[n.d as keyof typeof symbols.rests] : symbols.figures[n.d as keyof typeof symbols.figures]}
              </div>
              {/* Linhas suplementares se necessário */}
              {Math.abs(n.p) > 5 && (
                <div className="absolute w-8 h-[1.5px] bg-slate-400" style={{ top: `${75 - (n.p * 7)}px` }} />
              )}
            </div>
          ))}

          {/* Área clicável para novas notas */}
          <div 
            className="flex-1 h-full min-w-[200px]"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const y = e.clientY - rect.top;
              // Mapeia o clique para a altura da nota (pitch)
              const pitch = Math.round((rect.height / 2 - y) / 7);
              add(pitch);
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass p-4 rounded-2xl border border-white/5">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">Dinâmicas Disponíveis</p>
          <div className="flex gap-4 text-2xl text-slate-500 italic font-serif">
            {Object.values(symbols.dynamics).map((d, i) => <span key={i} className="hover:text-blue-400 cursor-pointer">{d}</span>)}
          </div>
        </div>
        <div className="flex items-center justify-center p-4">
          <p className="text-center text-slate-400 text-xs italic">
            "A música exprime o que não pode ser dito e sobre o qual é impossível ficar calado."<br/>
            <span className="font-bold">— Lumina Maestro AO</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default MusicEditor;
