import { LoadingSpinner } from "@/core/components/ui/LoadingSpinner";
import { useCDPipelineWatchItem } from "@/core/k8s/api/groups/KRCI/CDPipeline";
import { useQuickLinksUrlListWatch } from "@/core/k8s/api/groups/KRCI/QuickLink";
// import { FilterProvider } from "@/core/providers/Filter/provider";
// import { useClusterStore } from "@/core/store";
import { useApplicationWatchList } from "@/core/k8s/api/groups/ArgoCD/Application";
import { useWatchGitOpsCodebase } from "@/core/k8s/api/groups/KRCI/Codebase/hooks/useWatchGitOpsCodebase";
import { useCodebaseWatchList } from "@/core/k8s/api/groups/KRCI/Codebase/hooks";
import { useCodebaseImageStreamWatchList } from "@/core/k8s/api/groups/KRCI/CodebaseImageStream/hooks";
import { useStageWatchItem, useStageWatchList } from "@/core/k8s/api/groups/KRCI/Stage";
import { useWatchStageTriggerTemplatePipelineRun } from "@/core/k8s/api/groups/Tekton/TriggerTemplate/hooks/useWatchStageTriggerTemplatePipelineRun";
import { TabsContextProvider } from "@/core/providers/Tabs/provider";
import { ViewModeContextProvider } from "@/core/providers/ViewMode/provider";
import { VIEW_MODES } from "@/core/providers/ViewMode/types";
import { applicationLabels, stageLabels } from "@my-project/shared";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { routeStageDetails } from "./route";
import { usePageSharedDataStore } from "./store";
import StageDetailsPageContent from "./view";
import { useWatchStageAppCodebasesCombinedData } from "@/core/k8s/api/groups/KRCI/Stage/hooks/useWatchStageAppCodebasesCombinedData";
import { useGitServerWatchList } from "@/core/k8s/api/groups/KRCI/GitServer";
import { useWatchStagePipelineRuns } from "@/core/k8s/api/groups/Tekton/PipelineRun";
import { useConfigMapWatchItem } from "@/core/k8s/api/groups/core/ConfigMap";

const PageInner = React.memo(() => {
  // const defaultNamespace = useClusterStore(useShallow((state) => state.defaultNamespace));

  // const valueMap: CDPipelineDetailsFilterValueMap = {
  //   stages: [],
  //   applications: [],
  //   health: "",
  // };

  return (
    // <FilterProvider
    //   entityID={`CDPIPELINE_DETAILS::${defaultNamespace}`}
    //   matchFunctions={matchFunctions}
    //   valueMap={valueMap}
    //   saveToLocalStorage
    // >
    <TabsContextProvider id="stage-details">
      <ViewModeContextProvider entityID={"cdpipeline"} defaultViewMode={VIEW_MODES.COMPACT}>
        <StageDetailsPageContent />
      </ViewModeContextProvider>
    </TabsContextProvider>
    // </FilterProvider>
  );
});

export default function StageDetailsPage() {
  const params = routeStageDetails.useParams();

  const {
    setCdPipelineWatch,
    setQuickLinksUrlListWatch,
    setStageWatch,
    setStageListWatch,
    setApplicationListWatch,
    setGitOpsCodebaseWatch,
    setCleanPipelineRunTemplateWatch,
    setDeployPipelineRunTemplateWatch,
    setStageAppCodebasesCombinedDataWatch,
    setGitServerListWatch,
    setPipelineRunsWatch,
    setVariablesConfigMapWatch,
  } = usePageSharedDataStore(
    useShallow((state) => ({
      setCdPipelineWatch: state.setCdPipelineWatch,
      setQuickLinksUrlListWatch: state.setQuickLinksUrlListWatch,
      setStageWatch: state.setStageWatch,
      setStageListWatch: state.setStageListWatch,
      setApplicationListWatch: state.setApplicationListWatch,
      setGitOpsCodebaseWatch: state.setGitOpsCodebaseWatch,
      setCleanPipelineRunTemplateWatch: state.setCleanPipelineRunTemplateWatch,
      setDeployPipelineRunTemplateWatch: state.setDeployPipelineRunTemplateWatch,
      setStageAppCodebasesCombinedDataWatch: state.setStageAppCodebasesCombinedDataWatch,
      setGitServerListWatch: state.setGitServerListWatch,
      setPipelineRunsWatch: state.setPipelineRunsWatch,
      setVariablesConfigMapWatch: state.setVariablesConfigMapWatch,
    }))
  );

  const quickLinksUrlListWatch = useQuickLinksUrlListWatch();

  const cdPipelineWatch = useCDPipelineWatchItem({
    name: params.cdPipeline,
    namespace: params.namespace,
  });

  const stageWatch = useStageWatchItem({
    name: `${params.cdPipeline}-${params.stage}`,
    namespace: params.namespace,
  });

  const stageListWatch = useStageWatchList({
    namespace: params.namespace,
    labels: {
      [stageLabels.cdPipeline]: params.cdPipeline,
    },
  });

  const applicationListWatch = useApplicationWatchList({
    namespace: params.namespace,
    labels: {
      [applicationLabels.pipeline]: params.cdPipeline,
      [applicationLabels.stage]: params.stage,
    },
  });

  const appCodebaseListWatch = useCodebaseWatchList({
    namespace: params.namespace,
    labels: {
      "app.edp.epam.com/codebaseType": "application",
    },
  });

  const codebaseImageStreamListWatch = useCodebaseImageStreamWatchList({
    namespace: params.namespace,
  });

  const gitOpsCodebaseWatch = useWatchGitOpsCodebase();

  const cleanPipelineRunTemplateWatch = useWatchStageTriggerTemplatePipelineRun(
    stageWatch.query.data?.spec.cleanTemplate,
    params.namespace
  );

  const deployPipelineRunTemplateWatch = useWatchStageTriggerTemplatePipelineRun(
    stageWatch.query.data?.spec.triggerTemplate,
    params.namespace
  );

  const stageAppCodebasesCombinedDataWatch = useWatchStageAppCodebasesCombinedData(
    cdPipelineWatch,
    stageWatch,
    stageListWatch,
    appCodebaseListWatch,
    codebaseImageStreamListWatch,
    applicationListWatch,
    params.cdPipeline,
    params.stage
  );

  const gitServerListWatch = useGitServerWatchList({
    namespace: params.namespace,
  });

  const pipelineRunsWatch = useWatchStagePipelineRuns(params.stage, params.cdPipeline, params.namespace);

  const variablesConfigMapWatch = useConfigMapWatchItem({
    name: `${params.cdPipeline}-${params.stage}`,
    namespace: params.namespace,
  });

  React.useEffect(() => {
    setCdPipelineWatch(cdPipelineWatch);
    setQuickLinksUrlListWatch(quickLinksUrlListWatch);
    setStageWatch(stageWatch);
    setStageListWatch(stageListWatch);
    setApplicationListWatch(applicationListWatch);
    setGitOpsCodebaseWatch(gitOpsCodebaseWatch);
    setCleanPipelineRunTemplateWatch(cleanPipelineRunTemplateWatch);
    setDeployPipelineRunTemplateWatch(deployPipelineRunTemplateWatch);
    setStageAppCodebasesCombinedDataWatch(stageAppCodebasesCombinedDataWatch);
    setGitServerListWatch(gitServerListWatch);
    setPipelineRunsWatch(pipelineRunsWatch);
    setVariablesConfigMapWatch(variablesConfigMapWatch);
  }, [
    applicationListWatch,
    cdPipelineWatch,
    cleanPipelineRunTemplateWatch,
    deployPipelineRunTemplateWatch,
    gitOpsCodebaseWatch,
    gitServerListWatch,
    pipelineRunsWatch,
    quickLinksUrlListWatch,
    setApplicationListWatch,
    setCdPipelineWatch,
    setCleanPipelineRunTemplateWatch,
    setDeployPipelineRunTemplateWatch,
    setGitOpsCodebaseWatch,
    setGitServerListWatch,
    setPipelineRunsWatch,
    setQuickLinksUrlListWatch,
    setStageAppCodebasesCombinedDataWatch,
    setStageListWatch,
    setStageWatch,
    setVariablesConfigMapWatch,
    stageAppCodebasesCombinedDataWatch,
    stageListWatch,
    stageWatch,
    variablesConfigMapWatch,
  ]);

  const [hasMounted, setHasMounted] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return <LoadingSpinner />;
  }

  return <PageInner />;
}
