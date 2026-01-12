'use client';

import {useLocale, useTranslations} from 'next-intl';
import {routing, usePathname, useRouter} from '@/i18n/routing';
import {useTransition} from 'react';
import {Languages} from 'lucide-react';

export default function LocaleSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();

  function onSelectChange(nextLocale: string) {
    if (locale !== nextLocale) {
      const newUrl = `/${nextLocale}${pathname}`;
      window.location.href = newUrl;
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Languages className="w-4 h-4 text-gray-500" />
      <select
        value={locale}
        disabled={isPending}
        onChange={(e) => onSelectChange(e.target.value)}
        className="bg-transparent text-sm font-medium text-gray-600 hover:text-gray-900 focus:outline-none cursor-pointer disabled:opacity-50"
      >
        <option value="vi">Tiếng Việt</option>
        <option value="en">English</option>
      </select>
    </div>
  );
}
