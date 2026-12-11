export type Service = {
  name: string;
  description: string;
};

export type ServicePillar = {
  id: 'build' | 'advise' | 'elevate';
  name: string;
  category: string;
  tagline: string;
  introduction: string;
  services: Service[];
};

export const servicePillars: ServicePillar[] = [
  {
    id: 'build',
    name: 'BUILD',
    category: 'Software Engineering',
    tagline: 'Custom software and modern platforms built to move your business forward.',
    introduction:
      'Technology should do more than support your business. It should move it forward. We engineer software solutions that improve operational efficiency, maximize technology investments, unlock new revenue opportunities and position businesses for sustainable growth.',
    services: [
      {
        name: 'Custom Software Design & Development',
        description:
          'Empower your business with purpose-built software that drives efficiency, strengthens your competitive advantage and grows with your ambitions.',
      },
      {
        name: 'Business Productivity Solutions',
        description:
          'Unlock the full potential of your existing technology investments. Empower your workforce to work smarter, collaborate better and accomplish more.',
      },
      {
        name: 'Application Modernization',
        description:
          "Transform yesterday's technology into tomorrow's business advantage. Improve performance, reduce maintenance costs and prepare your business for future growth.",
      },
      {
        name: 'Systems Integration & API Development',
        description:
          'Connect your technology ecosystem, eliminate information silos and enable seamless data flow across your business.',
      },
      {
        name: 'Business Process Automation',
        description:
          'Reduce operational costs, eliminate repetitive tasks and free your people to focus on work that creates greater business value.',
      },
      {
        name: 'Cloud-Native Solutions',
        description:
          'Build a flexible, resilient technology foundation that scales with your business while optimizing operational costs.',
      },
      {
        name: 'AI-Powered Solutions',
        description:
          'Harness the power of artificial intelligence to drive innovation, enhance decision-making and unlock new business opportunities.',
      },
      {
        name: 'Startup Product Development',
        description:
          'Turn your vision into a market-ready product. Accelerate your time to market and establish a technology foundation built for growth.',
      },
    ],
  },
  {
    id: 'advise',
    name: 'ADVISE',
    category: 'Technology Consulting',
    tagline: 'Delivering strategic insight and clear roadmaps to turn complex decisions into action.',
    introduction:
      "We help businesses think beyond today's challenges and envision what's possible tomorrow. Through strategic guidance and technology expertise, we empower organizations to embrace innovation, maximize their investments and position themselves for sustainable growth.",
    services: [
      {
        name: 'Digital Transformation',
        description:
          'Reimagine how your business operates. Leverage technology to improve organizational agility, strengthen competitiveness and accelerate business growth.',
      },
      {
        name: 'AI Strategy & Enablement',
        description:
          'Move beyond the AI hype. Discover practical opportunities to leverage artificial intelligence to improve productivity, drive innovation and create meaningful business value.',
      },
      {
        name: 'Technology Investment Optimization',
        description:
          'Get more value from every technology dollar. Uncover untapped capabilities, reduce unnecessary expenditures and maximize the return on your existing investments.',
      },
      {
        name: 'Technology Assessments & Advisory',
        description:
          'Gain clarity and confidence in your technology decisions. Identify risks, uncover opportunities and establish actionable technology roadmaps aligned with your business ambitions.',
      },
    ],
  },
  {
    id: 'elevate',
    name: 'ELEVATE',
    category: 'Engineering Excellence',
    tagline: 'Elevating engineering teams and leaders with modern practices to deliver at scale.',
    introduction:
      'The future of software engineering demands more than traditional approaches. We help organizations evolve their engineering practices, embrace emerging technologies and transform their software delivery capabilities to drive innovation, improve quality and maximize engineering investments.',
    services: [
      {
        name: 'Engineering Excellence & Delivery',
        description:
          'Elevate your engineering capabilities, improve software quality and accelerate delivery through effective engineering practices that produce consistent, measurable results.',
      },
      {
        name: 'AI-Enabled Engineering',
        description:
          'Transform how your engineering teams build software. Harness AI-powered development practices to accelerate innovation, increase productivity and improve delivery effectiveness.',
      },
    ],
  },
];
