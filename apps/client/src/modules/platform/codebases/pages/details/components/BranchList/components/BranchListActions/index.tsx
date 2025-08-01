import { ButtonWithPermission } from "@/core/components/ButtonWithPermission";
import { useCodebasePermissions } from "@/core/k8s/api/groups/KRCI/Codebase";
import { useDialogContext } from "@/core/providers/Dialog/hooks";
import { ManageCodebaseBranchDialog } from "@/modules/platform/codebases/dialogs/ManageCodebaseBranch";
import { Plus } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { usePageSharedDataStore } from "../../../../store";

export const BranchListActions = () => {
  const { setDialog } = useDialogContext();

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

  const codebase = codebaseWatch.data;

  const permissions = useCodebasePermissions();

  return (
    <ButtonWithPermission
      ButtonProps={{
        startIcon: <Plus size={16} />,
        color: "primary",
        variant: "contained",
        onClick: () => {
          setDialog(ManageCodebaseBranchDialog, {
            codebaseBranches: codebaseBranchListWatch.dataArray,
            codebase: codebase!,
            defaultBranch,
            pipelines: {
              review: reviewPipelineName,
              build: buildPipelineName,
            },
          });
        },
      }}
      allowed={permissions.data.create.allowed}
      reason={permissions.data.create.reason}
    >
      Create branch
    </ButtonWithPermission>
  );
};
