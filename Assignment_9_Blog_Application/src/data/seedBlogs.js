export const MAX_WORD_LIMIT = 1000;

export const CATEGORIES = [
  'All',
  'React & Frontend',
  'Architecture',
  'AI & Systems',
  'Cloud & DevOps',
  'UI/UX Design'
];

export const COVER_IMAGE_PRESETS = [
  {
    label: 'Code Architecture',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80'
  },
  {
    label: 'Neural Network Mesh',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80'
  },
  {
    label: 'Dark Studio Setup',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80'
  },
  {
    label: 'Server Rack Infrastructure',
    url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80'
  },
  {
    label: 'Orbital Cloud Network',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80'
  }
];

export const GALLERY_IMAGE_PRESETS = [
  {
    label: 'IDE Telemetry Split',
    url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
    caption: 'Live performance telemetry view inside the engineering workspace.'
  },
  {
    label: 'System Metrics Graph',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    caption: 'Real-time throughput and p99 latency histograms across edge clusters.'
  },
  {
    label: 'Matrix Stream',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80',
    caption: 'Quantized vector representation inside high-dimensional memory.'
  }
];

export const VIDEO_PRESETS = [
  {
    label: 'HTML5 MP4 — Cloud Blaze Stream',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    caption: 'Walkthrough: Live remote module hot-swapping without full-page reloads.'
  },
  {
    label: 'HTML5 MP4 — Edge Network Stream',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    caption: 'Visualization: Traversing upper sparse layers down to dense semantic clusters.'
  },
  {
    label: 'YouTube Embed — React in 100s',
    url: 'https://www.youtube.com/embed/Tn6-PIqc4UM',
    caption: 'Reference Video: React Component & State Architecture Overview.'
  }
];

export const AUTHOR_PRESETS = [
  {
    name: 'Aniruddha Kar',
    role: 'Lead Frontend Architect',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
  },
  {
    name: 'Dr. Meera Krishnan',
    role: 'Principal Systems Researcher',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80'
  },
  {
    name: 'Rohan Vikram',
    role: 'Staff Design Technologist',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80'
  }
];

/**
 * Counts words accurately by trimming and splitting on whitespace.
 */
export function countWords(text = '') {
  if (!text || typeof text !== 'string') return 0;
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Estimates reading time in minutes (assuming 200 words per minute).
 */
export function estimateReadingTime(wordCount = 0) {
  return Math.max(1, Math.ceil(wordCount / 200));
}

/**
 * Normalizes YouTube watch/short URLs into embeddable URLs and detects video type.
 */
export function parseVideoSource(rawUrl = '') {
  if (!rawUrl || !rawUrl.trim()) return { type: 'none', src: '' };
  const url = rawUrl.trim();

  // Check YouTube standard watch URL: https://www.youtube.com/watch?v=VIDEO_ID
  const ytWatchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatchMatch && ytWatchMatch[1]) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytWatchMatch[1]}`
    };
  }

  // Already an embed URL (YouTube or Vimeo)
  if (url.includes('youtube.com/embed/') || url.includes('player.vimeo.com/video/')) {
    return {
      type: 'iframe',
      src: url
    };
  }

  // Vimeo direct URL: https://vimeo.com/12345678
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
    };
  }

  // Otherwise treat as direct HTML5 video (.mp4, .webm, .ogg, etc.)
  return {
    type: 'video',
    src: url
  };
}

export const INITIAL_BLOGS = [
  {
    id: 'blog-101',
    title: 'Architecting Resilient Micro-Frontends with React 19 and Module Federation',
    excerpt:
      'How distributed engineering teams decouple deployment pipelines while preserving sub-second time-to-interactive and shared design tokens across enterprise web applications.',
    category: 'React & Frontend',
    author: {
      name: 'Aniruddha Kar',
      role: 'Lead Frontend Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
    },
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80',
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
        caption: 'Distributed runtime shell orchestrating remote bundles across edge nodes.'
      },
      {
        url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80',
        caption: 'Telemetry inspector measuring hydration boundaries and bundle split chunks.'
      }
    ],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    videoCaption: 'Walkthrough: Live remote module hot-swapping without full-page reloads.',
    tags: ['React 19', 'Micro-Frontends', 'Architecture', 'Performance'],
    content: `## Why Monolithic SPAs Hit a Scaling Wall

Modern web applications rarely stay small. What begins as a crisp single-page React repository inevitably grows into a sprawling monolith maintained by six product squads, each competing for merge queue bandwidth and release windows. When a single CSS regression in the billing module blocks a critical hotfix in the checkout flow, engineering velocity grinds to a halt.

Micro-frontends solve this organizational bottleneck by partitioning the browser runtime into independently deployable vertical slices. Instead of shipping a single multi-megabyte JavaScript bundle, an application shell dynamically composes remote features at runtime.

## Core Pillars of Runtime Composition

To prevent micro-frontends from turning into a fragmented Franken-app, teams must establish strict architectural guardrails:

- **Shared Singleton Dependencies**: Core libraries like \`react\` and \`react-dom\` must be negotiated as singletons in the Module Federation container so hooks and context providers never duplicate in memory.
- **Zero-Leakage Styling Tokens**: Design systems should expose CSS custom properties (\`--surface-card\`, \`--accent-primary\`) at the \`:root\` scope while individual remotes encapsulate layout rules.
- **Contract-Driven Cross-App Events**: Remotes should never import internal state stores from sibling remotes. Instead, use lightweight custom browser events or URL search parameters as the single source of truth.

## Leveraging React 19 Suspense Boundaries

React 19 makes asynchronous remote loading dramatically smoother. By wrapping each federated route inside a dedicated \`<ErrorBoundary>\` paired with \`<Suspense>\`, a network failure in a secondary analytics widget degrades gracefully into a localized fallback card rather than crashing the entire viewport.

\`\`\`jsx
const RemoteAnalyticsPanel = React.lazy(() => import('analyticsApp/DashboardPanel'));

export function WorkspaceShell() {
  return (
    <ErrorBoundary fallback={<RemoteOfflineCard module="Analytics" />}>
      <Suspense fallback={<PanelSkeleton />}>
        <RemoteAnalyticsPanel />
      </Suspense>
    </ErrorBoundary>
  );
}
\`\`\`

## Measuring Real-World Impact

After migrating our core commerce dashboard to federated vertical slices, build times dropped by 68% and independent squad deployments increased from twice a week to fourteen times per day—all while keeping First Contentful Paint under 780 milliseconds.`,
    wordCount: 334,
    readingTime: 2,
    featured: true,
    createdAt: '2025-02-18T09:30:00.000Z',
    updatedAt: '2025-02-18T09:30:00.000Z'
  },
  {
    id: 'blog-102',
    title: 'Inside Low-Latency Vector Search: HNSW Graphs and Quantization at Scale',
    excerpt:
      'A deep dive into how Hierarchical Navigable Small World graphs and product quantization power millisecond semantic retrieval across hundreds of millions of embeddings.',
    category: 'AI & Systems',
    author: {
      name: 'Dr. Meera Krishnan',
      role: 'Principal Systems Researcher',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80'
    },
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80',
        caption: 'Multi-layered skip-list graph traversal narrowing candidate neighbors.'
      },
      {
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80',
        caption: 'Memory footprint comparison between FP32, FP16, and Scalar INT8 vectors.'
      }
    ],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    videoCaption: 'Visualization: Traversing upper sparse layers down to dense semantic clusters.',
    tags: ['Vector Search', 'AI Infrastructure', 'Algorithms', 'HNSW'],
    content: `## The Brute-Force Bottleneck in Semantic Retrieval

Every Retrieval-Augmented Generation (RAG) pipeline relies on converting unstructured text, images, or audio into high-dimensional dense vectors—typically 768 to 1536 floating-point numbers per document chunk. Computing exact cosine similarity against ten million vectors requires billions of floating-point operations per query, making brute-force scans far too slow for interactive applications.

## How HNSW Graphs Achieve Logarithmic Scaling

Hierarchical Navigable Small World (HNSW) indexes solve this by organizing vectors into a multi-layer proximity graph inspired by probabilistic skip lists:

- **Top Layer (Highway Network)**: Contains only a tiny fraction of nodes connected by long-range edges, allowing the search cursor to leap across the embedding space in a few hops.
- **Intermediate Layers**: Progressively denser neighborhoods that refine the search trajectory toward the query vector.
- **Base Layer (Layer 0)**: Contains every vector in the dataset, where a greedy beam search (\`efSearch\`) collects the final top-K nearest neighbors.

> By tuning \`M\` (maximum bidirectional links per node) and \`efConstruction\`, engineers can trade index build memory for 99%+ recall at sub-5ms p99 latencies.

## Slashing RAM Costs with Scalar and Product Quantization

Because HNSW traversal performs random memory jumps, the active graph must reside in RAM. Storing 50 million 1536-dimensional \`float32\` vectors consumes roughly 300 GB of raw memory before graph overhead. Applying **Scalar Quantization (SQ8)** compresses each 32-bit float into an 8-bit integer, cutting memory consumption by 75% with negligible recall degradation when paired with an oversampled rescoring pass.`,
    wordCount: 258,
    readingTime: 2,
    featured: false,
    createdAt: '2025-02-15T14:15:00.000Z',
    updatedAt: '2025-02-15T14:15:00.000Z'
  },
  {
    id: 'blog-103',
    title: 'Designing Dark-Mode Interfaces That Reduce Visual Fatigue for Engineers',
    excerpt:
      'Moving beyond pure #000000 backgrounds: how luminance layering, semantic contrast ratios, and monospace rhythm elevate developer tool ergonomics.',
    category: 'UI/UX Design',
    author: {
      name: 'Rohan Vikram',
      role: 'Staff Design Technologist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80'
    },
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80',
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80',
        caption: 'Elevation hierarchy achieved through subtle surface lightness increments.'
      }
    ],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    videoCaption: 'Studio Breakdown: Calibrating OKLCH color tokens for dark-mode dashboards.',
    tags: ['Dark Mode', 'UI/UX', 'Design Systems', 'Accessibility'],
    content: `## The Myth of Pure Black Backgrounds

When creating dark-mode interfaces for IDEs, monitoring dashboards, or editorial platforms, a common mistake is setting the base canvas to pure black (\`#000000\`) with stark white text (\`#FFFFFF\`). On modern OLED and high-nit IPS displays, this 21:1 contrast ratio triggers **halation**—an optical bloom where bright characters appear to bleed into the dark background, causing rapid eye strain during long coding sessions.

## Atmospheric Depth Through Surface Elevation

In light mode, interfaces communicate depth using drop shadows. In dark mode, shadows disappear into the dark canvas. Instead, high-craft dark interfaces communicate elevation through **progressive surface luminance** paired with 1px translucent borders:

- **Base Canvas (Level 0)**: Deep obsidian slate (\`#07090E\`) for the primary page backdrop.
- **Elevated Card (Level 1)**: Rich charcoal (\`#0F1420\`) with \`rgba(255, 255, 255, 0.08)\` border hairlines.
- **Interactive Modal / Popover (Level 2)**: Lighter midnight surface (\`#161D2F\`) with subtle backdrop blur (\`backdrop-filter: blur(16px)\`).

## Typography Pairing for Technical Reading

Long-form technical articles demand distinct typographic roles. Pairing a geometric grotesque sans-serif (\`Plus Jakarta Sans\`) for UI chrome with a high-x-height editorial serif (\`Newsreader\`) for prose and a ligature-friendly monospace (\`JetBrains Mono\`) for code snippets creates effortless visual scanning.`,
    wordCount: 211,
    readingTime: 1,
    featured: false,
    createdAt: '2025-02-11T18:45:00.000Z',
    updatedAt: '2025-02-11T18:45:00.000Z'
  },
  {
    id: 'blog-104',
    title: 'Mastering Axios Interceptors, Optimistic Updates, and RESTful CRUD State',
    excerpt:
      'Practical patterns for building rock-solid React data layers using Axios instances, request cancellation, automatic retry backoff, and JSON Server mocks.',
    category: 'Architecture',
    author: {
      name: 'Aniruddha Kar',
      role: 'Lead Frontend Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
    },
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80',
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        caption: 'Real-time REST API latency telemetry across GET, POST, PUT, and DELETE calls.'
      }
    ],
    videoUrl: 'https://www.youtube.com/embed/Tn6-PIqc4UM',
    videoCaption: 'Reference Video: React Component & State Architecture Overview.',
    tags: ['Axios', 'REST API', 'CRUD', 'JSON Server'],
    content: `## Why Centralized Axios Instances Matter

Scattering raw \`fetch()\` calls with hardcoded URLs across dozens of React components is a recipe for maintenance headaches. By encapsulating all HTTP communication inside a dedicated Axios service module (\`src/api/blogApi.js\`), your application gains a single choke point for base URLs, timeout policies, headers, and telemetry logging.

## The Four Operations of RESTful CRUD

When paired with **JSON Server**, a clean REST API maps every user interaction to a semantic HTTP verb:

- **CREATE (\`POST /blogs\`)**: Dispatches a serialized JSON payload containing the new post, validating the 1,000-word limit before transmission and returning HTTP \`201 Created\`.
- **READ (\`GET /blogs\` & \`GET /blogs/:id\`)**: Retrieves the collection or a single resource, supporting query parameters and loading indicators.
- **UPDATE (\`PUT /blogs/:id\`)**: Replaces the existing blog resource with updated title, prose, gallery images, and video embeds.
- **DELETE (\`DELETE /blogs/:id\`)**: Permanently removes the post from \`db.json\` after user confirmation.

## Graceful Error Recovery

Network requests fail in the real world—servers restart, Wi-Fi drops, and ports conflict. A resilient React client never leaves the user staring at a blank white screen. Always surface explicit loading spinners during in-flight promises, provide actionable **Retry Connection** controls when an Axios request rejects, and display helpful empty-state guidance when a collection or search filter returns zero records.`,
    wordCount: 230,
    readingTime: 2,
    featured: false,
    createdAt: '2025-02-07T11:20:00.000Z',
    updatedAt: '2025-02-07T11:20:00.000Z'
  },
  {
    id: 'blog-105',
    title: 'Zero-Downtime Kubernetes Deployments with eBPF Service Meshes',
    excerpt:
      'Eliminating sidecar proxy overhead in cloud-native clusters by shifting L4/L7 traffic observability and mutual TLS directly into the Linux kernel.',
    category: 'Cloud & DevOps',
    author: {
      name: 'Sanya Malhotra',
      role: 'Cloud Infrastructure Lead',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=240&q=80'
    },
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80',
        caption: 'Kernel-level socket routing bypassing redundant TCP/IP stack traversals.'
      }
    ],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    videoCaption: 'Demo: Canary traffic shifting with automated Prometheus rollback gates.',
    tags: ['Kubernetes', 'eBPF', 'DevOps', 'Cloud Native'],
    content: `## Rethinking the Sidecar Proxy Tax

For years, adopting a Kubernetes service mesh meant injecting an Envoy sidecar container into every single application pod. While sidecars unlocked mutual TLS, retries, and golden-signal metrics without code changes, they also multiplied memory usage and added milliseconds of serialization latency as packets traversed the pod network stack multiple times.

## Enter eBPF: Kernel-Native Networking

Extended Berkeley Packet Filter (eBPF) allows platform engineers to run sandboxed programs directly inside the Linux kernel whenever socket events occur:

- **Socket-Level Short-Circuiting**: Local pod-to-pod communication bypasses the TCP/IP network stack entirely.
- **Per-Node Shared Encryption**: Identity-aware security policies execute without duplicating proxy memory per replica.
- **Deep DNS & HTTP Visibility**: Capture latency histograms and status codes with less than 1% CPU overhead.

Combining eBPF networking with progressive canary rollouts ensures that new container revisions absorb production traffic incrementally, automatically rolling back if error budgets dip below threshold.`,
    wordCount: 161,
    readingTime: 1,
    featured: false,
    createdAt: '2025-02-02T16:05:00.000Z',
    updatedAt: '2025-02-02T16:05:00.000Z'
  }
];
