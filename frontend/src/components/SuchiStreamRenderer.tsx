import React from 'react';
import type { ChatBlock } from '../hooks/useSuchiStream';
import { motion } from 'framer-motion';

interface Props {
  blocks: ChatBlock[];
  isHistorical?: boolean;
}

const CorrectionBlock = ({ block, isHistorical }: { block: ChatBlock, isHistorical: boolean }) => {
  return (
      <motion.span 
          layout
          initial={isHistorical ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex flex-col mx-1 my-1 align-bottom bg-slate-900/60 p-2.5 rounded-xl border border-white/5 shadow-lg shadow-black/20"
      >
        <span className="text-red-500/50 line-through text-sm px-1 font-medium pb-1">
            {block.original_hallucination}
        </span>
        <span className="text-green-400 font-bold border-l-2 border-green-400 pl-2 ml-1 mt-0.5">
            {block.corrected_text}
        </span>
        <span className="text-[10px] text-slate-500 mt-2 ml-1 font-mono tracking-widest uppercase flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            {block.source_file}
        </span>
      </motion.span>
  );
}

export const SuchiStreamRenderer: React.FC<Props> = ({ blocks, isHistorical = false }) => {
  return (
    <div className="text-left text-lg leading-relaxed text-slate-300 font-sans tracking-wide whitespace-pre-wrap">
      {blocks.map((block, idx) => {
          if (block.type === "token") {
              return <motion.span layout key={idx}>{block.text}</motion.span>;
          } else if (block.type === "correction") {
              return <CorrectionBlock key={idx} block={block} isHistorical={isHistorical} />;
          }
          return null;
      })}
    </div>
  );
};
