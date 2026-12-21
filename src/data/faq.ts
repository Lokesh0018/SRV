/* FAQ questions and which page shows which. Shared by FaqSection and the
   build (src/seo), which writes the same answers into each page's HTML and
   FAQPage structured data, so what crawlers read always matches the page. */

export const FAQ_QUESTIONS = {
  services: ['What services does SRV Associates provide?',
    'We offer architecture, construction, civil consultancy, structural design, interiors, landscaping, land surveys and Vastu consultancy. We also create elevations, 2D and 3D designs, and virtual walkthroughs.'],
  cost: ['How much does house construction cost in Visakhapatnam?',
    'The cost depends on the built-up area, number of floors, soil conditions, design and finishes. Share your plot dimensions and requirements so we can prepare an estimate for your project.'],
  turnkey: ['Do you provide turnkey construction?',
    'Yes. We can manage planning, structural design, material checks, site execution, supervision and handover. We agree on the scope with you before work begins.'],
  consultation: ['Is the first consultation free?',
    'Yes. Meet us at our office or on site to discuss your ideas, budget, timeline and the next steps for your project.'],
  timeline: ['How long does it take to build a house?',
    'The schedule depends on the size of the house, the number of floors, design complexity, approvals and site conditions. We plan the construction milestones around the agreed scope.'],
  vastu: ['Can you design a home according to Vastu?',
    'Yes. We consider the orientation of entrances, rooms and utilities alongside daylight, ventilation and structural requirements.'],
  preview: ['Can I see my building before construction begins?',
    'Yes. Our 3D renders, exterior elevations and walkthroughs let you review the layout, lighting and finishes while changes are still on the drawing board.'],
  projects: ['Do you work on both residential and commercial projects?',
    'Yes. We design and build independent homes, villas, apartments, offices and other commercial spaces.'],
  quality: ['How do you check construction quality and structural safety?',
    'Our engineers review loads and reinforcement details, check materials and inspect work at key stages from excavation through handover.'],
  design: ['Can I hire you for design work alone?',
    'Yes. You can request architectural plans, structural designs, working drawings or engineering advice separately, even if you already have a contractor.'],
  approvals: ['Can you help with building plan approvals?',
    'We prepare drawings and technical documentation for approval. During your consultation, we can discuss which approvals your project may need and who will handle each submission.'],
  licensed: ['Is SRV Associates led by a licensed structural engineer?',
    'Yes. SRV Associates is led by P. Narasimha Murthy, M.Tech (Structures), a licensed structural engineer with over 20 years of experience in Visakhapatnam.'],
  start: ['How do I start a project with SRV Associates?',
    'Send us your site location, plot dimensions, approximate budget and a short description of what you want to build. If you have a survey or existing plans, bring them to your first meeting.'],
};

export type FaqTopic = keyof typeof FAQ_QUESTIONS;
export const FAQ_TOPICS: Record<'home' | 'services' | 'contact', FaqTopic[]> = {
  home: ['services', 'cost', 'turnkey', 'consultation', 'timeline', 'vastu'],
  services: Object.keys(FAQ_QUESTIONS) as FaqTopic[],
  // "design alone" reassures visitors who already have a contractor
  contact: ['consultation', 'cost', 'design', 'start'],
};
