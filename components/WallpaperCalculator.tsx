'use client';

import { useState } from 'react';
import { Scroll, Minus, Plus, Printer, Save, Check } from 'lucide-react';

interface WallpaperResult {
  totalArea: number;
  deductions: number;
  netArea: number;
  stripsNeeded: number;
  stripsPerRoll: number;
  rollsNeeded: number;
  rollsWithReserve: number;
  wastePercent: number;
  wasteArea: number;
  pastePacks: number;
}

interface Props {
  onSave: (name: string, type: 'wallpaper', data: any, result: any) => void;
}

export default function WallpaperCalculator({ onSave }: Props) {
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
  
  const [rollType, setRollType] = useState('euro');
  const [rollWidth, setRollWidth] = useState('0.53');
  const [rollLength, setRollLength] = useState('10.05');
  
  const [rapportType, setRapportType] = useState('none');
  const [rapport, setRapport] = useState('0');
  const [offset, setOffset] = useState('0');
  
  const [result, setResult] = useState<WallpaperResult | null>(null);
  const [projectName, setProjectName] = useState('');
  const [saved, setSaved] = useState(false);

  const rollTypes = {
    euro: { name: 'Standard-Eurorolle', width: 0.53, length: 10.05 },
    breit: { name: 'Breitrolle', width: 1.06, length: 10.05 },
    custom: { name: 'Benutzerdefiniert', width: parseFloat(rollWidth), length: parseFloat(rollLength) },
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
    const deductions = windowArea + doorArea;
    
    // Net area
    const netArea = Math.max(0, totalArea - deductions);
    
    // Roll dimensions
    const rWidth = rollType === 'custom' ? parseFloat(rollWidth) || 0.53 : rollTypes[rollType as keyof typeof rollTypes].width;
    const rLength = rollType === 'custom' ? parseFloat(rollLength) || 10.05 : rollTypes[rollType as keyof typeof rollTypes].length;
    
    // Rapport
    const rapportCm = parseFloat(rapport) || 0;
    const rapportM = rapportCm / 100;
    
    // Strips needed
    const perimeter = useDirectArea ? Math.sqrt(direct) * 4 : 2 * (L + W);
    const stripsNeeded = Math.ceil(perimeter / rWidth);
    
    // Usable length per roll
    const stripLength = H + rapportM;
    const stripsPerRoll = Math.floor(rLength / stripLength);
    
    // Rolls needed
    const rollsNeeded = Math.ceil(stripsNeeded / Math.max(1, stripsPerRoll));
    const rollsWithReserve = rollsNeeded + 1;
    
    // Waste calculation
    const totalRollLength = rollsNeeded * rLength;
    const usedLength = stripsNeeded * H;
    const wasteArea = Math.max(0, totalRollLength * rWidth - netArea);
    const wastePercent = totalRollLength * rWidth > 0 ? (wasteArea / (totalRollLength * rWidth)) * 100 : 0;
    
    // Paste
    const pastePacks = Math.ceil(rollsWithReserve / 7);
    
    setResult({
      totalArea: Math.round(totalArea * 100) / 100,
      deductions: Math.round(deductions * 100) / 100,
      netArea: Math.round(netArea * 100) / 100,
      stripsNeeded,
      stripsPerRoll: Math.max(1, stripsPerRoll),
      rollsNeeded,
      rollsWithReserve,
      wastePercent: Math.round(wastePercent * 10) / 10,
      wasteArea: Math.round(wasteArea * 100) / 100,
      pastePacks,
    });
  };

  const handleSave = () => {
    if (!result || !projectName.trim()) return;
    onSave(projectName, 'wallpaper', {
      length, width, height, windows, doors, rollType, rapportType, rapport,
    }, result);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4">
        <div className="flex items-center space-x-3">
          <Scroll className="w-6 h-6 text-white" />
          <h2 className="text-xl font-bold text-white">Tapeten Rechner</h2>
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
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="2.5"
                  step="0.1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Windows & Doors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-gray-900 mb-3">Fenster</h4>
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
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-gray-900 mb-3">Türen</h4>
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
          </div>
        </div>

        {/* Roll Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tapetenrollen-Typ</label>
          <select
            value={rollType}
            onChange={e => setRollType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="euro">Standard-Eurorolle (0,53m × 10,05m)</option>
            <option value="breit">Breitrolle (1,06m × 10,05m)</option>
            <option value="custom">Benutzerdefiniert</option>
          </select>
          {rollType === 'custom' && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <input
                type="number"
                value={rollWidth}
                onChange={e => setRollWidth(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Breite (m)"
                step="0.01"
              />
              <input
                type="number"
                value={rollLength}
                onChange={e => setRollLength(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Länge (m)"
                step="0.01"
              />
            </div>
          )}
        </div>

        {/* Pattern Match */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Musterrapport</label>
          <select
            value={rapportType}
            onChange={e => setRapportType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 mb-3"
          >
            <option value="none">Kein Rapport (gerade Bahnen)</option>
            <option value="straight">Gerader Ansatz (Rapport in cm)</option>
            <option value="offset">Versetzter Ansatz (Rapport + Versatz)</option>
          </select>
          
          {rapportType !== 'none' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Rapport (cm)</label>
                <input
                  type="number"
                  value={rapport}
                  onChange={e => setRapport(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="0"
                  step="1"
                />
              </div>
              {rapportType === 'offset' && (
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Versatz (cm)</label>
                  <input
                    type="number"
                    value={offset}
                    onChange={e => setOffset(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="0"
                    step="1"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Calculate Button */}
        <button
          onClick={calculate}
          className="w-full py-4 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl"
        >
          Berechnen
        </button>

        {/* Results */}
        {result && (
          <div className="border-t pt-6 space-y-6">
            <h3 className="text-lg font-bold text-gray-900">Ergebnis</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Benötigte Bahnen</p>
                <p className="text-xl font-bold text-green-600">{result.stripsNeeded}</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Bahnen pro Rolle</p>
                <p className="text-xl font-bold text-green-600">{result.stripsPerRoll}</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Rollen benötigt</p>
                <p className="text-xl font-bold text-amber-600">{result.rollsNeeded}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Mit Reserve</p>
                <p className="text-xl font-bold text-blue-600">{result.rollsWithReserve}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Verschnitt</p>
                <p className="text-lg font-bold text-gray-900">{result.wasteArea} m² ({result.wastePercent}%)</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Kleister-Bedarf</p>
                <p className="text-lg font-bold text-gray-900">{result.pastePacks} Pakete</p>
                <p className="text-xs text-gray-500 mt-1">(~7 Rollen pro Paket)</p>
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
                className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-green-700"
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
