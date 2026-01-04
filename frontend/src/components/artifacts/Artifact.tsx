'use client';

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useArtifact } from '@/hooks/use-artifact';
import { X } from 'lucide-react';

export function Artifact() {
  const { artifact, setArtifact } = useArtifact();

  if (!artifact.isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 z-50 flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{artifact.title}</h3>
            <p className="text-xs text-zinc-500">{artifact.kind.toUpperCase()}</p>
          </div>
          <button
            onClick={() => setArtifact({ isVisible: false })}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {artifact.kind === 'code' ? (
            <pre className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-lg overflow-x-auto text-sm font-mono">
              <code>{artifact.content}</code>
            </pre>
          ) : artifact.kind === 'text' ? (
            <div className="prose dark:prose-invert max-w-none">
              {artifact.content}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-500 italic">
              Visualização para {artifact.kind} em desenvolvimento...
            </div>
          )}
        </div>

        {artifact.status === 'streaming' && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm animate-pulse flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            IA está processando o conteúdo...
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

