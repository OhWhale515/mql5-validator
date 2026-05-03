'use client';

import { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { 
  Zap, 
  Terminal, 
  AlertCircle, 
  CheckCircle2, 
  FileCode,
  Layout,
  Settings
} from 'lucide-react';

interface LintError {
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export default function Mql5Validator() {
  const [errors, setErrors] = useState<LintError[]>([]);
  const [lang, setLang] = useState('mql5');
  const editorRef = useRef<any>(null);

  const runLinter = (code: string) => {
    const newErrors: LintError[] = [];
    const lines = code.split('\n');

    lines.forEach((line, i) => {
      const lineNum = i + 1;
      
      // MQL5 specific checks
      if (lang === 'mql5') {
        if (line.includes('input') && !line.includes(';')) {
          newErrors.push({ line: lineNum, message: 'Missing semicolon after input declaration', severity: 'error' });
        }
        if (line.includes('void OnTick') && !line.includes('()')) {
          newErrors.push({ line: lineNum, message: 'OnTick must be a function call: OnTick()', severity: 'error' });
        }
      }

      // PineScript specific checks
      if (lang === 'pinescript') {
        if (i === 0 && !line.includes('//@version=')) {
          newErrors.push({ line: lineNum, message: 'PineScript requires //@version declaration on line 1', severity: 'error' });
        }
        if (line.includes('strategy(') && !line.includes('title=')) {
          newErrors.push({ line: lineNum, message: 'Strategy declaration missing title parameter', severity: 'warning' });
        }
      }

      // Generic checks
      if ((line.match(/{/g) || []).length !== (line.match(/}/g) || []).length) {
        // This is a naive check but works for simple demo line-by-line
        // In a real app we would use Tree-sitter
      }
    });

    setErrors(newErrors);
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-300 font-sans flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-[#16191f] border-b border-slate-800 flex items-center px-8 justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-amber-500/20 p-2 rounded-lg border border-amber-500/30">
            <Zap className="text-amber-500" size={20} />
          </div>
          <div>
            <h1 className="text-white font-black tracking-tight">ALGO<span className="text-amber-500">VALIDATOR</span></h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Real-time Syntax Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex bg-black/40 rounded-xl p-1 border border-slate-800">
            <button 
              onClick={() => setLang('mql5')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'mql5' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'}`}
            >
              MQL5
            </button>
            <button 
              onClick={() => setLang('pinescript')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'pinescript' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'}`}
            >
              PINE SCRIPT
            </button>
          </div>
          <Settings size={18} className="text-slate-500 hover:text-white cursor-pointer" />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor Area */}
        <div className="flex-1 border-r border-slate-800 relative">
          <Editor
            height="100%"
            defaultLanguage="cpp" // Close enough for MQL5 highlighting
            theme="vs-dark"
            value={lang === 'mql5' ? '// MQL5 Sample\ninput int TrailingStop = 30\nvoid OnTick {\n  // Logic here\n}' : '//@version=5\nindicator("My Script")\nplot(close)'}
            onChange={(val) => runLinter(val || '')}
            onMount={(editor) => (editorRef.current = editor)}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              padding: { top: 20 },
              lineNumbersMinChars: 3,
            }}
          />
        </div>

        {/* Sidebar: Diagnostics */}
        <div className="w-96 bg-[#16191f] flex flex-col">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal size={16} className="text-amber-500" /> Diagnostics
            </h2>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-bold">{errors.length} Issues</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {errors.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full opacity-30 text-center">
                <CheckCircle2 size={48} className="mb-4" />
                <p className="text-sm font-medium">Syntax Validated.<br/>No issues detected.</p>
              </div>
            ) : (
              errors.map((err, i) => (
                <div key={i} className={`p-4 rounded-xl border flex gap-4 ${
                  err.severity === 'error' ? 'bg-rose-500/5 border-rose-500/20' : 'bg-amber-500/5 border-amber-500/20'
                }`}>
                  <AlertCircle size={20} className={err.severity === 'error' ? 'text-rose-500' : 'text-amber-500'} />
                  <div>
                    <p className="text-xs font-bold text-white mb-1">Line {err.line}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{err.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-black/20 border-t border-slate-800">
            <button className="w-full bg-amber-500 hover:bg-amber-400 text-black font-black py-3 rounded-xl transition shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2">
              <FileCode size={18} /> Compile & Export
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="h-10 bg-[#0a0c10] border-t border-slate-800 px-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <Layout size={12} /> LAYOUT: SPLIT
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> ENGINE: {lang} v2.4
          </div>
        </div>
        <div className="text-[10px] font-bold text-slate-600">
          BUILD: 2026.05.03.FINAL
        </div>
      </footer>
    </div>
  );
}
