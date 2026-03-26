'use client';

import { useState } from 'react';
import { Paint, Scroll, Square, Calculator as CalcIcon, Print, Save, Trash2, ChevronRight, Home as HomeIcon } from 'lucide-react';
import PaintCalculator from '@/components/PaintCalculator';
import WallpaperCalculator from '@/components/WallpaperCalculator';
import TileCalculator from '@/components/TileCalculator';

type CalculatorType = 'paint' | 'wallpaper' | 'tile' | null;

interface SavedProject {
  id: string;
  name: string;
  type: CalculatorType;
  data: any;
  result: any;
  savedAt: string;
}

export default function Home() {
  const [selectedCalc, setSelectedCalc] = useState<CalculatorType>(null);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  const handleSaveProject = (name: string, type: CalculatorType, data: any, result: any) => {
    const project: SavedProject = {
      id: Date.now().toString(),
      name,
      type,
      data,
      result,
      savedAt: new Date().toLocaleDateString('de-DE'),
    };
    const updated = [project, ...savedProjects];
    setSavedProjects(updated);
    localStorage.setItem('materialrechner-projects', JSON.stringify(updated));
  };

  const handleLoadProject = (project: SavedProject) => {
    setSelectedCalc(project.type);
  };

  const handleDeleteProject = (id: string) => {
    const updated = savedProjects.filter(p => p.id !== id);
    setSavedProjects(updated);
    localStorage.setItem('materialrechner-projects', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <CalcIcon className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Materialrechner</h1>
                <p className="text-sm text-amber-100">Für Heimwerker & Renovierer</p>
              </div>
            </div>
            <button
              onClick={() => setShowSaved(!showSaved)}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <Save className="w-5 h-5" />
              <span className="hidden sm:inline">Gespeicherte Projekte</span>
              {savedProjects.length > 0 && (
                <span className="w-5 h-5 bg-white text-amber-600 rounded-full text-xs font-bold flex items-center justify-center">
                  {savedProjects.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {!selectedCalc ? (
          <>
            {/* Calculator Selection */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Was möchtest du berechnen?
              </h2>
              <p className="text-gray-600">
                Wähle dein Material - wir berechnen den exakten Bedarf
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Paint Calculator */}
              <button
                onClick={() => setSelectedCalc('paint')}
                className="group bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-200 hover:border-amber-500 hover:shadow-xl transition-all text-left"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Paint className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Farbe & Anstrich</h3>
                <p className="text-gray-600 text-sm">
                  Wandfarbe, Latex, Deckenfarbe. Mit Abzügen für Fenster & Türen.
                </p>
                <div className="mt-4 flex items-center text-amber-600 font-medium">
                  Berechnen <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </button>

              {/* Wallpaper Calculator */}
              <button
                onClick={() => setSelectedCalc('wallpaper')}
                className="group bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-200 hover:border-green-500 hover:shadow-xl transition-all text-left"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Scroll className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Tapete</h3>
                <p className="text-gray-600 text-sm">
                  Mit Musterrapport, Verschnitt und Kleister-Bedarf.
                </p>
                <div className="mt-4 flex items-center text-green-600 font-medium">
                  Berechnen <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </button>

              {/* Tile Calculator */}
              <button
                onClick={() => setSelectedCalc('tile')}
                className="group bg-white rounded-2xl p-8 shadow-sm border-2 border-gray-200 hover:border-orange-500 hover:shadow-xl transition-all text-left"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Square className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Fliesen</h3>
                <p className="text-gray-600 text-sm">
                  Boden & Wand. Mit Fugen, Verschnitt und Verlegemuster.
                </p>
                <div className="mt-4 flex items-center text-orange-600 font-medium">
                  Berechnen <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            </div>

            {/* Features */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4">Warum dieser Rechner?</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Exakte Berechnung</p>
                    <p className="text-sm text-gray-600">Mit Abzügen für Fenster, Türen & mehr</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Verschnitt berücksichtigt</p>
                    <p className="text-sm text-gray-600">Je nach Material & Verlegung</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">✓</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Einkaufsliste</p>
                    <p className="text-sm text-gray-600">Druckbar für den Baumarkt</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Back Button */}
            <button
              onClick={() => setSelectedCalc(null)}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
              <span>Zurück zur Übersicht</span>
            </button>

            {/* Calculator Component */}
            {selectedCalc === 'paint' && (
              <PaintCalculator onSave={handleSaveProject} />
            )}
            {selectedCalc === 'wallpaper' && (
              <WallpaperCalculator onSave={handleSaveProject} />
            )}
            {selectedCalc === 'tile' && (
              <TileCalculator onSave={handleSaveProject} />
            )}
          </>
        )}

        {/* Saved Projects Modal */}
        {showSaved && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowSaved(false)}>
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-bold">Gespeicherte Projekte</h3>
                <button onClick={() => setShowSaved(false)} className="text-gray-400 hover:text-gray-600">
                  <span className="text-2xl">×</span>
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-96">
                {savedProjects.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Save className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Noch keine gespeicherten Projekte</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedProjects.map(project => (
                      <div key={project.id} className="border rounded-xl p-4 hover:border-amber-500 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-bold">{project.name}</span>
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-xs">
                                {project.type === 'paint' ? 'Farbe' : project.type === 'wallpaper' ? 'Tapete' : 'Fliesen'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500">Gespeichert am {project.savedAt}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => { handleLoadProject(project); setShowSaved(false); }}
                              className="px-3 py-1 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700"
                            >
                              Laden
                            </button>
                            <button
                              onClick={() => handleDeleteProject(project.id)}
                              className="p-1 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm">
          <p>© 2026 Materialrechner - Für Heimwerker & Renovierer</p>
          <p className="mt-2">Exakte Berechnung für Farbe, Tapete & Fliesen</p>
        </div>
      </footer>
    </div>
  );
}
