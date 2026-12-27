
export const experiences = [
  {
    id: 'big-brains-internship',

    organization: 'Big Brains',

    initials: 'BB',

    logo: null,

    role: 'Full-Stack Development Intern',

    employmentType: 'Internship',

    program:
      'B2B SaaS Product Full-Stack Web Development Internship',

    startDate: '2026-12-04',

    endDate: null,

    status: 'Ongoing',

    description:
      'Participating in a practical full-stack development internship focused on designing and developing a multi-tenant B2B SaaS product.',

    project: {
      title: 'Inventory & Warehouse Management System',

      slug: 'inventory-warehouse-management',

      type: 'Multi-tenant B2B SaaS',

      description:
        'A business-oriented software platform designed to help distributors, wholesalers, retailers and manufacturers manage inventory, warehouses and related operations.',
    },

    technologies: [
      {
        name: 'React',
        icon: 'react',
      },
      {
        name: 'JavaScript',
        icon: 'javascript',
      },
      {
        name: 'Tailwind CSS',
        icon: 'tailwind',
      },
      {
        name: 'Vite',
        icon: 'vite',
      },
      {
        name: 'Git',
        icon: 'git',
      },
      {
        name: 'GitHub',
        icon: 'github',
      },
    ],

    plannedTechnologies: [
      'Node.js',
      'Express.js',
      'MongoDB',
    ],

    responsibilities: [
      {
        id: 'research',
        title: 'Product Research',
        description:
          'Research inventory management products and understand business requirements, target customers and competitor features.',
      },
      {
        id: 'planning',
        title: 'Product Planning',
        description:
          'Define product modules, user roles, multi-tenant requirements and the overall application structure.',
      },
      {
        id: 'frontend',
        title: 'Frontend Development',
        description:
          'Establish a React-based frontend foundation, reusable components, routing and design system.',
      },
      {
        id: 'version-control',
        title: 'Version Control',
        description:
          'Maintain structured project development using Git, GitHub and feature-based workflows.',
      },
    ],

    milestones: [
      {
        id: 'discovery',
        phase: 'Phase 01',
        title: 'Product Discovery',
        description:
          'Selected the inventory and warehouse management product and identified target businesses and core requirements.',
        status: 'Completed',
      },
      {
        id: 'competitor-research',
        phase: 'Phase 02',
        title: 'Competitor Research',
        description:
          'Analyzed existing inventory management solutions, business models, features and user requirements.',
        status: 'Completed',
      },
      {
        id: 'architecture',
        phase: 'Phase 03',
        title: 'Frontend Foundation',
        description:
          'Established the React application, frontend folder structure, development environment and design foundation.',
        status: 'Completed',
      },
      {
        id: 'product-modules',
        phase: 'Phase 04',
        title: 'Application Modules',
        description:
          'Develop inventory, warehouse, product, supplier, customer and order management interfaces.',
        status: 'Planned',
      },
      {
        id: 'backend',
        phase: 'Phase 05',
        title: 'Full-Stack Integration',
        description:
          'Implement backend APIs, database models, authentication, permissions and tenant isolation.',
        status: 'Planned',
      },
    ],

    skills: [
      'Product Research',
      'Business Analysis',
      'Frontend Architecture',
      'React Development',
      'Git & GitHub',
      'Technical Documentation',
      'Problem Solving',
      'SaaS Product Planning',
    ],

    learningOutcomes: [
      'Understanding how business requirements translate into software features.',

      'Learning how multi-tenant SaaS applications are structured.',

      'Improving frontend development and project organization practices.',

      'Developing a structured approach to research, documentation and version control.',
    ],
  },
]

export function getExperiences() {
  return [...experiences].sort((first, second) =>
    second.startDate.localeCompare(first.startDate)
  )
}
