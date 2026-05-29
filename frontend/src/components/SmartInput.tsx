import { useState, useRef, useEffect } from 'react';

interface SmartInputProps {
  onSubmit: (text: string) => Promise<void>;
  loading: boolean;
}

const EXAMPLES = [
  'Caminhei com o cachorro por 20 minutos',
  'Fui na academia de manhã, 30 minutos na esteira',
  'Acordei às 6h da manhã',
  'Hoje não comi porcaria nenhuma',
  'Li 25 páginas do livro',
  'Bebi 2 litros de água hoje',
];

export default function SmartInput({ onSubmit, loading }: SmartInputProps) {
  const [text, setText] = useState('');
  const [placeholder, setPlaceholder] = useState(EXAMPLES[0]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const exampleIdx = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      exampleIdx.current = (exampleIdx.current + 1) % EXAMPLES.length;
      setPlaceholder(EXAMPLES[exampleIdx.current]);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async () => {
    if (!text.trim() || loading) return;
    const value = text;
    setText('');
    await onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="card">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={3}
        className="input-text resize-none text-base leading-relaxed"
        disabled={loading}
      />
      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-gray-400">
          {text.length > 0 ? `${text.length} caracteres` : 'Ctrl+Enter para enviar'}
        </p>
        <button
          onClick={handleSubmit}
          disabled={!text.trim() || loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analisando...
            </>
          ) : (
            <>
              <span>Registrar</span>
              <span>✨</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
