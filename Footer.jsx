import React from 'react';
import { useI18n } from '@/lib/i18n';
import { Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const { t, lang } = useI18n();

  const disclaimer = {
    en: <><strong>Disclaimer:</strong> Trading XAUUSD (gold) involves high risk. These calculators are for informational purposes only and do not constitute financial advice. The site is not responsible for any potential losses.</>,
    uz: <><strong>Eslatma:</strong> XAUUSD (oltin) savdosi yuqori xavfga ega. Ushbu kalkulyatorlar faqat ma&apos;lumot berish maqsadida yaratilgan va moliyaviy maslahat hisoblanmaydi. Sayt ma&apos;muriyati yuzaga kelishi mumkin bo&apos;lgan zararlar uchun javobgar emas!</>,
    ru: <><strong>Предупреждение:</strong> Торговля XAUUSD (золото) несет высокие риски. Калькуляторы предоставляются только в ознакомительных целях и не являются финансовой рекомендацией. Администрация сайта не несет ответственности за возможные убытки!</>,
    qq: <><strong>Esletpe:</strong> XAUUSD (altın) sawdası joqarı qáwipke iye. Bul kalkulyatorlar tek ǵana maǵlıwmat beriw maqsetinde jaratılǵan hám qarjılay másláhát esaplanbaydı. Sayt administraciyası júzege keliwi múmkin bolǵan zıyanlar ushın juwapker emes!</>,
  };

  return (
    <footer className="hidden lg:block border-t border-border bg-card/50 px-4 py-5 md:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Main footer row */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          {/* Disclaimer — bottom left */}
          <div className="flex-1 max-w-xl">
            <p className="text-xs text-destructive leading-relaxed">
              {disclaimer[lang] || disclaimer.en}
            </p>
          </div>

          {/* Creator info — bottom right */}
          <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
            <p className="font-semibold text-sm text-foreground">{t('footer.name')}</p>
            <a
              href="mailto:dx78.official@gmail.com"
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              dx78.official@gmail.com
            </a>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              {t('footer.location')}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              © 2026 · {t('footer.rights')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}