const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // 1. Create Default Users for Roles
  const roles = [
    { name: 'Super Admin', email: 'superadmin@cms.com', role: 'SUPER_ADMIN' },
    { name: 'Content Admin', email: 'admin@cms.com', role: 'ADMIN_CONTENT' },
    { name: 'HR Manager', email: 'hr@cms.com', role: 'HR' },
    { name: 'Sales Representative', email: 'sales@cms.com', role: 'SALES' },
  ];

  const hashedPassword = await bcrypt.hash('admin123', 10);

  for (const r of roles) {
    const existingUser = await prisma.user.findUnique({
      where: { email: r.email },
    });

    if (!existingUser) {
      await prisma.user.create({
        data: {
          name: r.name,
          email: r.email,
          password: hashedPassword,
          role: r.role,
        },
      });
      console.log(`Created user: ${r.name} (${r.email})`);
    } else {
      console.log(`User already exists: ${r.email}`);
    }
  }

  // 2. Create Default Website Settings
  const existingSettings = await prisma.websiteSettings.findMany();
  if (existingSettings.length === 0) {
    await prisma.websiteSettings.create({
      data: {
        companyName: 'Apex Enterprises',
        email: 'info@apexcorp.com',
        phone: '+1 234 567 890',
        whatsapp: '+1 234 567 890',
        address: '123 Business Rd, Tech Suite 500, Silicon Valley, CA',
        socialLinks: {
          facebook: 'https://facebook.com/apex',
          twitter: 'https://twitter.com/apex',
          linkedin: 'https://linkedin.com/company/apex',
        },
        footerText: '© 2026 Apex Enterprises. All rights reserved.',
        seoDefaultTitle: 'Apex Enterprises | Leading Multi-industry Corporation',
        seoDefaultDescription: 'Discover our premium manufacturing, software developer, and FMCG services.',
      },
    });
    console.log('Created default Website Settings');
  }

  // 3. Create Default Homepage Sections
  const defaultSections = [
    {
      sectionKey: 'HERO',
      title: 'Innovating Today for a Better Tomorrow',
      subtitle: 'Premium Multi-Industry Solutions',
      description: 'We deliver world-class products, enterprise software solutions, and FMCG distribution globally.',
      buttonText: 'Explore Our Services',
      buttonLink: '/services',
      order: 1,
    },
    {
      sectionKey: 'ABOUT',
      title: 'About Apex Enterprises',
      subtitle: 'Who We Are',
      description: 'With over 15 years of industry leadership, we operate across diverse markets with a single mission: excellence in delivery. Our core strengths lay in software design, logistics networks, and manufacturing operations.',
      buttonText: 'Read Our Story',
      buttonLink: '/about',
      order: 2,
    },
    {
      sectionKey: 'STATS',
      title: 'Our Impact in Numbers',
      subtitle: 'Key Milestones',
      description: 'Through dediction and hard work, we have established a strong presence globally.',
      order: 3,
    },
    {
      sectionKey: 'SERVICES',
      title: 'Our Services',
      subtitle: 'Expertise Across Sectors',
      description: 'Explore the major sectors where Apex operates and drives innovation.',
      buttonText: 'View All Services',
      buttonLink: '/services',
      order: 4,
    },
    {
      sectionKey: 'INDUSTRIES',
      title: 'Industries We Serve',
      subtitle: 'Tailored Solutions',
      description: 'We bring industry-specific answers to our partners, enhancing productivity and quality.',
      order: 5,
    },
    {
      sectionKey: 'PARTNERS',
      title: 'Trusted by Leaders',
      subtitle: 'Partners & Affiliations',
      description: 'We collaborate with the world\'s top-tier organizations and global quality certifiers.',
      order: 6,
    },
    {
      sectionKey: 'BLOGS',
      title: 'Latest Insights',
      subtitle: 'Blogs & News',
      description: 'Read the newest updates on technology, global distribution trends, and manufacturing.',
      order: 7,
    },
    {
      sectionKey: 'CTA',
      title: 'Ready to build the future together?',
      subtitle: 'Partner with Apex',
      description: 'Contact our sales and consultation teams to draft your project scope today.',
      buttonText: 'Contact Us Now',
      buttonLink: '/contact',
      order: 8,
    },
  ];

  for (const sec of defaultSections) {
    const existingSec = await prisma.homepageSection.findUnique({
      where: { sectionKey: sec.sectionKey },
    });

    if (!existingSec) {
      await prisma.homepageSection.create({
        data: sec,
      });
      console.log(`Created homepage section: ${sec.sectionKey}`);
    }
  }

  // 4. Create Default Stats Counters
  const defaultStats = [
    { label: 'Years Experience', value: '15+', order: 1 },
    { label: 'Corporate Clients', value: '500+', order: 2 },
    { label: 'Projects Completed', value: '1,200+', order: 3 },
    { label: 'Global Offices', value: '8', order: 4 },
  ];

  const existingStatsCount = await prisma.statsCounter.count();
  if (existingStatsCount === 0) {
    for (const stat of defaultStats) {
      await prisma.statsCounter.create({ data: stat });
    }
    console.log('Created default Stats Counters');
  }

  // 5. Create Default Menus
  const existingMenusCount = await prisma.menu.count();
  if (existingMenusCount === 0) {
    const parentMenus = [
      { label: 'Home', url: '/', order: 1 },
      { label: 'About Us', url: '/about', order: 2 },
      { label: 'Services', url: '/services', order: 3 },
      { label: 'Industries', url: '/industries', order: 4 },
      { label: 'Products', url: '/products', order: 5 },
      { label: 'Careers', url: '/careers', order: 6 },
      { label: 'Blogs', url: '/blogs', order: 7 },
      { label: 'Contact Us', url: '/contact', order: 8 },
    ];

    for (const menu of parentMenus) {
      await prisma.menu.create({ data: menu });
    }
    console.log('Created default navigation Menu items');
  }

  // 6. Create initial Blog Category
  const existingCategoriesCount = await prisma.blogCategory.count();
  if (existingCategoriesCount === 0) {
    await prisma.blogCategory.create({
      data: {
        name: 'Technology',
        slug: 'technology',
      },
    });
    console.log('Created default Blog Category');
  }

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
