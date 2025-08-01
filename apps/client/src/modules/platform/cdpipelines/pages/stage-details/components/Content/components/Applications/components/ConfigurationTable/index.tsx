import { Table } from "@/core/components/Table";
import { StageAppCodebaseCombinedData } from "@/core/k8s/api/groups/KRCI/Stage/hooks/useWatchStageAppCodebasesCombinedData";
import { TABLE } from "@/core/k8s/constants/tables";
import { usePageSharedDataStore } from "@/modules/platform/cdpipelines/pages/stage-details/store";
import { useShallow } from "zustand/react/shallow";
import { useColumns } from "./hooks/useColumns";

export const ConfigurationTable = () => {
  const { stageAppCodebasesCombinedDataWatch } = usePageSharedDataStore(
    useShallow((state) => ({
      stageAppCodebasesCombinedDataWatch: state.stageAppCodebasesCombinedDataWatch,
    }))
  );

  const columns = useColumns();

  // const [key, setKey] = React.useState(0);

  // const isDirty = Object.keys(dirtyFields).length > 0;

  // const timer = React.useRef<number | null>(null);

  // React.useEffect(() => {
  //   setKey((prev) => prev + 1);
  // }, [buttonsHighlighted]);

  return (
    <Table<StageAppCodebaseCombinedData>
      // key={key}
      id={TABLE.STAGE_APPLICATION_LIST_CONFIGURATION.id}
      name={TABLE.STAGE_APPLICATION_LIST_CONFIGURATION.name}
      isLoading={stageAppCodebasesCombinedDataWatch.isLoading}
      data={stageAppCodebasesCombinedDataWatch.data?.stageAppCodebasesCombinedData ?? []}
      columns={columns}
      settings={{
        show: false,
      }}
    />
  );
};
