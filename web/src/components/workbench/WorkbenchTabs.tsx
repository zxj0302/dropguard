import * as React from 'react';
import { Calculator, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SITE_COPY, type Lang } from '@/lib/i18n';
import MarginCalculator from './MarginCalculator';
import TrademarkChecker from './TrademarkChecker';

interface WorkbenchTabsProps {
  lang: Lang;
  turnstileSiteKey?: string;
}

export default function WorkbenchTabs({
  lang,
  turnstileSiteKey = '',
}: WorkbenchTabsProps) {
  const t = SITE_COPY[lang].home;
  const [activeTab, setActiveTab] = React.useState<'trademark' | 'margin'>('trademark');

  return (
    <Card className="w-full max-w-3xl mx-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(17,24,39,0.04),0_10px_28px_-14px_rgba(17,24,39,0.08)] ring-0 py-0 gap-0">
      <Tabs
        value={activeTab}
        onValueChange={(val) =>
          setActiveTab(val === 'margin' ? 'margin' : 'trademark')
        }
        className="w-full gap-0"
      >
        <div className="px-4 sm:px-6 pt-5 pb-1">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 group-data-horizontal/tabs:h-auto h-auto bg-[#F5F5F7] p-1 rounded-xl gap-1">
            <TabsTrigger
              value="trademark"
              className="h-auto min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer data-[state=active]:bg-white data-[state=active]:text-[#111827] data-[state=active]:shadow-xs data-[state=inactive]:text-[#52525B]"
            >
              <ShieldCheck className="size-4" />
              {t.tabTrademark}
            </TabsTrigger>
            <TabsTrigger
              value="margin"
              className="h-auto min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer data-[state=active]:bg-white data-[state=active]:text-[#111827] data-[state=active]:shadow-xs data-[state=inactive]:text-[#52525B]"
            >
              <Calculator className="size-4" />
              {t.tabMargin}
            </TabsTrigger>
          </TabsList>
        </div>

        <CardContent className="px-4 sm:px-6 pt-4 pb-5 sm:pb-6">
          <TabsContent
            value="trademark"
            forceMount
            className="data-[state=inactive]:hidden mt-0"
          >
            <TrademarkChecker
              lang={lang}
              turnstileSiteKey={turnstileSiteKey}
              compact
            />
          </TabsContent>

          <TabsContent
            value="margin"
            forceMount
            className="data-[state=inactive]:hidden mt-0"
          >
            <MarginCalculator lang={lang} />
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
