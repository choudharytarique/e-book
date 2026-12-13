import React from 'react';
import { Book } from '../../types';

interface Props {
  book: Pick<Book, 'title' | 'author_name' | 'cover_url' | 'cover_gradient' | 'format'>;
  className?: string;
}

export function BookCoverArt({ book, className = 'aspect-[3/4]' }: Props) {
  return (
    <div className={`relative rounded-xl overflow-hidden shadow-2xl ${className}`}>
      {/* 3D Spine Highlight */}
      <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/50 via-white/20 to-transparent z-10 pointer-events-none" />
      {book.cover_url ? (
        <img
          src={book.cover_url}
          alt={book.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${
            book.cover_gradient || 'from-violet-600 via-purple-700 to-cyan-500'
          } p-4 flex flex-col justify-between relative`}
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/15 blur-xl" />
          <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-cyan-300/20 blur-xl" />
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/80 z-10">
            <span>BOOKORA</span>
            <span className="px-1.5 py-0.5 rounded bg-black/30 backdrop-blur-sm">{book.format || 'PDF'}</span>
          </div>
          <div className="z-10 my-auto">
            <h4 className="font-display font-bold text-white text-base sm:text-lg leading-tight line-clamp-3 drop-shadow">
              {book.title}
            </h4>
          </div>
          <div className="z-10 border-t border-white/20 pt-2">
            <p className="text-[11px] font-medium text-white/90 truncate">{book.author_name}</p>
          </div>
        </div>
      )}
    </div>
  );
}
