// Method FAQ: shadcn Base UI Accordion, hydrated so each item opens by click
// or keyboard. One item is open at a time, starting with Vercel.
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ITEMS = [
  {
    value: "vercel",
    question: "How does Vercel count usage?",
    answer:
      "Vercel bills DeepSeek at off-peak list prices 24/7. Its $50 off-peak allowance buys $100 of peak-rate usage.",
  },
  {
    value: "routerplus",
    question: "How does RouterPlus count usage?",
    answer:
      "RouterPlus counts usage at peak list prices all day. Its $125 allowance is $62.50 at DeepSeek off-peak rates.",
  },
  {
    value: "peak",
    question: "When are DeepSeek peak hours?",
    answer:
      "Monday to Friday, 01:00–04:00 and 06:00–10:00 UTC. Weekends and Chinese public holidays are off-peak.",
  },
] as const;

export function MethodFaq() {
  return (
    <Accordion className="method-faq" defaultValue={["vercel"]}>
      {ITEMS.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
