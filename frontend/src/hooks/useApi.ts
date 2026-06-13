import { useEffect, useState } from "react";

export function useApi<T>(loader: () => Promise<T>, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loader()
      .then((value) => {
        if (mounted) setData(value);
      })
      .catch((err: unknown) => {
        if (mounted) setError(err instanceof Error ? err.message : "Request failed");
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [loader]);

  return { data, isLoading, error };
}

