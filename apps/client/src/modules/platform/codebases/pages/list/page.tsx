import { FilterProvider } from "@/core/providers/Filter/provider";
import ComponentListPageContent from "./view";
import { useClusterStore } from "@/core/store";
import { useShallow } from "zustand/react/shallow";
import { matchFunctions } from "./constants";
import { ComponentListFilterValueMap } from "./types";
import { useApplicationWatchList } from "@/core/k8s/api/groups/ArgoCD/Application";
import { applicationLabels } from "@my-project/shared";

export default function ComponentListPage() {
  const defaultNamespace = useClusterStore(useShallow((state) => state.defaultNamespace));

  const valueMap: ComponentListFilterValueMap = {
    search: "",
    codebaseType: "all",
  };

  const applicationListWatch = useApplicationWatchList({
    labels: {
      [applicationLabels.pipeline]: "vp-t-pipe-1",
    },
    namespace: defaultNamespace,
  });

  return (
    <FilterProvider
      entityID={`CODEBASE_LIST::${defaultNamespace}`}
      matchFunctions={matchFunctions}
      valueMap={valueMap}
      saveToLocalStorage
    >
      <ComponentListPageContent />
    </FilterProvider>
  );
}
