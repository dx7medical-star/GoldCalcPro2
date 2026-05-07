import React from 'react';
import { useI18n } from '@/lib/i18n';
import { Mail, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MoreScreen() {
  const { t, lang } = useI18n();

  const disclaimer = {
    en: <><strong className="font-semibold">Disclaimer:</strong> Trading XAUUSD (gold) involves high risk. These calculators are for informational purposes only and do not constitute financial advice. The site is not responsible for any potential losses.</>,
    uz: <><strong className="font-semibold">Eslatma:</strong> XAUUSD (oltin) savdosi yuqori xavfga ega. Ushbu kalkulyatorlar faqat ma&apos;lumot berish maqsadida yaratilgan va moliyaviy maslahat hisoblanmaydi. Sayt ma&apos;muriyati yuzaga kelishi mumkin bo&apos;lgan zararlar uchun javobgar emas!</>,
    ru: <><strong className="font-semibold">Предупреждение:</strong> Торговля XAUUSD (золото) несет высокие риски. Калькуляторы предоставляются только в ознакомительных целях и не являются финансовой рекомендацией. Администрация сайта не несет ответственности за возможные убытки!</>,
    qq: <><strong className="font-semibold">Esletpe:</strong> XAUUSD (altın) sawdası joqarı qáwipke iye. Bul kalkulyatorlar tek ǵana maǵlıwmat beriw maqsetinde jaratılǵan hám qarjılay másláhát esaplanbaydı. Sayt administraciyası júzege keliwi múmkin bolǵan zıyanlar ushın juwapker emes!</>,
  };

  return (
    <div className="space-y-5">
      {/* About Creator */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-border">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t('aboutCreator')}
          </p>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-primary">D</span>
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">{t('footer.name')}</p>
              <p className="text-xs text-muted-foreground">{t('footer.location')}</p>
            </div>
          </div>
          <a
            href="mailto:dx78.official@gmail.com"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-muted/50 text-sm text-foreground hover:bg-muted transition-colors"
          >
            <Mail className="w-4 h-4 text-primary shrink-0" />
            <span>dx78.official@gmail.com</span>
          </a>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-muted/50 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{t('footer.location')}</span>
          </div>
          <p className="text-xs text-muted-foreground text-center pt-1">
            © 2026 · {t('footer.rights')}
          </p>
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="bg-destructive/5 border border-destructive/20 rounded-2xl p-4"
      >
        <p className="text-xs text-destructive leading-relaxed">
          {disclaimer[lang] || disclaimer.en}
        </p>
      </motion.div>
    </div>
  );
}