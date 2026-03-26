'use client';

import { useState } from 'react';
import { Square, Minus, Plus, Printer, Save, Check } from 'lucide-react';

interface TileResult {
  area: number;
  tileArea: number;
  tilesNeeded: number;
  tilesWithWaste: number;
  wastePercent: number;
  boxesNeeded: number;
  groutLiters: number;
  adhesiveKg: number;
}

interface Props {
  onSave: (name: string, type: 'tile', data: any, result: any) => void;
}

export default function TileCalculator({ onSave }: Props) {
  const [areaType, setAreaType] = useState<'floor' | 'wall'>('floor');
  const [length, setLength] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [directArea, setDirectArea] = useState<string>('');
  const [useDirectArea, setUseDirectArea] = useState(false);
  
  const [tilePreset, setTilePreset] = useState('30x30');
  const [tileWidth, setTileWidth] = useState('30');
  const [tileHeight, setTileHeight] = useState('30');
  
  const [groutWidth, setGroutWidth] = useState('3');
  const [pattern, setPattern] = useState('straight');
  const [customWaste, setCustomWaste] = useState<string>('');
  
  const [boxSize, setBoxSize] = useState('10');
  
  const [result, setResult] = useState<TileResult | null>(null);
  const [projectName, setProjectName] = useState('');
  const [saved, setSaved] = useState(false);

  const tilePresets: Record<string, { w: number; h: number; name: string }> = {
    '30x30': { w: 30, h: 30, name: '30×30 cm' },
    '33x33': { w: 33, h: 33, name: '33×33 cm' },
    '45x45': { w: 45, h: 45, name: '45×45 cm' },
    '60x60': { w: 60, h: 60, name: '60×60 cm' },
    '60x30': { w: 60, h: 30, name: '60×30 cm' },
    '120x60': { w: 120, h: 60, name: '120×60 cm' },
    'custom': { w: parseFloat(tileWidth), h: parseFloat(tileHeight), name: 'Benutzerdefiniert' },
  };

  const patterns = {
    straight: { name: 'Gerade / Kreuzfuge', waste: 0 },
    half: { name: 'Halbverband (+5%)', waste: 5 },
    diagonal: { name: 'Diagonal 45° (+12%)', waste: 12 },
    third: { name: 'Drittelverband (+7%)', waste: 7 },
  };

  const calculate = () => {
    const L = parseFloat(length) || 0;
    const W = parseFloat(width) || 0;
    const direct = parseFloat(directArea) || 0;
    
    // Area
    const area = useDirectArea ? direct : L * W;
    
    // Tile dimensions
    const tW = tilePreset === 'custom' ? parseFloat(tileWidth) || 30 : tilePresets[tilePreset].w;
    const tH = tilePreset === 'custom' ? parseFloat(tileHeight) || 30 : tilePresets[tilePreset].h;
    const tileAreaM2 = (tW / 100) * (tH / 100);
    
    // Tiles needed
    const tilesNeeded = Math.ceil(area / tileAreaM2);
    
    // Waste
    const baseWaste = patterns[pattern as keyof typeof patterns].waste;
    const wastePercent = customWaste ? parseFloat(customWaste) : baseWaste;
    const tilesWithWaste = Math.ceil(tilesNeeded * (1 + wastePercent / 100));
    
    // Boxes
    const boxesPerBox = parseFloat(boxSize) || 10;
    const boxesNeeded = Math.ceil(tilesWithWaste / boxesPerBox);
    
    // Grout (simplified calculation)
    const groutM = parseFloat(groutWidth) || 3;
    const groutLiters = area * 0.5 * (groutM / 3); // Rough estimate
    
    // Adhesive
    const adhesiveKg = area * 4; // ~4kg per m2 for standard application
    
    setResult({
      area: Math.round(area * 100) / 100,
      tileArea: Math.round(tileAreaM2 * 10000) / 10000,
      tilesNeeded,
      tilesWithWaste,
      wastePercent,
      boxesNeeded,
      groutLiters: Math.round(groutLiters * 10) / 10,
      adhesiveKg: Math.round(adhesiveKg),
    });
  };

  const handleSave = () => {
    if (!result || !projectName.trim()) return;
    onSave(projectName, 'tile', {
      areaType, length, width, tilePreset, pattern, groutWidth,
    }, result);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
        <div className="flex items-center space-x-3">
          <Square className="w-6 h-6 text-white" />
          <h2 className="text-xl font-bold text-white">Fliesen Rechner</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Area Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Flächentyp</label>
          <div className="flex space-x-2">
            <button
              onClick={() => setAreaType('floor')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                areaType === 'floor'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Boden
            </button>
            <button
              onClick={() => setAreaType('wall')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                areaType === 'wall'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Wand
            </button>
          </div>
        </div>

        {/* Dimensions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900">Maße</h3>
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={useDirectArea}
                onChange={e => setUseDirectArea(e.target.checked)}
                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              <span>Direkte Flächeneingabe</span>
            </label>
          </div>
          
          {useDirectArea ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fläche (m²)</label>
                <input
                  type="number"
                  value={directArea}
                  onChange={e => setDirectArea(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="0"
                  step="0.1"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Länge (m)</label>
                <input
                  type="number"
                  value={length}
                  onChange={e => setLength(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="0"
                  step="0.1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Tile Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Fliesengröße</label>
          <select
            value={tilePreset}
            onChange={e => setTilePreset(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 mb-3"
          >
            {Object.entries(tilePresets).filter(([k]) => k !== 'custom').map(([key, val]) => (
              <option key={key} value={key}>{val.name}</option>
            ))}
            <option value="custom">Benutzerdefiniert</option>
          </select>
          
          {tilePreset === 'custom' && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={tileWidth}
                onChange={e => setTileWidth(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Breite (cm)"
                step="1"
              />
              <input
                type="number"
                value={tileHeight}
                onChange={e => setTileHeight(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Höhe (cm)"
                step="1"
              />
            </div>
          )}
        </div>

        {/* Pattern & Grout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Verlegemuster</label>
            <select
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {Object.entries(patterns).map(([key, val]) => (
                <option key={key} value={key}>{val.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fugenbreite (mm)</label>
            <input
              type="number"
              value={groutWidth}
              onChange={e => setGroutWidth(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="3"
              min="1"
              max="10"
              step="1"
            />
          </div>
        </div>

        {/* Custom Waste */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Verschnitt-Zuschlag (%)
          </label>
          <input
            type="number"
            value={customWaste}
            onChange={e => setCustomWaste(e.target.value)}
            className="w-full sm:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder={`${patterns[pattern as keyof typeof patterns].waste}% (automatisch)`}
            step="1"
          />
          <p className="text-xs text-gray-500 mt-1">
            Automatisch: {patterns[pattern as keyof typeof patterns].waste}% für {patterns[pattern as keyof typeof patterns].name}
          </p>
        </div>

        {/* Box Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fliesen pro Karton
          </label>
          <input
            type="number"
            value={boxSize}
            onChange={e => setBoxSize(e.target.value)}
            className="w-full sm:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder="10"
            step="1"
          />
        </div>

        {/* Calculate Button */}
        <button
          onClick={calculate}
          className="w-full py-4 bg-gradient-to-r from-orange-600 to-orange-700 text-white font-bold rounded-xl hover:from-orange-700 hover:to-orange-800 transition-all shadow-lg hover:shadow-xl"
        >
          Berechnen
        </button>

        {/* Results */}
        {result && (
          <div className="border-t pt-6 space-y-6">
            <h3 className="text-lg font-bold text-gray-900">Ergebnis</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-orange-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Fläche</p>
                <p className="text-xl font-bold text-orange-600">{result.area} m²</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Fliesen benötigt</p>
                <p className="text-xl font-bold text-orange-600">{result.tilesNeeded}</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Mit Verschnitt</p>
                <p className="text-xl font-bold text-amber-600">{result.tilesWithWaste}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-xs text-gray-600 mb-1">Kartons</p>
                <p className="text-xl font-bold text-blue-600">{result.boxesNeeded}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Verschnitt</p>
                <p className="text-lg font-bold text-gray-900">{result.wastePercent}%</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Fugenmasse</p>
                <p className="text-lg font-bold text-gray-900">~{result.groutLiters} L</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Fliesenkleber</p>
                <p className="text-lg font-bold text-gray-900">~{result.adhesiveKg} kg</p>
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
                className="px-6 py-2 bg-orange-600 text-white rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-orange-700"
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
