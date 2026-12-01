import { useState } from 'react';
import { DEMOGRAPHIC_FIELDS, type Selection } from '../lib/demographics';

interface DemographicsPanelProps {
  selections: Selection[];
  onChange: (selections: Selection[]) => void;
  onClose: () => void;
}

const GROUP_LABELS: Record<string, string> = {
  race: 'Race & Ethnicity (US)',
  age: 'Age',
  income: 'Income, Poverty & Development',
  education: 'Education',
};

function rgbToHex([r, g, b]: [number, number, number]): string {
  return '#' + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function DemographicsPanel({ selections, onChange, onClose }: DemographicsPanelProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);

  const selMap = Object.fromEntries(selections.map(s => [s.key, s]));

  function toggle(key: string) {
    onChange(selections.map(s => s.key === key ? { ...s, enabled: !s.enabled } : s));
  }

  function setColor(key: string, hex: string) {
    onChange(selections.map(s => s.key === key ? { ...s, color: hexToRgb(hex) } : s));
  }

  function clearAll() {
    onChange(selections.map(s => ({ ...s, enabled: false })));
  }

  const groups = ['race', 'age', 'income', 'education'] as const;

  return (
    <div className="absolute top-14 right-0 bottom-0 z-[1500] w-72 bg-white shadow-xl flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-800">Demographics</h2>
        <div className="flex items-center gap-3">
          <button onClick={clearAll} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">Clear all</button>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
      </div>

      <div className="overflow-y-auto flex-1 px-3 py-2 text-xs text-gray-400 leading-snug">
        <p className="mb-3">Select demographics to color the map. Each region blends colors by proportion.</p>

        {groups.map(group => {
          const fields = DEMOGRAPHIC_FIELDS.filter(f => f.group === group);
          return (
            <div key={group} className="mb-4">
              <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1 px-1">
                {GROUP_LABELS[group]}
              </div>
              {fields.map(field => {
                const sel = selMap[field.key];
                const hex = rgbToHex(sel.color);
                const scopeLabel = field.scope === 'us' ? '🇺🇸' : field.scope === 'world' ? '🌍' : '🌐';
                return (
                  <div key={field.key} className={`flex items-center gap-2 px-1 py-1 rounded ${sel.enabled ? 'bg-indigo-50' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sel.enabled}
                      onChange={() => toggle(field.key)}
                      className="accent-indigo-600 cursor-pointer"
                    />
                    <button
                      title="Click to change color"
                      onClick={() => setEditingKey(editingKey === field.key ? null : field.key)}
                      className="w-4 h-4 rounded-sm border border-gray-300 flex-shrink-0 cursor-pointer"
                      style={{ background: hex }}
                    />
                    <span
                      className={`flex-1 cursor-pointer select-none ${sel.enabled ? 'text-gray-800 font-medium' : 'text-gray-500'}`}
                      onClick={() => toggle(field.key)}
                    >
                      {field.label}
                    </span>
                    <span className="text-[10px]">{scopeLabel}</span>
                    {editingKey === field.key && (
                      <input
                        type="color"
                        value={hex}
                        onChange={e => setColor(field.key, e.target.value)}
                        className="w-6 h-6 cursor-pointer border-0 p-0 rounded"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}

        <div className="mt-3 pt-3 border-t border-gray-100 text-[10px] text-gray-400">
          <p>🇺🇸 US Census ACS 5-Year 2019–2023</p>
          <p>🌍 World Bank 2022 estimates</p>
          <p>🌐 Available for both</p>
        </div>
      </div>
    </div>
  );
}
