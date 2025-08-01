import { codebaseGitOpsSystemType, codebaseLabels, codebaseType } from "@my-project/shared";
import { useCodebaseWatchList } from "..";
import { useQuery } from "@tanstack/react-query";

export const useWatchGitOpsCodebase = () => {
  const systemCodebaseListWatch = useCodebaseWatchList({
    labels: {
      [codebaseLabels.codebaseType]: codebaseType.system,
    },
  });

  return useQuery({
    queryKey: ["gitOpsCodebase", systemCodebaseListWatch.resourceVersion],
    queryFn: () => {
      return systemCodebaseListWatch.dataArray.find(
        (el) => el.metadata?.labels?.[codebaseLabels.systemType] === codebaseGitOpsSystemType
      );
    },
  });
};
