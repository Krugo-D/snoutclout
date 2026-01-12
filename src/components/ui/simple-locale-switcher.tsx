'use client';

import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { Languages } from 'lucide-react';

export default function SimpleLocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  function switchLocale() {
    const nextLocale = locale === 'en' ? 'vi' : 'en';
    const newUrl = `/${nextLocale}${pathname}`;
    window.location.href = newUrl;
  }

  const displayText = locale === 'en' ? 'VN' : 'EN';

  return (
    <button
      onClick={switchLocale}
      className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
      title={`Switch to ${locale === 'en' ? 'Vietnamese' : 'English'}`}
    >
      <Languages className="w-3 h-3" />
      <span>{displayText}</span>
    </button>
  );
}