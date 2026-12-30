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
  'k8s-services': {
    Content: lazyLesson(
      () => import('./kubernetesServices'),
      'KubernetesServicesContent',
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
  'redis-what-is': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisWhatIsContent'),
  },
  'redis-architecture': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisArchitectureContent'),
  },
  'redis-use-cases': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisUseCasesContent'),
  },
  'redis-vs-memcached': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisVsMemcachedContent'),
  },
  'redis-install': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisInstallContent'),
  },
  'redis-config': {
    Content: lazyLesson(() => import('./redisCh1Intro'), 'RedisConfigContent'),
  },
  'redis-keys': {
    Content: lazyLesson(() => import('./redisCh2Structures'), 'RedisKeysContent'),
  },
  'redis-strings': {
    Content: lazyLesson(() => import('./redisCh2Structures'), 'RedisStringsContent'),
  },
  'redis-lists': {
    Content: lazyLesson(() => import('./redisCh2Structures'), 'RedisListsContent'),
  },
  'redis-hashes': {
    Content: lazyLesson(() => import('./redisCh2Structures'), 'RedisHashesContent'),
  },
  'redis-sets': {
    Content: lazyLesson(() => import('./redisCh2Structures'), 'RedisSetsContent'),
  },
  'redis-sorted-sets': {
    Content: lazyLesson(
      () => import('./redisCh2Structures'),
      'RedisSortedSetsContent',
    ),
  },
  'redis-choosing-structure': {
    Content: lazyLesson(
      () => import('./redisCh2Structures'),
      'RedisChoosingStructureContent',
    ),
  },
  'redis-streams': {
    Content: lazyLesson(() => import('./redisCh3Advanced'), 'RedisStreamsContent'),
  },
  'redis-pubsub': {
    Content: lazyLesson(() => import('./redisCh3Advanced'), 'RedisPubSubContent'),
  },
  'redis-bitmaps': {
    Content: lazyLesson(() => import('./redisCh3Advanced'), 'RedisBitmapsContent'),
  },
  'redis-hyperloglog': {
    Content: lazyLesson(
      () => import('./redisCh3Advanced'),
      'RedisHyperLogLogContent',
    ),
  },
  'redis-geospatial': {
    Content: lazyLesson(
      () => import('./redisCh3Advanced'),
      'RedisGeospatialContent',
    ),
  },
  'redis-probabilistic': {
    Content: lazyLesson(
      () => import('./redisCh3Advanced'),
      'RedisProbabilisticContent',
    ),
  },
  'redis-json-search': {
    Content: lazyLesson(() => import('./redisCh3Advanced'), 'RedisJsonSearchContent'),
  },
  'redis-multi-exec': {
    Content: lazyLesson(
      () => import('./redisCh4Transactions'),
      'RedisMultiExecContent',
    ),
  },
  'redis-watch': {
    Content: lazyLesson(() => import('./redisCh4Transactions'), 'RedisWatchContent'),
  },
  'redis-pipelining': {
    Content: lazyLesson(
      () => import('./redisCh4Transactions'),
      'RedisPipeliningContent',
    ),
  },
  'redis-lua': {
    Content: lazyLesson(() => import('./redisCh4Transactions'), 'RedisLuaContent'),
  },
  'redis-functions': {
    Content: lazyLesson(
      () => import('./redisCh4Transactions'),
      'RedisFunctionsContent',
    ),
  },
  'redis-distributed-lock': {
    Content: lazyLesson(
      () => import('./redisCh4Transactions'),
      'RedisDistributedLockContent',
    ),
  },
  'redis-cache-patterns': {
    Content: lazyLesson(
      () => import('./redisCh5Patterns'),
      'RedisCachePatternsContent',
    ),
  },
  'redis-cache-problems': {
    Content: lazyLesson(
      () => import('./redisCh5Patterns'),
      'RedisCacheProblemsContent',
    ),
  },
  'redis-sessions': {
    Content: lazyLesson(() => import('./redisCh5Patterns'), 'RedisSessionsContent'),
  },
  'redis-rate-limiter': {
    Content: lazyLesson(
      () => import('./redisCh5Patterns'),
      'RedisRateLimiterContent',
    ),
  },
  'redis-job-queue': {
    Content: lazyLesson(() => import('./redisCh5Patterns'), 'RedisJobQueueContent'),
  },
  'redis-leaderboard': {
    Content: lazyLesson(
      () => import('./redisCh5Patterns'),
      'RedisLeaderboardContent',
    ),
  },
  'redis-persistence-why': {
    Content: lazyLesson(
      () => import('./redisCh6Persistence'),
      'RedisPersistenceWhyContent',
    ),
  },
  'redis-rdb': {
    Content: lazyLesson(() => import('./redisCh6Persistence'), 'RedisRdbContent'),
  },
  'redis-aof': {
    Content: lazyLesson(() => import('./redisCh6Persistence'), 'RedisAofContent'),
  },
  'redis-rdb-aof': {
    Content: lazyLesson(() => import('./redisCh6Persistence'), 'RedisRdbAofContent'),
  },
  'redis-recovery-backup': {
    Content: lazyLesson(
      () => import('./redisCh6Persistence'),
      'RedisRecoveryBackupContent',
    ),
  },
  'redis-persistence-choice': {
    Content: lazyLesson(
      () => import('./redisCh6Persistence'),
      'RedisPersistenceChoiceContent',
    ),
  },
  'redis-memory-structure': {
    Content: lazyLesson(
      () => import('./redisCh7Memory'),
      'RedisMemoryStructureContent',
    ),
  },
  'redis-maxmemory-eviction': {
    Content: lazyLesson(
      () => import('./redisCh7Memory'),
      'RedisMaxmemoryEvictionContent',
    ),
  },
  'redis-fragmentation': {
    Content: lazyLesson(
      () => import('./redisCh7Memory'),
      'RedisFragmentationContent',
    ),
  },
  'redis-big-hot-keys': {
    Content: lazyLesson(
      () => import('./redisCh7Memory'),
      'RedisBigHotKeysContent',
    ),
  },
  'redis-encoding': {
    Content: lazyLesson(() => import('./redisCh7Memory'), 'RedisEncodingContent'),
  },
  'redis-lazy-freeing': {
    Content: lazyLesson(() => import('./redisCh7Memory'), 'RedisLazyFreeingContent'),
  },
  'redis-replication': {
    Content: lazyLesson(() => import('./redisCh8Ha'), 'RedisReplicationContent'),
  },
  'redis-sentinel': {
    Content: lazyLesson(() => import('./redisCh8Ha'), 'RedisSentinelContent'),
  },
  'redis-cluster': {
    Content: lazyLesson(() => import('./redisCh8Ha'), 'RedisClusterContent'),
  },
  'redis-cluster-resharding': {
    Content: lazyLesson(
      () => import('./redisCh8Ha'),
      'RedisClusterReshardingContent',
    ),
  },
  'redis-cluster-failover': {
    Content: lazyLesson(
      () => import('./redisCh8Ha'),
      'RedisClusterFailoverContent',
    ),
  },
  'redis-cluster-limits': {
    Content: lazyLesson(() => import('./redisCh8Ha'), 'RedisClusterLimitsContent'),
  },
  'redis-topology-choice': {
    Content: lazyLesson(() => import('./redisCh8Ha'), 'RedisTopologyChoiceContent'),
  },
  'redis-security': {
    Content: lazyLesson(() => import('./redisCh9Production'), 'RedisSecurityContent'),
  },
  'redis-network': {
    Content: lazyLesson(() => import('./redisCh9Production'), 'RedisNetworkContent'),
  },
  'redis-monitoring-commands': {
    Content: lazyLesson(
      () => import('./redisCh9Production'),
      'RedisMonitoringCommandsContent',
    ),
  },
  'redis-prometheus': {
    Content: lazyLesson(() => import('./redisCh9Production'), 'RedisPrometheusContent'),
  },
  'redis-benchmark': {
    Content: lazyLesson(() => import('./redisCh9Production'), 'RedisBenchmarkContent'),
  },
  'redis-troubleshooting': {
    Content: lazyLesson(
      () => import('./redisCh9Production'),
      'RedisTroubleshootingContent',
    ),
  },
  'redis-kubernetes': {
    Content: lazyLesson(() => import('./redisCh9Production'), 'RedisKubernetesContent'),
  },
  'redis-backup-upgrade': {
    Content: lazyLesson(
      () => import('./redisCh9Production'),
      'RedisBackupUpgradeContent',
    ),
  },
  'linux-namespaces': {
    Content: lazyLesson(() => import('./linuxNamespaces'), 'LinuxNamespacesContent'),
  },
  'linux-user-kernel-space': {
    Content: lazyLesson(
      () => import('./linuxUserKernelSpace'),
      'LinuxUserKernelSpaceContent',
    ),
  },
  'linux-memory-types': {
    Content: lazyLesson(
      () => import('./linuxMemoryTypes'),
      'LinuxMemoryTypesContent',
    ),
  },
  'clickhouse-incident': {
    Content: lazyLesson(() => import('./clickhouseIncident'), 'ClickhouseIncidentContent'),
  },
  'clickhouse-workload': {
    Content: lazyLesson(() => import('./clickhouseWorkload'), 'ClickhouseWorkloadContent'),
  },
  'clickhouse-choice': {
    Content: lazyLesson(() => import('./clickhouseChoice'), 'ClickhouseChoiceContent'),
  },
  'clickhouse-columns': {
    Content: lazyLesson(() => import('./clickhouseColumns'), 'ClickhouseColumnsContent'),
  },
  'clickhouse-percentile': {
    Content: lazyLesson(() => import('./clickhousePercentile'), 'ClickhousePercentileContent'),
  },
  'clickhouse-contract': {
    Content: lazyLesson(() => import('./clickhouseContract'), 'ClickhouseContractContent'),
  },
  'clickhouse-linux': {
    Content: lazyLesson(() => import('./clickhouseLinux'), 'ClickhouseLinuxContent'),
  },
  'clickhouse-service': {
    Content: lazyLesson(() => import('./clickhouseService'), 'ClickhouseServiceContent'),
  },
  'clickhouse-sample': {
    Content: lazyLesson(() => import('./clickhouseSample'), 'ClickhouseSampleContent'),
  },
  'clickhouse-parts': {
    Content: lazyLesson(() => import('./clickhouseParts'), 'ClickhousePartsContent'),
  },
  'clickhouse-merges': {
    Content: lazyLesson(() => import('./clickhouseMerges'), 'ClickhouseMergesContent'),
  },
  'clickhouse-compression': {
    Content: lazyLesson(() => import('./clickhouseCompression'), 'ClickhouseCompressionContent'),
  },
  'clickhouse-types': {
    Content: lazyLesson(() => import('./clickhouseTypes'), 'ClickhouseTypesContent'),
  },
  'clickhouse-dictionary': {
    Content: lazyLesson(() => import('./clickhouseDictionary'), 'ClickhouseDictionaryContent'),
  },
  'clickhouse-missing': {
    Content: lazyLesson(() => import('./clickhouseMissing'), 'ClickhouseMissingContent'),
  },
  'clickhouse-granules': {
    Content: lazyLesson(() => import('./clickhouseGranules'), 'ClickhouseGranulesContent'),
  },
  'clickhouse-sorting': {
    Content: lazyLesson(() => import('./clickhouseSorting'), 'ClickhouseSortingContent'),
  },
  'clickhouse-explain': {
    Content: lazyLesson(() => import('./clickhouseExplain'), 'ClickhouseExplainContent'),
  },
  'clickhouse-partition': {
    Content: lazyLesson(() => import('./clickhousePartition'), 'ClickhousePartitionContent'),
  },
  'clickhouse-fanout': {
    Content: lazyLesson(() => import('./clickhouseFanout'), 'ClickhouseFanoutContent'),
  },
  'clickhouse-ttl': {
    Content: lazyLesson(() => import('./clickhouseTtl'), 'ClickhouseTtlContent'),
  },
  'clickhouse-events': {
    Content: lazyLesson(() => import('./clickhouseEvents'), 'ClickhouseEventsContent'),
  },
  'clickhouse-replace': {
    Content: lazyLesson(() => import('./clickhouseReplace'), 'ClickhouseReplaceContent'),
  },
  'clickhouse-summing': {
    Content: lazyLesson(() => import('./clickhouseSumming'), 'ClickhouseSummingContent'),
  },
  'clickhouse-batch': {
    Content: lazyLesson(() => import('./clickhouseBatch'), 'ClickhouseBatchContent'),
  },
  'clickhouse-async': {
    Content: lazyLesson(() => import('./clickhouseAsync'), 'ClickhouseAsyncContent'),
  },
  'clickhouse-queue': {
    Content: lazyLesson(() => import('./clickhouseQueue'), 'ClickhouseQueueContent'),
  },
  'clickhouse-pipeline': {
    Content: lazyLesson(() => import('./clickhousePipeline'), 'ClickhousePipelineContent'),
  },
  'clickhouse-prewhere': {
    Content: lazyLesson(() => import('./clickhousePrewhere'), 'ClickhousePrewhereContent'),
  },
  'clickhouse-skip': {
    Content: lazyLesson(() => import('./clickhouseSkip'), 'ClickhouseSkipContent'),
  },
  'clickhouse-mv': {
    Content: lazyLesson(() => import('./clickhouseMv'), 'ClickhouseMvContent'),
  },
  'clickhouse-backfill': {
    Content: lazyLesson(() => import('./clickhouseBackfill'), 'ClickhouseBackfillContent'),
  },
  'clickhouse-states': {
    Content: lazyLesson(() => import('./clickhouseStates'), 'ClickhouseStatesContent'),
  },
  'clickhouse-io': {
    Content: lazyLesson(() => import('./clickhouseIo'), 'ClickhouseIoContent'),
  },
  'clickhouse-tiers': {
    Content: lazyLesson(() => import('./clickhouseTiers'), 'ClickhouseTiersContent'),
  },
  'clickhouse-object': {
    Content: lazyLesson(() => import('./clickhouseObject'), 'ClickhouseObjectContent'),
  },
  'clickhouse-replica': {
    Content: lazyLesson(() => import('./clickhouseReplica'), 'ClickhouseReplicaContent'),
  },
  'clickhouse-keeper': {
    Content: lazyLesson(() => import('./clickhouseKeeper'), 'ClickhouseKeeperContent'),
  },
  'clickhouse-paths': {
    Content: lazyLesson(() => import('./clickhousePaths'), 'ClickhousePathsContent'),
  },
  'clickhouse-shard': {
    Content: lazyLesson(() => import('./clickhouseShard'), 'ClickhouseShardContent'),
  },
  'clickhouse-routing': {
    Content: lazyLesson(() => import('./clickhouseRouting'), 'ClickhouseRoutingContent'),
  },
  'clickhouse-distributed': {
    Content: lazyLesson(() => import('./clickhouseDistributed'), 'ClickhouseDistributedContent'),
  },
  'clickhouse-sizing': {
    Content: lazyLesson(() => import('./clickhouseSizing'), 'ClickhouseSizingContent'),
  },
  'clickhouse-benchmark': {
    Content: lazyLesson(() => import('./clickhouseBenchmark'), 'ClickhouseBenchmarkContent'),
  },
  'clickhouse-failure': {
    Content: lazyLesson(() => import('./clickhouseFailure'), 'ClickhouseFailureContent'),
  },
  'clickhouse-roles': {
    Content: lazyLesson(() => import('./clickhouseRoles'), 'ClickhouseRolesContent'),
  },
  'clickhouse-network': {
    Content: lazyLesson(() => import('./clickhouseNetwork'), 'ClickhouseNetworkContent'),
  },
  'clickhouse-limits': {
    Content: lazyLesson(() => import('./clickhouseLimits'), 'ClickhouseLimitsContent'),
  },
  'clickhouse-fresh': {
    Content: lazyLesson(() => import('./clickhouseFresh'), 'ClickhouseFreshContent'),
  },
  'clickhouse-querylog': {
    Content: lazyLesson(() => import('./clickhouseQuerylog'), 'ClickhouseQuerylogContent'),
  },
  'clickhouse-alerts': {
    Content: lazyLesson(() => import('./clickhouseAlerts'), 'ClickhouseAlertsContent'),
  },
  'clickhouse-many': {
    Content: lazyLesson(() => import('./clickhouseMany'), 'ClickhouseManyContent'),
  },
  'clickhouse-full': {
    Content: lazyLesson(() => import('./clickhouseFull'), 'ClickhouseFullContent'),
  },
  'clickhouse-lag': {
    Content: lazyLesson(() => import('./clickhouseLag'), 'ClickhouseLagContent'),
  },
  'clickhouse-objectives': {
    Content: lazyLesson(() => import('./clickhouseObjectives'), 'ClickhouseObjectivesContent'),
  },
  'clickhouse-copies': {
    Content: lazyLesson(() => import('./clickhouseCopies'), 'ClickhouseCopiesContent'),
  },
  'clickhouse-restore': {
    Content: lazyLesson(() => import('./clickhouseRestore'), 'ClickhouseRestoreContent'),
  },
  'clickhouse-migration': {
    Content: lazyLesson(() => import('./clickhouseMigration'), 'ClickhouseMigrationContent'),
  },
  'clickhouse-upgrade': {
    Content: lazyLesson(() => import('./clickhouseUpgrade'), 'ClickhouseUpgradeContent'),
  },
  'clickhouse-rebalance': {
    Content: lazyLesson(() => import('./clickhouseRebalance'), 'ClickhouseRebalanceContent'),
  },
  'clickhouse-container': {
    Content: lazyLesson(() => import('./clickhouseContainer'), 'ClickhouseContainerContent'),
  },
  'clickhouse-kube': {
    Content: lazyLesson(() => import('./clickhouseKube'), 'ClickhouseKubeContent'),
  },
  'clickhouse-managed': {
    Content: lazyLesson(() => import('./clickhouseManaged'), 'ClickhouseManagedContent'),
  },
  'clickhouse-brief': {
    Content: lazyLesson(() => import('./clickhouseBrief'), 'ClickhouseBriefContent'),
  },
  'clickhouse-proposal': {
    Content: lazyLesson(() => import('./clickhouseProposal'), 'ClickhouseProposalContent'),
  },
  'clickhouse-handover': {
    Content: lazyLesson(() => import('./clickhouseHandover'), 'ClickhouseHandoverContent'),
  },
  'clickhouse-2-bank': {
    Content: lazyLesson(() => import('./clickhouse2Bank'), 'Clickhouse2BankContent'),
  },
  'clickhouse-2-oltp-olap': {
    Content: lazyLesson(() => import('./clickhouse2OltpOlap'), 'Clickhouse2OltpOlapContent'),
  },
  'clickhouse-2-columnar': {
    Content: lazyLesson(() => import('./clickhouse2Columnar'), 'Clickhouse2ColumnarContent'),
  },
  'clickhouse-2-architecture': {
    Content: lazyLesson(
      () => import('./clickhouse2Architecture'),
      'Clickhouse2ArchitectureContent',
    ),
  },
  'clickhouse-2-binary-install': {
    Content: lazyLesson(
      () => import('./clickhouse2BinaryInstall'),
      'Clickhouse2BinaryInstallContent',
    ),
  },
  'clickhouse-2-docker-install': {
    Content: lazyLesson(
      () => import('./clickhouse2DockerInstall'),
      'Clickhouse2DockerInstallContent',
    ),
  },
  'clickhouse-2-config-layout': {
    Content: lazyLesson(
      () => import('./clickhouse2ConfigLayout'),
      'Clickhouse2ConfigLayoutContent',
    ),
  },
  'clickhouse-2-client': {
    Content: lazyLesson(() => import('./clickhouse2Client'), 'Clickhouse2ClientContent'),
  },
  'clickhouse-2-data-types': {
    Content: lazyLesson(() => import('./clickhouse2DataTypes'), 'Clickhouse2DataTypesContent'),
  },
  'clickhouse-2-nullable': {
    Content: lazyLesson(() => import('./clickhouse2Nullable'), 'Clickhouse2NullableContent'),
  },
  'clickhouse-2-order-by': {
    Content: lazyLesson(() => import('./clickhouse2OrderBy'), 'Clickhouse2OrderByContent'),
  },
  'clickhouse-2-partition': {
    Content: lazyLesson(() => import('./clickhouse2Partition'), 'Clickhouse2PartitionContent'),
  },
  'clickhouse-2-first-table': {
    Content: lazyLesson(
      () => import('./clickhouse2FirstTable'),
      'Clickhouse2FirstTableContent',
    ),
  },
  'clickhouse-2-merge-tree': {
    Content: lazyLesson(
      () => import('./clickhouse2MergeTree'),
      'Clickhouse2MergeTreeContent',
    ),
  },
  'clickhouse-2-batching': {
    Content: lazyLesson(() => import('./clickhouse2Batching'), 'Clickhouse2BatchingContent'),
  },
  'clickhouse-2-engines': {
    Content: lazyLesson(() => import('./clickhouse2Engines'), 'Clickhouse2EnginesContent'),
  },
  'clickhouse-2-ttl-mutation': {
    Content: lazyLesson(
      () => import('./clickhouse2TtlMutation'),
      'Clickhouse2TtlMutationContent',
    ),
  },
  'clickhouse-2-observability': {
    Content: lazyLesson(
      () => import('./clickhouse2Observability'),
      'Clickhouse2ObservabilityContent',
    ),
  },
  'clickhouse-2-ingestion-patterns': {
    Content: lazyLesson(
      () => import('./clickhouse2IngestionPatterns'),
      'Clickhouse2IngestionPatternsContent',
    ),
  },
  'clickhouse-2-materialized-view': {
    Content: lazyLesson(
      () => import('./clickhouse2MaterializedView'),
      'Clickhouse2MaterializedViewContent',
    ),
  },
  'clickhouse-2-kafka-engine': {
    Content: lazyLesson(
      () => import('./clickhouse2KafkaEngine'),
      'Clickhouse2KafkaEngineContent',
    ),
  },
  'clickhouse-2-cdc-postgres': {
    Content: lazyLesson(
      () => import('./clickhouse2CdcPostgres'),
      'Clickhouse2CdcPostgresContent',
    ),
  },
  'clickhouse-2-delivery-monitoring': {
    Content: lazyLesson(
      () => import('./clickhouse2DeliveryMonitoring'),
      'Clickhouse2DeliveryMonitoringContent',
    ),
  },
  'clickhouse-2-query-reading': {
    Content: lazyLesson(
      () => import('./clickhouse2QueryReading'),
      'Clickhouse2QueryReadingContent',
    ),
  },
  'clickhouse-2-star-metric': {
    Content: lazyLesson(() => import('./clickhouse2StarMetric'), 'Clickhouse2StarMetricContent'),
  },
  'clickhouse-2-query-optimization': {
    Content: lazyLesson(
      () => import('./clickhouse2QueryOptimization'),
      'Clickhouse2QueryOptimizationContent',
    ),
  },
  'clickhouse-2-explain-plan': {
    Content: lazyLesson(
      () => import('./clickhouse2ExplainPlan'),
      'Clickhouse2ExplainPlanContent',
    ),
  },
  'clickhouse-2-table-optimization': {
    Content: lazyLesson(
      () => import('./clickhouse2TableOptimization'),
      'Clickhouse2TableOptimizationContent',
    ),
  },
  'clickhouse-2-operations': {
    Content: lazyLesson(
      () => import('./clickhouse2Operations'),
      'Clickhouse2OperationsContent',
    ),
  },
  'clickhouse-2-monitoring': {
    Content: lazyLesson(
      () => import('./clickhouse2Monitoring'),
      'Clickhouse2MonitoringContent',
    ),
  },
  'clickhouse-2-backup': {
    Content: lazyLesson(
      () => import('./clickhouse2Backup'),
      'Clickhouse2BackupContent',
    ),
  },
  'clickhouse-2-scaling': {
    Content: lazyLesson(
      () => import('./clickhouse2Scaling'),
      'Clickhouse2ScalingContent',
    ),
  },
  'clickhouse-2-distributed-queries': {
    Content: lazyLesson(
      () => import('./clickhouse2DistributedQueries'),
      'Clickhouse2DistributedQueriesContent',
    ),
  },
  'clickhouse-2-maintenance': {
    Content: lazyLesson(
      () => import('./clickhouse2Maintenance'),
      'Clickhouse2MaintenanceContent',
    ),
  },
  'clickhouse-2-project-questions': {
    Content: lazyLesson(
      () => import('./clickhouse2ProjectQuestions'),
      'Clickhouse2ProjectQuestionsContent',
    ),
  },
  'clickhouse-2-raw-table': {
    Content: lazyLesson(
      () => import('./clickhouse2RawTable'),
      'Clickhouse2RawTableContent',
    ),
  },
  'clickhouse-2-pipeline': {
    Content: lazyLesson(
      () => import('./clickhouse2Pipeline'),
      'Clickhouse2PipelineContent',
    ),
  },
  'clickhouse-2-aggregates': {
    Content: lazyLesson(
      () => import('./clickhouse2Aggregates'),
      'Clickhouse2AggregatesContent',
    ),
  },
  'clickhouse-2-query-routes': {
    Content: lazyLesson(
      () => import('./clickhouse2QueryRoutes'),
      'Clickhouse2QueryRoutesContent',
    ),
  },
  'clickhouse-2-runbook': {
    Content: lazyLesson(
      () => import('./clickhouse2Runbook'),
      'Clickhouse2RunbookContent',
    ),
  },
}

export function getLessonContent(slug: string): LessonContent | undefined {
  return lessonContents[slug]
}
