
export const caseStudySections = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'solution', label: 'Solution' },
  { id: 'features', label: 'Key Features' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'gallery', label: 'Screenshots' },
  { id: 'technology', label: 'Technology Stack' },
  { id: 'timeline', label: 'Development Timeline' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'learning', label: 'Learning Outcomes' },
]

export const caseStudies = {
  'inventory-warehouse-management': {
    type: 'B2B SaaS',
    role: 'Full-stack development intern',
    context: 'Internship project',
    architectureStatus: 'Proposed architecture',

    tagline:
      'Simplifying inventory and warehouse operations through a centralized multi-tenant platform.',

    overview:
      'An inventory and warehouse management system designed for distributors, wholesalers, retailers and manufacturers. The project explores how multiple businesses can manage their operations within a shared SaaS platform while maintaining separate company data.',

    problem:
      'Businesses need a reliable way to manage products, warehouse locations, stock movements and orders. Disconnected records can make it difficult to maintain accurate inventory information across multiple branches.',

    solution:
      'Design a centralized application with tenant-specific workspaces, structured inventory records, role-based permissions and a super administrator panel for platform management.',

    features: [
      {
        title: 'Multi-tenant workspaces',
        description:
          'Separate company environments and business records.',
        status: 'Planned',
        icon: 'layers',
      },
      {
        title: 'Warehouse management',
        description:
          'Organize branches, warehouses and stock locations.',
        status: 'Planned',
        icon: 'warehouse',
      },
      {
        title: 'Inventory tracking',
        description:
          'Manage product records and stock movements.',
        status: 'Planned',
        icon: 'package',
      },
      {
        title: 'Purchase and sales orders',
        description:
          'Coordinate supplier and customer transactions.',
        status: 'Planned',
        icon: 'cart',
      },
      {
        title: 'Roles and permissions',
        description:
          'Control access to company-specific operations.',
        status: 'Planned',
        icon: 'shield',
      },
      {
        title: 'Frontend foundation',
        description:
          'React and Vite project structure for application development.',
        status: 'Implemented',
        icon: 'code',
      },
    ],

    architecture: [
      {
        title: 'Business users',
        detail: 'Staff, managers and administrators',
        icon: 'users',
      },
      {
        title: 'React frontend',
        detail: 'Dashboard and management interfaces',
        icon: 'monitor',
      },
      {
        title: 'Express REST API',
        detail: 'Authentication and business logic',
        icon: 'server',
      },
      {
        title: 'MongoDB',
        detail: 'Tenant-scoped business records',
        icon: 'database',
      },
    ],

    stack: [
      { name: 'React', purpose: 'Frontend interface', status: 'Used' },
      { name: 'Vite', purpose: 'Development tooling', status: 'Used' },
      { name: 'Tailwind CSS', purpose: 'Responsive styling', status: 'Selected' },
      { name: 'Node.js', purpose: 'Backend runtime', status: 'Planned' },
      { name: 'Express', purpose: 'REST API', status: 'Planned' },
      { name: 'MongoDB', purpose: 'Database', status: 'Planned' },
    ],

    timeline: [
      {
        phase: '01',
        title: 'Product discovery',
        description: 'Selected the SaaS product and identified target users.',
        status: 'Completed',
      },
      {
        phase: '02',
        title: 'Competitor research',
        description: 'Explored existing inventory management solutions.',
        status: 'Completed',
      },
      {
        phase: '03',
        title: 'Frontend foundation',
        description: 'Established the React project and Git workflow.',
        status: 'Completed',
      },
      {
        phase: '04',
        title: 'Application modules',
        description: 'Develop inventory, order and warehouse workflows.',
        status: 'Planned',
      },
    ],

    challenges: [
      {
        title: 'Development environment setup',
        problem: 'PowerShell execution restrictions affected npm commands.',
        solution: 'Resolved the local tooling configuration and continued frontend setup.',
      },
      {
        title: 'Tenant isolation',
        problem: 'Multiple companies must not access each other’s records.',
        solution: 'Planned server-side tenant authorization and tenant-scoped database queries. Implementation and security testing are still required.',
      },
    ],

    learning: [
      'Understanding multi-tenant SaaS requirements.',
      'Competitor research and product planning.',
      'React application structure and development tooling.',
      'Feature branches and collaborative Git workflows.',
    ],

    gallery: [],
  },

  'velora-coffee': {
    type: 'Creative frontend prototype',
    role: 'Frontend developer',
    context: 'Personal portfolio project',
    architectureStatus: 'Frontend prototype architecture',

    tagline:
      'A premium artisan coffee experience combining creative design, motion and interactive ordering.',

    overview:
      'Velora Coffee is a fictional coffee shop website developed to explore modern frontend development, animated product presentation and an interactive shopping experience.',

    problem:
      'A coffee shop website needs to communicate its brand identity while making product discovery and ordering intuitive across different devices.',

    solution:
      'Build a responsive React experience with a cinematic hero, animated menu, persistent shopping cart and demonstration checkout flow.',

    features: [
      {
        title: 'Animated hero',
        description: 'Creative coffee presentation and motion effects.',
        status: 'Implemented',
        icon: 'sparkles',
      },
      {
        title: 'Product menu',
        description: 'Interactive coffee product cards.',
        status: 'Implemented',
        icon: 'coffee',
      },
      {
        title: 'Shopping cart',
        description: 'Add, remove and persist cart items.',
        status: 'Implemented',
        icon: 'cart',
      },
      {
        title: 'Checkout interface',
        description: 'Delivery options and demonstration order confirmation.',
        status: 'Implemented',
        icon: 'package',
      },
      {
        title: 'Scroll animations',
        description: 'GSAP-powered section transitions.',
        status: 'Implemented',
        icon: 'sparkles',
      },
      {
        title: 'Image optimization',
        description: 'Optimized WebP assets and loading behavior.',
        status: 'Implemented',
        icon: 'zap',
      },
    ],

    architecture: [
      {
        title: 'Website visitor',
        detail: 'Desktop or mobile browser',
        icon: 'users',
      },
      {
        title: 'React interface',
        detail: 'Hero, menu and checkout',
        icon: 'monitor',
      },
      {
        title: 'Cart state',
        detail: 'Product selection and quantities',
        icon: 'code',
      },
      {
        title: 'Browser storage',
        detail: 'Local cart persistence',
        icon: 'database',
      },
    ],

    stack: [
      { name: 'React', purpose: 'Reusable UI components', status: 'Used' },
      { name: 'Tailwind CSS', purpose: 'Responsive styling', status: 'Used' },
      { name: 'GSAP', purpose: 'Motion and scroll effects', status: 'Used' },
      { name: 'Vite', purpose: 'Development and build', status: 'Used' },
      { name: 'WebP', purpose: 'Optimized image assets', status: 'Used' },
    ],

    timeline: [
      {
        phase: '01',
        title: 'Brand and hero design',
        description: 'Established the visual identity and hero experience.',
        status: 'Completed',
      },
      {
        phase: '02',
        title: 'Product menu',
        description: 'Developed interactive product cards.',
        status: 'Completed',
      },
      {
        phase: '03',
        title: 'Cart and checkout',
        description: 'Added cart persistence and demonstration checkout.',
        status: 'Completed',
      },
      {
        phase: '04',
        title: 'Performance and SEO',
        description: 'Optimized images, fonts and metadata.',
        status: 'Completed',
      },
    ],

    challenges: [
      {
        title: 'Large image assets',
        problem: 'High-quality coffee images increased asset sizes.',
        solution: 'Converted and optimized assets using WebP and an image optimization workflow.',
      },
      {
        title: 'Persistent shopping cart',
        problem: 'Cart contents needed to survive page refreshes.',
        solution: 'Implemented browser-based cart persistence.',
      },
    ],

    learning: [
      'Creative React component development.',
      'GSAP and scroll-driven animation.',
      'Shopping cart state management.',
      'Frontend performance and SEO optimization.',
    ],

    gallery: [],
  },

  'thaibah-center': {
    type: 'E-commerce website',
    role: 'Web developer',
    context: 'Personal development project',
    architectureStatus: 'Current frontend and proposed backend',

    tagline:
      'An animated online shopping experience for chocolates, gifts and curated product collections.',

    overview:
      'Thaibah Center is an e-commerce website project exploring cinematic product presentation, responsive navigation and an expandable product catalogue using React.',

    problem:
      'An online gift store needs attractive product presentation, intuitive browsing and a maintainable way to introduce new products.',

    solution:
      'Develop a component-based storefront with animated hero visuals, collection cards and page routing, with a future backend for product administration.',

    features: [
      {
        title: 'Animated header',
        description: 'Responsive navigation with Sri Lankan rupee formatting.',
        status: 'Implemented',
        icon: 'monitor',
      },
      {
        title: 'Cinematic hero',
        description: 'Hamper imagery, floating chocolates and rose petals.',
        status: 'Implemented',
        icon: 'sparkles',
      },
      {
        title: 'Collection cards',
        description: 'Visual browsing for product collections.',
        status: 'Implemented',
        icon: 'gift',
      },
      {
        title: 'Page routing',
        description: 'React Router navigation and shared layout.',
        status: 'Implemented',
        icon: 'layers',
      },
      {
        title: 'Product catalogue',
        description: 'Expandable product browsing interface.',
        status: 'In Development',
        icon: 'package',
      },
      {
        title: 'Admin management',
        description: 'Future product creation, editing and removal.',
        status: 'Planned',
        icon: 'shield',
      },
    ],

    architecture: [
      {
        title: 'Store visitor',
        detail: 'Product discovery and browsing',
        icon: 'users',
      },
      {
        title: 'React storefront',
        detail: 'Hero, collections and products',
        icon: 'monitor',
      },
      {
        title: 'Backend API (planned)',
        detail: 'Product and order management',
        icon: 'server',
      },
      {
        title: 'Database (planned)',
        detail: 'Product and business records',
        icon: 'database',
      },
    ],

    stack: [
      { name: 'React', purpose: 'Storefront components', status: 'Used' },
      { name: 'Tailwind CSS', purpose: 'Responsive design', status: 'Used' },
      { name: 'GSAP', purpose: 'Cinematic animation', status: 'Used' },
      { name: 'React Router', purpose: 'Page navigation', status: 'Used' },
      { name: 'Vite', purpose: 'Development tooling', status: 'Used' },
    ],

    timeline: [
      {
        phase: '01',
        title: 'Storefront foundation',
        description: 'Created the React project and responsive header.',
        status: 'Completed',
      },
      {
        phase: '02',
        title: 'Hero and animation',
        description: 'Developed animated hamper and decorative visuals.',
        status: 'Completed',
      },
      {
        phase: '03',
        title: 'Collections and routing',
        description: 'Added collection cards and shared navigation.',
        status: 'Completed',
      },
      {
        phase: '04',
        title: 'Catalogue development',
        description: 'Expand the product browsing experience.',
        status: 'In Development',
      },
      {
        phase: '05',
        title: 'Backend administration',
        description: 'Connect the storefront to product management services.',
        status: 'Planned',
      },
    ],

    challenges: [
      {
        title: 'Animation dependencies',
        problem: 'GSAP imports initially prevented the application from running.',
        solution: 'Installed the required dependencies and corrected imports.',
      },
      {
        title: 'Routing and layout',
        problem: 'Missing route imports and layout paths caused rendering errors.',
        solution: 'Corrected React Router imports and shared layout references.',
      },
    ],

    learning: [
      'Creative e-commerce interface development.',
      'GSAP animation and reusable scroll hooks.',
      'React Router and shared layouts.',
      'Incremental development using Git feature branches.',
    ],

    gallery: [],
  },

  'studio-management-system': {
    type: 'Database-driven web application',
    role: 'Developer',
    context: 'University academic project',
    architectureStatus: 'PHP application architecture',

    tagline:
      'A practical web application for organizing studio bookings and administrative operations.',

    overview:
      'A studio management system developed using PHP, MySQL, HTML, CSS and JavaScript as an academic web application project.',

    problem:
      'Managing studio bookings manually can make it difficult to organize customer information and maintain consistent booking records.',

    solution:
      'Develop a database-driven application with administrator authentication, session management, a dashboard and booking management functionality.',

    features: [
      {
        title: 'Administrator login',
        description: 'Authentication using PHP and stored password hashes.',
        status: 'Implemented',
        icon: 'shield',
      },
      {
        title: 'Dashboard',
        description: 'Overview of booking information.',
        status: 'Implemented',
        icon: 'monitor',
      },
      {
        title: 'Booking creation',
        description: 'Add new booking records.',
        status: 'Implemented',
        icon: 'calendar',
      },
      {
        title: 'Booking removal',
        description: 'Remove existing booking records.',
        status: 'Implemented',
        icon: 'package',
      },
      {
        title: 'Database integration',
        description: 'Store application records in MySQL.',
        status: 'Implemented',
        icon: 'database',
      },
      {
        title: 'Session handling',
        description: 'Maintain administrator login state.',
        status: 'Implemented',
        icon: 'users',
      },
    ],

    architecture: [
      {
        title: 'Administrator',
        detail: 'Browser-based management interface',
        icon: 'users',
      },
      {
        title: 'HTML, CSS and JavaScript',
        detail: 'Forms and dashboard interface',
        icon: 'monitor',
      },
      {
        title: 'PHP application',
        detail: 'Authentication and booking operations',
        icon: 'server',
      },
      {
        title: 'MySQL database',
        detail: 'Users and booking records',
        icon: 'database',
      },
    ],

    stack: [
      { name: 'HTML', purpose: 'Page structure', status: 'Used' },
      { name: 'CSS', purpose: 'Interface styling', status: 'Used' },
      { name: 'JavaScript', purpose: 'Client-side interactions', status: 'Used' },
      { name: 'PHP', purpose: 'Server-side application logic', status: 'Used' },
      { name: 'MySQL', purpose: 'Relational data storage', status: 'Used' },
      { name: 'XAMPP', purpose: 'Local development environment', status: 'Used' },
    ],

    timeline: [
      {
        phase: '01',
        title: 'Requirements and interface',
        description: 'Defined the studio management application.',
        status: 'Completed',
      },
      {
        phase: '02',
        title: 'Database setup',
        description: 'Created user and booking data structures.',
        status: 'Completed',
      },
      {
        phase: '03',
        title: 'Authentication',
        description: 'Developed login and session functionality.',
        status: 'Completed',
      },
      {
        phase: '04',
        title: 'Booking operations',
        description: 'Developed dashboard and booking management.',
        status: 'Completed',
      },
    ],

    challenges: [
      {
        title: 'Administrator authentication',
        problem: 'Login failed when the database contained no administrator record.',
        solution: 'Identified the missing user record and prepared administrator account creation using password hashing.',
      },
      {
        title: 'Database integration',
        problem: 'Application forms needed to interact with persistent records.',
        solution: 'Connected PHP application logic to the MySQL database.',
      },
    ],

    learning: [
      'PHP server-side programming.',
      'Relational database design and integration.',
      'Password hashing and session management.',
      'Database-driven form and booking operations.',
    ],

    gallery: [],
  },
}

export function getCaseStudy(slug) {
  return caseStudies[slug] || null
}
