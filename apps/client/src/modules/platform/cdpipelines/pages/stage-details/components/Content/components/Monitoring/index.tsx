import { TabSection } from "@/core/components/TabSection";
import { LinkCreationService } from "@/core/services/link-creation";
import { usePageSharedDataStore } from "../../../../store";
import { useShallow } from "zustand/react/shallow";
import { quickLinkLabels, systemQuickLink } from "@my-project/shared";

export const Monitoring = () => {
  console.log("Monitoring");
  const { quickLinksUrlListWatch, stageWatch } = usePageSharedDataStore(
    useShallow((state) => ({
      quickLinksUrlListWatch: state.quickLinksUrlListWatch,
      stageWatch: state.stageWatch,
    }))
  );

  const quickLinksUrls = quickLinksUrlListWatch.data?.quickLinkURLs;
  const monitoringQuickLinkBaseUrl = quickLinksUrls?.[systemQuickLink.monitoring];

  const quickLinks = quickLinksUrlListWatch.data?.quickLinkList;
  const monitoringQuickLink = quickLinks?.find((quickLink) => quickLink.metadata.name === systemQuickLink.monitoring);
  const monitoringQuickLinkProvider = monitoringQuickLink?.metadata.labels[quickLinkLabels.provider];

  const stage = stageWatch.query.data;
  const namespace = stage?.spec.namespace;
  const clusterName = stage?.spec.clusterName;

  return (
    <TabSection title="Monitoring">
      <iframe
        title="monitoring"
        frameBorder="0"
        height="800"
        width="100%"
        src={LinkCreationService.monitoring.createDashboardLink({
          provider: monitoringQuickLinkProvider,
          baseURL: monitoringQuickLinkBaseUrl,
          namespace: namespace!,
          clusterName,
        })}
      />
    </TabSection>
  );
};
