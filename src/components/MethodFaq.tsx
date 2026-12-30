// Method FAQ: shadcn Base UI Accordion, hydrated so each item opens by click
// or keyboard. One item is open at a time, starting with RouterPlus.
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ITEMS = [
  {
    value: "routerplus",
    question: "How does RouterPlus count usage?",
    answer:
      "RouterPlus counts usage at peak list prices all day. Its $125 allowance is $62.50 at DeepSeek off-peak rates.",
  },
  {
    value: "vercel",
    question: "How does Vercel count usage?",
    answer:
      "Vercel bills DeepSeek at off-peak list prices 24/7. Its $50 off-peak allowance buys $100 of peak-rate usage.",
  },
  {
    value: "openkodo",
    question: "How does OpenKodo Lite count usage?",
    answer:
      "OpenKodo Lite meters $40 a month at DeepSeek's official list price: $40 at peak or twice the tokens off-peak. The $40 cap is shared with GLM, Kimi K3.2 Flash and Hunyuan, so mixing models splits the plan. A 10% per 5 hours ($4) and 25% per 7 days ($10) cap applies.",
  },
  {
    value: "malibu",
    question: "How does Malibu Pass count usage?",
    answer:
      "Malibu Pass counts usage at DeepSeek peak list prices all day. Its $125 allowance is $62.50 at DeepSeek off-peak rates. One rolling cap allows 20% of the month ($25) in any 24 hours.",
  },
  {
    value: "peak",
    question: "When are DeepSeek peak hours?",
    answer:
      "Monday to Friday, 01:00–04:00 and 06:00–10:00 UTC. Weekends and Chinese public holidays are off-peak. OpenKodo and the direct API bill half-price off-peak rates. RouterPlus and Malibu count usage at peak prices all day.",
  },
] as const;

export function MethodFaq() {
  return (
    <Accordion className="method-faq" defaultValue={["routerplus"]}>
      {ITEMS.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
