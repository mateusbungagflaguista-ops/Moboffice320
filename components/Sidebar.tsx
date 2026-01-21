
import React from 'react';
import { DocType } from '../types';

interface SidebarProps {
  currentFilter: DocType | 'all';
  onFilterChange: (filter: DocType | 'all') => void;
  onNewDoc: (type: DocType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentFilter, onFilterChange, onNewDoc }) => {
  return (
    <div className="w-64 bg-white border-r border-slate-200 h-full flex flex-col sidebar-lumina">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-600 tracking-tight mb-8">Lumina</h1>
        
        <div className="space-y-1">
          <button 
            onClick={() => onFilterChange('all')}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${currentFilter === 'all' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Todos os Arquivos
          </button>
          <button 
            onClick={() => onFilterChange(DocType.DOCUMENT)}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${currentFilter === DocType.DOCUMENT ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Documentos
          </button>
          <button 
            onClick={() => onFilterChange(DocType.SPREADSHEET)}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${currentFilter === DocType.SPREADSHEET ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Planilhas
          </button>
          <button 
            onClick={() => onFilterChange(DocType.SCORE)}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${currentFilter === DocType.SCORE ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Partituras
          </button>
        </div>
      </div>

      <div className="mt-auto p-6 space-y-2">
        <button 
          onClick={() => onNewDoc(DocType.DOCUMENT)}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-all text-sm font-medium"
        >
          <span>+</span> Novo Documento
        </button>
        <button 
          onClick={() => onNewDoc(DocType.SCORE)}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-all text-sm font-medium"
        >
          <span>♪</span> Nova Partitura
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
