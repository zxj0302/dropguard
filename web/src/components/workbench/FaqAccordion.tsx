import * as React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from '@/lib/seo';

interface FaqAccordionProps {
  faqs: FaqItem[];
}

export default function FaqAccordion({ faqs }: FaqAccordionProps) {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full rounded-xl border border-[#E5E7EB] bg-white px-5 divide-y divide-[#E5E7EB]"
    >
      {faqs.map((item, idx) => (
        <AccordionItem
          key={item.q}
          value={`faq-${idx}`}
          className="border-b-0 py-1"
        >
          <AccordionTrigger className="py-4 text-sm sm:text-base font-medium text-[#111827] hover:no-underline hover:text-[#2563EB] cursor-pointer">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="text-sm text-[#52525B] leading-relaxed pb-4">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
