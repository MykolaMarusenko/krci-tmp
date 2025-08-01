import { CodebaseBranchActionsMenu } from "@/modules/platform/codebases/components/CodebaseBranchActionsMenu";
import { IconButton } from "@mui/material";
import { EllipsisVertical } from "lucide-react";
import React from "react";
import { ActionsProps } from "./types";
import { usePageSharedDataStore } from "@/modules/platform/codebases/pages/details/store";
import { useShallow } from "zustand/react/shallow";

export const Actions = ({ codebaseBranch }: ActionsProps) => {
  const buttonRef = React.createRef<HTMLButtonElement>();
  const [anchor, setAnchor] = React.useState<(EventTarget & HTMLButtonElement) | null>(null);

  const { codebaseWatch, codebaseBranchListWatch, defaultBranch, reviewPipelineName, buildPipelineName } =
    usePageSharedDataStore(
      useShallow((state) => ({
        codebaseWatch: state.codebaseWatch,
        codebaseBranchListWatch: state.codebaseBranchListWatch,
        defaultBranch: state.defaultBranch,
        reviewPipelineName: state.reviewPipelineName,
        buildPipelineName: state.buildPipelineName,
      }))
    );

  const resourcesAreLoaded = codebaseWatch.isFetched && codebaseWatch.data && codebaseBranchListWatch.query.isFetched;

  return (
    <>
      <IconButton ref={buttonRef} aria-label={"Options"} onClick={(e) => setAnchor(e.currentTarget)} size="large">
        <EllipsisVertical size={20} color={"grey"} />
      </IconButton>
      {resourcesAreLoaded && (
        <CodebaseBranchActionsMenu
          variant="menu"
          data={{
            codebaseBranch,
            codebase: codebaseWatch.data!,
            codebaseBranches: codebaseBranchListWatch.dataArray,
            defaultBranch,
            pipelines: {
              review: reviewPipelineName,
              build: buildPipelineName,
            },
          }}
          anchorEl={anchor}
          handleCloseResourceActionListMenu={() => setAnchor(null)}
        />
      )}
    </>
  );
};
