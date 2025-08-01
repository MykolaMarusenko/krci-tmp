import { trpc } from "@/core/clients/trpc";
import { useClusterStore } from "@/core/store";
import { K8sResourceConfig, KubeObjectBase } from "@my-project/shared";
import { useQuery, useQueryClient, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { K8S_DEFAULT_CLUSTER_NAME } from "../../../constants";
import { getK8sWatchItemQueryCacheKey, getK8sWatchListQueryCacheKey } from "../../utils/query-keys";
import { CustomKubeObjectList, MsgType } from "../useWatchList";
import { RequestError } from "@/core/types/global";

type StreamEvent<T extends KubeObjectBase> = {
  type: MsgType;
  data: T;
};

// This is a type that forbids main query options, but allows to pass any other options
type OptionalQueryOptions<I extends KubeObjectBase> = Omit<
  UseQueryOptions<I, RequestError>,
  "queryKey" | "queryFn" | "initialData" | "placeholderData"
>;

export interface UseWatchItemParams<I extends KubeObjectBase> {
  resourceConfig: K8sResourceConfig;
  name: string | undefined;
  namespace?: string;
  queryOptions?: OptionalQueryOptions<I>;
}

export type UseWatchItemResult<I extends KubeObjectBase> = {
  query: UseQueryResult<I | undefined, RequestError>;
  resourceVersion: string | undefined;
};

export const useWatchItem = <I extends KubeObjectBase>({
  resourceConfig,
  name,
  namespace,
  queryOptions,
}: UseWatchItemParams<I>) => {
  const clusterName = K8S_DEFAULT_CLUSTER_NAME;
  const storedNamespace = useClusterStore(useShallow((state) => state.defaultNamespace));
  const _namespace = namespace ?? storedNamespace;
  const queryClient = useQueryClient();

  const k8sWatchItemQueryCacheKey = getK8sWatchItemQueryCacheKey(
    clusterName,
    _namespace,
    resourceConfig.pluralName,
    name
  );
  const k8sWatchListQueryCacheKey = getK8sWatchListQueryCacheKey(clusterName, _namespace, resourceConfig.pluralName);

  const latestResourceVersion = React.useRef<string | null>(null);
  const subscriptionRef = React.useRef<ReturnType<typeof trpc.k8s.watchItem.subscribe> | null>(null);

  const query = useQuery<I, RequestError>({
    queryKey: k8sWatchItemQueryCacheKey,
    queryFn: async () => {
      const data = await trpc.k8s.get.query({
        resourceConfig,
        clusterName,
        namespace: _namespace,
        name: name!,
      });

      // Always update to the latest resource version from the API response
      const newResourceVersion = data.metadata?.resourceVersion ?? "0";
      console.log(`📊 [DEBUG] useWatchItem query completed for ${resourceConfig.pluralName}`, {
        oldResourceVersion: latestResourceVersion.current,
        newResourceVersion,
        name: name!,
      });
      latestResourceVersion.current = newResourceVersion;

      return data;
    },
    initialData: () => {
      const initialData = queryClient.getQueryData<CustomKubeObjectList<I>>(k8sWatchListQueryCacheKey);
      return initialData?.items.get(name!) ?? undefined;
    },
    refetchOnWindowFocus: false,
    enabled: !!name && queryOptions?.enabled,
    ...queryOptions,
  });

  React.useEffect(() => {
    console.log(`🔄 [DEBUG] useWatchItem effect triggered for ${resourceConfig.pluralName}`, {
      isFetched: query.isFetched,
      hasResourceVersion: !!latestResourceVersion.current,
      resourceVersion: latestResourceVersion.current,
      hasSubscription: !!subscriptionRef.current,
      name: name!,
    });

    if (!query.isFetched || !latestResourceVersion.current || subscriptionRef.current) {
      return;
    }

    console.log(`🔗 [DEBUG] Creating useWatchItem subscription for ${resourceConfig.pluralName}`, {
      resourceVersion: latestResourceVersion.current,
      clusterName,
      namespace: _namespace,
      name: name!,
    });

    subscriptionRef.current = trpc.k8s.watchItem.subscribe(
      {
        resourceConfig,
        clusterName,
        namespace: _namespace,
        resourceVersion: latestResourceVersion.current,
        name: name!,
      },
      {
        onData: (value: { type: string; data: KubeObjectBase }) => {
          const event = value as StreamEvent<I>;
          if (!event.data?.metadata?.uid) return;

          queryClient.setQueryData<I>(k8sWatchItemQueryCacheKey, (prevData) => {
            if (!prevData) return prevData;

            const messageKubeObject = event.data;

            // Update resource version for the next reconciliation
            if (messageKubeObject.metadata.resourceVersion) {
              latestResourceVersion.current = messageKubeObject.metadata.resourceVersion;
            }

            return messageKubeObject;
          });
        },
        onError: (error: RequestError) => {
          console.error(`❌ [DEBUG] useWatchItem WebSocket error for ${resourceConfig.pluralName}:`, {
            error,
            currentResourceVersion: latestResourceVersion.current,
            clusterName,
            namespace: _namespace,
            name: name!,
          });
        },
      }
    );

    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, [
    query.isFetched,
    clusterName,
    _namespace,
    queryClient,
    name,
    k8sWatchItemQueryCacheKey,
    // Note: resourceConfig is static, so keeping it is fine but not necessary
    resourceConfig,
  ]);

  return {
    query,
    resourceVersion: latestResourceVersion.current ?? undefined,
  } satisfies UseWatchItemResult<I>;
};
