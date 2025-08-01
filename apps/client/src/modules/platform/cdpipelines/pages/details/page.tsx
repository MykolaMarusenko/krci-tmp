import { LoadingSpinner } from "@/core/components/ui/LoadingSpinner";
import { useCDPipelineWatchItem } from "@/core/k8s/api/groups/KRCI/CDPipeline";
import { useQuickLinksUrlListWatch } from "@/core/k8s/api/groups/KRCI/QuickLink";
import { useWatchStagesWithItsApplications } from "@/core/k8s/api/groups/KRCI/Stage/hooks/useWatchStagesWithItsApplications";
import { FilterProvider } from "@/core/providers/Filter/provider";
import { useClusterStore } from "@/core/store";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { CDPipelineDetailsFilterValueMap, matchFunctions } from "./constants";
import { routeCDPipelineDetails } from "./route";
import { usePageSharedDataStore } from "./store";
import CDPipelineDetailsPageContent from "./view";
import { VIEW_MODES } from "@/core/providers/ViewMode/types";
import { ViewModeContextProvider } from "@/core/providers/ViewMode/provider";

const PageInner = React.memo(() => {
  const defaultNamespace = useClusterStore(useShallow((state) => state.defaultNamespace));

  const valueMap: CDPipelineDetailsFilterValueMap = {
    stages: [],
    applications: [],
    health: "",
  };

  return (
    <FilterProvider
      entityID={`CDPIPELINE_DETAILS::${defaultNamespace}`}
      matchFunctions={matchFunctions}
      valueMap={valueMap}
      saveToLocalStorage
    >
      <ViewModeContextProvider entityID={"cdpipeline"} defaultViewMode={VIEW_MODES.COMPACT}>
        <CDPipelineDetailsPageContent />
      </ViewModeContextProvider>
    </FilterProvider>
  );
});

export default function CDPipelineDetailsPage() {
  const params = routeCDPipelineDetails.useParams();

  const { setCdPipelineWatch, setStagesWithItsApplicationsWatch, setQuickLinksUrlListWatch } = usePageSharedDataStore(
    useShallow((state) => ({
      setCdPipelineWatch: state.setCdPipelineWatch,
      setQuickLinksUrlListWatch: state.setQuickLinksUrlListWatch,
      setStagesWithItsApplicationsWatch: state.setStagesWithItsApplicationsWatch,
    }))
  );

  const quickLinksUrlListWatch = useQuickLinksUrlListWatch();

  const cdPipelineWatch = useCDPipelineWatchItem({
    name: params.name,
    namespace: params.namespace,
  });

  const stagesWithItsApplicationsWatch = useWatchStagesWithItsApplications(params.name, params.namespace);

  React.useEffect(() => {
    setCdPipelineWatch(cdPipelineWatch);
    setQuickLinksUrlListWatch(quickLinksUrlListWatch);
    setStagesWithItsApplicationsWatch(stagesWithItsApplicationsWatch);
  }, [
    cdPipelineWatch,
    setCdPipelineWatch,
    setStagesWithItsApplicationsWatch,
    stagesWithItsApplicationsWatch,
    setQuickLinksUrlListWatch,
    quickLinksUrlListWatch,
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
