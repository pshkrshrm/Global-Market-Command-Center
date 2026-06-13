import type { Quote } from "../types";
import { QuoteCard } from "./QuoteCard";

type Props = {
  quotes: Quote[];
};

export function QuoteGrid({ quotes }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {quotes.map((quote) => (
        <QuoteCard key={quote.symbol} quote={quote} />
      ))}
    </div>
  );
}

