/**
 * seed.mjs — EduSphere sample data seeder
 *
 * Usage (one-time):
 *   1. Fill in your service-account key path below (or set GOOGLE_APPLICATION_CREDENTIALS env var).
 *   2. node seed.mjs
 *
 * This script uses the Firebase Admin SDK so it bypasses Firestore Security Rules.
 * Run it locally only — do NOT deploy or commit the service-account key.
 *
 * Prerequisites:
 *   npm install firebase-admin
 */

import { initializeApp, cert as adminCert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

// ─── Config ──────────────────────────────────────────────────────────────────
// Option A: path to your downloaded service-account JSON
const SERVICE_ACCOUNT_PATH = './service-account.json';

// Option B: set env var GOOGLE_APPLICATION_CREDENTIALS to the path and
// remove the `credential` field from initializeApp below.
// ─────────────────────────────────────────────────────────────────────────────

let app;
try {
  const serviceAccount = JSON.parse(readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'));
  app = initializeApp({ credential: adminCert(serviceAccount) });
} catch {
  // Fall back to application default credentials
  app = initializeApp();
}

const db = getFirestore(app);

// ─── Seed data ───────────────────────────────────────────────────────────────
const INSTRUCTOR_ID   = 'REPLACE_WITH_REAL_INSTRUCTOR_UID';   // ← replace
const INSTRUCTOR_NAME = 'Alex Rivera';                          // ← replace

const courses = [
  {
    title: 'The Complete Web Development Bootcamp',
    description: 'Go from zero to full-stack developer. HTML, CSS, JavaScript, React, Node.js, and MongoDB — all in one comprehensive course.',
    category: 'Web Development',
    difficulty: 'Beginner',
    duration: '36 hours',
    imageUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    lessons: [
      { title: 'Welcome & Course Overview', duration: '5 min', content: 'Welcome to the Complete Web Development Bootcamp! In this lesson we cover what you will build, the tools you need, and how to get the most out of this course.\n\nBy the end of this course you will be able to build full-stack web applications from scratch.' },
      { title: 'How the Web Works', duration: '20 min', content: 'The web is built on three core technologies: HTML (structure), CSS (style), and JavaScript (behaviour).\n\nWhen you type a URL, your browser sends an HTTP request to a server, which responds with HTML. The browser parses it, downloads linked CSS and JS, and renders the page.\n\nKey concepts:\n• Client vs Server\n• HTTP request / response cycle\n• DNS resolution\n• DOM (Document Object Model)' },
      { title: 'HTML Fundamentals', duration: '45 min', content: 'HTML (HyperText Markup Language) provides the skeleton of every web page.\n\nImportant tags:\n• <h1>–<h6> — headings\n• <p> — paragraphs\n• <a href="…"> — links\n• <img src="…" alt="…"> — images\n• <ul>/<ol>/<li> — lists\n• <div> and <span> — generic containers\n• <form>, <input>, <button> — interactive elements\n\nAlways write semantic HTML: use <article>, <section>, <nav>, <header>, <footer> to give your markup meaning.' },
      { title: 'CSS Styling & Layout', duration: '60 min', content: 'CSS (Cascading Style Sheets) controls how HTML looks.\n\nCore concepts:\n• Selectors: element, class (.btn), id (#header)\n• Box model: margin, border, padding, content\n• Display: block, inline, flex, grid\n• Flexbox — one-dimensional layout\n• CSS Grid — two-dimensional layout\n• Media queries for responsive design\n\nExample:\n\n.card {\n  display: flex;\n  flex-direction: column;\n  gap: 1rem;\n  padding: 1.5rem;\n  border-radius: 0.5rem;\n  box-shadow: 0 2px 8px rgba(0,0,0,.1);\n}' },
      { title: 'JavaScript Essentials', duration: '90 min', content: 'JavaScript brings webpages to life with interactivity.\n\nCore syntax:\n• Variables: let, const (prefer const)\n• Data types: string, number, boolean, null, undefined, object, array\n• Functions: declarations, arrow functions\n• Events: addEventListener(\'click\', handler)\n• DOM manipulation: document.querySelector, innerHTML, classList\n• Fetch API for HTTP requests\n\nExample:\n\nconst btn = document.querySelector(\'#myBtn\');\nbtn.addEventListener(\'click\', () => {\n  alert(\'Hello, world!\');\n});' },
    ],
  },

  {
    title: 'Python for Data Science & Machine Learning',
    description: 'Master Python, NumPy, Pandas, Matplotlib, and Scikit-learn. Build real ML models from scratch.',
    category: 'Data Science',
    difficulty: 'Intermediate',
    duration: '28 hours',
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80',
    lessons: [
      { title: 'Python Refresher for Data Science', duration: '30 min', content: 'A quick tour of the Python features most useful in data science: list comprehensions, dictionaries, file I/O, and the standard library.\n\nKey tip: always use virtual environments.\n\npython -m venv .venv\nsource .venv/bin/activate  # Mac/Linux\n.venv\\Scripts\\activate     # Windows\npip install numpy pandas matplotlib scikit-learn' },
      { title: 'NumPy — Numerical Computing', duration: '45 min', content: 'NumPy underpins almost every data science library in Python.\n\nCore ideas:\n• ndarray — n-dimensional array\n• Vectorised operations (no slow Python loops)\n• Broadcasting\n• Indexing and slicing\n\nimport numpy as np\na = np.array([1, 2, 3])\nprint(a * 2)       # [2 4 6]\nprint(a.mean())    # 2.0\nprint(a.reshape(1, 3).T)  # column vector' },
      { title: 'Pandas — Data Wrangling', duration: '60 min', content: 'Pandas gives you powerful, labelled data structures.\n\nDataFrame operations:\n• pd.read_csv() / pd.read_excel()\n• df.head(), df.info(), df.describe()\n• Selecting: df[\'col\'] or df[[\'a\',\'b\']]\n• Filtering: df[df[\'age\'] > 30]\n• Grouping: df.groupby(\'city\').mean()\n• Handling missing values: df.dropna() / df.fillna()\n• Merging: pd.merge(left, right, on=\'key\')' },
      { title: 'Data Visualisation with Matplotlib & Seaborn', duration: '40 min', content: 'A chart communicates what numbers can\'t.\n\nMatplotlib basics:\nimport matplotlib.pyplot as plt\nplt.plot(x, y, label=\'trend\')\nplt.xlabel(\'Year\')\nplt.ylabel(\'Sales\')\nplt.legend()\nplt.tight_layout()\nplt.show()\n\nSeaborn for statistical plots:\nimport seaborn as sns\nsns.histplot(df[\'age\'], kde=True)\nsns.heatmap(df.corr(), annot=True, cmap=\'coolwarm\')' },
      { title: 'Your First Machine Learning Model', duration: '75 min', content: 'We train a classifier on the classic Iris dataset.\n\nStep-by-step:\n1. Load data: from sklearn.datasets import load_iris\n2. Split: train_test_split(X, y, test_size=0.2, random_state=42)\n3. Scale: StandardScaler().fit_transform(X_train)\n4. Train: LogisticRegression().fit(X_train_scaled, y_train)\n5. Evaluate: accuracy_score(y_test, model.predict(X_test_scaled))\n\nYou should achieve ~97% accuracy. Experiment with other classifiers: RandomForestClassifier, SVC, KNeighborsClassifier.' },
    ],
  },

  {
    title: 'React & Next.js — The Modern Frontend',
    description: 'Build fast, production-ready web apps with React 19 and Next.js App Router. Covers hooks, server components, and deployment.',
    category: 'Web Development',
    difficulty: 'Intermediate',
    duration: '22 hours',
    imageUrl: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=800&q=80',
    lessons: [
      { title: 'Why React? The Component Model', duration: '20 min', content: 'React lets you build UIs from small, reusable pieces called components.\n\nA component is just a JavaScript function that returns JSX:\n\nfunction Greeting({ name }) {\n  return <h1>Hello, {name}!</h1>;\n}\n\nReact handles the hard work of updating the DOM efficiently when your data changes. This is the "reactive" part of React.' },
      { title: 'Hooks — useState & useEffect', duration: '50 min', content: 'Hooks let functional components have state and side effects.\n\nuseState:\nconst [count, setCount] = useState(0);\n// setCount(count + 1) triggers a re-render\n\nuseEffect:\nuseEffect(() => {\n  document.title = `Count: ${count}`;\n}, [count]); // runs every time count changes\n\nReturn a cleanup function for subscriptions:\nuseEffect(() => {\n  const sub = subscribe(cb);\n  return () => sub.unsubscribe();\n}, []);' },
      { title: 'Next.js App Router Fundamentals', duration: '40 min', content: 'Next.js extends React with file-based routing, server components, and built-in optimisations.\n\nFolder structure:\napp/\n  layout.js        — shared shell\n  page.js          — route "/"\n  about/page.js    — route "/about"\n  blog/[slug]/page.js — dynamic route\n\nServer vs Client components:\n• By default, all components in app/ are Server Components (faster, no JS bundle).\n• Add "use client"; at the top for interactive/stateful components.' },
      { title: 'Data Fetching & Server Actions', duration: '45 min', content: 'In the App Router, you fetch data directly in Server Components:\n\nasync function PostList() {\n  const posts = await db.getPosts(); // runs on the server\n  return <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul>;\n}\n\nFor mutations, use Server Actions:\n\'use server\';\nexport async function createPost(formData) {\n  const title = formData.get(\'title\');\n  await db.insert({ title });\n  revalidatePath(\'/posts\');\n}' },
      { title: 'Deploying to Vercel', duration: '20 min', content: 'Vercel (the company behind Next.js) provides zero-config deployments.\n\n1. Push your repo to GitHub.\n2. Visit vercel.com → "Import Project".\n3. Select the repo; Vercel detects Next.js automatically.\n4. Add environment variables in the Vercel dashboard.\n5. Click Deploy.\n\nEvery git push to main triggers a new production deployment. Pull-request branches get preview URLs automatically.' },
    ],
  },

  {
    title: 'UI/UX Design Fundamentals',
    description: 'Learn the principles of great design: typography, colour theory, layout, accessibility, and prototyping in Figma.',
    category: 'Design',
    difficulty: 'Beginner',
    duration: '14 hours',
    imageUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=800&q=80',
    lessons: [
      { title: 'Design Thinking & the UX Process', duration: '25 min', content: 'Design Thinking is a human-centred problem-solving process:\n\n1. Empathise — research real users\n2. Define — articulate the core problem\n3. Ideate — brainstorm solutions\n4. Prototype — build a quick, testable version\n5. Test — get feedback, iterate\n\nThe UX process ensures you solve the right problem before you worry about aesthetics.' },
      { title: 'Colour Theory for Digital Interfaces', duration: '35 min', content: 'Colour communicates before words do.\n\nKey concepts:\n• Hue — the base colour (red, blue, green…)\n• Saturation — intensity; desaturate for calm, muted UIs\n• Lightness — how light or dark\n• 60-30-10 rule: 60% neutral, 30% secondary, 10% accent\n• Ensure 4.5:1 contrast ratio for text (WCAG AA)\n\nTools: Coolors, Adobe Color, Paletton, Tailwind\'s colour palette.' },
      { title: 'Typography That Works', duration: '30 min', content: 'Typography carries about 90% of the information on a web page.\n\nRules of thumb:\n• Limit to 2 typefaces: one display (personality), one body (legibility)\n• Body text: 16–18 px, 1.5–1.7 line-height, 60–80 chars per line\n• Type scale: use a ratio (1.25 Major Third or 1.333 Perfect Fourth)\n• Never set body text in all-caps at length\n\nFree font pairing starter: Inter (body) + Fraunces (display).' },
      { title: 'Layout, Whitespace & Visual Hierarchy', duration: '40 min', content: 'Layout guides the eye from the most important element to the least.\n\nPrinciples:\n• Whitespace is not wasted space — it creates breathing room and focus\n• Alignment creates order (pick a grid and stick to it)\n• Proximity groups related elements\n• Contrast signals importance (size, weight, colour)\n\nCSS Grid and Flexbox are the layout workhorses of the modern web. Lean on them before reaching for absolute positioning.' },
      { title: 'Prototyping in Figma', duration: '50 min', content: 'Figma is the industry-standard collaborative design tool.\n\nCore workflow:\n1. Create a Frame (represents a screen size)\n2. Add shapes, text, images\n3. Group elements → componentise repeating parts\n4. Use Auto Layout for responsive stacks and rows\n5. Wire frames together with Prototype links\n6. Share a "view" link with stakeholders for feedback\n\nTip: design at 1× pixel units (375 px wide for mobile, 1440 px for desktop). Figma\'s developer handoff gives engineers exact values.' },
    ],
  },

  {
    title: 'AI & Large Language Models — Practical Guide',
    description: 'Understand how LLMs work, prompt engineering, the OpenAI & Anthropic APIs, embeddings, RAG, and building AI-powered apps.',
    category: 'AI/ML',
    difficulty: 'Intermediate',
    duration: '18 hours',
    imageUrl: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80',
    lessons: [
      { title: 'How Large Language Models Work', duration: '35 min', content: 'LLMs are neural networks trained on enormous text corpora using the Transformer architecture.\n\nKey ideas:\n• Tokenisation — text is split into sub-word tokens\n• Embeddings — tokens become dense vectors in high-dimensional space\n• Attention — the model learns which tokens to focus on\n• Next-token prediction — the training objective\n• Temperature — controls randomness of outputs\n\nModels like GPT-4 and Claude have billions of parameters and exhibit emergent capabilities not directly trained for.' },
      { title: 'Prompt Engineering Fundamentals', duration: '45 min', content: 'How you ask is as important as what you ask.\n\nTechniques:\n• Be specific — include context, constraints, output format\n• Few-shot prompting — show examples of the desired output\n• Chain of thought — ask the model to "think step by step"\n• Role prompting — "You are a senior software engineer…"\n• Temperature tuning — 0 for deterministic, 0.7–1 for creative\n\nAnti-patterns:\n• Vague instructions → vague outputs\n• Forgetting to specify format → hard-to-parse responses\n• Asking multiple things in one sentence' },
      { title: 'Calling the Anthropic & OpenAI APIs', duration: '40 min', content: 'Both APIs follow a similar messages pattern.\n\nAnthropic (Claude):\nfetch(\'https://api.anthropic.com/v1/messages\', {\n  method: \'POST\',\n  headers: { \'x-api-key\': KEY, \'anthropic-version\': \'2023-06-01\', \'content-type\': \'application/json\' },\n  body: JSON.stringify({\n    model: \'claude-opus-5\',\n    max_tokens: 1024,\n    messages: [{ role: \'user\', content: \'Hello!\' }],\n  }),\n});\n\nSecurity: keep API keys server-side only (environment variables, not client code).' },
      { title: 'Embeddings & Semantic Search', duration: '50 min', content: 'Embeddings convert text into vectors so you can measure semantic similarity.\n\nUse cases:\n• Search — find semantically related documents, not just keyword matches\n• Clustering — group similar content automatically\n• Classification — without labelled training data\n\nWorkflow:\n1. Chunk your documents into paragraphs\n2. Call embeddings API for each chunk → store vectors\n3. At query time: embed the query, find nearest vectors (cosine similarity)\n4. Return the matched chunks as context\n\nPopular vector DBs: Pinecone, Weaviate, Chroma, pgvector.' },
      { title: 'Building a RAG Application', duration: '60 min', content: 'RAG (Retrieval-Augmented Generation) grounds an LLM in your own data.\n\nArchitecture:\n1. Ingest — chunk docs, embed, store in vector DB\n2. Retrieve — embed user query, top-k similarity search\n3. Augment — inject retrieved chunks into the prompt as context\n4. Generate — LLM answers using only the provided context\n\nExample system prompt:\n"Answer using ONLY the context below. If the answer is not in the context, say \'I don\'t know\'.\n\nContext:\n{retrieved_chunks}\n\nQuestion: {user_question}"' },
    ],
  },

  {
    title: 'Cloud Computing with AWS — Zero to Certified',
    description: 'Master AWS core services: EC2, S3, Lambda, RDS, IAM, and VPC. Prep for the AWS Solutions Architect Associate exam.',
    category: 'Cloud Computing',
    difficulty: 'Beginner',
    duration: '30 hours',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
    lessons: [
      { title: 'What is Cloud Computing?', duration: '20 min', content: 'Cloud computing delivers compute, storage, networking, and more over the internet — on demand, pay-as-you-go.\n\nService models:\n• IaaS (Infrastructure as a Service) — EC2, raw VMs\n• PaaS (Platform as a Service) — Elastic Beanstalk, managed runtimes\n• SaaS (Software as a Service) — Gmail, Salesforce\n\nDeployment models:\n• Public cloud (AWS, Azure, GCP)\n• Private cloud (on-premises)\n• Hybrid\n\nAWS holds ~32% of the global cloud market and offers 200+ services.' },
      { title: 'IAM — Identity and Access Management', duration: '40 min', content: 'IAM controls who can do what on your AWS account.\n\nConcepts:\n• Root account — created at signup; never use for daily work\n• Users — individual people or applications\n• Groups — collections of users\n• Roles — temporary permissions for services or external identities\n• Policies — JSON documents that grant permissions\n\nBest practices:\n• Least privilege principle\n• Enable MFA on root and admin accounts\n• Use IAM roles for EC2 instances — never hardcode access keys\n• Rotate credentials regularly' },
      { title: 'EC2 — Virtual Machines in the Cloud', duration: '55 min', content: 'EC2 (Elastic Compute Cloud) provides resizable virtual servers.\n\nKey concepts:\n• Instance types: t3.micro (1 vCPU, 1 GB RAM) → m6i.32xlarge\n• AMI (Amazon Machine Image) — the OS template\n• Security groups — stateful firewall rules\n• Key pairs — SSH access\n• Elastic IP — static public IP\n• Auto Scaling groups — scale in/out automatically\n• Load balancers — distribute traffic\n\nFree tier: t2.micro or t3.micro for 750 hrs/month first 12 months.' },
      { title: 'S3 — Object Storage', duration: '35 min', content: 'S3 (Simple Storage Service) provides virtually unlimited, highly-durable object storage.\n\nKey facts:\n• Objects (files) live inside Buckets\n• 99.999999999% (11 nines) durability\n• Storage classes: S3 Standard, Intelligent-Tiering, Glacier (archive)\n• Versioning — keep old versions of objects\n• Bucket policies / ACLs — access control\n• Static website hosting — serve HTML/CSS/JS directly\n• Pre-signed URLs — temporary access for unauthenticated users\n\nPricing: ~$0.023/GB-month for Standard.' },
      { title: 'Lambda — Serverless Functions', duration: '45 min', content: 'Lambda lets you run code without provisioning servers. You pay only for the milliseconds your code runs.\n\nHello World:\nexports.handler = async (event) => {\n  return {\n    statusCode: 200,\n    body: JSON.stringify({ message: \'Hello from Lambda!\' }),\n  };\n};\n\nTriggers:\n• API Gateway — HTTP requests\n• S3 events — process uploaded files\n• DynamoDB streams\n• EventBridge schedules (cron)\n\nFree tier: 1 million requests / month + 400,000 GB-seconds compute.' },
    ],
  },

  {
    title: 'Ethical Hacking & Cybersecurity Fundamentals',
    description: 'Learn how attackers think and how defenders respond. Covers networking, OWASP Top 10, Kali Linux, and penetration testing basics.',
    category: 'Cyber Security',
    difficulty: 'Beginner',
    duration: '20 hours',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
    lessons: [
      { title: 'The Ethical Hacker Mindset', duration: '20 min', content: 'Ethical hacking (penetration testing) is the authorised practice of attacking systems to find vulnerabilities before malicious actors do.\n\nPhases of a penetration test:\n1. Reconnaissance — gather information (passive & active)\n2. Scanning & Enumeration — find live hosts, open ports, services\n3. Exploitation — gain access\n4. Post-exploitation — escalate privileges, pivot\n5. Reporting — document findings with severity ratings & remediation steps\n\nAlways get written authorisation before testing any system you do not own.' },
      { title: 'Networking Essentials for Security', duration: '45 min', content: 'You cannot attack or defend what you don\'t understand.\n\nMust-know concepts:\n• OSI model (Layer 1–7) and where attacks happen\n• TCP/IP handshake and why SYN floods work\n• Common ports: 22 SSH, 80 HTTP, 443 HTTPS, 3306 MySQL\n• DNS — how name resolution can be abused (DNS spoofing)\n• DHCP — rogue server attacks\n• ARP — ARP poisoning / MITM\n• Firewalls, IDS/IPS, DMZ\n\nTools: Wireshark, nmap, netcat.' },
      { title: 'OWASP Top 10 Web Vulnerabilities', duration: '60 min', content: 'The OWASP Top 10 is the authoritative list of critical web application security risks.\n\n1. Broken Access Control\n2. Cryptographic Failures\n3. Injection (SQL, command, LDAP)\n4. Insecure Design\n5. Security Misconfiguration\n6. Vulnerable & Outdated Components\n7. Identification & Authentication Failures\n8. Software & Data Integrity Failures\n9. Security Logging & Monitoring Failures\n10. Server-Side Request Forgery (SSRF)\n\nExercise: practice SQL injection safely on DVWA (Damn Vulnerable Web Application) running locally in Docker.' },
      { title: 'Reconnaissance Techniques', duration: '40 min', content: 'Recon is the first step — knowing your target is half the battle.\n\nPassive recon (no direct contact with target):\n• WHOIS lookup\n• Google dorking: site:example.com filetype:pdf\n• Shodan — search engine for internet-connected devices\n• theHarvester — collect emails, subdomains, IPs\n• Certificate transparency logs (crt.sh)\n\nActive recon (leaves traces):\n• nmap -sV -O target — service and OS detection\n• Subdomain brute-force: subfinder, amass\n• Directory brute-force: gobuster, ffuf' },
      { title: 'Writing a Penetration Test Report', duration: '30 min', content: 'A report is the deliverable — it must be clear to both technical and executive audiences.\n\nStructure:\n1. Executive Summary — risk level, business impact, top recommendations\n2. Scope & Methodology — what was tested, how, when\n3. Findings — per vulnerability:\n   • Title\n   • CVSS score (severity)\n   • Description\n   • Steps to reproduce\n   • Evidence (screenshots)\n   • Recommended remediation\n4. Conclusion & Remediation roadmap\n\nSeverity scale: Critical / High / Medium / Low / Informational.' },
    ],
  },

  {
    title: 'Advanced TypeScript & Software Architecture',
    description: 'Take your TypeScript skills to the next level: generics, decorators, design patterns, SOLID principles, and domain-driven design.',
    category: 'Programming',
    difficulty: 'Advanced',
    duration: '24 hours',
    imageUrl: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&q=80',
    lessons: [
      { title: 'TypeScript Generics Deep Dive', duration: '55 min', content: 'Generics let you write reusable, type-safe code.\n\nBasic generic function:\nfunction identity<T>(arg: T): T { return arg; }\n\nConstrained generics:\nfunction getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\n\nGeneric interfaces:\ninterface Repository<T> {\n  findById(id: string): Promise<T | null>;\n  save(entity: T): Promise<void>;\n  delete(id: string): Promise<void>;\n}\n\nConditional types:\ntype NonNullable<T> = T extends null | undefined ? never : T;' },
      { title: 'SOLID Principles in TypeScript', duration: '60 min', content: 'SOLID is an acronym for five object-oriented design principles.\n\nS — Single Responsibility\nA class should have only one reason to change.\n\nO — Open/Closed\nOpen for extension, closed for modification. (Use interfaces + new classes, not if/else chains.)\n\nL — Liskov Substitution\nSubtypes must be substitutable for their base types without breaking correctness.\n\nI — Interface Segregation\nNo client should depend on methods it does not use. Prefer many small interfaces.\n\nD — Dependency Inversion\nDepend on abstractions, not concretions. Inject dependencies.' },
      { title: 'Design Patterns — Gang of Four', duration: '70 min', content: 'Design patterns are repeatable solutions to common software problems.\n\nCreational:\n• Singleton — ensure a class has exactly one instance\n• Factory Method — delegate object creation to subclasses\n• Builder — construct complex objects step by step\n\nStructural:\n• Adapter — convert one interface to another\n• Decorator — add behaviour without subclassing\n• Facade — simplify a complex subsystem\n\nBehavioural:\n• Observer — publish/subscribe event system\n• Strategy — swap algorithms at runtime\n• Command — encapsulate requests as objects' },
      { title: 'Clean Architecture & Layered Design', duration: '65 min', content: 'Clean Architecture (Uncle Bob) organises code into concentric layers:\n\nInnermost (no dependencies outward):\n• Entities — core business objects & rules\n\nUse Cases / Application Layer:\n• Orchestrate entities; implement business workflows\n\nInterface Adapters:\n• Controllers, presenters, gateways — translate between use-cases and delivery\n\nFrameworks & Drivers (outermost):\n• Express, React, Postgres — implementation details\n\nThe Dependency Rule: source code dependencies must always point inward.' },
      { title: 'Domain-Driven Design (DDD) Essentials', duration: '80 min', content: 'DDD aligns software models with the business domain.\n\nBuilding blocks:\n• Entity — has identity (User with userId)\n• Value Object — defined by its attributes, immutable (Money with amount + currency)\n• Aggregate — cluster of entities with one Aggregate Root\n• Repository — abstraction for persistence\n• Domain Service — stateless logic that doesn\'t belong to one entity\n• Domain Event — something significant that happened (OrderPlaced)\n\nStrategic DDD:\n• Bounded Context — explicit boundary for a domain model\n• Context Map — relationships between bounded contexts\n• Ubiquitous Language — shared vocabulary between devs & domain experts' },
    ],
  },
];

// ─── Seeder ──────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱 EduSphere seeder starting…\n');

  for (const courseData of courses) {
    const { lessons, ...courseFields } = courseData;

    // Create course doc
    const courseRef = await db.collection('courses').add({
      ...courseFields,
      instructorId: INSTRUCTOR_ID,
      instructorName: INSTRUCTOR_NAME,
      lessonCount: lessons.length,
      enrollmentCount: 0,
      createdAt: FieldValue.serverTimestamp(),
    });

    console.log(`✅ Created course: "${courseFields.title}" (${courseRef.id})`);

    // Add lessons
    for (let i = 0; i < lessons.length; i++) {
      await db.collection('lessons').add({
        ...lessons[i],
        courseId: courseRef.id,
        lessonOrder: i + 1,
        createdAt: FieldValue.serverTimestamp(),
      });
    }
    console.log(`   └─ ${lessons.length} lessons added\n`);
  }

  console.log('🎉 Seeding complete!');
  process.exit(0);
}

seed().catch((err) => { console.error('Seeder error:', err); process.exit(1); });
