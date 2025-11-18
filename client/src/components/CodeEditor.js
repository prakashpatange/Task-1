import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ 
  code, 
  language, 
  highlights = [], 
  readOnly = true, 
  theme = 'vs-dark',
  onMount,
  showLineNumbers = true,
  animateTyping = false 
}) => {
  const editorRef = useRef(null);
  const [displayedCode, setDisplayedCode] = useState(animateTyping ? '' : code);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (animateTyping && code) {
      setIsTyping(true);
      setDisplayedCode('');
      
      let i = 0;
      const typeInterval = setInterval(() => {
        if (i < code.length) {
          setDisplayedCode(code.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typeInterval);
          setIsTyping(false);
          // Apply highlights after typing is complete
          setTimeout(() => applyHighlights(), 100);
        }
      }, 20);

      return () => clearInterval(typeInterval);
    } else {
      setDisplayedCode(code);
    }
  }, [code, animateTyping]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Configure editor options
    editor.updateOptions({
      fontSize: 14,
      lineHeight: 20,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: true,
      readOnly,
      lineNumbers: showLineNumbers ? 'on' : 'off',
      glyphMargin: false,
      folding: false,
      lineDecorationsWidth: 0,
      lineNumbersMinChars: 3,
      renderLineHighlight: 'none'
    });

    // Apply custom theme
    monaco.editor.defineTheme('tutorial-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'function', foreground: 'DCDCAA' },
        { token: 'class', foreground: '4EC9B0' },
      ],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#d4d4d4',
        'editor.lineHighlightBackground': '#2d2d30',
        'editor.selectionBackground': '#264f78',
        'editor.inactiveSelectionBackground': '#3a3d41'
      }
    });

    monaco.editor.setTheme('tutorial-dark');

    if (onMount) {
      onMount(editor, monaco);
    }

    // Apply highlights if not animating
    if (!animateTyping) {
      setTimeout(() => applyHighlights(), 100);
    }
  };

  const applyHighlights = () => {
    if (!editorRef.current || !highlights.length) return;

    const decorations = highlights.map(highlight => {
      const startLine = highlight.line || 1;
      const endLine = startLine;
      
      return {
        range: new window.monaco.Range(startLine, 1, endLine, 1000),
        options: {
          isWholeLine: true,
          className: `highlight-${highlight.type}`,
          glyphMarginClassName: 'highlight-glyph',
          hoverMessage: { value: `**${highlight.type}**: ${highlight.name}` }
        }
      };
    });

    editorRef.current.deltaDecorations([], decorations);
  };

  const getLanguageForMonaco = (lang) => {
    const languageMap = {
      'javascript': 'javascript',
      'typescript': 'typescript',
      'python': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'json': 'json',
      'html': 'html',
      'css': 'css',
      'markdown': 'markdown'
    };
    return languageMap[lang] || 'plaintext';
  };

  return (
    <div className="code-editor-container">
      <div className="editor-header">
        <div className="editor-tabs">
          <div className="editor-tab active">
            <span className="tab-icon">📄</span>
            <span className="tab-name">
              {language === 'javascript' ? 'script.js' : 
               language === 'python' ? 'main.py' :
               language === 'java' ? 'Main.java' :
               language === 'cpp' ? 'main.cpp' : 'code.txt'}
            </span>
          </div>
        </div>
        <div className="editor-controls">
          <span className="language-badge">{language}</span>
          {isTyping && <span className="typing-indicator">⌨️ Typing...</span>}
        </div>
      </div>
      
      <div className="editor-wrapper">
        <Editor
          height="400px"
          language={getLanguageForMonaco(language)}
          value={displayedCode}
          theme="tutorial-dark"
          onMount={handleEditorDidMount}
          options={{
            readOnly,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineHeight: 20,
            wordWrap: 'on',
            automaticLayout: true
          }}
        />
      </div>

      <style>{`
        .code-editor-container {
          border-radius: 8px;
          overflow: hidden;
          background: #1e1e1e;
          border: 1px solid #30363d;
        }

        .editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #2d2d30;
          padding: 8px 16px;
          border-bottom: 1px solid #30363d;
        }

        .editor-tabs {
          display: flex;
          gap: 8px;
        }

        .editor-tab {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: #1e1e1e;
          border-radius: 4px;
          color: #d4d4d4;
          font-size: 13px;
        }

        .editor-tab.active {
          background: #007acc;
          color: white;
        }

        .tab-icon {
          font-size: 12px;
        }

        .editor-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .language-badge {
          background: #238636;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
        }

        .typing-indicator {
          color: #58a6ff;
          font-size: 12px;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .editor-wrapper {
          position: relative;
        }

        :global(.highlight-function) {
          background: rgba(31, 111, 235, 0.2) !important;
        }

        :global(.highlight-class) {
          background: rgba(35, 134, 54, 0.2) !important;
        }

        :global(.highlight-glyph) {
          background: #58a6ff;
          width: 4px !important;
        }
      `}</style>
    </div>
  );
};

export default CodeEditor;