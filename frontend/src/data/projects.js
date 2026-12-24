
export const projects = [
  {
    id: 1,

    slug: 'inventory-warehouse-management',

    title: 'Inventory & Warehouse Management',

    category: 'Full Stack',

    type: 'B2B SaaS',

    status: 'In Development',

    featured: true,

    featuredOrder: 1,

    featuredSize: 'large',

    description:
      'A multi-tenant B2B SaaS platform designed for inventory and warehouse operations.',

    overview:
      'An internship project focused on developing a scalable inventory and warehouse management platform for distributors, wholesalers, retailers and manufacturers.',

    technologies: [
      'React',
      'Node.js',
      'Express',
      'MongoDB',
    ],

    image: 'images/projects/inventory-dashboard.webp',

    imageAlt:
      'Inventory and warehouse management application dashboard',

    accent: '#34D399',

    previewType: 'dashboard',

    githubUrl: null,

    liveUrl: null,
  },

  {
    id: 2,

    slug: 'velora-coffee',

    title: 'Velora Coffee',

    category: 'Frontend',

    type: 'Creative Frontend',

    status: 'Prototype',

    featured: true,

    featuredOrder: 2,

    featuredSize: 'standard',

    description:
      'A premium artisan coffee website featuring interactive animations, shopping cart and checkout experience.',

    overview:
      'A creative frontend project built to explore modern web design, GSAP animations, responsive interfaces, cart persistence and performance optimization.',

    technologies: [
      'React',
      'Tailwind CSS',
      'GSAP',
    ],

    image: 'images/projects/velora-coffee.webp',

    imageAlt:
      'Velora Coffee artisan coffee website homepage',

    accent: '#C49A6C',

    previewType: 'coffee',

    githubUrl: null,

    liveUrl: null,
  },

  {
    id: 3,

    slug: 'thaibah-center',

    title: 'Thaibah Center',

    category: 'E-commerce',

    type: 'E-commerce',

    status: 'In Development',

    featured: true,

    featuredOrder: 3,

    featuredSize: 'standard',

    description:
      'A modern e-commerce experience featuring premium gift collections and animated product presentations.',

    overview:
      'An e-commerce project focused on attractive product displays, responsive shopping interfaces and creative animation techniques.',

    technologies: [
      'React',
      'Tailwind CSS',
      'GSAP',
    ],

    image: 'images/projects/thaibah-center.webp',

    imageAlt:
      'Thaibah Center e-commerce website homepage',

    accent: '#D4AF77',

    previewType: 'commerce',

    githubUrl: null,

    liveUrl: null,
  },

  {
    id: 4,

    slug: 'studio-management-system',

    title: 'Studio Management System',

    category: 'Full Stack',

    type: 'Academic Project',

    status: 'Academic Project',

    featured: false,

    featuredOrder: 4,

    featuredSize: 'standard',

    description:
      'A web-based studio management application for managing bookings and administrative operations.',

    overview:
      'A university web development project built using PHP and MySQL with authentication, dashboard statistics and booking management.',

    technologies: [
      'PHP',
      'MySQL',
      'HTML',
      'CSS',
      'JavaScript',
    ],

    image: 'images/projects/studio-management.webp',

    imageAlt:
      'Studio management system booking dashboard',

    accent: '#60A5FA',

    previewType: 'dashboard',

    githubUrl: null,

    liveUrl: null,
  },
]

export const getFeaturedProjects = () => {
  return projects
    .filter((project) => project.featured)
    .sort(
      (first, second) =>
        first.featuredOrder -
        second.featuredOrder
    )
}
