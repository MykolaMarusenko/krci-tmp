import { create } from "zustand";
import { UseWatchItemResult } from "@/core/k8s/api/hooks/useWatchItem";
import { UseWatchListResult } from "@/core/k8s/api/hooks/useWatchList";
import { Codebase, CodebaseBranch, GitServer, QuickLink } from "@my-project/shared";

export interface PageSharedDataStore {
  codebaseWatch: UseWatchItemResult<Codebase>;
  setCodebaseWatch: (codebaseWatch: UseWatchItemResult<Codebase>) => void;

  codebaseBranchListWatch: UseWatchListResult<CodebaseBranch>;
  setCodebaseBranchListWatch: (codebaseBranchListWatch: UseWatchListResult<CodebaseBranch>) => void;

  gitServerByCodebaseWatch: UseWatchItemResult<GitServer>;
  setGitServerByCodebaseWatch: (gitServerByCodebaseWatch: UseWatchItemResult<GitServer>) => void;

  quickLinkListWatch: UseWatchListResult<QuickLink>;
  setQuickLinkListWatch: (quickLinkListWatch: UseWatchListResult<QuickLink>) => void;

  sortedCodebaseBranchList: CodebaseBranch[];
  setSortedCodebaseBranchList: (sortedCodebaseBranchList: CodebaseBranch[]) => void;

  defaultBranch: CodebaseBranch;
  setDefaultBranch: (defaultBranch: CodebaseBranch) => void;

  reviewPipelineName: string;
  setReviewPipelineName: (reviewPipelineName: string) => void;

  buildPipelineName: string;
  setBuildPipelineName: (buildPipelineName: string) => void;
}

export const usePageSharedDataStore = create<PageSharedDataStore>((set) => ({
  codebaseWatch: null as unknown as UseWatchItemResult<Codebase>,
  setCodebaseWatch: (codebaseWatch) => set({ codebaseWatch }),

  codebaseBranchListWatch: null as unknown as UseWatchListResult<CodebaseBranch>,
  setCodebaseBranchListWatch: (codebaseBranchListWatch) => set({ codebaseBranchListWatch }),

  gitServerByCodebaseWatch: null as unknown as UseWatchItemResult<GitServer>,
  setGitServerByCodebaseWatch: (gitServerByCodebaseWatch) => set({ gitServerByCodebaseWatch }),

  quickLinkListWatch: null as unknown as UseWatchListResult<QuickLink>,
  setQuickLinkListWatch: (quickLinkListWatch) => set({ quickLinkListWatch }),

  sortedCodebaseBranchList: null as unknown as CodebaseBranch[],
  setSortedCodebaseBranchList: (sortedCodebaseBranchList) => set({ sortedCodebaseBranchList }),

  defaultBranch: null as unknown as CodebaseBranch,
  setDefaultBranch: (defaultBranch) => set({ defaultBranch }),

  reviewPipelineName: null as unknown as string,
  setReviewPipelineName: (reviewPipelineName) => set({ reviewPipelineName }),

  buildPipelineName: null as unknown as string,
  setBuildPipelineName: (buildPipelineName) => set({ buildPipelineName }),
}));
