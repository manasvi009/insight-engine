import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useInsights(datasetId: number) {
  return useQuery({
    queryKey: [api.insights.list.path, datasetId],
    queryFn: async () => {
      const url = buildUrl(api.insights.list.path, { id: datasetId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch insights");
      return api.insights.list.responses[200].parse(await res.json());
    },
    enabled: !!datasetId,
  });
}
