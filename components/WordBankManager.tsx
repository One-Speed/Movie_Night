
import React, { useState } from 'react';
import { BingoItem, HolidayTheme } from '../types';
import { getDefinitionForWord } from '../services/geminiService';

interface WordBankManagerProps {
  wordBank: BingoItem[];
  setWordBank: (items: BingoItem[]) => void;
  theme: HolidayTheme;
}

const WordBankManager: React.FC<WordBankManagerProps> = ({ wordBank, setWordBank, theme }) => {
  const [bulkText, setBulkText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'list'>('edit');

  const processBulkInput = async (append: boolean) => {
    if (!bulkText.trim()) return;
    setIsProcessing(true);

    const lines = bulkText.split('\n').filter(line => line.trim() !== '');
    const newItems: BingoItem[] = [];

    for (const line of lines) {
      let word = line.trim();
      let definition = '';

      // Check for common separators: |, :, -
      const separators = ['|', ':', ' - '];
      for (const sep of separators) {
        if (line.includes(sep)) {
          const parts = line.split(sep);
          word = parts[0].trim();
          definition = parts.slice(1).join(sep).trim();
          break;
        }
      }

      // If definition is missing, try to get one from Gemini or use a placeholder
      if (!definition) {
        // We'll use a placeholder and could potentially batch-update later
        // For immediate feedback, we'll fetch them one by one or use a smart placeholder
        definition = "Searching for cliches...";
      }

      newItems.push({
        id: `bulk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        word,
        definition
      });
    }

    const finalBank = append ? [...wordBank, ...newItems] : newItems;
    setWordBank(finalBank);
    
    // Background update for items missing definitions
    fillMissingDefinitions(newItems, finalBank);
    
    setBulkText('');
    setIsProcessing(false);
    setActiveTab('list');
  };

  const fillMissingDefinitions = async (addedItems: BingoItem[], currentBank: BingoItem[]) => {
    const itemsToUpdate = addedItems.filter(item => item.definition === "Searching for cliches...");
    if (itemsToUpdate.length === 0) return;

    const updatedBank = [...currentBank];
    for (const item of itemsToUpdate) {
      const freshDefinition = await getDefinitionForWord(item.word);
      const index = updatedBank.findIndex(b => b.id === item.id);
      if (index !== -1) {
        updatedBank[index] = { ...updatedBank[index], definition: freshDefinition };
      }
    }
    setWordBank([...updatedBank]);
  };

  const removeWord = (id: string) => {
    setWordBank(wordBank.filter(item => item.id !== id));
  };

  const clearBank = () => {
    if (window.confirm("Are you sure you want to clear the entire word bank?")) {
      setWordBank([]);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full max-w-3xl mx-auto border-2 border-gray-100">
      {/* Tab Header */}
      <div className="flex bg-gray-50 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('edit')}
          className={`flex-1 py-4 font-bold transition-colors ${activeTab === 'edit' ? `${theme.primary} text-white` : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Bulk Import
        </button>
        <button 
          onClick={() => setActiveTab('list')}
          className={`flex-1 py-4 font-bold transition-colors ${activeTab === 'list' ? `${theme.primary} text-white` : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Manage List ({wordBank.length})
        </button>
      </div>

      <div className="p-6">
        {activeTab === 'edit' ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-bold text-gray-700">Paste your list below</label>
              <p className="text-xs text-gray-500 mb-2">
                One entry per line. Use <code className="bg-gray-100 px-1 rounded">|</code> for definitions. 
                Example: <code className="bg-gray-100 px-1 rounded">Jump Scare | A sudden loud noise and visual</code>
              </p>
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="Explosion in background | Heroes don't look back&#10;Product Placement&#10;Slow Motion Walking | For dramatic effect"
                className="w-full h-64 p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none font-mono text-sm resize-none transition-all"
                disabled={isProcessing}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => processBulkInput(true)}
                disabled={isProcessing || !bulkText.trim()}
                className={`flex-1 min-w-[140px] ${theme.secondary} text-white py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-50`}
              >
                {isProcessing ? 'Processing...' : 'Append to Current'}
              </button>
              <button
                onClick={() => processBulkInput(false)}
                disabled={isProcessing || !bulkText.trim()}
                className={`flex-1 min-w-[140px] ${theme.primary} text-white py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-50`}
              >
                {isProcessing ? 'Processing...' : 'Overwrite All'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-gray-700">Current Word Bank</h3>
              <button 
                onClick={clearBank}
                className="text-red-500 text-sm font-bold hover:underline"
              >
                Clear All
              </button>
            </div>
            
            {wordBank.length === 0 ? (
              <div className="py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                Your bank is empty. Head to "Bulk Import" to add some tropes!
              </div>
            ) : (
              <div className="max-h-[500px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {wordBank.map(item => (
                  <div key={item.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group hover:border-gray-300 transition-colors">
                    <div className="flex-1 mr-4">
                      <p className="font-bold text-gray-800">{item.word}</p>
                      <p className="text-xs text-gray-500 italic">
                        {item.definition === "Searching for cliches..." ? (
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
                            Generating definition...
                          </span>
                        ) : item.definition}
                      </p>
                    </div>
                    <button 
                      onClick={() => removeWord(item.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-gray-400 text-center italic mt-4">
              Tip: You can edit definitions directly in the Bulk Import tab by using the Word | Definition format.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordBankManager;
