import { useStageWatchList } from "..";
import { useApplicationWatchList } from "../../../../ArgoCD/Application";
import { useCodebaseWatchList } from "../../../Codebase";
import { codebaseLabels, stageLabels, applicationLabels } from "@my-project/shared";
import { codebaseType } from "@my-project/shared";
import { combineStageWithApplications } from "../../utils/combineStageWithApplications";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useCDPipelineWatchItem } from "../../../CDPipeline";

export const useWatchStagesWithItsApplications = (cdPipelineName: string, namespace: string) => {
  const cdPipelineWatch = useCDPipelineWatchItem({
    name: cdPipelineName,
    namespace,
  });
  const stageListWatch = useStageWatchList({
    labels: {
      [stageLabels.cdPipeline]: cdPipelineName,
    },
    namespace,
  });

  const appCodebaseListWatch = useCodebaseWatchList({
    labels: {
      [codebaseLabels.codebaseType]: codebaseType.application,
    },
    namespace,
  });

  const applicationListWatch = useApplicationWatchList({
    labels: {
      [applicationLabels.pipeline]: cdPipelineName,
    },
    namespace,
  });

  return useQuery({
    queryKey: [
      "stageListWithApplications",
      stageListWatch.resourceVersion,
      appCodebaseListWatch.resourceVersion,
      applicationListWatch.resourceVersion,
    ],
    queryFn: () => {
      const cdPipeline = cdPipelineWatch.query.data;
      const stageAppCodebaseList = appCodebaseListWatch.dataArray.filter((appCodebase) =>
        cdPipeline?.spec.applications.some((cdPipelineApp) => cdPipelineApp === appCodebase.metadata.name)
      );
      const sortedStageList = stageListWatch.dataArray.sort((a, b) => a.spec.order - b.spec.order);

      return {
        stages: sortedStageList,
        stagesWithItsApplications: combineStageWithApplications(
          applicationListWatch.dataArray,
          stageAppCodebaseList,
          sortedStageList
        ),
      };
    },
    placeholderData: keepPreviousData,
    enabled:
      stageListWatch.query.isSuccess && appCodebaseListWatch.query.isSuccess && applicationListWatch.query.isSuccess,
  });
};
