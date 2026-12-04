import React from 'react';
import { AuthSession, TabId } from '../types/visiomark';

interface NavbarProps {
  activeTab: TabId;
  session: AuthSession;
  unreadAdminNotifications?: number;
  onSelectTab: (tab: TabId) => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'portfolio', label: 'معرض النتائج' },
  { id: 'interior', label: 'تنسيق الديكور' },
  { id: 'apps', label: 'تصميم الأبلكيشن' },
  { id: 'order', label: 'طلب وعقد' },
  { id: 'survey', label: 'استبيان العميل' },
  { id: 'client', label: 'بوابة العميل' },
  { id: 'admin', label: 'إدارة الشركة' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  session,
  unreadAdminNotifications = 0,
  onSelectTab,
  onOpenAuth,
}) => {
  const actionLabel =
    session.role === 'client'
      ? `حساب: ${session.brandName}`
      : session.role === 'admin'
        ? `الإدارة: ${session.partnerName}`
        : 'تسجيل / دخول';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex shrink-0 items-center gap-2.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <img
            src="/assets/aistudio/Gemini_Generated_Image_dpjxdldpjxdldpjx_bd8e1b74.jpg"
            alt="شعار VisioMark"
            className="h-9 w-9 rounded-xl border border-slate-700/70 object-cover"
          />
          <span className="whitespace-nowrap text-lg font-extrabold tracking-tight text-slate-50">
            VisioMark
          </span>
        </button>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-3 md:flex lg:gap-4"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const showBadge =
              item.id === 'admin' &&
              session.role === 'admin' &&
              unreadAdminNotifications > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:text-sm ${
                  isActive
                    ? 'border-indigo-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {showBadge && (
                  <span className="font-mono-tabular rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                    {unreadAdminNotifications}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenAuth}
            className="whitespace-nowrap shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-800/70 px-4 py-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const showBadge =
            item.id === 'admin' &&
            session.role === 'admin' &&
            unreadAdminNotifications > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <span>{item.label}</span>
              {showBadge && (
                <span className="font-mono-tabular rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                  {unreadAdminNotifications}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
