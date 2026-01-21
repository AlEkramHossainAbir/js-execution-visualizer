'use client';

import dynamic from 'next/dynamic';
import { useExecutionStore } from '@/lib/store';
import { useCallback } from 'react';

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.default),
  { ssr: false }
);

interface CodeEditorProps {
  className?: string;
}

export function CodeEditor({ className = '' }: CodeEditorProps) {
  const { currentCode, setCode, highlightedLine, breakpoints, toggleBreakpoint } = useExecutionStore();

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  }, [setCode]);

  const handleEditorMount = useCallback((editor: any, monaco: any) => {
    // Set dark theme
    monaco.editor.defineTheme('jsVizDark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955' },
        { token: 'keyword', foreground: 'C586C0' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'function', foreground: 'DCDCAA' },
      ],
      colors: {
        'editor.background': '#0d1117',
        'editor.foreground': '#c9d1d9',
        'editor.lineHighlightBackground': '#1f2937',
        'editor.selectionBackground': '#264f78',
        'editorCursor.foreground': '#58a6ff',
        'editorLineNumber.foreground': '#6e7681',
        'editorLineNumber.activeForeground': '#c9d1d9',
      },
    });
    monaco.editor.setTheme('jsVizDark');

    // Add gutter click handler for breakpoints
    editor.onMouseDown((e: any) => {
      if (e.target.type === monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS) {
        const lineNumber = e.target.position.lineNumber;
        toggleBreakpoint(lineNumber);
      }
    });
  }, [toggleBreakpoint]);

  return (
    <div className={`relative rounded-lg overflow-hidden border border-gray-700 ${className}`}>
      <div className="absolute top-0 left-0 right-0 z-10 bg-gray-800/90 backdrop-blur px-4 py-2 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <span className="text-sm text-gray-400 font-mono">script.js</span>
      </div>
      
      <div className="pt-10">
        <MonacoEditor
          height="400px"
          language="javascript"
          value={currentCode}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 10, bottom: 10 },
            tabSize: 2,
            wordWrap: 'on',
            glyphMargin: true,
          }}
          theme="vs-dark"
        />
      </div>
      
      {/* Line highlight overlay */}
      {highlightedLine > 0 && (
        <div 
          className="absolute left-0 right-0 pointer-events-none"
          style={{
            top: `${40 + (highlightedLine - 1) * 19 + 10}px`,
            height: '19px',
            background: 'linear-gradient(90deg, rgba(34, 197, 94, 0.2) 0%, transparent 100%)',
            borderLeft: '3px solid #22c55e',
          }}
        />
      )}
    </div>
  );
}
