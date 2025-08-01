import { useQuickLinksUrlListWatch } from "@/core/k8s/api/groups/KRCI/QuickLink/hooks/useQuickLinksUrlListQuery";
import { useWatchStagesWithItsApplications } from "@/core/k8s/api/groups/KRCI/Stage/hooks/useWatchStagesWithItsApplications";
import { UseWatchItemResult } from "@/core/k8s/api/hooks/useWatchItem";
import { CDPipeline } from "@my-project/shared";
import { create } from "zustand";

export interface PageSharedDataStore {
  cdPipelineWatch: UseWatchItemResult<CDPipeline>;
  setCdPipelineWatch: (cdPipelineWatch: UseWatchItemResult<CDPipeline>) => void;

  quickLinksUrlListWatch: ReturnType<typeof useQuickLinksUrlListWatch>;
  setQuickLinksUrlListWatch: (quickLinksUrlListWatch: ReturnType<typeof useQuickLinksUrlListWatch>) => void;

  stagesWithItsApplicationsWatch: ReturnType<typeof useWatchStagesWithItsApplications>;
  setStagesWithItsApplicationsWatch: (
    stagesWithItsApplicationsWatch: ReturnType<typeof useWatchStagesWithItsApplications>
  ) => void;
}

export const usePageSharedDataStore = create<PageSharedDataStore>((set) => ({
  cdPipelineWatch: null as unknown as UseWatchItemResult<CDPipeline>,
  setCdPipelineWatch: (cdPipelineWatch) => set({ cdPipelineWatch }),

  quickLinksUrlListWatch: null as unknown as ReturnType<typeof useQuickLinksUrlListWatch>,
  setQuickLinksUrlListWatch: (quickLinksUrlListWatch) => set({ quickLinksUrlListWatch }),

  stagesWithItsApplicationsWatch: null as unknown as ReturnType<typeof useWatchStagesWithItsApplications>,
  setStagesWithItsApplicationsWatch: (stagesWithItsApplicationsWatch) => set({ stagesWithItsApplicationsWatch }),
}));
