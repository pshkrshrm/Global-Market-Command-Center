import type { Quote } from "../types";
import { QuoteCard } from "./QuoteCard";

type Props = {
  quotes: Quote[];
};

export function QuoteGrid({ quotes }: Props) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
      {quotes.map((quote) => (
        <QuoteCard key={quote.symbol} quote={quote} />
      ))}
    </div>
  );
}
