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
    <Card className="w-full max-w-3xl mx-auto border border-[#E5E7EB] bg-white shadow-xs ring-0 py-0 gap-0">
      <Tabs
        value={activeTab}
        onValueChange={(val) =>
          setActiveTab(val === 'margin' ? 'margin' : 'trademark')
        }
        className="w-full gap-0"
      >
        <div className="border-b border-[#E5E7EB] bg-[#F5F5F7]/70 px-4 sm:px-6 pt-3 pb-3">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 group-data-horizontal/tabs:h-auto h-auto bg-[#E5E7EB]/60 p-1 rounded-lg gap-1">
            <TabsTrigger
              value="trademark"
              className="h-auto min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer data-[state=active]:bg-white data-[state=active]:text-[#111827] data-[state=active]:shadow-xs data-[state=inactive]:text-[#52525B]"
            >
              <ShieldCheck className="size-4" />
              {t.tabTrademark}
            </TabsTrigger>
            <TabsTrigger
              value="margin"
              className="h-auto min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer data-[state=active]:bg-white data-[state=active]:text-[#111827] data-[state=active]:shadow-xs data-[state=inactive]:text-[#52525B]"
            >
              <Calculator className="size-4" />
              {t.tabMargin}
            </TabsTrigger>
          </TabsList>
        </div>

        <CardContent className="p-4 sm:p-6">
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
