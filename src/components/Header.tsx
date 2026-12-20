import React from 'react';

export type AppTab = 'gemini' | 'system' | 'takes';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  takesCount: number;
  onNewSession: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  takesCount,
  onNewSession,
}) => {
  return (
    <header className="border-b border-[#E3E4E8] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3 sm:px-6 md:flex-nowrap md:py-0 lg:px-8">
        {/* Zone 1: Single-element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('gemini');
          }}
          className="text-lg font-bold tracking-tight text-[#141619] whitespace-nowrap shrink-0 md:py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
        >
          Kantho Studio
        </a>

        {/* Zone 3 on mobile comes right, Zone 2 on desktop sits center */}
        <div className="shrink-0 md:order-3">
          <button
            type="button"
            onClick={onNewSession}
            className="rounded-md border border-[#D4D6DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#141619] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            Reset Draft
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation */}
        <nav
          aria-label="Studio workspace views"
          className="order-3 flex w-full items-center gap-6 border-t border-[#F0F1F4] pt-2.5 md:order-2 md:w-auto md:border-t-0 md:pt-0"
        >
          <button
            type="button"
            onClick={() => onSelectTab('gemini')}
            aria-current={activeTab === 'gemini' ? 'page' : undefined}
            className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 md:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
              activeTab === 'gemini'
                ? 'text-[#141619]'
                : 'text-[#616773] hover:text-[#141619]'
            }`}
          >
            Gemini Studio
            {activeTab === 'gemini' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A5F]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('system')}
            aria-current={activeTab === 'system' ? 'page' : undefined}
            className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 md:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
              activeTab === 'system'
                ? 'text-[#141619]'
                : 'text-[#616773] hover:text-[#141619]'
            }`}
          >
            System Voices
            {activeTab === 'system' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A5F]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('takes')}
            aria-current={activeTab === 'takes' ? 'page' : undefined}
            className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 md:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
              activeTab === 'takes'
                ? 'text-[#141619]'
                : 'text-[#616773] hover:text-[#141619]'
            }`}
          >
            Session Takes{takesCount > 0 ? ` (${takesCount})` : ''}
            {activeTab === 'takes' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A5F]"
              />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
