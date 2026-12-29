import type { LucideIcon } from 'lucide-react';
import {
  Box,
  Building,
  Building2,
  ClipboardCheck,
  Compass,
  Hammer,
  Layers,
  Map,
  Paintbrush,
  PencilRuler,
  Trees,
} from 'lucide-react';

/**
 * Each service photo ships at 640, 960 and 1440 px wide (16:9, in
 * public/media/services) as WebP, plus AVIF copies for <Picture>.
 */
export function serviceImage(slug: string) {
  const base = `/media/services/${slug}`;
  return {
    src: `${base}-1440.webp`,
    srcSet: `${base}-640.webp 640w, ${base}-960.webp 960w, ${base}-1440.webp 1440w`,
    avifSrcSet: `${base}-640.avif 640w, ${base}-960.avif 960w, ${base}-1440.avif 1440w`,
  };
}

/**
 * `sizes` prefix for phones. It deliberately under-states the width: at 3x
 * density a ~350 px image would ask for ~1050 px and so pick the 1440 file
 * (~190 KB), although the 960 file looks identical at phone size. 74vw keeps
 * every phone up to 480 px wide on the 960 file (430 px x 0.74 x 3 = 955).
 */
export const PHONE_SIZES = '(max-width: 480px) 74vw';

/** The smallest file, for images that are mostly hidden (sheets stacked out of view). */
export const serviceImageSmall = (slug: string) => `/media/services/${slug}-640.webp`;
export const serviceImageSmallAvif = (slug: string) => `/media/services/${slug}-640.avif`;

export type Service = {
  id: string;
  /** URL fragment for the service's card on /services */
  slug: string;
  title: string;
  /** Short label for compact UI (Services hero tiles) */
  short: string;
  desc: string;
  /** Supporting line on /services */
  detail?: string;
  /** Scope keywords */
  scope: string[];
  icon: LucideIcon;
};

/* Single source for the 11 SRV Associates services (home Services section + /services). */
export const SERVICES: Service[] = [
  {
    id: '01',
    slug: 'constructions',
    title: 'Constructions',
    short: 'Constructions',
    desc: 'End-to-end residential and commercial building construction focused on uncompromised structural integrity and superior workmanship.',
    detail: 'Turnkey building execution with strict quality control, material testing, and milestone-driven delivery.',
    scope: ['Turnkey Construction', 'Material Quality Control', 'Site Execution'],
    icon: Building2,
  },
  {
    id: '02',
    slug: 'interior-designs',
    title: 'Interior Designs',
    short: 'Interior Designs',
    desc: 'Bespoke interior environments tailored for comfort, lighting, custom millwork, and refined material palettes.',
    detail: 'Functional spatial styling, false ceiling details, lighting layouts, and curated finishes for homes and offices.',
    scope: ['Residential Interiors', 'Custom Millwork', 'Lighting & Finishes'],
    icon: Paintbrush,
  },
  {
    id: '03',
    slug: 'civil-consultant',
    title: 'Civil and Structural Consultant',
    short: 'Civil and Structural Consultant',
    desc: 'Technical civil engineering consultancy covering site feasibility, foundation recommendations, estimation, and execution audits.',
    detail: 'Independent engineering oversight, BOQ preparation, and stage-wise site inspections from excavation to handover.',
    scope: ['Site Feasibility', 'Estimation & BOQ', 'Stage Inspections'],
    icon: ClipboardCheck,
  },
  {
    id: '04',
    slug: '3d-walkthrough',
    title: '3D Walkthrough',
    short: '3D Walkthrough',
    desc: 'Photorealistic 3D walkthroughs and animated spatial previews so you can experience every room and facade before work begins.',
    detail: 'True-to-scale camera flythroughs and lighting studies that eliminate guesswork prior to construction.',
    scope: ['Interior Flythroughs', 'Exterior Previews', 'Lighting Simulation'],
    icon: Box,
  },
  {
    id: '05',
    slug: 'landscape',
    title: 'Landscape',
    short: 'Landscape',
    desc: 'Lush softscape and hardscape planning designed to blend outdoor courts, pathways, and gardens with the built environment.',
    detail: 'Thoughtful courtyard grading, stone walkways, planting zones, and water-smart outdoor living spaces.',
    scope: ['Garden Planning', 'Hardscape & Paths', 'Outdoor Courts'],
    icon: Trees,
  },
  {
    id: '06',
    slug: 'survey-works',
    title: 'Survey Works',
    short: 'Survey Works',
    desc: 'Accurate land surveying and topographical mapping to establish reliable benchmarks and exact boundaries for any site.',
    detail: 'Optical and total-station leveling, contour mapping, and precise layout staking before foundation excavation.',
    scope: ['Land Surveying', 'Topographic Mapping', 'Boundary Staking'],
    icon: Map,
  },
  {
    id: '07',
    slug: 'elevations',
    title: 'Elevations',
    short: 'Elevations',
    desc: 'Contemporary exterior facade compositions balancing proportion, shading, texture, and enduring street presence.',
    detail: 'Detailed front and side elevation studies engineered for climate responsiveness and material longevity.',
    scope: ['Facade Proportions', 'Material Cladding', 'Daylight & Shading'],
    icon: Building,
  },
  {
    id: '08',
    slug: 'structural-designs',
    title: 'Structural Designs',
    short: 'Structural Designs',
    desc: 'Licensed structural engineering and RCC framing designs engineered for durability, seismic safety, and optimal steel economy.',
    detail: 'Complete footing, column, beam, and slab reinforcement detailing backed by M.Tech structural expertise.',
    scope: ['RCC Structural Design', 'Load & Seismic Analysis', 'Reinforcement Detailing'],
    icon: Hammer,
  },
  {
    id: '09',
    slug: '2d-3d-designs',
    title: '2D & 3D Designs',
    short: '2D & 3D Designs',
    desc: 'Precision 2D working drawings paired with detailed 3D massing models for clear contractor execution and approval.',
    detail: 'Dimensioned floor plans, working sections, electrical/plumbing layouts, and realistic 3D visual renders.',
    scope: ['2D Working Drawings', '3D Massing Models', 'Approval Blueprints'],
    icon: Layers,
  },
  {
    id: '10',
    slug: 'vastu-consultant',
    title: 'Vastu Consultant',
    short: 'Vastu Consultant',
    desc: 'Traditional Vastu spatial alignment thoughtfully integrated with modern structural grids, daylighting, and ventilation.',
    detail: 'Practical cardinal zoning for entrances, living areas, kitchens, and utilities without compromising structural efficiency.',
    scope: ['Cardinal Alignment', 'Plot & Plan Audits', 'Balanced Zoning'],
    icon: Compass,
  },
  {
    id: '11',
    slug: 'architecture',
    title: 'Architecture',
    short: 'Architecture',
    desc: 'Holistic architectural design uniting site context, spatial flow, aesthetics, and structural clarity from concept to completion.',
    detail: 'Complete architectural planning for custom homes, apartments, and commercial spaces across Visakhapatnam.',
    scope: ['Concept Design', 'Spatial Planning', 'Concept to Handover'],
    icon: PencilRuler,
  },
];
