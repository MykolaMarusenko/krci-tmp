import { useQuery } from "@tanstack/react-query";
import { useQuickLinkWatchList } from "..";
import { getQuickLinkURLsFromList } from "../../utils";

export const useQuickLinksUrlListWatch = () => {
  const quickLinkListWatch = useQuickLinkWatchList();

  return useQuery({
    queryKey: ["quickLinksUrlList", quickLinkListWatch.resourceVersion],
    queryFn: () => {
      return {
        quickLinkList: quickLinkListWatch.dataArray,
        quickLinkURLs: getQuickLinkURLsFromList(quickLinkListWatch.dataArray),
      };
    },
    enabled: quickLinkListWatch.query.isSuccess,
  });
};
