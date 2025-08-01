import { useWatchGitOpsCodebase } from "@/core/k8s/api/groups/KRCI/Codebase/hooks/useWatchGitOpsCodebase";
import { useQuickLinksUrlListWatch } from "@/core/k8s/api/groups/KRCI/QuickLink/hooks/useQuickLinksUrlListQuery";
import { UseWatchItemResult } from "@/core/k8s/api/hooks/useWatchItem";
import { UseWatchListResult } from "@/core/k8s/api/hooks/useWatchList";
import { useWatchStagePipelineRuns } from "@/core/k8s/api/groups/Tekton/PipelineRun";
import { Application, CDPipeline, ConfigMap, GitServer, Stage } from "@my-project/shared";
import { create } from "zustand";
import { useWatchStageTriggerTemplatePipelineRun } from "@/core/k8s/api/groups/Tekton/TriggerTemplate/hooks/useWatchStageTriggerTemplatePipelineRun";
import { useWatchStageAppCodebasesCombinedData } from "@/core/k8s/api/groups/KRCI/Stage/hooks/useWatchStageAppCodebasesCombinedData";

export const useWatchApplicationsPods = () => true; // noop

export interface PageSharedDataStore {
  deployBtnDisabled: boolean;
  setDeployBtnDisabled: (deployBtnDisabled: boolean) => void;

  cdPipelineWatch: UseWatchItemResult<CDPipeline>;
  setCdPipelineWatch: (cdPipelineWatch: UseWatchItemResult<CDPipeline>) => void;

  stageWatch: UseWatchItemResult<Stage>;
  setStageWatch: (stageWatch: UseWatchItemResult<Stage>) => void;

  stageListWatch: UseWatchListResult<Stage>;
  setStageListWatch: (stageListWatch: UseWatchListResult<Stage>) => void;

  pipelineRunsWatch: ReturnType<typeof useWatchStagePipelineRuns>;
  setPipelineRunsWatch: (pipelineRunsWatch: ReturnType<typeof useWatchStagePipelineRuns>) => void;

  applicationListWatch: UseWatchListResult<Application>;
  setApplicationListWatch: (applicationListWatch: UseWatchListResult<Application>) => void;

  quickLinksUrlListWatch: ReturnType<typeof useQuickLinksUrlListWatch>;
  setQuickLinksUrlListWatch: (quickLinksUrlListWatch: ReturnType<typeof useQuickLinksUrlListWatch>) => void;

  gitOpsCodebaseWatch: ReturnType<typeof useWatchGitOpsCodebase>;
  setGitOpsCodebaseWatch: (gitOpsCodebaseWatch: ReturnType<typeof useWatchGitOpsCodebase>) => void;

  applicationsPodsWatch: ReturnType<typeof useWatchApplicationsPods>;
  setApplicationsPodsWatch: (applicationsPodsWatch: ReturnType<typeof useWatchApplicationsPods>) => void;

  cleanPipelineRunTemplateWatch: ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>;
  setCleanPipelineRunTemplateWatch: (
    cleanPipelineRunTemplateWatch: ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>
  ) => void;

  deployPipelineRunTemplateWatch: ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>;
  setDeployPipelineRunTemplateWatch: (
    deployPipelineRunTemplateWatch: ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>
  ) => void;

  stageAppCodebasesCombinedDataWatch: ReturnType<typeof useWatchStageAppCodebasesCombinedData>;
  setStageAppCodebasesCombinedDataWatch: (
    stageAppCodebasesCombinedDataWatch: ReturnType<typeof useWatchStageAppCodebasesCombinedData>
  ) => void;

  gitServerListWatch: UseWatchListResult<GitServer>;
  setGitServerListWatch: (gitServerListWatch: UseWatchListResult<GitServer>) => void;

  variablesConfigMapWatch: UseWatchItemResult<ConfigMap>;
  setVariablesConfigMapWatch: (variablesConfigMapWatch: UseWatchItemResult<ConfigMap>) => void;
}

export const usePageSharedDataStore = create<PageSharedDataStore>((set) => ({
  deployBtnDisabled: false,
  setDeployBtnDisabled: (deployBtnDisabled) => set({ deployBtnDisabled }),

  cdPipelineWatch: null as unknown as UseWatchItemResult<CDPipeline>,
  setCdPipelineWatch: (cdPipelineWatch) => set({ cdPipelineWatch }),

  stageWatch: null as unknown as UseWatchItemResult<Stage>,
  setStageWatch: (stageWatch) => set({ stageWatch }),

  stageListWatch: null as unknown as UseWatchListResult<Stage>,
  setStageListWatch: (stageListWatch) => set({ stageListWatch }),

  pipelineRunsWatch: null as unknown as ReturnType<typeof useWatchStagePipelineRuns>,
  setPipelineRunsWatch: (pipelineRunsWatch) => set({ pipelineRunsWatch }),

  applicationListWatch: null as unknown as UseWatchListResult<Application>,
  setApplicationListWatch: (applicationListWatch) => set({ applicationListWatch }),

  quickLinksUrlListWatch: null as unknown as ReturnType<typeof useQuickLinksUrlListWatch>,
  setQuickLinksUrlListWatch: (quickLinksUrlListWatch) => set({ quickLinksUrlListWatch }),

  gitOpsCodebaseWatch: null as unknown as ReturnType<typeof useWatchGitOpsCodebase>,
  setGitOpsCodebaseWatch: (gitOpsCodebaseWatch) => set({ gitOpsCodebaseWatch }),

  applicationsPodsWatch: null as unknown as ReturnType<typeof useWatchApplicationsPods>,
  setApplicationsPodsWatch: (applicationsPodsWatch) => set({ applicationsPodsWatch }),

  cleanPipelineRunTemplateWatch: null as unknown as ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>,
  setCleanPipelineRunTemplateWatch: (cleanPipelineRunTemplateWatch) => set({ cleanPipelineRunTemplateWatch }),

  deployPipelineRunTemplateWatch: null as unknown as ReturnType<typeof useWatchStageTriggerTemplatePipelineRun>,
  setDeployPipelineRunTemplateWatch: (deployPipelineRunTemplateWatch) => set({ deployPipelineRunTemplateWatch }),

  stageAppCodebasesCombinedDataWatch: null as unknown as ReturnType<typeof useWatchStageAppCodebasesCombinedData>,
  setStageAppCodebasesCombinedDataWatch: (stageAppCodebasesCombinedDataWatch) =>
    set({ stageAppCodebasesCombinedDataWatch }),

  gitServerListWatch: null as unknown as UseWatchListResult<GitServer>,
  setGitServerListWatch: (gitServerListWatch) => set({ gitServerListWatch }),

  variablesConfigMapWatch: null as unknown as UseWatchItemResult<ConfigMap>,
  setVariablesConfigMapWatch: (variablesConfigMapWatch) => set({ variablesConfigMapWatch }),
}));
