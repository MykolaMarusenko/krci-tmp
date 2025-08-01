import { useCodebaseWatchItem } from "@/core/k8s/api/groups/KRCI/Codebase";
import { useCodebaseBranchWatchList } from "@/core/k8s/api/groups/KRCI/CodebaseBranch";
import { useGitServerWatchItem } from "@/core/k8s/api/groups/KRCI/GitServer";
import { useQuickLinkWatchList } from "@/core/k8s/api/groups/KRCI/QuickLink";
import {
  codebaseBranchLabels,
  checkIsDefaultBranch,
  createReviewPipelineRef,
  createBuildPipelineRef,
} from "@my-project/shared";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { routeComponentDetails } from "./route";
import { usePageSharedDataStore } from "./store";
import CodebaseDetailsPageContent from "./view";
import { LoadingSpinner } from "@/core/components/ui/LoadingSpinner";
import { TabsContextProvider } from "@/core/providers/Tabs/provider";
import { ResourceActionListContextProvider } from "@/core/providers/ResourceActionList/provider";

const PageInner = React.memo(() => {
  return (
    <TabsContextProvider id={""}>
      <ResourceActionListContextProvider>
        <CodebaseDetailsPageContent />
      </ResourceActionListContextProvider>
    </TabsContextProvider>
  );
});

export default function CodebaseDetailsPage() {
  const params = routeComponentDetails.useParams();

  const {
    setCodebaseWatch,
    setCodebaseBranchListWatch,
    setGitServerByCodebaseWatch,
    setQuickLinkListWatch,
    setSortedCodebaseBranchList,
    setDefaultBranch,
    setReviewPipelineName,
    setBuildPipelineName,
  } = usePageSharedDataStore(
    useShallow((state) => ({
      setCodebaseWatch: state.setCodebaseWatch,
      setCodebaseBranchListWatch: state.setCodebaseBranchListWatch,
      setGitServerByCodebaseWatch: state.setGitServerByCodebaseWatch,
      setQuickLinkListWatch: state.setQuickLinkListWatch,
      setSortedCodebaseBranchList: state.setSortedCodebaseBranchList,
      setDefaultBranch: state.setDefaultBranch,
      setReviewPipelineName: state.setReviewPipelineName,
      setBuildPipelineName: state.setBuildPipelineName,
    }))
  );

  const codebaseWatch = useCodebaseWatchItem({
    name: params.name,
  });
  const codebase = codebaseWatch.query.data;

  const codebaseBranchListWatch = useCodebaseBranchWatchList({
    labels: {
      [codebaseBranchLabels.codebase]: params.name,
    },
    queryOptions: {
      enabled: !!params.name,
    },
  });

  const gitServerByCodebaseWatch = useGitServerWatchItem({
    name: codebase?.spec.gitServer,
    queryOptions: {
      enabled: !!codebase?.spec.gitServer,
    },
  });
  const gitServerByCodebase = gitServerByCodebaseWatch.query.data;

  const quickLinkListWatch = useQuickLinkWatchList();

  const sortedCodebaseBranchList = React.useMemo(() => {
    if (!codebaseWatch.query.data) {
      return codebaseBranchListWatch.dataArray;
    }
    return codebaseBranchListWatch.dataArray.sort((a) => (checkIsDefaultBranch(codebaseWatch.query.data!, a) ? -1 : 1));
  }, [codebaseWatch.query.data, codebaseBranchListWatch.dataArray]);

  const defaultBranch = sortedCodebaseBranchList[0];

  const reviewPipelineName = React.useMemo(() => {
    if (defaultBranch) {
      return defaultBranch.spec?.pipelines?.review || "";
    }

    if (gitServerByCodebase && codebase) {
      return createReviewPipelineRef({
        gitServer: gitServerByCodebase!,
        codebase: codebase,
      });
    }

    return "";
  }, [codebase, defaultBranch, gitServerByCodebase]);

  const buildPipelineName = React.useMemo(() => {
    if (defaultBranch) {
      return defaultBranch.spec?.pipelines?.build || "";
    }

    if (gitServerByCodebase && codebase) {
      return createBuildPipelineRef({
        gitServer: gitServerByCodebase!,
        codebase: codebase,
      });
    }

    return "";
  }, [codebase, defaultBranch, gitServerByCodebase]);

  React.useEffect(() => {
    setCodebaseWatch(codebaseWatch);
    setCodebaseBranchListWatch(codebaseBranchListWatch);
    setGitServerByCodebaseWatch(gitServerByCodebaseWatch);
    setQuickLinkListWatch(quickLinkListWatch);
    setSortedCodebaseBranchList(sortedCodebaseBranchList);
    setDefaultBranch(defaultBranch);
    setReviewPipelineName(reviewPipelineName);
    setBuildPipelineName(buildPipelineName);
  }, [
    codebaseWatch,
    codebaseBranchListWatch,
    gitServerByCodebaseWatch,
    quickLinkListWatch,
    sortedCodebaseBranchList,
    defaultBranch,
    reviewPipelineName,
    buildPipelineName,
    setCodebaseWatch,
    setCodebaseBranchListWatch,
    setGitServerByCodebaseWatch,
    setQuickLinkListWatch,
    setSortedCodebaseBranchList,
    setDefaultBranch,
    setReviewPipelineName,
    setBuildPipelineName,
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
