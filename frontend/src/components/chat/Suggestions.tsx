'use client';

import { motion } from 'framer-motion';

interface SuggestionProps {
  label: string;
  onClick: () => void;
  delay?: number;
}

export function Suggestion({ label, onClick, delay = 0 }: SuggestionProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full text-sm text-zinc-600 dark:text-zinc-300 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-500 dark:hover:text-blue-400 transition-all shadow-sm whitespace-nowrap"
    >
      {label}
    </motion.button>
  );
}

export function SuggestionList({ suggestions, onSelect }: { suggestions: string[], onSelect: (s: string) => void }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4 overflow-x-auto pb-2 no-scrollbar">
      {suggestions.map((s, i) => (
        <Suggestion key={i} label={s} onClick={() => onSelect(s)} delay={i * 0.1} />
      ))}
    </div>
  );
}

