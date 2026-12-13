import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { Category } from '../types';

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.getCategories().then((res) => setCategories(res.categories || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">eBook Categories</h1>
        <p className="text-xs sm:text-sm text-slate-400">Browse curated collections by topic.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/search?category=${cat.slug}`}
            className="glass-card rounded-3xl p-6 hover:border-purple-400/50 transition-all group flex flex-col justify-between"
          >
            <div>
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${cat.accent_color}22`, border: `1px solid ${cat.accent_color}55` }}
              >
                <Layers className="w-6 h-6" style={{ color: cat.accent_color }} />
              </div>
              <h3 className="font-display text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{cat.description}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-cyan-300 font-medium">{cat.book_count || 0} eBooks</span>
              <span className="text-slate-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Browse <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
