import imgConstruction from '../assets/service-construction.webp';
import imgInterior from '../assets/service-interior-design.webp';
import imgLandscape from '../assets/service-landscape.webp';
import imgSurvey from '../assets/service-survey-works.webp';
import imgStructural from '../assets/service-structural-design.webp';
import imgArchitectural from '../assets/service-architectural-planning.webp';
import imgVastu from '../assets/service-vastu.webp';
import imgAbout from '../assets/home-about.webp';

export type GalleryCategory =
  | 'All'
  | 'Architecture & Planning'
  | 'Structural & Construction'
  | 'Interiors & Landscape'
  | 'Site Survey & Vastu';

export type GalleryItem = {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  discipline: string;
  phase: string;
  location: string;
  caption: string;
  specs: string[];
  image: string;
  alt: string;
  layout: 'wide' | 'standard';
};

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Architecture & Planning',
  'Structural & Construction',
  'Interiors & Landscape',
  'Site Survey & Vastu',
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: '01',
    title: 'Site Mobilization & Groundbreaking',
    category: 'Structural & Construction',
    discipline: 'Earthwork & Foundations',
    phase: 'Phase 01 · Execution',
    location: 'Visakhapatnam, AP',
    caption:
      'Bulk excavation, perimeter hoarding, and survey-guided trench alignment during early site mobilization.',
    specs: ['Site Clearing', 'Benchmarking', 'Excavation Control'],
    image: '/media/hero-poster-1600.webp',
    alt: 'Excavator digging foundation trenches inside an SRV Associates fenced construction site with surveyors at work',
    layout: 'wide',
  },
  {
    id: '02',
    title: 'Concept Massing & Scale Model',
    category: 'Architecture & Planning',
    discipline: 'Architectural Planning',
    phase: 'Design Development',
    location: 'Coastal Residential Zone',
    caption:
      'Physical massing study paired with working floor plans to validate daylighting, circulation, and cantilevered terraces.',
    specs: ['Massing Study', 'Blueprint Drafting', 'Daylight Orientation'],
    image: imgArchitectural,
    alt: 'Illuminated architectural scale model of a modern multi-story residence resting atop rolled blueprints and drafting pencils',
    layout: 'standard',
  },
  {
    id: '03',
    title: 'Cantilevered RCC Structural Framing',
    category: 'Structural & Construction',
    discipline: 'Structural Design',
    phase: 'Structural Engineering',
    location: 'Visakhapatnam, AP',
    caption:
      'Multi-level structural grid integrating reinforced concrete cores with cantilevered timber-clad living volumes.',
    specs: ['Load Analysis', 'RCC Core', 'Seismic Detailing'],
    image: imgStructural,
    alt: 'Architectural structural cutaway rendering showing steel and concrete framing alongside finished brick and glass balconies',
    layout: 'standard',
  },
  {
    id: '04',
    title: 'Active Tower Crane & Masonry Works',
    category: 'Structural & Construction',
    discipline: 'Turnkey Construction',
    phase: 'Superstructure',
    location: 'Andhra Pradesh',
    caption:
      'Coordinated superstructure casting, tower crane logistics, and quality-checked masonry across multi-block footprints.',
    specs: ['Formwork & RCC', 'Site Supervision', 'QA/QC Checks'],
    image: imgConstruction,
    alt: 'Active multi-building construction site with tower cranes, earthmovers, stacked masonry blocks, and engineers in safety gear',
    layout: 'wide',
  },
  {
    id: '05',
    title: '3D Walkthrough to Live Site Fit-Out',
    category: 'Interiors & Landscape',
    discipline: 'Interiors & 3D',
    phase: 'Interior Execution',
    location: 'Visakhapatnam, AP',
    caption:
      'Real-time verification comparing photorealistic 3D interior renders directly against concealed lighting and fluted millwork on site.',
    specs: ['3D Visualization', 'Cove Lighting', 'Custom Millwork'],
    image: imgInterior,
    alt: 'Tablet displaying a finished 3D living room render held up inside the matching room while carpentry and ceiling lighting are installed',
    layout: 'wide',
  },
  {
    id: '06',
    title: 'Linear Villa Courts & Landscape',
    category: 'Interiors & Landscape',
    discipline: 'Landscape & Elevations',
    phase: 'Exterior Completion',
    location: 'Healthcity Corridor',
    caption:
      'Minimalist stucco elevations framed by manicured evergreen hedges, clean stone walkways, and shaded garden courts.',
    specs: ['Facade Elevations', 'Softscape Zoning', 'Hardscape Walks'],
    image: imgLandscape,
    alt: 'Modern white two-story villas lined along a stone garden promenade with trimmed hedges and sunlit lawns',
    layout: 'standard',
  },
  {
    id: '07',
    title: 'Optical & Topographic Field Survey',
    category: 'Site Survey & Vastu',
    discipline: 'Survey Works',
    phase: 'Pre-Construction',
    location: 'Visakhapatnam District',
    caption:
      'High-precision optical leveling and boundary staking to establish reliable datum elevations prior to footing layout.',
    specs: ['Topographic Levels', 'Boundary Staking', 'Datum Verification'],
    image: imgSurvey,
    alt: 'Survey engineer in a safety vest and hard hat sighting through a tripod-mounted optical level toward a leveling rod',
    layout: 'standard',
  },
  {
    id: '08',
    title: 'Directional Vastu Spatial Matrix',
    category: 'Site Survey & Vastu',
    discipline: 'Vastu & Spatial Flow',
    phase: 'Schematic Planning',
    location: 'Visakhapatnam, AP',
    caption:
      'Cardinal orientation and functional zoning harmonized with structural grid efficiency and natural cross-ventilation.',
    specs: ['Cardinal Zoning', 'Grid Harmony', 'Ventilation Axis'],
    image: imgVastu,
    alt: 'Top-down architectural floor plan model with a central Vastu compass rose and directional axis annotations',
    layout: 'standard',
  },
  {
    id: '09',
    title: 'Blueprint Control & Field Inspection',
    category: 'Architecture & Planning',
    discipline: 'Project Management',
    phase: 'On-Site Review',
    location: 'Visakhapatnam, AP',
    caption:
      'Drawing-to-site verification at every slab cycle, keeping reinforcement, tolerances, and schedules aligned.',
    specs: ['Drawing Audits', 'Slab Inspection', 'Schedule Control'],
    image: imgAbout,
    alt: 'Rolled engineering blueprints, folding scale ruler, and yellow safety helmet on a table overlooking active scaffolding at golden hour',
    layout: 'standard',
  },
];
