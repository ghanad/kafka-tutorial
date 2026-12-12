import type { Course, CourseSectionInput } from './types'

const kubernetesSectionsInput: CourseSectionInput[] = [
  {
    id: 'k8s-basics',
    title: 'مبانی',
    description:
      'کانتینر و نیاز به orchestration، معماری کلاستر، مدل اعلانی و اولین قدم‌ها با kubectl و YAML.',
    lessons: [
      {
        id: 'k8s-what-is-kubernetes',
        slug: 'k8s-what-is-kubernetes',
        title: 'Kubernetes چیست و چه مشکلی را حل می‌کند؟',
        description:
          'چرا اجرای دستی کانتینر جواب نمی‌دهد، orchestrator چه کاری می‌کند و Kubernetes چه فرقی با Docker و گزینه‌های دیگر دارد.',
        readingTime: 14,
        sectionId: 'k8s-basics',
        status: 'published',
      },
      {
        id: 'k8s-cluster-anatomy',
        slug: 'k8s-cluster-anatomy',
        title: 'کالبدشکافی کلاستر: Control Plane و Node',
        description:
          'نقش API Server، etcd، Scheduler، Controller Manager و kubelet؛ و اجزای یک کلاستر چگونه کنار هم قرار می‌گیرند.',
        readingTime: 10,
        sectionId: 'k8s-basics',
        status: 'published',
      },
      {
        id: 'k8s-declarative-reconciliation',
        slug: 'k8s-declarative-reconciliation',
        title: 'Declarative، Desired State و Reconciliation Loop',
        description:
          'مدل اعلانی، desired state و حلقه reconciliation؛ چرا Kubernetes وضعیت واقعی را مدام با وضعیت مطلوب هم‌تراز می‌کند.',
        readingTime: 9,
        sectionId: 'k8s-basics',
        status: 'published',
      },
      {
        id: 'k8s-request-path',
        slug: 'k8s-request-path',
        title: 'مسیر یک درخواست: از kubectl apply تا اجرای Pod',
        description:
          'سفر یک manifest از API Server و etcd تا Scheduler، kubelet و container runtime؛ با مثال گام‌به‌گام.',
        readingTime: 10,
        sectionId: 'k8s-basics',
        status: 'published',
      },
      {
        id: 'k8s-distributions',
        slug: 'k8s-distributions',
        title: 'توزیع‌های Kubernetes و انتخاب بستر تمرین',
        description:
          'تفاوت RKE2، kubeadm، K3s و سرویس‌های مدیریت‌شده و معیارهای انتخاب بستر تمرین و production.',
        readingTime: 9,
        sectionId: 'k8s-basics',
        status: 'published',
      },
    ],
  },
  {
    id: 'k8s-api-kubectl',
    title: 'API و کار با kubectl',
    description:
      'ساختار API، YAML، دستورهای پیشرفته kubectl، مدل apply، kubeconfig و مسیر درخواست در API Server.',
    lessons: [
      {
        id: 'k8s-api-architecture',
        slug: 'k8s-api-architecture',
        title: 'معماری API: Group، Version، Resource، Kind',
        description:
          'ساختار API به‌صورت Group، Version، Resource و Kind و اینکه هر فیلد apiVersion و kind چه معنایی دارد.',
        readingTime: 9,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-kubectl-yaml',
        slug: 'k8s-kubectl-yaml',
        title: 'ساختار YAML: metadata، spec و status',
        description:
          'ساختار manifest، فیلدهای apiVersion، kind، metadata و spec و دستورهای پرکاربرد kubectl برای مشاهده و ویرایش منابع.',
        readingTime: 9,
        sectionId: 'k8s-api-kubectl',
        status: 'published',
      },
      {
        id: 'k8s-kubectl-deep',
        slug: 'k8s-kubectl-deep',
        title: 'kubectl در عمق: get، describe، explain، edit، patch، diff',
        description:
          'کدام دستور برای مشاهده است و کدام برای تغییر امن‌تر؛ تفاوت edit، patch و diff در عمل.',
        readingTime: 10,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-kubectl-output',
        slug: 'k8s-kubectl-output',
        title: 'خروجی‌های پیشرفته: jsonpath، custom-columns، yq و jq',
        description:
          'استخراج داده با -o jsonpath و custom-columns و ترکیب خروجی kubectl با jq و yq.',
        readingTime: 9,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-apply-vs-create',
        slug: 'k8s-apply-vs-create',
        title: 'Apply در برابر Create و Server-Side Apply',
        description:
          'تفاوت create، apply و Server-Side Apply و اینکه چه زمانی هرکدام را انتخاب کنیم.',
        readingTime: 9,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-context-kubeconfig',
        slug: 'k8s-context-kubeconfig',
        title: 'Context، Namespace، kubeconfig و مدیریت چند کلاستر',
        description:
          'مدیریت context، namespace پیش‌فرض و kubeconfig برای کار هم‌زمان با چند کلاستر.',
        readingTime: 8,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-api-request-path',
        slug: 'k8s-api-request-path',
        title: 'مسیر درخواست در API Server: Authentication، Authorization، Admission',
        description:
          'مسیر درخواست در API Server از احراز هویت و مجوزدهی تا admission و نوشتن در etcd.',
        readingTime: 10,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-api-deprecation',
        slug: 'k8s-api-deprecation',
        title: 'Deprecation و نسخه‌بندی API و مهاجرت manifestها',
        description:
          'نسخه‌بندی API، سیاست deprecation و مهاجرت manifestها پیش از حذف یک نسخه.',
        readingTime: 8,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
      {
        id: 'k8s-etcd-storage',
        slug: 'k8s-etcd-storage',
        title: 'نقش etcd و نحوه ذخیره منابع',
        description:
          'نقش etcd به‌عنوان منبع حقیقت، ساختار کلیدها و اینکه Kubernetes منابع را چطور ذخیره می‌کند.',
        readingTime: 9,
        sectionId: 'k8s-api-kubectl',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-core-objects',
    title: 'اشیاء اصلی',
    description:
      'Pod، ReplicaSet، Deployment، پیکربندی، probeها، چرخه عمر کانتینر و مدیریت مالکیت منابع.',
    lessons: [
      {
        id: 'k8s-pods',
        slug: 'k8s-pods',
        title: 'Pod: ساختار و چرخه عمر',
        description:
          'چرا Kubernetes به‌جای container از Pod استفاده می‌کند، ساختار Pod و چرخه عمر آن از Pending تا Terminated.',
        readingTime: 9,
        sectionId: 'k8s-core-objects',
        status: 'published',
      },
      {
        id: 'k8s-replicaset',
        slug: 'k8s-replicaset',
        title: 'ReplicaSet',
        description:
          'نقش ReplicaSet در نگه‌داشتن تعداد Pod و اینکه چرا معمولاً مستقیم از آن استفاده نمی‌کنیم.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-deployments',
        slug: 'k8s-deployments',
        title: 'Deployment: Rolling Update، Rollback و History',
        description:
          'رابطه Deployment، ReplicaSet و Pod؛ rolling update، rollback، history و مقیاس‌پذیری با مثال عملی.',
        readingTime: 10,
        sectionId: 'k8s-core-objects',
        status: 'published',
      },
      {
        id: 'k8s-namespaces-labels',
        slug: 'k8s-namespaces-labels',
        title: 'Namespace، Label، Selector و Annotation',
        description:
          'جداسازی منطقی منابع، انتخاب گروهی با label و selector و تفاوت annotation با label در عمل.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'published',
      },
      {
        id: 'k8s-configmaps-secrets',
        slug: 'k8s-configmaps-secrets',
        title: 'ConfigMap و Secret',
        description:
          'جداسازی پیکربندی از image، تزریق متغیر محیطی و محدودیت‌های امنیتی Secret.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'published',
      },
      {
        id: 'k8s-secrets',
        slug: 'k8s-secrets',
        title: 'Secret و انواع آن',
        description:
          'انواع Secret مثل Opaque، TLS و dockerconfigjson و نکات نگهداری و تزریق امن آن‌ها.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-downward-api',
        slug: 'k8s-downward-api',
        title: 'Downward API',
        description:
          'تزریق اطلاعات Pod و metadata به کانتینر با Downward API و envFrom.',
        readingTime: 7,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-init-sidecar',
        slug: 'k8s-init-sidecar',
        title: 'Init Container و Sidecar Container',
        description:
          'تفاوت init container و sidecar، ترتیب اجرا و الگوهای رایج کنار کانتینر اصلی.',
        readingTime: 9,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-probes',
        slug: 'k8s-probes',
        title: 'Probes: liveness، readiness و startup',
        description:
          'تفاوت سه نوع probe، اثر هرکدام بر restart و ارسال ترافیک، و تنظیم درست آستانه‌ها.',
        readingTime: 9,
        sectionId: 'k8s-core-objects',
        status: 'published',
      },
      {
        id: 'k8s-lifecycle-hooks',
        slug: 'k8s-lifecycle-hooks',
        title: 'Lifecycle Hooks و Graceful Shutdown',
        description:
          'postStart و preStop، ارسال SIGTERM و کنترل مهلت با terminationGracePeriodSeconds.',
        readingTime: 9,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-image-pull',
        slug: 'k8s-image-pull',
        title: 'Image Pull Policy و imagePullSecrets',
        description:
          'رفتار imagePullPolicy و پیکربندی imagePullSecrets برای registry خصوصی.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-ephemeral-containers',
        slug: 'k8s-ephemeral-containers',
        title: 'Ephemeral Container و kubectl debug',
        description:
          'افزودن کانتینر موقت برای دیباگ با kubectl debug بدون restart کردن Pod.',
        readingTime: 8,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
      {
        id: 'k8s-owner-references',
        slug: 'k8s-owner-references',
        title: 'Owner Reference، Garbage Collection و Finalizer',
        description:
          'ownerReference، garbage collection و finalizer و اینکه حذف منبع چطور آبشاری می‌شود.',
        readingTime: 9,
        sectionId: 'k8s-core-objects',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-workloads',
    title: 'انواع Workload',
    description:
      'StatefulSet، DaemonSet، Job و CronJob، استراتژی‌های Deployment و انتخاب workload مناسب.',
    lessons: [
      {
        id: 'k8s-statefulset',
        slug: 'k8s-statefulset',
        title: 'StatefulSet: هویت پایدار، ذخیره‌سازی و ترتیب',
        description:
          'هویت پایدار، ترتیب راه‌اندازی و اتصال volume اختصاصی در StatefulSet.',
        readingTime: 10,
        sectionId: 'k8s-workloads',
        status: 'planned',
      },
      {
        id: 'k8s-daemonset',
        slug: 'k8s-daemonset',
        title: 'DaemonSet',
        description:
          'اجرای یک Pod روی هر node و کاربردهای آن مثل agent، collector و proxy.',
        readingTime: 8,
        sectionId: 'k8s-workloads',
        status: 'planned',
      },
      {
        id: 'k8s-jobs-cronjobs',
        slug: 'k8s-jobs-cronjobs',
        title: 'Job و CronJob',
        description:
          'اجرای کارهای یک‌باره و زمان‌بندی‌شده با Job و CronJob و کنترل retry و concurrency.',
        readingTime: 9,
        sectionId: 'k8s-workloads',
        status: 'planned',
      },
      {
        id: 'k8s-deployment-strategy',
        slug: 'k8s-deployment-strategy',
        title: 'Deployment Strategy: Recreate، RollingUpdate، Blue/Green، Canary',
        description:
          'مقایسه استراتژی‌های استقرار و انتخاب استراتژی مناسب بر اساس ریسک و نیاز به دسترس‌پذیری.',
        readingTime: 9,
        sectionId: 'k8s-workloads',
        status: 'planned',
      },
      {
        id: 'k8s-workload-types',
        slug: 'k8s-workload-types',
        title: 'انتخاب Workload مناسب (جدول تصمیم)',
        description:
          'جدول تصمیم برای انتخاب Deployment، StatefulSet، DaemonSet، Job و CronJob بر اساس نیاز.',
        readingTime: 11,
        sectionId: 'k8s-workloads',
        status: 'published',
      },
    ],
  },
  {
    id: 'k8s-scheduling',
    title: 'زمان‌بندی و جایگذاری',
    description:
      'Scheduler چگونه تصمیم می‌گیرد و چطور جای Pod را با affinity، taint، topology و priority کنترل کنیم.',
    lessons: [
      {
        id: 'k8s-scheduler',
        slug: 'k8s-scheduler',
        title: 'Scheduler چطور تصمیم می‌گیرد (Filtering و Scoring)',
        description:
          'مراحل filter و score، معیارهای انتخاب node و اثر requests بر نتیجه زمان‌بندی.',
        readingTime: 9,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-affinity',
        slug: 'k8s-affinity',
        title: 'nodeSelector و Node Affinity',
        description:
          'کنترل جای‌گذاری با برچسب node و قواعد الزامی و ترجیحی affinity.',
        readingTime: 9,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-pod-affinity',
        slug: 'k8s-pod-affinity',
        title: 'Pod Affinity و Anti-affinity',
        description:
          'قواعد affinity و anti-affinity بین Podها و اثر آن بر پخش و هم‌مکانی.',
        readingTime: 9,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-taints-tolerations',
        slug: 'k8s-taints-tolerations',
        title: 'Taint و Toleration',
        description:
          'چطور nodeها Podهای ناخواسته را دفع می‌کنند و ترکیب taint با affinity در عمل.',
        readingTime: 8,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-topology-pdb',
        slug: 'k8s-topology-pdb',
        title: 'Topology Spread Constraints و PodDisruptionBudget',
        description:
          'پخش متوازن Pod در zoneها و گره‌ها و محافظت از دسترس‌پذیری هنگام تخلیه node.',
        readingTime: 9,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-priority-preemption',
        slug: 'k8s-priority-preemption',
        title: 'Priority و Preemption',
        description:
          'PriorityClass، صف انتظار scheduler و preemption برای Podهای حیاتی.',
        readingTime: 8,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
      {
        id: 'k8s-descheduler',
        slug: 'k8s-descheduler',
        title: 'Descheduler و Scheduler سفارشی (مقدمه)',
        description:
          'چرا Podها بعد از تغییر شرایط جابه‌جا نمی‌شوند و Descheduler چه می‌کند؛ مقدمه‌ای بر scheduler سفارشی.',
        readingTime: 8,
        sectionId: 'k8s-scheduling',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-resources-autoscaling',
    title: 'مدیریت منابع و Autoscaling',
    description:
      'Requests و Limits، QoS، سهمیه‌ها، metrics و مقیاس افقی، عمودی و مبتنی بر رویداد.',
    lessons: [
      {
        id: 'k8s-resources-qos',
        slug: 'k8s-resources-qos',
        title: 'Requests و Limits، رفتار CPU و Memory، QoS و OOM Kill',
        description:
          'چطور requests و limits روی زمان‌بندی و OOM اثر می‌گذارند و کلاس‌های QoS چگونه تعیین می‌شوند.',
        readingTime: 10,
        sectionId: 'k8s-resources-autoscaling',
        status: 'published',
      },
      {
        id: 'k8s-limitrange-quota',
        slug: 'k8s-limitrange-quota',
        title: 'LimitRange و ResourceQuota',
        description:
          'اعمال سقف پیش‌فرض با LimitRange و محدودیت مجموع منابع با ResourceQuota.',
        readingTime: 8,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-metrics-server',
        slug: 'k8s-metrics-server',
        title: 'Metrics Server',
        description:
          'نصب و نقش metrics-server در تأمین داده مصرف منابع برای HPA و kubectl top.',
        readingTime: 7,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-scaling',
        slug: 'k8s-scaling',
        title: 'HPA: Autoscaling افقی',
        description:
          'مقیاس خودکار تعداد replica با HPA، معیارها و تنظیم رفتار scale up و scale down.',
        readingTime: 9,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-vpa',
        slug: 'k8s-vpa',
        title: 'VPA',
        description:
          'مقیاس عمودی و تنظیم خودکار requests و limits با VPA و محدودیت‌های آن.',
        readingTime: 8,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-keda',
        slug: 'k8s-keda',
        title: 'KEDA و Autoscaling مبتنی بر رویداد',
        description:
          'Autoscaling مبتنی بر رویداد با KEDA و اتصال به صف‌ها و منابع بیرونی.',
        readingTime: 8,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-cluster-autoscaler',
        slug: 'k8s-cluster-autoscaler',
        title: 'Cluster Autoscaler و Karpenter (مفهومی)',
        description:
          'مقیاس گره‌ها با Cluster Autoscaler و Karpenter و تفاوت رویکرد آن‌ها.',
        readingTime: 9,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
      {
        id: 'k8s-capacity-planning',
        slug: 'k8s-capacity-planning',
        title: 'Capacity Planning',
        description:
          'برآورد ظرفیت کلاستر بر اساس requests، الگوی بار و حاشیه اطمینان.',
        readingTime: 8,
        sectionId: 'k8s-resources-autoscaling',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-networking',
    title: 'شبکه',
    description:
      'مدل شبکه Pod، CNI، Service، DNS، Ingress و Gateway API، LoadBalancer و سیاست‌های شبکه؛ قلب دوره.',
    lessons: [
      {
        id: 'k8s-network-model',
        slug: 'k8s-network-model',
        title: 'مدل شبکه: هر Pod یک IP',
        description:
          'چرا هر Pod آدرس مستقل دارد، ارتباط Pod به Pod و انتظاراتی که Kubernetes از شبکه دارد.',
        readingTime: 8,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-cni',
        slug: 'k8s-cni',
        title: 'CNI چیست و چه نقشی در ساخت Pod دارد؟',
        description:
          'نقش plugin شبکه در تخصیص IP و اتصال Pod، و گام‌های اجرا هنگام ساخته‌شدن sandbox.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-ipam-pod-cidr',
        slug: 'k8s-ipam-pod-cidr',
        title: 'IPAM و Pod CIDR',
        description:
          'تخصیص IP به Pod با IPAM و طراحی Pod CIDR و ساب‌نت هر node.',
        readingTime: 8,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-services',
        slug: 'k8s-services',
        title: 'Service و انواع آن (ClusterIP، NodePort، LoadBalancer، ExternalName، Headless)',
        description:
          'چرا IP پادها پایدار نیست و هر نوع Service چه کاری انجام می‌دهد.',
        readingTime: 10,
        sectionId: 'k8s-networking',
        status: 'published',
      },
      {
        id: 'k8s-endpointslice',
        slug: 'k8s-endpointslice',
        title: 'EndpointSlice',
        description:
          'EndpointSlice به‌جای Endpoints، مقیاس‌پذیری و نحوه اتصال Service به Podها.',
        readingTime: 8,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-kube-proxy',
        slug: 'k8s-kube-proxy',
        title: 'kube-proxy، تلفن‌چیِ سرویس‌ها',
        description:
          'چرا Service لازم است، ClusterIP چطور کار می‌کند، مسیر یک درخواست تا پاد و تفاوت حالت‌های iptables، nftables و IPVS.',
        readingTime: 12,
        sectionId: 'k8s-networking',
        status: 'published',
      },
      {
        id: 'k8s-cni-vs-kube-proxy',
        slug: 'k8s-cni-vs-kube-proxy',
        title: 'CNI در برابر kube-proxy: تفاوت وظایف',
        description:
          'کدام لایه IP می‌دهد، کدام لایه ترافیک Service را هدایت می‌کند و مرز مسئولیت هرکدام کجاست.',
        readingTime: 8,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-cni-comparison',
        slug: 'k8s-cni-comparison',
        title: 'مقایسه Flannel، Calico و Cilium',
        description:
          'تفاوت مدل داده، سیاست شبکه و کارایی این سه CNI و معیارهای انتخاب در محیط عملیاتی.',
        readingTime: 10,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-coredns',
        slug: 'k8s-coredns',
        title: 'CoreDNS و Service Discovery، ndots و مشکلات رایج DNS',
        description:
          'چطور نام سرویس به IP حل می‌شود، ساختار رکوردها، ndots و عیب‌یابی رایج DNS در کلاستر.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-ingress-gateway',
        slug: 'k8s-ingress-gateway',
        title: 'Ingress و Ingress Controller',
        description:
          'مسیریابی HTTP از بیرون کلاستر، نقش controller و محدودیت‌های Ingress.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-gateway-api',
        slug: 'k8s-gateway-api',
        title: 'Gateway API',
        description:
          'Gateway API به‌عنوان جانشین Ingress و نقش GatewayClass و HTTPRoute.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-loadbalancer-onprem',
        slug: 'k8s-loadbalancer-onprem',
        title: 'LoadBalancer در محیط on-prem (MetalLB، Cilium LB-IPAM)',
        description:
          'پیاده‌سازی LoadBalancer در on-prem با MetalLB و Cilium LB-IPAM.',
        readingTime: 8,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-network-policy',
        slug: 'k8s-network-policy',
        title: 'NetworkPolicy',
        description:
          'محدودسازی ترافیک Pod به Pod با سیاست‌های L3/L4 و نکات مهم پیش‌فرض‌ها.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
      {
        id: 'k8s-service-mesh',
        slug: 'k8s-service-mesh',
        title: 'Service Mesh: مفهوم و مقایسه (Istio، Linkerd، Cilium)',
        description:
          'مفهوم service mesh، کاربردهای آن و مقایسه Istio، Linkerd و Cilium.',
        readingTime: 9,
        sectionId: 'k8s-networking',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-cilium',
    title: 'Cilium (مقدماتی)',
    description:
      'چرا eBPF، نصب Cilium، جایگزینی kube-proxy، مشاهده ترافیک با Hubble و سیاست شبکه.',
    lessons: [
      {
        id: 'k8s-cilium-ebpf',
        slug: 'k8s-cilium-ebpf',
        title: 'چرا Cilium؟ مفهوم eBPF',
        description:
          'eBPF چیست، چرا datapath مبتنی بر هسته سریع‌تر است و Cilium چه چیزی را ساده‌تر می‌کند.',
        readingTime: 9,
        sectionId: 'k8s-cilium',
        status: 'published',
      },
      {
        id: 'k8s-cilium-install',
        slug: 'k8s-cilium-install',
        title: 'نصب و فعال‌سازی Cilium',
        description:
          'نصب با Helm، انتخاب حالت شبکه و نکات استقرار روی کلاسترهای واقعی مثل RKE2.',
        readingTime: 9,
        sectionId: 'k8s-cilium',
        status: 'published',
      },
      {
        id: 'k8s-cilium-kube-proxy',
        slug: 'k8s-cilium-kube-proxy',
        title: 'جایگزینی kube-proxy با Cilium',
        description:
          'چطور Cilium نقش kube-proxy را برمی‌دارد و چه تنظیماتی برای این حالت لازم است.',
        readingTime: 8,
        sectionId: 'k8s-cilium',
        status: 'published',
      },
      {
        id: 'k8s-cilium-hubble',
        slug: 'k8s-cilium-hubble',
        title: 'Hubble برای مشاهده ترافیک',
        description:
          'دیدن جریان‌های شبکه، متریک‌ها و عیب‌یابی ارتباط سرویس‌ها با Hubble.',
        readingTime: 8,
        sectionId: 'k8s-cilium',
        status: 'published',
      },
      {
        id: 'k8s-cilium-policy',
        slug: 'k8s-cilium-policy',
        title: 'NetworkPolicy با Cilium',
        description:
          'سیاست‌های L3/L4 و L7 با CiliumNetworkPolicy و تفاوت آن با NetworkPolicy استاندارد.',
        readingTime: 9,
        sectionId: 'k8s-cilium',
        status: 'published',
      },
    ],
  },
  {
    id: 'k8s-storage',
    title: 'ذخیره‌سازی',
    description:
      'Volume، PV و PVC، تخصیص پویا، CSI، snapshot و ذخیره‌سازی توزیع‌شده.',
    lessons: [
      {
        id: 'k8s-volumes-pv-pvc',
        slug: 'k8s-volumes-pv-pvc',
        title: 'Volume و انواع آن، PV و PVC و چرخه عمر',
        description:
          'انواع volume مثل emptyDir و hostPath، تفاوت PV و PVC و چرخه عمر اتصال ذخیره‌سازی پایدار به Pod.',
        readingTime: 10,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-storageclass',
        slug: 'k8s-storageclass',
        title: 'StorageClass و Dynamic Provisioning',
        description:
          'تخصیص خودکار volume، پارامترهای StorageClass و سیاست آزادسازی (reclaim policy).',
        readingTime: 8,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-csi',
        slug: 'k8s-csi',
        title: 'CSI چیست',
        description:
          'نقش Container Storage Interface، درایورها و چگونگی اتصال ذخیره‌سازی بیرونی به Kubernetes.',
        readingTime: 8,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-access-modes-reclaim',
        slug: 'k8s-access-modes-reclaim',
        title: 'Access Modeها، Reclaim Policy و Volume Expansion',
        description:
          'معنای Access Modeها، سیاست آزادسازی و بزرگ‌کردن volume در عمل.',
        readingTime: 8,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-volume-snapshot',
        slug: 'k8s-volume-snapshot',
        title: 'Volume Snapshot و Clone',
        description:
          'Snapshot و clone حجم برای پشتیبان‌گیری و ساخت سریع volume جدید.',
        readingTime: 8,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-distributed-storage',
        slug: 'k8s-distributed-storage',
        title: 'ذخیره‌سازی توزیع‌شده: Rook-Ceph و Longhorn',
        description:
          'آشنایی با Rook-Ceph و Longhorn برای ذخیره‌سازی توزیع‌شده در کلاستر.',
        readingTime: 9,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-local-volume',
        slug: 'k8s-local-volume',
        title: 'Local Volume و ملاحظات StatefulSetها',
        description:
          'Local Volume، محدودیت‌های آن و ملاحظات StatefulSet روی ذخیره‌سازی محلی.',
        readingTime: 8,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
      {
        id: 'k8s-databases-on-k8s',
        slug: 'k8s-databases-on-k8s',
        title: 'اجرای دیتابیس روی Kubernetes: چه زمانی بله، چه زمانی نه',
        description:
          'چه زمانی اجرای دیتابیس روی Kubernetes منطقی است و چه زمانی بهتر است بیرون بماند.',
        readingTime: 9,
        sectionId: 'k8s-storage',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-security',
    title: 'امنیت',
    description:
      'احراز هویت، RBAC، امنیت Pod، policy engineها، مدیریت Secret، زنجیره تأمین و سخت‌سازی کلاستر.',
    lessons: [
      {
        id: 'k8s-authentication',
        slug: 'k8s-authentication',
        title: 'Authentication: گواهی کلاینت، Token، OIDC',
        description:
          'روش‌های احراز هویت در Kubernetes با گواهی کلاینت، Token و OIDC.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-rbac',
        slug: 'k8s-rbac',
        title: 'RBAC، Role و ClusterRole',
        description:
          'Role، ClusterRole، Binding و قواعد دسترسی کنترل‌شده به API.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-serviceaccount',
        slug: 'k8s-serviceaccount',
        title: 'ServiceAccount و Token',
        description:
          'ServiceAccount، توکن و اتصال هویت Pod به RBAC.',
        readingTime: 8,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-security-context',
        slug: 'k8s-security-context',
        title: 'SecurityContext، Capabilities، Seccomp',
        description:
          'کنترل کاربر، capability و فایل‌سیستم Pod و محدودسازی syscall با seccomp.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-pod-security',
        slug: 'k8s-pod-security',
        title: 'Pod Security Standards و Pod Security Admission',
        description:
          'سه سطح Pod Security Standards و اعمال آن با Pod Security Admission.',
        readingTime: 8,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-admission-policy',
        slug: 'k8s-admission-policy',
        title: 'Admission Controllerها و Policy Engineها (Kyverno، OPA Gatekeeper)',
        description:
          'Admission Controllerها و policy engineها با Kyverno و OPA Gatekeeper.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-secret-management',
        slug: 'k8s-secret-management',
        title: 'رمزنگاری Secret در etcd و مدیریت Secret (External Secrets، Vault، Sealed Secrets)',
        description:
          'رمزنگاری Secret در etcd و راهکارهای امن‌تر برای نگهداری و تزریق اطلاعات حساس.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-supply-chain',
        slug: 'k8s-supply-chain',
        title: 'امنیت Supply Chain: Image Scanning، SBOM، Signing',
        description:
          'امنیت زنجیره تأمین: image scanning، SBOM و امضای image.',
        readingTime: 8,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-audit-log',
        slug: 'k8s-audit-log',
        title: 'Audit Log',
        description:
          'ساختار audit log و استفاده از آن برای ردیابی دسترسی‌ها.',
        readingTime: 8,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-cis-benchmark',
        slug: 'k8s-cis-benchmark',
        title: 'امن‌سازی کلاستر (CIS Benchmark، kube-bench)',
        description:
          'سخت‌سازی کلاستر بر اساس CIS Benchmark و بررسی با kube-bench.',
        readingTime: 8,
        sectionId: 'k8s-security',
        status: 'planned',
      },
      {
        id: 'k8s-multi-tenancy',
        slug: 'k8s-multi-tenancy',
        title: 'Multi-tenancy و ایزولاسیون',
        description:
          'الگوهای multi-tenancy و ایزولاسیون namespace، شبکه و منابع.',
        readingTime: 9,
        sectionId: 'k8s-security',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-extending',
    title: 'توسعه و گسترش Kubernetes',
    description:
      'CRD، الگوی Operator، admission webhookها و Cluster API.',
    lessons: [
      {
        id: 'k8s-crd',
        slug: 'k8s-crd',
        title: 'CRD (Custom Resource Definition)',
        description:
          'تعریف منبع سفارشی با CRD و چگونگی ثبت آن در API.',
        readingTime: 8,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
      {
        id: 'k8s-operator-pattern',
        slug: 'k8s-operator-pattern',
        title: 'Controller و الگوی Operator',
        description:
          'الگوی controller و operator برای مدیریت چرخه عمر منابع سفارشی.',
        readingTime: 9,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
      {
        id: 'k8s-ready-operators',
        slug: 'k8s-ready-operators',
        title: 'استفاده از Operatorهای آماده',
        description:
          'استفاده از operatorهای آماده مثل operatorهای دیتابیس و نکات انتخاب.',
        readingTime: 8,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
      {
        id: 'k8s-admission-webhook',
        slug: 'k8s-admission-webhook',
        title: 'Admission Webhook (Mutating و Validating)',
        description:
          'Admission Webhookهای mutating و validating و جایگاه آن‌ها در مسیر درخواست.',
        readingTime: 9,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
      {
        id: 'k8s-writing-operator',
        slug: 'k8s-writing-operator',
        title: 'آشنایی با نوشتن Operator (Kubebuilder، Operator SDK)',
        description:
          'شروع نوشتن operator با Kubebuilder و Operator SDK.',
        readingTime: 10,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
      {
        id: 'k8s-cluster-api',
        slug: 'k8s-cluster-api',
        title: 'Cluster API (مقدماتی)',
        description:
          'مقدمه‌ای بر Cluster API برای مدیریت اعلانی کلاسترها.',
        readingTime: 8,
        sectionId: 'k8s-extending',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-helm-gitops',
    title: 'Helm، Kustomize و GitOps',
    description:
      'بسته‌بندی، سفارشی‌سازی و استقرار اعلانی با Helm، Kustomize، ArgoCD و progressive delivery.',
    lessons: [
      {
        id: 'k8s-helm',
        slug: 'k8s-helm',
        title: 'Helm: Chart، Values و Release',
        description:
          'ساختار chart، مدیریت values و چرخه release برای استقرار تکرارپذیر.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-helm-chart-authoring',
        slug: 'k8s-helm-chart-authoring',
        title: 'نوشتن Chart، Template و Helper',
        description:
          'نوشتن chart، template و helper و مدیریت values برای چند محیط.',
        readingTime: 10,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-helm-hooks',
        slug: 'k8s-helm-hooks',
        title: 'Helm Hooks، Dependency و Chart Repository (OCI)',
        description:
          'Helm hooks، dependency و انتشار chart در repository و OCI.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-kustomize',
        slug: 'k8s-kustomize',
        title: 'Kustomize: Base و Overlay',
        description:
          'سفارشی‌سازی manifest بدون template، overlayها و مقایسه با Helm.',
        readingTime: 8,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-gitops-principles',
        slug: 'k8s-gitops-principles',
        title: 'اصول GitOps',
        description:
          'اصول GitOps و اینکه Git چگونه منبع حقیقت وضعیت کلاستر شود.',
        readingTime: 8,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-gitops-argocd',
        slug: 'k8s-gitops-argocd',
        title: 'ArgoCD: Application، AppProject و Sync Policy',
        description:
          'استقرار اعلانی از Git، همگام‌سازی خودکار و مدیریت drift با ArgoCD.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-applicationset',
        slug: 'k8s-applicationset',
        title: 'ApplicationSet و الگوی App of Apps',
        description:
          'ApplicationSet و الگوی App of Apps برای مدیریت چند برنامه.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-gitops-secrets',
        slug: 'k8s-gitops-secrets',
        title: 'مدیریت Secret در GitOps',
        description:
          'مدیریت Secret در GitOps با Sealed Secrets و External Secrets.',
        readingTime: 8,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-progressive-delivery',
        slug: 'k8s-progressive-delivery',
        title: 'Progressive Delivery: Argo Rollouts، Canary، Blue/Green',
        description:
          'Progressive delivery با Argo Rollouts و استراتژی‌های Canary و Blue/Green.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
      {
        id: 'k8s-cicd',
        slug: 'k8s-cicd',
        title: 'CI/CD برای Kubernetes (ساخت، اسکن، Deploy)',
        description:
          'خط CI/CD برای Kubernetes: ساخت، اسکن و استقرار image.',
        readingTime: 9,
        sectionId: 'k8s-helm-gitops',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-observability',
    title: 'Observability',
    description:
      'مانیتورینگ، Prometheus، هشدار، داشبورد، لاگ، tracing و Events.',
    lessons: [
      {
        id: 'k8s-observability',
        slug: 'k8s-observability',
        title: 'معماری مانیتورینگ و چهار سیگنال طلایی',
        description:
          'لایه‌های مانیتورینگ، چهار سیگنال طلایی و جایگاه متریک، لاگ و trace.',
        readingTime: 9,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-prometheus',
        slug: 'k8s-prometheus',
        title: 'Prometheus: Scrape، PromQL، Exporter',
        description:
          'مدل scrape، زبان PromQL و exporterها در Prometheus.',
        readingTime: 10,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-kube-state-metrics',
        slug: 'k8s-kube-state-metrics',
        title: 'kube-state-metrics و node-exporter',
        description:
          'kube-state-metrics و node-exporter و تفاوت متریک وضعیت با متریک منابع.',
        readingTime: 8,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-prometheus-operator',
        slug: 'k8s-prometheus-operator',
        title: 'Prometheus Operator: ServiceMonitor و PodMonitor',
        description:
          'Prometheus Operator، ServiceMonitor و PodMonitor.',
        readingTime: 9,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-alertmanager',
        slug: 'k8s-alertmanager',
        title: 'Alertmanager و طراحی هشدار خوب',
        description:
          'Alertmanager و اصول طراحی هشدار خوب.',
        readingTime: 8,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-grafana',
        slug: 'k8s-grafana',
        title: 'Grafana و داشبوردها',
        description:
          'ساخت داشبورد با Grafana و نمایش متریک‌های کلاستر.',
        readingTime: 8,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-logging',
        slug: 'k8s-logging',
        title: 'لاگ‌گیری: معماری، Fluent Bit، Loki، EFK',
        description:
          'معماری لاگ‌گیری در کلاستر با Fluent Bit، Loki و EFK.',
        readingTime: 9,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-tracing',
        slug: 'k8s-tracing',
        title: 'Tracing و OpenTelemetry',
        description:
          'Tracing توزیع‌شده و نقش OpenTelemetry.',
        readingTime: 9,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
      {
        id: 'k8s-events-audit',
        slug: 'k8s-events-audit',
        title: 'Events و Audit در عیب‌یابی',
        description:
          'استفاده از Events و audit log به‌عنوان ابزار عیب‌یابی.',
        readingTime: 8,
        sectionId: 'k8s-observability',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-day2',
    title: 'عملیات کلاستر (Day-2)',
    description:
      'گواهی‌ها، پشتیبان‌گیری، ارتقا، نگهداری node، دسترس‌پذیری بالا و disaster recovery.',
    lessons: [
      {
        id: 'k8s-certificates',
        slug: 'k8s-certificates',
        title: 'گواهی‌های کلاستر و Rotation',
        description:
          'گواهی‌های کلاستر، چرخه عمر و rotation آن‌ها.',
        readingTime: 9,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-backup-restore',
        slug: 'k8s-backup-restore',
        title: 'Backup و Restore کلاستر (etcd و منابع، با Velero)',
        description:
          'پشتیبان‌گیری از etcd و منابع کلاستر با Velero و بازیابی مطمئن.',
        readingTime: 9,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-cluster-upgrade',
        slug: 'k8s-cluster-upgrade',
        title: 'Upgrade کلاستر و سیاست نسخه (Version Skew)',
        description:
          'ترتیب ارتقای control plane و nodeها، نسخه‌های پشتیبانی‌شده و کاهش ریسک قطعی.',
        readingTime: 9,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-node-maintenance',
        slug: 'k8s-node-maintenance',
        title: 'Node Maintenance: cordon، drain، uncordon',
        description:
          'cordon، drain و uncordon برای نگهداری node بدون قطعی سرویس.',
        readingTime: 8,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-node-add-remove',
        slug: 'k8s-node-add-remove',
        title: 'اضافه و حذف نود',
        description:
          'افزودن و حذف node و نکات join و leave.',
        readingTime: 8,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-control-plane-ha',
        slug: 'k8s-control-plane-ha',
        title: 'High Availability و طراحی Control Plane',
        description:
          'طراحی Control Plane با دسترس‌پذیری بالا و quorum etcd.',
        readingTime: 9,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-disaster-recovery',
        slug: 'k8s-disaster-recovery',
        title: 'Disaster Recovery و RTO/RPO',
        description:
          'طراحی disaster recovery و تعیین RTO و RPO.',
        readingTime: 8,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-multi-cluster',
        slug: 'k8s-multi-cluster',
        title: 'مدیریت چند کلاستر (مقدماتی)',
        description:
          'مقدمه‌ای بر مدیریت چند کلاستر و الگوهای رایج.',
        readingTime: 8,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
      {
        id: 'k8s-finops',
        slug: 'k8s-finops',
        title: 'مدیریت هزینه و FinOps (مقدماتی)',
        description:
          'مقدمه‌ای بر مدیریت هزینه و FinOps در Kubernetes.',
        readingTime: 8,
        sectionId: 'k8s-day2',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-troubleshooting',
    title: 'عیب‌یابی',
    description:
      'روش‌شناسی عیب‌یابی و بررسی وضعیت Pod، node، شبکه، storage، control plane و عملکرد.',
    lessons: [
      {
        id: 'k8s-troubleshoot-methodology',
        slug: 'k8s-troubleshoot-methodology',
        title: 'روش‌شناسی عیب‌یابی (از بالا به پایین)',
        description:
          'روش‌شناسی عیب‌یابی از بالا به پایین و جمع‌آوری شواهد.',
        readingTime: 8,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshooting',
        slug: 'k8s-troubleshooting',
        title: 'وضعیت‌های Pod: Pending، CrashLoopBackOff، ImagePullBackOff، OOMKilled، Evicted',
        description:
          'از نشانه تا راه‌حل برای وضعیت‌های رایج Pod.',
        readingTime: 10,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-node',
        slug: 'k8s-troubleshoot-node',
        title: 'عیب‌یابی نود: NotReady، فشار منابع، kubelet',
        description:
          'بررسی node در حالت NotReady، فشار منابع و مشکلات kubelet.',
        readingTime: 9,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-network-dns',
        slug: 'k8s-troubleshoot-network-dns',
        title: 'عیب‌یابی شبکه و DNS',
        description:
          'عیب‌یابی ارتباط شبکه و DNS در کلاستر.',
        readingTime: 9,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-service-ingress',
        slug: 'k8s-troubleshoot-service-ingress',
        title: 'عیب‌یابی Service و Ingress',
        description:
          'عیب‌یابی Service و Ingress و مسیر رسیدن ترافیک.',
        readingTime: 9,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-storage',
        slug: 'k8s-troubleshoot-storage',
        title: 'عیب‌یابی Storage (PVC در حالت Pending، Mount خطا)',
        description:
          'بررسی PVC در حالت Pending و خطاهای mount.',
        readingTime: 8,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-control-plane',
        slug: 'k8s-troubleshoot-control-plane',
        title: 'عیب‌یابی Control Plane و etcd',
        description:
          'عیب‌یابی اجزای Control Plane و etcd.',
        readingTime: 9,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-performance',
        slug: 'k8s-troubleshoot-performance',
        title: 'عیب‌یابی عملکرد (CPU Throttling، Latency)',
        description:
          'عیب‌یابی عملکرد مثل CPU throttling و latency.',
        readingTime: 9,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
      {
        id: 'k8s-troubleshoot-scenarios',
        slug: 'k8s-troubleshoot-scenarios',
        title: 'سناریوهای تمرینی (کلاستر خراب‌شده و پیدا کردن مشکل)',
        description:
          'سناریوهای تمرینی کلاستر خراب و پیدا کردن مشکل.',
        readingTime: 10,
        sectionId: 'k8s-troubleshooting',
        status: 'planned',
      },
    ],
  },
  {
    id: 'k8s-production',
    title: 'آمادگی Production',
    description:
      'چک‌لیست production readiness، معماری مرجع، الگوهای طراحی برنامه و پروژه پایانی.',
    lessons: [
      {
        id: 'k8s-production-readiness',
        slug: 'k8s-production-readiness',
        title: 'چک‌لیست Production Readiness برای یک برنامه',
        description:
          'چک‌لیست Production Readiness برای یک برنامه.',
        readingTime: 9,
        sectionId: 'k8s-production',
        status: 'planned',
      },
      {
        id: 'k8s-reference-architecture',
        slug: 'k8s-reference-architecture',
        title: 'معماری مرجع یک کلاستر production',
        description:
          'معماری مرجع یک کلاستر production.',
        readingTime: 9,
        sectionId: 'k8s-production',
        status: 'planned',
      },
      {
        id: 'k8s-app-patterns',
        slug: 'k8s-app-patterns',
        title: 'الگوهای طراحی برنامه برای Kubernetes (12-Factor، Sidecar، Ambassador)',
        description:
          'الگوهای طراحی برنامه برای Kubernetes: 12-Factor، Sidecar و Ambassador.',
        readingTime: 9,
        sectionId: 'k8s-production',
        status: 'planned',
      },
      {
        id: 'k8s-capstone',
        slug: 'k8s-capstone',
        title: 'پروژه پایانی: Deploy کامل برنامه چندسرویسه با GitOps، مانیتورینگ و Policy',
        description:
          'پروژه پایانی: استقرار کامل برنامه چندسرویسه با GitOps، مانیتورینگ و Policy.',
        readingTime: 12,
        sectionId: 'k8s-production',
        status: 'planned',
      },
    ],
  },
]

export const kubernetesCourse: Course = {
  id: 'kubernetes',
  slug: 'kubernetes',
  title: 'آموزش عملی Kubernetes',
  shortTitle: 'Kubernetes',
  description:
    'از Pod و Deployment تا شبکه، Cilium، ذخیره‌سازی، امنیت، توسعه، GitOps و عملیات؛ یک مسیر عملی برای اجرای برنامه روی Kubernetes.',
  longDescription:
    'یک مسیر فارسی و تعاملی برای یادگیری Kubernetes در شانزده فصل: مبانی و معماری، API و kubectl، اشیاء اصلی، انواع workload، زمان‌بندی، مدیریت منابع و autoscaling، شبکه و CNI، مقدمه‌ای بر Cilium، ذخیره‌سازی، امنیت، توسعه و گسترش Kubernetes، Helm و GitOps، observability، عملیات Day-2، عیب‌یابی و آمادگی production. تمرکز این دوره روی درک رفتار کلاستر و دستورهای واقعی kubectl است، نه حفظ کردن فهرست منابع.',
  level: 'از پایه تا عملیات',
  icon: 'kubernetes',
  sections: kubernetesSectionsInput.map((section) => ({
    ...section,
    lessons: section.lessons.map((lesson) => ({ ...lesson, courseId: 'kubernetes' })),
  })),
}
