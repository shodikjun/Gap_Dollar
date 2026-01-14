
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Person, TableRow } from './types';
import FinancialTable from './components/FinancialTable';
import { Plus, Edit2, Check, X, Camera, Trash2 } from 'lucide-react';
import html2canvas from 'html2canvas';

const DEFAULT_NAMES = [
  "Акбар", "Бобо", "Гайрат", "Давлат", "Даврун", "Дилшод",
  "Лутфулло", "Манучехр", "Мумин", "Нурали", "Нурилло", "Сухроб",
  "Фахриддин", "Хабибулло", "Хайдар", "Хасан ако", "Шерзод", "Шодик"
];

declare global {
  interface Window {
    Telegram?: any;
  }
}

const App: React.FC = () => {
  const tableRef = useRef<HTMLDivElement>(null);
  const [people, setPeople] = useState<Person[]>(() => {
    const saved = localStorage.getItem('gap_data_v2');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(() => {
    const saved = localStorage.getItem('gap_selected_id_v2');
    return saved || null;
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddingPerson, setIsAddingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);

  const selectedPerson = people.find(p => p.id === selectedPersonId);

  // Инициализация Telegram и управление MainButton
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('secondary_bg_color');

      // Настройка главной кнопки Telegram
      if (selectedPerson && !isEditMode) {
        tg.MainButton.setText("📸 СОЗДАТЬ ОТЧЕТ (PNG)");
        tg.MainButton.show();
        tg.MainButton.onClick(handleShareAsImage);
      } else {
        tg.MainButton.hide();
      }
    }
    
    // Очистка обработчика при размонтировании
    return () => {
      window.Telegram?.WebApp?.MainButton?.offClick(handleShareAsImage);
    };
  }, [selectedPerson, isEditMode]);

  useEffect(() => {
    localStorage.setItem('gap_data_v2', JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    if (selectedPersonId) {
      localStorage.setItem('gap_selected_id_v2', selectedPersonId);
    } else {
      localStorage.removeItem('gap_selected_id_v2');
    }
  }, [selectedPersonId]);

  const addPerson = () => {
    if (!newPersonName.trim()) return;
    const initialRecords: TableRow[] = DEFAULT_NAMES.map(name => ({
      id: crypto.randomUUID(),
      name: name,
      gap: '',
      dasturxon: '',
      kassa: ''
    }));
    const newPerson: Person = {
      id: crypto.randomUUID(),
      name: newPersonName.trim(),
      headerLabel: 'Kurs 1$=',
      records: initialRecords
    };
    setPeople(prev => [...prev, newPerson]);
    setNewPersonName('');
    setIsAddingPerson(false);
    setSelectedPersonId(newPerson.id);
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
  };

  const removePerson = useCallback((id: string) => {
    const personToDelete = people.find(p => p.id === id);
    if (window.confirm(`Удалить "${personToDelete?.name}"?`)) {
      setPeople(prev => prev.filter(p => p.id !== id));
      setSelectedPersonId(prevId => prevId === id ? null : prevId);
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium');
    }
  }, [people]);

  const updateRecords = useCallback((personId: string, records: TableRow[]) => {
    setPeople(prev => prev.map(p => p.id === personId ? { ...p, records } : p));
  }, []);

  const updateHeaderLabel = (personId: string, label: string) => {
    setPeople(prev => prev.map(p => p.id === personId ? { ...p, headerLabel: label } : p));
  };

  const handleShareAsImage = async () => {
    if (!tableRef.current) return;
    
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.MainButton.showProgress(false); // Показываем лоадер на кнопке Telegram
    }
    
    setIsCapturing(true);
    
    try {
      await new Promise(r => setTimeout(r, 400));
      const canvas = await html2canvas(tableRef.current, {
        scale: 3, 
        useCORS: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const element = clonedDoc.querySelector('.screenshot-target') as HTMLElement;
          if (element) element.style.padding = '40px 20px';
        },
        ignoreElements: (element) => element.classList.contains('no-screenshot')
      });
      
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `gap-${selectedPerson?.name}.png`, { type: 'image/png' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Gap Report' });
        } else {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `gap-${selectedPerson?.name}.png`;
          link.click();
        }
      }, 'image/png');
    } catch (err) {
      alert('Ошибка при создании скриншота');
    } finally {
      setIsCapturing(false);
      if (tg) tg.MainButton.hideProgress();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)] flex flex-col items-center p-4 pb-24">
      <div className="w-full max-w-lg bg-[var(--secondary-bg-color)] rounded-xl shadow-lg overflow-hidden border border-gray-200">
        
        <div className="bg-[var(--secondary-bg-color)] p-4 border-b border-gray-100 flex justify-between items-center no-screenshot">
          <h1 className="text-lg font-bold text-[var(--text-color)]">Gapjurahoi Shodik</h1>
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => {
                setIsEditMode(!isEditMode);
                window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
              }}
              className={`p-2 rounded-full transition-colors ${isEditMode ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-600'}`}
            >
              {isEditMode ? <Check size={20} /> : <Edit2 size={20} />}
            </button>
          </div>
        </div>

        <div className="p-4 bg-gray-50/50 no-screenshot border-b border-gray-100">
          <div className="grid grid-cols-3 gap-2">
            {people.map((person) => (
              <div key={person.id} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!isEditMode) {
                      setSelectedPersonId(person.id);
                      window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
                    }
                  }}
                  className={`w-full py-2 px-1 text-[11px] font-bold rounded-lg border transition-all truncate
                    ${selectedPersonId === person.id ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'}`}
                >
                  {person.name}
                </button>
                {isEditMode && (
                  <button 
                    onClick={() => removePerson(person.id)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow-md"
                  >
                    <X size={10} strokeWidth={3} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => setIsAddingPerson(true)}
              className="w-full py-2 text-[11px] font-bold rounded-lg border border-dashed text-gray-400 flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Новый
            </button>
          </div>
          
          {isAddingPerson && (
            <div className="flex gap-2 mt-2">
              <input 
                autoFocus
                className="flex-grow p-2 border rounded text-sm"
                value={newPersonName}
                onChange={e => setNewPersonName(e.target.value)}
                placeholder="Имя блока"
              />
              <button onClick={addPerson} className="bg-blue-500 text-white p-2 rounded"><Check size={18} /></button>
              <button onClick={() => setIsAddingPerson(false)} className="bg-gray-200 p-2 rounded"><X size={18} /></button>
            </div>
          )}
        </div>

        {selectedPerson ? (
          <div className="screenshot-target bg-white" ref={tableRef}>
            <div className="p-4">
              <div className="flex flex-wrap items-center gap-1 mb-4 border-l-4 border-blue-500 pl-3">
                <input 
                  className="text-xs font-bold bg-transparent outline-none w-20"
                  value={selectedPerson.headerLabel}
                  onChange={e => updateHeaderLabel(selectedPerson.id, e.target.value)}
                />
                <span className="text-sm font-bold text-blue-600">{selectedPerson.name}</span>
              </div>
              <FinancialTable 
                person={selectedPerson} 
                onUpdate={records => updateRecords(selectedPerson.id, records)} 
              />
              {isCapturing && <div className="mt-6 text-[10px] text-gray-300 text-right italic">Gapjurahoi Shodik</div>}
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">Выберите блок выше</div>
        )}
        <div className="bg-gray-900 text-gray-500 text-[10px] py-2 text-center no-screenshot">@gap2026_bot</div>
      </div>
    </div>
  );
};

export default App;
