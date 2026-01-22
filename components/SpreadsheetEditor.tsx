
import React, { useState, useEffect } from 'react';

const SpreadsheetEditor: React.FC<{ content: string; onChange: (v: string) => void }> = ({ content, onChange }) => {
  const [data, setData] = useState<string[][]>([]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed) && parsed.length > 0) setData(parsed);
      else throw new Error();
    } catch {
      setData(Array(30).fill(0).map(() => Array(12).fill('')));
    }
  }, []);

  const evaluateFormula = (val: string) => {
    if (val.startsWith('=')) {
      try {
        const expression = val.substring(1).replace(/[^-()\d/*+.]/g, '');
        return eval(expression).toString();
      } catch { return '#ERRO!'; }
    }
    return val;
  };

  const updateCell = (r: number, c: number, value: string) => {
    const newData = [...data];
    newData[r][c] = value;
    setData(newData);
    onChange(JSON.stringify(newData));
  };

  return (
    <div className="w-full overflow-auto bg-white border border-slate-100 rounded-xl custom-scrollbar no-print">
      <div className="bg-slate-50 p-2 border-b border-slate-200 flex items-center gap-4">
        <div className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-tighter">Barra de Contas</div>
        <div className="h-4 w-px bg-slate-200" />
        <input className="bg-white border border-slate-200 rounded px-2 py-1 text-xs w-full max-w-md focus:ring-1 focus:ring-yellow-500 outline-none" placeholder="Ex: =5000*1.14 (Valor com IVA de Angola)" />
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-slate-50">
            <th className="w-10 border border-slate-200 text-[9px] text-slate-400 p-1.5 font-bold">ID</th>
            {data[0]?.map((_, i) => (
              <th key={i} className="min-w-[100px] border border-slate-200 text-[9px] text-slate-400 p-1.5 font-bold uppercase">
                {String.fromCharCode(65 + i)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, r) => (
            <tr key={r} className="hover:bg-yellow-50/30 transition-colors">
              <td className="bg-slate-50 border border-slate-200 text-[9px] text-center text-slate-400 font-medium">{r + 1}</td>
              {row.map((cell, c) => (
                <td key={c} className="border border-slate-200 p-0 focus-within:bg-yellow-50/50 transition-all">
                  <input
                    type="text"
                    defaultValue={cell}
                    onBlur={(e) => updateCell(r, c, e.target.value)}
                    className="w-full p-2 focus:outline-none bg-transparent text-xs text-slate-700"
                    placeholder={evaluateFormula(cell)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SpreadsheetEditor;
