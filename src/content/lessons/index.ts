import { lazy } from 'react'
import type { ComponentType } from 'react'
import type { LessonContent } from './types'

function lazyLesson<T extends Record<string, unknown>>(
  loader: () => Promise<T>,
  exportName: keyof T & string,
): ComponentType {
  return lazy(() =>
    loader().then((module) => ({ default: module[exportName] as ComponentType })),
  ) as unknown as ComponentType
}

export const lessonContents: Record<string, LessonContent> = {
  'what-is-kafka': {
    Content: lazyLesson(() => import('./whatIsKafka'), 'WhatIsKafkaContent'),
  },
  'kafka-use-cases': {
    Content: lazyLesson(() => import('./kafkaUseCases'), 'KafkaUseCasesContent'),
  },
  'key-terms': {
    Content: lazyLesson(() => import('./keyTerms'), 'KeyTermsContent'),
  },
  'docker-kraft-setup': {
    Content: lazyLesson(() => import('./dockerKraftSetup'), 'DockerKraftSetupContent'),
  },
  'topics-partitions': {
    Content: lazyLesson(() => import('./topicsPartitions'), 'TopicsPartitionsContent'),
  },
  'log-segments': {
    Content: lazyLesson(() => import('./logSegments'), 'LogSegmentsContent'),
  },
  'retention-compaction': {
    Content: lazyLesson(
      () => import('./retentionCompaction'),
      'RetentionCompactionContent',
    ),
  },
  'brokers-controller-kraft': {
    Content: lazyLesson(
      () => import('./brokersControllerKraft'),
      'BrokersControllerKraftContent',
    ),
  },
  'leader-follower': {
    Content: lazyLesson(() => import('./leaderFollower'), 'LeaderFollowerContent'),
  },
  'producer-basics': {
    Content: lazyLesson(() => import('./producerBasics'), 'ProducerBasicsContent'),
  },
  'producer-partitioner': {
    Content: lazyLesson(
      () => import('./producerPartitioner'),
      'ProducerPartitionerContent',
    ),
  },
  'producer-acks': {
    Content: lazyLesson(() => import('./producerAcks'), 'ProducerAcksContent'),
  },
  'producer-batching': {
    Content: lazyLesson(() => import('./producerBatching'), 'ProducerBatchingContent'),
  },
  'producer-idempotence': {
    Content: lazyLesson(
      () => import('./producerIdempotence'),
      'ProducerIdempotenceContent',
    ),
  },
  'producer-transactions': {
    Content: lazyLesson(
      () => import('./producerTransactions'),
      'ProducerTransactionsContent',
    ),
  },
  'kafka-vs-alternatives': {
    Content: lazyLesson(
      () => import('./kafkaVsAlternatives'),
      'KafkaVsAlternativesContent',
    ),
  },
  'consumer-poll-loop': {
    Content: lazyLesson(() => import('./consumerPollLoop'), 'ConsumerPollLoopContent'),
  },
  'consumer-groups': {
    Content: lazyLesson(() => import('./consumerGroups'), 'ConsumerGroupsContent'),
  },
  'consumer-offsets': {
    Content: lazyLesson(() => import('./consumerOffsets'), 'ConsumerOffsetsContent'),
  },
  'consumer-delivery-semantics': {
    Content: lazyLesson(
      () => import('./consumerDeliverySemantics'),
      'ConsumerDeliverySemanticsContent',
    ),
  },
  'consumer-lag': {
    Content: lazyLesson(() => import('./consumerLag'), 'ConsumerLagContent'),
  },
  'consumer-assignment': {
    Content: lazyLesson(
      () => import('./consumerAssignment'),
      'ConsumerAssignmentContent',
    ),
  },
  'replication-isr': {
    Content: lazyLesson(() => import('./replicationIsr'), 'ReplicationIsrContent'),
  },
  'min-insync-replicas': {
    Content: lazyLesson(
      () => import('./minInsyncReplicas'),
      'MinInsyncReplicasContent',
    ),
  },
  'leader-election': {
    Content: lazyLesson(() => import('./leaderElection'), 'LeaderElectionContent'),
  },
  'failure-recovery': {
    Content: lazyLesson(() => import('./failureRecovery'), 'FailureRecoveryContent'),
  },
  'durability-design': {
    Content: lazyLesson(() => import('./durabilityDesign'), 'DurabilityDesignContent'),
  },
  'cli-tools': {
    Content: lazyLesson(() => import('./cliTools'), 'CliToolsContent'),
  },
  'docker-three-node': {
    Content: lazyLesson(() => import('./dockerThreeNode'), 'DockerThreeNodeContent'),
  },
  'topic-management': {
    Content: lazyLesson(() => import('./topicManagement'), 'TopicManagementContent'),
  },
  'partition-reassignment': {
    Content: lazyLesson(
      () => import('./partitionReassignment'),
      'PartitionReassignmentContent',
    ),
  },
  'kafka-ui-tools': {
    Content: lazyLesson(() => import('./kafkaUiTools'), 'KafkaUiToolsContent'),
  },
  'kafka-connect': {
    Content: lazyLesson(() => import('./kafkaConnect'), 'KafkaConnectContent'),
  },
  'schema-registry': {
    Content: lazyLesson(() => import('./schemaRegistry'), 'SchemaRegistryContent'),
  },
  'kafka-streams': {
    Content: lazyLesson(() => import('./kafkaStreams'), 'KafkaStreamsContent'),
  },
  security: {
    Content: lazyLesson(() => import('./security'), 'SecurityContent'),
  },
  monitoring: {
    Content: lazyLesson(() => import('./monitoring'), 'MonitoringContent'),
  },
  'tuning-capacity': {
    Content: lazyLesson(() => import('./tuningCapacity'), 'TuningCapacityContent'),
  },
  troubleshooting: {
    Content: lazyLesson(() => import('./troubleshooting'), 'TroubleshootingContent'),
  },
  'upgrades-mirrormaker': {
    Content: lazyLesson(
      () => import('./upgradesMirrorMaker'),
      'UpgradesMirrorMakerContent',
    ),
  },
  'architecture-patterns': {
    Content: lazyLesson(
      () => import('./architecturePatterns'),
      'ArchitecturePatternsContent',
    ),
  },
  'topic-design': {
    Content: lazyLesson(() => import('./topicDesign'), 'TopicDesignContent'),
  },
  'interview-questions': {
    Content: lazyLesson(
      () => import('./interviewQuestions'),
      'InterviewQuestionsContent',
    ),
  },
  'next-steps': {
    Content: lazyLesson(() => import('./nextSteps'), 'NextStepsContent'),
  },
  'k8s-what-is-kubernetes': {
    Content: lazyLesson(() => import('./kubernetesIntro'), 'KubernetesIntroContent'),
  },
  'k8s-cluster-anatomy': {
    Content: lazyLesson(
      () => import('./kubernetesClusterAnatomy'),
      'KubernetesClusterAnatomyContent',
    ),
  },
  'k8s-declarative-reconciliation': {
    Content: lazyLesson(
      () => import('./kubernetesDeclarativeReconciliation'),
      'KubernetesDeclarativeReconciliationContent',
    ),
  },
  'k8s-request-path': {
    Content: lazyLesson(
      () => import('./kubernetesRequestPath'),
      'KubernetesRequestPathContent',
    ),
  },
  'k8s-distributions': {
    Content: lazyLesson(
      () => import('./kubernetesDistributions'),
      'KubernetesDistributionsContent',
    ),
  },
  'k8s-kubectl-yaml': {
    Content: lazyLesson(
      () => import('./kubernetesKubectlYaml'),
      'KubernetesKubectlYamlContent',
    ),
  },
  'k8s-pods': {
    Content: lazyLesson(() => import('./kubernetesPods'), 'KubernetesPodsContent'),
  },
  'k8s-deployments': {
    Content: lazyLesson(
      () => import('./kubernetesDeployments'),
      'KubernetesDeploymentsContent',
    ),
  },
  'k8s-namespaces-labels': {
    Content: lazyLesson(
      () => import('./kubernetesNamespacesLabels'),
      'KubernetesNamespacesLabelsContent',
    ),
  },
  'k8s-configmaps-secrets': {
    Content: lazyLesson(
      () => import('./kubernetesConfigmapsSecrets'),
      'KubernetesConfigmapsSecretsContent',
    ),
  },
  'k8s-probes': {
    Content: lazyLesson(() => import('./kubernetesProbes'), 'KubernetesProbesContent'),
  },
  'k8s-resources-qos': {
    Content: lazyLesson(
      () => import('./kubernetesResourcesQos'),
      'KubernetesResourcesQosContent',
    ),
  },
  'k8s-workload-types': {
    Content: lazyLesson(
      () => import('./kubernetesWorkloadTypes'),
      'KubernetesWorkloadTypesContent',
    ),
  },
  'k8s-cilium-ebpf': {
    Content: lazyLesson(
      () => import('./kubernetesCiliumEbpf'),
      'KubernetesCiliumEbpfContent',
    ),
  },
  'k8s-cilium-install': {
    Content: lazyLesson(
      () => import('./kubernetesCiliumInstall'),
      'KubernetesCiliumInstallContent',
    ),
  },
  'k8s-cilium-kube-proxy': {
    Content: lazyLesson(
      () => import('./kubernetesCiliumKubeProxy'),
      'KubernetesCiliumKubeProxyContent',
    ),
  },
  'k8s-kube-proxy': {
    Content: lazyLesson(
      () => import('./kubernetesKubeProxy'),
      'KubernetesKubeProxyContent',
    ),
  },
  'k8s-cilium-hubble': {
    Content: lazyLesson(
      () => import('./kubernetesCiliumHubble'),
      'KubernetesCiliumHubbleContent',
    ),
  },
  'k8s-cilium-policy': {
    Content: lazyLesson(
      () => import('./kubernetesCiliumPolicy'),
      'KubernetesCiliumPolicyContent',
    ),
  },
  'cilium-cni-overview': {
    Content: lazyLesson(
      () => import('./ciliumCniBasics'),
      'CiliumCniBasicsContent',
    ),
  },
  'cilium-cni-comparison': {
    Content: lazyLesson(
      () => import('./ciliumCniComparison'),
      'CiliumCniComparisonContent',
    ),
  },
  'cilium-architecture': {
    Content: lazyLesson(
      () => import('./ciliumArchitecture'),
      'CiliumArchitectureContent',
    ),
  },
  'cilium-ebpf-basics': {
    Content: lazyLesson(
      () => import('./ciliumEbpfBasics'),
      'CiliumEbpfBasicsContent',
    ),
  },
  'cilium-packet-path': {
    Content: lazyLesson(
      () => import('./ciliumPacketPath'),
      'CiliumPacketPathContent',
    ),
  },
  'cilium-ipam-routing': {
    Content: lazyLesson(
      () => import('./ciliumIpamRouting'),
      'CiliumIpamRoutingContent',
    ),
  },
  'cilium-kube-proxy-basics': {
    Content: lazyLesson(
      () => import('./ciliumKubeProxyBasics'),
      'CiliumKubeProxyBasicsContent',
    ),
  },
  'cilium-kube-proxy-replacement': {
    Content: lazyLesson(
      () => import('./ciliumKubeProxyReplacement'),
      'CiliumKubeProxyReplacementContent',
    ),
  },
  'cilium-network-policy': {
    Content: lazyLesson(
      () => import('./ciliumNetworkPolicy'),
      'CiliumNetworkPolicyContent',
    ),
  },
  'cilium-encryption': {
    Content: lazyLesson(
      () => import('./ciliumEncryption'),
      'CiliumEncryptionContent',
    ),
  },
  'cilium-tetragon': {
    Content: lazyLesson(() => import('./ciliumTetragon'), 'CiliumTetragonContent'),
  },
  'cilium-hubble': {
    Content: lazyLesson(() => import('./ciliumHubble'), 'CiliumHubbleContent'),
  },
  'cilium-bgp-lb': {
    Content: lazyLesson(() => import('./ciliumBgpLb'), 'CiliumBgpLbContent'),
  },
  'cilium-gateway-api': {
    Content: lazyLesson(
      () => import('./ciliumGatewayApi'),
      'CiliumGatewayApiContent',
    ),
  },
  'cilium-service-mesh': {
    Content: lazyLesson(
      () => import('./ciliumServiceMesh'),
      'CiliumServiceMeshContent',
    ),
  },
  'cilium-clustermesh': {
    Content: lazyLesson(
      () => import('./ciliumClustermesh'),
      'CiliumClustermeshContent',
    ),
  },
  'cilium-troubleshooting': {
    Content: lazyLesson(
      () => import('./ciliumTroubleshooting'),
      'CiliumTroubleshootingContent',
    ),
  },
  'docker-why-containers': {
    Content: lazyLesson(
      () => import('./dockerWhyContainers'),
      'DockerWhyContainersContent',
    ),
  },
  'docker-vm-vs-container': {
    Content: lazyLesson(
      () => import('./dockerVmVsContainer'),
      'DockerVmVsContainerContent',
    ),
  },
  'docker-linux-primitives': {
    Content: lazyLesson(
      () => import('./dockerLinuxPrimitives'),
      'DockerLinuxPrimitivesContent',
    ),
  },
  'docker-architecture': {
    Content: lazyLesson(
      () => import('./dockerArchitecture'),
      'DockerArchitectureContent',
    ),
  },
  'docker-oci-standards': {
    Content: lazyLesson(
      () => import('./dockerOciStandards'),
      'DockerOciStandardsContent',
    ),
  },
  'docker-install': {
    Content: lazyLesson(() => import('./dockerInstall'), 'DockerInstallContent'),
  },
  'docker-first-container': {
    Content: lazyLesson(
      () => import('./dockerFirstContainer'),
      'DockerFirstContainerContent',
    ),
  },
  'docker-images-layers': {
    Content: lazyLesson(
      () => import('./dockerImagesLayers'),
      'DockerImagesLayersContent',
    ),
  },
  'docker-registry': {
    Content: lazyLesson(() => import('./dockerRegistry'), 'DockerRegistryContent'),
  },
  'docker-container-lifecycle': {
    Content: lazyLesson(
      () => import('./dockerContainerLifecycle'),
      'DockerContainerLifecycleContent',
    ),
  },
  'docker-run-options': {
    Content: lazyLesson(() => import('./dockerRunOptions'), 'DockerRunOptionsContent'),
  },
  'docker-inspect-debug': {
    Content: lazyLesson(
      () => import('./dockerInspectDebug'),
      'DockerInspectDebugContent',
    ),
  },
  'docker-cp-commit': {
    Content: lazyLesson(() => import('./dockerCpCommit'), 'DockerCpCommitContent'),
  },
  'docker-save-load': {
    Content: lazyLesson(() => import('./dockerSaveLoad'), 'DockerSaveLoadContent'),
  },
  'docker-prune': {
    Content: lazyLesson(() => import('./dockerPrune'), 'DockerPruneContent'),
  },
  'docker-dockerfile-basics': {
    Content: lazyLesson(
      () => import('./dockerDockerfileBasics'),
      'DockerDockerfileBasicsContent',
    ),
  },
  'docker-cmd-entrypoint': {
    Content: lazyLesson(
      () => import('./dockerCmdEntrypoint'),
      'DockerCmdEntrypointContent',
    ),
  },
  'docker-build-context': {
    Content: lazyLesson(
      () => import('./dockerBuildContext'),
      'DockerBuildContextContent',
    ),
  },
  'docker-layer-caching': {
    Content: lazyLesson(
      () => import('./dockerLayerCaching'),
      'DockerLayerCachingContent',
    ),
  },
  'docker-multistage': {
    Content: lazyLesson(() => import('./dockerMultistage'), 'DockerMultistageContent'),
  },
  'docker-base-images': {
    Content: lazyLesson(
      () => import('./dockerBaseImages'),
      'DockerBaseImagesContent',
    ),
  },
  'docker-arg-env': {
    Content: lazyLesson(() => import('./dockerArgEnv'), 'DockerArgEnvContent'),
  },
  'docker-instruction-extras': {
    Content: lazyLesson(
      () => import('./dockerInstructionExtras'),
      'DockerInstructionExtrasContent',
    ),
  },
  'docker-best-practices': {
    Content: lazyLesson(
      () => import('./dockerBestPractices'),
      'DockerBestPracticesContent',
    ),
  },
  'docker-build-languages': {
    Content: lazyLesson(
      () => import('./dockerBuildLanguages'),
      'DockerBuildLanguagesContent',
    ),
  },
  'docker-buildkit': {
    Content: lazyLesson(() => import('./dockerBuildkit'), 'DockerBuildkitContent'),
  },
  'docker-buildx': {
    Content: lazyLesson(() => import('./dockerBuildx'), 'DockerBuildxContent'),
  },
  'docker-tagging': {
    Content: lazyLesson(() => import('./dockerTagging'), 'DockerTaggingContent'),
  },
  'docker-filesystem-ephemeral': {
    Content: lazyLesson(
      () => import('./dockerFilesystemEphemeral'),
      'DockerFilesystemEphemeralContent',
    ),
  },
  'docker-volumes-binds': {
    Content: lazyLesson(
      () => import('./dockerVolumesBinds'),
      'DockerVolumesBindsContent',
    ),
  },
  'docker-volume-management': {
    Content: lazyLesson(
      () => import('./dockerVolumeManagement'),
      'DockerVolumeManagementContent',
    ),
  },
  'docker-volume-drivers': {
    Content: lazyLesson(
      () => import('./dockerVolumeDrivers'),
      'DockerVolumeDriversContent',
    ),
  },
  'docker-volume-backup': {
    Content: lazyLesson(
      () => import('./dockerVolumeBackup'),
      'DockerVolumeBackupContent',
    ),
  },
  'docker-permissions': {
    Content: lazyLesson(
      () => import('./dockerPermissions'),
      'DockerPermissionsContent',
    ),
  },
  'docker-storage-drivers': {
    Content: lazyLesson(
      () => import('./dockerStorageDrivers'),
      'DockerStorageDriversContent',
    ),
  },
}

export function getLessonContent(slug: string): LessonContent | undefined {
  return lessonContents[slug]
}
