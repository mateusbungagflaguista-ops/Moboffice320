
import React, { useState } from 'react';

interface Slide {
  title: string;
  body: string;
}

const PresentationEditor: React.FC<{ content: string; onChange: (v: string) => void }> = ({ content, onChange }) => {
  const slides: Slide[] = content ? JSON.parse(content) : [{ title: 'Novo Slide', body: 'Clique para editar o conteúdo' }];
  const [activeSlide, setActiveSlide] = useState(0);

  const updateSlide = (field: keyof Slide, value: string) => {
    const newSlides = [...slides];
    newSlides[activeSlide][field] = value;
    onChange(JSON.stringify(newSlides));
  };

  const addSlide = () => {
    const newSlides = [...slides, { title: 'Novo Slide', body: '' }];
    onChange(JSON.stringify(newSlides));
    setActiveSlide(newSlides.length - 1);
  };

  return (
    <div className="flex h-[600px] gap-6">
      {/* Thumbnails */}
      <div className="w-48 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {slides.map((s, i) => (
          <div 
            key={i} 
            onClick={() => setActiveSlide(i)}
            /* Fix: Changed activeId to activeSlide to correctly highlight the selected slide thumbnail */
            className={`aspect-video w-full bg-slate-100 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center p-2 text-[8px] overflow-hidden ${activeSlide === i ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'}`}
          >
            <div className="text-center font-bold truncate">{s.title || `Slide ${i+1}`}</div>
          </div>
        ))}
        <button onClick={addSlide} className="w-full aspect-video border-2 border-dashed border-slate-300 rounded-lg text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all">+ Novo</button>
      </div>

      {/* Slide Canvas */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-inner flex flex-col p-12 items-center justify-center text-center">
        <input 
          value={slides[activeSlide]?.title}
          onChange={(e) => updateSlide('title', e.target.value)}
          placeholder="Título do Slide"
          className="text-4xl font-black text-slate-800 w-full bg-transparent border-none text-center focus:outline-none mb-8"
        />
        <textarea 
          value={slides[activeSlide]?.body}
          onChange={(e) => updateSlide('body', e.target.value)}
          placeholder="Clique para adicionar texto..."
          className="text-xl text-slate-500 w-full bg-transparent border-none text-center focus:outline-none resize-none h-40"
        />
      </div>
    </div>
  );
};

export default PresentationEditor;