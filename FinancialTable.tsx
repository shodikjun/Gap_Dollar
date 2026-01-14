
import React from 'react';
import { TableRow, Person } from '../types';
import { Plus, Trash2 } from 'lucide-react';

interface FinancialTableProps {
  person: Person;
  onUpdate: (records: TableRow[]) => void;
}

const FinancialTable: React.FC<FinancialTableProps> = ({ person, onUpdate }) => {
  const addRow = () => {
    const newRow: TableRow = {
      id: crypto.randomUUID(),
      name: '',
      gap: '',
      dasturxon: '',
      kassa: ''
    };
    onUpdate([...person.records, newRow]);
  };

  const removeRow = (id: string) => {
    onUpdate(person.records.filter(r => r.id !== id));
  };

  const handleCellChange = (id: string, field: keyof TableRow, value: string) => {
    const updated = person.records.map(r => 
      r.id === id ? { ...r, [field]: value } : r
    );
    onUpdate(updated);
  };

  const calculateTotal = (field: keyof Omit<TableRow, 'id' | 'name'>) => {
    return person.records.reduce((sum, row) => {
      const val = parseFloat(row[field]) || 0;
      return sum + val;
    }, 0);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 table-fixed">
        <thead>
          <tr className="bg-blue-600 text-white">
            <th className="border border-blue-700 py-2 px-1 w-10 text-center font-bold text-[10px] uppercase">№</th>
            <th className="border border-blue-700 py-2 px-2 text-left font-bold w-[38%] text-[10px] uppercase">Janobi oliy</th>
            <th className="border border-blue-700 py-2 px-1 font-bold text-center text-[10px] uppercase">GAP</th>
            <th className="border border-blue-700 py-2 px-1 font-bold text-center text-[10px] uppercase">Dasturxon</th>
            <th className="border border-blue-700 py-2 px-1 font-bold text-center text-[10px] uppercase">KASSA</th>
            <th className="border border-blue-700 py-2 px-1 w-10 no-screenshot"></th>
          </tr>
        </thead>
        <tbody>
          {person.records.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {/* Стиль нумерации "как в начале": серый текст, светлый фон */}
              <td className="border border-gray-300 text-center font-medium text-gray-400 bg-gray-50/50 py-2 text-[11px]">
                {index + 1}
              </td>
              <td className="border border-gray-300 p-0 h-10">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => handleCellChange(row.id, 'name', e.target.value)}
                  className="w-full h-full px-2 py-1 outline-none bg-transparent text-gray-900 font-medium text-xs placeholder-gray-400"
                  placeholder="Имя..."
                />
              </td>
              <td className="border border-gray-300 p-0 h-10">
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.gap}
                  onChange={(e) => handleCellChange(row.id, 'gap', e.target.value)}
                  className="w-full h-full px-1 py-1 text-center outline-none bg-transparent text-gray-900 font-medium text-xs"
                />
              </td>
              <td className="border border-gray-300 p-0 h-10">
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.dasturxon}
                  onChange={(e) => handleCellChange(row.id, 'dasturxon', e.target.value)}
                  className="w-full h-full px-1 py-1 text-center outline-none bg-transparent text-gray-900 font-medium text-xs"
                />
              </td>
              <td className="border border-gray-300 p-0 h-10">
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.kassa}
                  onChange={(e) => handleCellChange(row.id, 'kassa', e.target.value)}
                  className="w-full h-full px-1 py-1 text-center outline-none bg-transparent text-gray-900 font-medium text-xs"
                />
              </td>
              <td className="border border-gray-300 text-center p-1 no-screenshot">
                <button 
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          ))}
          
          {person.records.length > 0 && (
            <tr className="bg-blue-50 font-bold h-10">
              <td colSpan={2} className="border border-gray-300 text-right py-2 px-3 text-[10px] uppercase tracking-wider text-gray-700">
                Итого:
              </td>
              <td className="border border-gray-300 text-center py-2 text-red-600 text-sm font-bold">{calculateTotal('gap')}</td>
              <td className="border border-gray-300 text-center py-2 text-red-600 text-sm font-bold">{calculateTotal('dasturxon')}</td>
              <td className="border border-gray-300 text-center py-2 text-red-600 text-sm font-bold">{calculateTotal('kassa')}</td>
              <td className="border border-gray-300 no-screenshot"></td>
            </tr>
          )}

          <tr className="no-screenshot">
            <td colSpan={6} className="border border-gray-300 p-0">
              <button
                type="button"
                onClick={addRow}
                className="w-full py-3 flex items-center justify-center gap-2 text-blue-600 hover:bg-blue-100 transition-colors text-[10px] font-bold uppercase tracking-widest"
              >
                <Plus size={16} /> Добавить строку
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FinancialTable;
