import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, X, Loader2, Users, Award, 
  AlertCircle, Sprout, BookOpen, HelpCircle, LifeBuoy, ArrowRight 
} from 'lucide-react';
import { searchApi, SearchResultItem, GroupedSearchResults } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export const GlobalSearchBar: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<GroupedSearchResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search query input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Execute search when debounced query changes
  useEffect(() => {
    if (!debouncedQuery) {
      setResults(null);
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);

    searchApi.globalSearch(debouncedQuery)
      .then((data) => {
        if (!isCancelled) {
          setResults(data);
          setSelectedIndex(-1);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          console.error('Search error:', err);
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [debouncedQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut Ctrl+K to focus search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Flatten items for keyboard navigation
  const flatItems: SearchResultItem[] = React.useMemo(() => {
    if (!results) return [];
    return [
      ...(results.farmers || []),
      ...(results.experts || []),
      ...(results.users || []),
      ...(results.problems || []),
      ...(results.crops || []),
      ...(results.content || []),
      ...(results.faqs || []),
      ...(results.support || [])
    ];
  }, [results]);

  const handleSelect = useCallback((item: SearchResultItem) => {
    setIsOpen(false);
    navigate(item.to);
  }, [navigate]);

  // Keyboard navigation inside dropdown
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || flatItems.length === 0) {
      if (e.key === 'ArrowDown' && query) {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < flatItems.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : flatItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < flatItems.length) {
        handleSelect(flatItems[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const totalResultsCount = flatItems.length;

  return (
    <div className="relative flex-1 max-w-xs sm:max-w-sm md:max-w-md mx-2 sm:mx-4" ref={containerRef}>
      {/* Search Input Field */}
      <div className="relative flex items-center">
        <Search className="absolute left-3 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={t('এখানে খুঁজুন...', 'Search here...')}
          className="w-full pl-9 pr-9 py-1.5 sm:py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200/90 dark:border-slate-700/80 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 dark:focus:border-purple-500 transition-all shadow-2xs"
          aria-label="Global Admin Search"
        />

        {/* Right side indicator: Spinner or Clear */}
        <div className="absolute right-2.5 flex items-center gap-1.5 pointer-events-none">
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 text-purple-600 animate-spin" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults(null);
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              className="p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 pointer-events-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Dropdown Results Box */}
      {isOpen && query.trim() && (
        <div className="absolute left-0 right-0 top-full mt-1.5 max-h-96 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-2 text-xs space-y-3">
          {isLoading && !results && (
            <div className="p-4 text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
              <span>{t('অনুসন্ধান করা হচ্ছে...', 'Searching...')}</span>
            </div>
          )}

          {!isLoading && totalResultsCount === 0 && (
            <div className="p-4 text-center text-slate-400 dark:text-slate-500">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                {t('কোনো ফলাফল পাওয়া যায়নি', 'No results found')}
              </p>
              <p className="text-[11px] mt-0.5 text-slate-500 dark:text-slate-400">
                "{query}" {t('এর সাথে সম্পর্কিত কোনো তথ্য প্ল্যাটফর্মে নেই।', 'does not match any accessible resources.')}
              </p>
            </div>
          )}

          {/* Group 1: Farmers */}
          {results && results.farmers && results.farmers.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                <span>{t('নিবন্ধিত কৃষক', 'Farmers')} ({results.farmers.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.farmers.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 2: Experts */}
          {results && results.experts && results.experts.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <Award className="w-3 h-3" />
                <span>{t('বিশেষজ্ঞ প্যানেল', 'Experts')} ({results.experts.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.experts.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 3: Problems */}
          {results && results.problems && results.problems.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" />
                <span>{t('কৃষি সমস্যা কেস', 'Problems')} ({results.problems.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.problems.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 4: Crops */}
          {results && results.crops && results.crops.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                <Sprout className="w-3 h-3" />
                <span>{t('ফসল ক্যাটালগ', 'Crops')} ({results.crops.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.crops.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 5: Content */}
          {results && results.content && results.content.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <BookOpen className="w-3 h-3" />
                <span>{t('কৃষি কনটেন্ট ও পরামর্শ', 'Articles')} ({results.content.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.content.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 6: FAQs & Knowledge Base */}
          {results && results.faqs && results.faqs.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                <HelpCircle className="w-3 h-3" />
                <span>{t('সাধারণ জিজ্ঞাসা (FAQ)', 'FAQs')} ({results.faqs.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.faqs.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-900/60 text-cyan-800 dark:text-cyan-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 7: Support Tickets */}
          {results && results.support && results.support.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
                <LifeBuoy className="w-3 h-3" />
                <span>{t('সহায়তা টিকেট', 'Support Tickets')} ({results.support.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.support.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/60 text-orange-800 dark:text-orange-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Group 8: Users Directory */}
          {results && results.users && results.users.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                <span>{t('অন্যান্য ব্যবহারকারী', 'Users')} ({results.users.length})</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {results.users.map((item) => {
                  const itemIndex = flatItems.findIndex((fi) => fi.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.subtitle}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer of Dropdown */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between px-2">
            <span>{totalResultsCount} {t('টি ফলাফল পাওয়া গেছে', 'results found')}</span>
            <span className="flex items-center gap-1">
              <span>{t('নির্বাচন করতে', 'Navigate')}</span>
              <kbd className="px-1 py-0.2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[9px] font-mono">↵ Enter</kbd>
            </span>
          </div>

        </div>
      )}
    </div>
  );
};
