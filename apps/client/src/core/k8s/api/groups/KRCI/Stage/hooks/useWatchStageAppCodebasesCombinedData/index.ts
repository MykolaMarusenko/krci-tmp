import { CodebaseImageStream, Codebase, Stage, Application, CDPipeline, applicationLabels } from "@my-project/shared";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { UseWatchItemResult } from "../../../../../hooks/useWatchItem";
import { UseWatchListResult } from "../../../../../hooks/useWatchList";

export interface StageAppCodebaseCombinedData {
  appCodebase: Codebase;
  appCodebaseImageStream: CodebaseImageStream | undefined;
  appCodebaseImageStreamList: CodebaseImageStream[];
  appCodebaseVerifiedImageStream: CodebaseImageStream | undefined;
  application: Application | undefined;
  toPromote: boolean;
}

const findPreviousStage = (stages: Stage[], currentStageOrder: number): Stage | undefined => {
  return stages.find(({ spec: { order: stageOrder } }) => stageOrder === currentStageOrder - 1);
};

const createDockerStreamSet = (inputDockerStreams: string[] = []): Set<string> => {
  const normalizedNames = inputDockerStreams.map((el) => el.replaceAll(".", "-"));
  return new Set<string>(normalizedNames);
};

const createAppToPromoteSet = (applicationsToPromote: string[] | null = []): Set<string> => {
  const normalizedNames = applicationsToPromote?.map((el) => el.replaceAll(".", "-")) || [];
  return new Set<string>(normalizedNames);
};

const getImageStreamByStageOrder = (
  imageStreams: CodebaseImageStream[],
  order: number,
  inputDockerStreamsSet: Set<string>,
  stages: Stage[],
  cdPipelineName: string
): CodebaseImageStream | undefined => {
  if (order === 0) {
    return imageStreams.find((el) => inputDockerStreamsSet.has(el.metadata.name));
  }

  const previousStage = findPreviousStage(stages, order);
  if (!previousStage) {
    return undefined;
  }

  return imageStreams.find(
    ({ spec: { codebase }, metadata: { name } }) =>
      name === `${cdPipelineName}-${previousStage.spec.name}-${codebase}-verified`
  );
};

const getImageStreamByToPromoteFlag = (
  imageStreams: CodebaseImageStream[],
  inputDockerStreamsSet: Set<string>
): CodebaseImageStream | undefined => {
  return imageStreams.find((el) => inputDockerStreamsSet.has(el.metadata.name));
};

const getVerifiedImageStream = (
  imageStreams: CodebaseImageStream[],
  cdPipelineName: string,
  stageName: string,
  codebase: string
): CodebaseImageStream | undefined => {
  return imageStreams.find(({ metadata: { name } }) => name === `${cdPipelineName}-${stageName}-${codebase}-verified`);
};

const findArgoApplicationByCodebaseName = (
  argoApplications: Application[],
  appName: string
): Application | undefined => {
  return argoApplications.find(
    (argoApplication) => argoApplication.metadata?.labels?.[applicationLabels.appName] === appName
  );
};

const processAppCodebase = (
  appCodebase: Codebase,
  {
    cdPipelineApplicationToPromoteListSet,
    cdPipelineAppsToPromoteSet,
    cdPipelineInputDockerStreamsSet,
    imageStreams,
    argoApplications,
    stages,
    stageOrder,
    cdPipelineName,
    stageName,
  }: {
    cdPipelineApplicationToPromoteListSet: Set<string>;
    cdPipelineAppsToPromoteSet: Set<string>;
    cdPipelineInputDockerStreamsSet: Set<string>;
    imageStreams: CodebaseImageStream[];
    argoApplications: Application[];
    stages: Stage[];
    stageOrder: number;
    cdPipelineName: string;
    stageName: string;
  }
): StageAppCodebaseCombinedData => {
  const appName = appCodebase.metadata.name;

  const appCodebaseImageStreamList = imageStreams.filter(({ spec: { codebase } }) => codebase === appName);

  const isPromote = cdPipelineAppsToPromoteSet.has(appName);

  const appCodebaseVerifiedImageStream = getVerifiedImageStream(
    appCodebaseImageStreamList,
    cdPipelineName,
    stageName,
    appName
  );

  const application = findArgoApplicationByCodebaseName(argoApplications, appName);

  const appCodebaseImageStream = isPromote
    ? getImageStreamByStageOrder(
        appCodebaseImageStreamList,
        stageOrder,
        cdPipelineInputDockerStreamsSet,
        stages,
        cdPipelineName
      )
    : getImageStreamByToPromoteFlag(appCodebaseImageStreamList, cdPipelineInputDockerStreamsSet);

  return {
    appCodebase,
    appCodebaseImageStream,
    appCodebaseImageStreamList,
    appCodebaseVerifiedImageStream,
    application,
    toPromote: cdPipelineApplicationToPromoteListSet.has(appName),
  };
};

export const useWatchStageAppCodebasesCombinedData = (
  cdPipelineWatch: UseWatchItemResult<CDPipeline>,
  stageWatch: UseWatchItemResult<Stage>,
  stageListWatch: UseWatchListResult<Stage>,
  appCodebaseListWatch: UseWatchListResult<Codebase>,
  codebaseImageStreamListWatch: UseWatchListResult<CodebaseImageStream>,
  argoApplicationListWatch: UseWatchListResult<Application>,
  cdPipelineName: string,
  stageName: string
): UseQueryResult<{
  appCodebaseList: Codebase[];
  stageAppCodebasesCombinedData: StageAppCodebaseCombinedData[];
  stageAppCodebasesCombinedDataByApplicationName: Map<string, StageAppCodebaseCombinedData>;
}> => {
  return useQuery({
    queryKey: [
      "appCodebaseListWithImageStreamsAndArgoApps",
      cdPipelineWatch.resourceVersion,
      stageWatch.resourceVersion,
      stageListWatch.resourceVersion,
      appCodebaseListWatch.resourceVersion,
      codebaseImageStreamListWatch.resourceVersion,
      argoApplicationListWatch.resourceVersion,
    ],
    queryFn: () => {
      const cdPipeline = cdPipelineWatch.query.data!;
      const stageData = stageWatch.query.data!;

      const stageAppCodebaseList = appCodebaseListWatch.dataArray.filter((appCodebase: Codebase) =>
        cdPipeline.spec.applications.some((cdPipelineApp: string) => cdPipelineApp === appCodebase.metadata.name)
      );

      const cdPipelineApplicationToPromoteListSet = new Set<string>(cdPipeline.spec.applicationsToPromote);
      const cdPipelineAppsToPromoteSet = createAppToPromoteSet(cdPipeline.spec.applicationsToPromote);
      const cdPipelineInputDockerStreamsSet = createDockerStreamSet(cdPipeline.spec.inputDockerStreams);

      const stageAppCodebasesCombinedData = stageAppCodebaseList.map((appCodebase: Codebase) =>
        processAppCodebase(appCodebase, {
          cdPipelineApplicationToPromoteListSet,
          cdPipelineAppsToPromoteSet,
          cdPipelineInputDockerStreamsSet,
          imageStreams: codebaseImageStreamListWatch.dataArray,
          argoApplications: argoApplicationListWatch.dataArray,
          stages: stageListWatch.dataArray,
          stageOrder: stageData.spec.order,
          cdPipelineName,
          stageName,
        })
      );

      return {
        appCodebaseList: stageAppCodebaseList,
        stageAppCodebasesCombinedData,
        stageAppCodebasesCombinedDataByApplicationName: new Map(
          stageAppCodebasesCombinedData.map((el: StageAppCodebaseCombinedData) => [el.appCodebase.metadata.name, el])
        ),
      };
    },
    enabled:
      cdPipelineWatch.query.isSuccess &&
      stageWatch.query.isSuccess &&
      stageListWatch.query.isSuccess &&
      appCodebaseListWatch.query.isSuccess &&
      codebaseImageStreamListWatch.query.isSuccess &&
      argoApplicationListWatch.query.isSuccess,
  });
};
