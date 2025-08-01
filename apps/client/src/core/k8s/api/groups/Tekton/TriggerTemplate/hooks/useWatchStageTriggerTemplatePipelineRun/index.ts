import { useQuery } from "@tanstack/react-query";
import { useTriggerTemplateWatchItem } from "..";
import { PipelineRun, TriggerTemplate } from "@my-project/shared";

export const useWatchStageTriggerTemplatePipelineRun = (triggerTemplateName: string | undefined, namespace: string) => {
  const triggerTemplateWatch = useTriggerTemplateWatchItem({
    name: triggerTemplateName,
    namespace,
  });

  return useQuery<TriggerTemplate, Error, PipelineRun>({
    queryKey: ["stageTriggerTemplatePipelineRun", triggerTemplateWatch.resourceVersion],
    queryFn: () => {
      return triggerTemplateWatch.query.data?.spec.resourcetemplates?.[0] as PipelineRun;
    },
    enabled: !!triggerTemplateWatch.query.isSuccess,
  });
};
