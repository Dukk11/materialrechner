'use client';

import { useState } from 'react';
import { Paint, Minus, Plus, Printer, Save, Check } from 'lucide-react';

interface PaintResult {
  totalArea: number;
  deductions: number;
  netArea: number;
  ceilingArea: number;
  totalPaintArea: number;
  litersNeeded: number;
  recommendedContainers: string;
  containerCombination: { size: number; count: number }[];
}

interface Props {
  onSave: (name: string, type: 'paint', data: any, result: any) => void;
}

export default function PaintCalculator({ onSave }: Props) {
  const [length, setLength] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [height, setHeight] = useState<string>('2.5');
  const [directArea, setDirectArea] = useState<string>('');
  const [useDirectArea, setUseDirectArea] = useState(false);
  
  const [windows, setWindows] = useState(0);
  const [windowWidth, setWindowWidth] = useState('1.2');
  const [windowHeight, setWindowHeight] = useState('1.0');
  
  const [doors, setDoors] = useState(0);
  const [doorWidth, setDoorWidth] = useState('0.9');
  const [doorHeight, setDoorHeight] = useState('2.1');
  
  const [extraDeductions, setExtraDeductions] = useState('0');
  const [coats, setCoats] = useState(2);
  const [paintType, setPaintType] = useState('wand');
  const [customCoverage, setCustomCoverage] = useState('7');
  const [includeCeiling, setIncludeCeiling] = useState(false);
  
  const [result, setResult] = useState<PaintResult | null>(null);
  const [projectName, setProjectName] = useState('');
  const [saved, setSaved] = useState(false);

  const paintTypes = {
    wand: { name: 'Wandfarbe', coverage: 7 },
    latex: { name: 'Latexfarbe', coverage: 6 },
    decke: { name: 'Deckenfarbe', coverage: 7 },
    custom: { name: 'Benutzerdefiniert', coverage: parseFloat(customCoverage) || 7 },
  };

  const calculate = () => {
    const L = parseFloat(length) || 0;
    const W = parseFloat(width) || 0;
    const H = parseFloat(height) || 0;
    const direct = parseFloat(directArea) || 0;
    
    // Total wall area
    const totalArea = useDirectArea ? direct : (2 * (L + W) * H);
    
    // Deductions
    const windowArea = windows * parseFloat(windowWidth) * parseFloat(windowHeight);
    const doorArea = doors * parseFloat(doorWidth) * parseFloat(doorHeight);
    const extra = parseFloat(extraDeductions) || 0;
    const deductions = windowArea + doorArea + extra;
    
    // Net area
    const netArea = Math.max(0, totalArea - deductions);
    
    // Ceiling
    const ceilingArea = includeCeiling ? L * W : 0;
    const totalPaintArea = netArea + ceilingArea;
    
    // Paint needed
    const coverage = paintType === 'custom' ? parseFloat(customCoverage) || 7 : paintTypes[paintType as keyof typeof paintTypes].coverage;
    const litersNeeded = (totalPaintArea * coats) / coverage;
    
    // Container optimization
    const containers = [12.5, 10, 5, 2.5, 1];
    let remaining = litersNeeded;
    const combination: { size: number; count: number }[] = [];
    
    for (const size of containers) {
      if (remaining >= size * 0.9) {
        const count = Math.floor(remaining / size);
        if (count > 0) {
          combination.push({ size, count });
          remaining -= count * size;
        }
      }
    }
    if (remaining > 0) {
      const smallestContainer = combination.length > 0 ? combination[combination.length - 1].size : 1;
      const existing = combination.find(c => c.size === smallestContainer);
      if (existing) {
        existing.count++;
      } else {
        combination.push({ size: 1, count: 1 });
      }
    }
    
    const containerStr = combination.map(c => `${c.count}× ${c.size}L`).join(' + ');
    
    setResult({
      totalArea: Math.round(totalArea * 100) / 100,
      deductions: Math.round(deductions * 100) / 100,
      netArea: Math.round(netArea * 100) / 100,
      ceilingArea: Math.round(ceilingArea * 100) / 100,
      totalPaintArea: Math.round(totalPaintArea * 100) / 100,
      litersNeeded: Math.round(litersNeeded * 100) / 100,
      recommendedContainers: containerStr,
      containerCombination: combination,
    });
  };

  const handleSave = () => {
    if (!result || !projectName.trim()) return;
    onSave(projectName, 'paint', {
      length, width, height, windows, doors, coats, paintType, includeCeiling,
    }, result);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4">
        <div className="flex items-center space-x-3">
          <Paint className="w-6 h-6 text-white" />
          <h2 className="text-xl font-bold text-white">Farbe & Anstrich Rechner</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Room Dimensions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900">Raummaße</h3>
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={useDirectArea}
                onChange={e => setUseDirectArea(e.target.checked)}
                className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
              />
              <span>Direkte Flächeneingabe</span>
            </label>
          </div>
          
          {useDirectArea ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wandfläche (m²)</label>
                <input
                  type="number"
                  value={directArea}
                  onChange={e => setDirectArea(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  step="0.1"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label>
                <input
                  type="number"
                  value={length}
                  onChange={e => setLength(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Breite (m)</label>
                <input
                  type="number"
                  value={width}
                  onChange={e => setWidth(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Höhe (m)</label>
                <input
                  type="number"
                  value={height}
                  onChange={e => setHeight(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="2.5"
                  step="0.1"
                />
              </div>
            </div>
          )}
          
          <label className="flex items-center space-x-2 mt-3 text-sm">
            <input
              type="checkbox"
              checked={includeCeiling}
              onChange={e => setIncludeCeiling(e.target.checked)}
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="font-medium">Decke mit einbeziehen</span>
          </label>
        </div>

        {/* Windows & Doors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-gray-900 mb-3 flex items-center">
              <Minus className="w-4 h-4 mr-2" /> Fenster
            </h4>
            <div className="flex items-center space-x-3 mb-3">
              <button
                onClick={() => setWindows(Math.max(0, windows - 1))}
                className="w-10 h-10 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              >
                <Minus className="w-5 h-5" />
              </button>
              <span className="text-2xl font-bold w-12 text-center">{windows}</span>
              <button
                onClick={() => setWindows(windows + 1)}
                className="w-10 h-10 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={windowWidth}
                onChange={e => setWindowWidth(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Breite (m)"
                step="0.1"
              />
              <input
                type="number"
                value={windowHeight}
                onChange={e => setWindowHeight(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Höhe (m)"
                step="0.1"
              />
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-gray-900 mb-3 flex items-center">
              <Plus className="w-4 h-4 mr-2" /> Türen
            </h4>
            <div className="flex items-center space-x-3 mb-3">
              <button
                onClick={() => setDoors(Math.max(0, doors - 1))}
                className="w-10 h-10 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              >
                <Minus className="w-5 h-5" />
              </button>
              <span className="text-2xl font-bold w-12 text-center">{doors}</span>
              <button
                onClick={() => setDoors(doors + 1)}
                className="w-10 h-10 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={doorWidth}
                onChange={e => setDoorWidth(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Breite (m)"
                step="0.1"
              />
              <input
                type="number"
                value={doorHeight}
                onChange={e => setDoorHeight(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Höhe (m)"
                step="0.1"
              />
            </div>
          </div>
        </div>

        {/* Extra Deductions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zusätzliche Abzüge (m²)
          </label>
          <input
            type="number"
            value={extraDeductions}
            onChange={e => setExtraDeductions(e.target.value)}
            className="w-full sm:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0"
            step="0.1"
          />
          <p className="text-xs text-gray-500 mt-1">z.B. Einbauschrank, Fliesenspiegel</p>
        </div>

        {/* Paint Type & Coats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Farbtyp</label>
            <select
              value={paintType}
              onChange={e => setPaintType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="wand">Wandfarbe (~7 m²/L)</option>
              <option value="latex">Latexfarbe (~6 m²/L)</option>
              <option value="decke">Deckenfarbe (~7 m²/L)</option>
              <option value="custom">Benutzerdefiniert</option>
            </select>
            {paintType === 'custom' && (
              <input
                type="number"
                value={customCoverage}
                onChange={e => setCustomCoverage(e.target.value)}
                className="w-full mt-2 px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Ergiebigkeit (m²/L)"
                step="0.1"
              />
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Anzahl Anstriche</label>
            <div className="flex space-x-2">
              {[1, 2, 3].map(n => (
                <button
                  key={n}
                  onClick={() => setCoats(n)}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                    coats === n
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculate Button */}
        <button
          onClick={calculate}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl"
        >
          Berechnen
        </button>

        {/* Results */}
        {result && (
          <div className="border-t pt-6 space-y-6">
            <h3 className="text-lg font-bold text-gray-900">Ergebnis</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Netto-Streichfläche</p>
                <p className="text-2xl font-bold text-blue-600">{result.netArea} m²</p>
              </div>
              {result.ceilingArea > 0 && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Deckenfläche</p>
                  <p className="text-2xl font-bold text-blue-600">{result.ceilingArea} m²</p>
                </div>
              )}
              <div className="bg-amber-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Benötigte Farbe</p>
                <p className="text-2xl font-bold text-amber-600">{result.litersNeeded} Liter</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600 mb-2">Empfohlene Gebinde</p>
              <p className="text-lg font-bold text-gray-900">{result.recommendedContainers}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.containerCombination.map((c, i) => (
                  <span key={i} className="px-3 py-1 bg-white border border-gray-300 rounded-full text-sm">
                    {c.size}L × {c.count}
                  </span>
                ))}
              </div>
            </div>

            {/* Visual Bar */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Flächenaufteilung</p>
              <div className="h-8 bg-gray-200 rounded-full overflow-hidden flex">
                <div
                  className="bg-blue-500 h-full transition-all"
                  style={{ width: `${(result.netArea / result.totalArea) * 100}%` }}
                />
                <div
                  className="bg-gray-400 h-full transition-all"
                  style={{ width: `${(result.deductions / result.totalArea) * 100}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-600">
                <span className="flex items-center">
                  <span className="w-3 h-3 bg-blue-500 rounded-full mr-2" />
                  Wände: {result.netArea} m²
                </span>
                <span className="flex items-center">
                  <span className="w-3 h-3 bg-gray-400 rounded-full mr-2" />
                  Abzüge: {result.deductions} m²
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <div className="flex-1 flex space-x-2">
                <input
                  type="text"
                  value={projectName}
                  onChange={e => setProjectName(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Projektname..."
                />
                <button
                  onClick={handleSave}
                  disabled={!projectName.trim() || saved}
                  className={`px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                    saved
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-800 text-white hover:bg-gray-900'
                  } disabled:opacity-50`}
                >
                  {saved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                  <span>{saved ? 'Gespeichert!' : 'Speichern'}</span>
                </button>
              </div>
              <button
                onClick={handlePrint}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-blue-700"
              >
                <Printer className="w-5 h-5" />
                <span>Drucken</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
