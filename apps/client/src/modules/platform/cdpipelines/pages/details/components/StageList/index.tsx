import { Grid, useTheme } from "@mui/material";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { ManageStageDialog } from "@/modules/platform/cdpipelines/dialogs/ManageStage";
import { Stage } from "./components/Stage";
import { useDialogOpener } from "@/core/providers/Dialog/hooks";
import { usePageSharedDataStore } from "../../store";
import { EmptyList } from "@/core/components/EmptyList";
import { usePageFilterContext } from "../../hooks/usePageFilterContext";
import { LoadingWrapper } from "@/core/components/misc/LoadingWrapper";
import { HorizontalScrollContainer } from "@/core/components/HorizontalScrollContainer";
import { Table } from "lucide-react";

export const StageList = () => {
  const theme = useTheme();
  const { cdPipelineWatch, stagesWithItsApplicationsWatch } = usePageSharedDataStore(
    useShallow((state) => ({
      cdPipelineWatch: state.cdPipelineWatch,
      stagesWithItsApplicationsWatch: state.stagesWithItsApplicationsWatch,
    }))
  );

  const { filterFunction } = usePageFilterContext();

  const filteredStages = React.useMemo(() => {
    console.log(stagesWithItsApplicationsWatch);
    if (
      !stagesWithItsApplicationsWatch.isSuccess ||
      !stagesWithItsApplicationsWatch.data?.stagesWithItsApplications?.length
    ) {
      return [];
    }

    const result = stagesWithItsApplicationsWatch.data.stagesWithItsApplications.filter(filterFunction);
    return result;
  }, [stagesWithItsApplicationsWatch, filterFunction]);

  const openManageStageDialog = useDialogOpener(ManageStageDialog);

  const renderPageContent = React.useCallback(() => {
    const isLoading =
      cdPipelineWatch.query.isLoading ||
      stagesWithItsApplicationsWatch.isLoading ||
      !stagesWithItsApplicationsWatch.isSuccess;

    if (filteredStages?.length === 0 && !isLoading) {
      return (
        <EmptyList
          missingItemName="Environments"
          icon={<Table size={theme.typography.pxToRem(128)} />}
          linkText={"by adding a new one here."}
          beforeLinkText="Take the first step towards managing your Environment"
          handleClick={() => {
            openManageStageDialog({
              cdPipeline: cdPipelineWatch.query.data!,
              otherStages: stagesWithItsApplicationsWatch.data?.stages || [],
            });
          }}
        />
      );
    }

    return (
      <LoadingWrapper isLoading={isLoading}>
        <HorizontalScrollContainer>
          <Grid container spacing={6} wrap="nowrap" sx={{ pb: theme.typography.pxToRem(50) }}>
            {filteredStages.map((stageWithApplications) => {
              return (
                <Grid item xs={6} flexShrink="0" key={stageWithApplications.stage.spec.name}>
                  <Stage stageWithApplications={stageWithApplications} />
                </Grid>
              );
            })}
          </Grid>
        </HorizontalScrollContainer>
      </LoadingWrapper>
    );
  }, [
    cdPipelineWatch.query.data,
    cdPipelineWatch.query.isLoading,
    filteredStages,
    openManageStageDialog,
    stagesWithItsApplicationsWatch.data,
    stagesWithItsApplicationsWatch.isLoading,
    stagesWithItsApplicationsWatch.isSuccess,
    theme.typography,
  ]);

  return renderPageContent();
};
