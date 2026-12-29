export type GalleryCategory =
  | 'All'
  | 'Villas & Residences'
  | 'Apartments & Planning'
  | 'Site & Structural Works';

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
  fit?: 'cover' | 'contain';
  aspectRatio?: '16 / 9';
};

/**
 * Every plate ships at 480 and 960 px wide next to the full file
 * (plate-01-480.webp, plate-01-960.webp, plate-01.webp). The grid never
 * needs more than 960 px; only the lightbox loads the full file.
 */
export function plateThumb(image: string) {
  const base = image.replace(/\.webp$/, '');
  return {
    src: `${base}-960.webp`,
    srcSet: `${base}-480.webp 480w, ${base}-960.webp 960w`,
    avifSrcSet: `${base}-480.avif 480w, ${base}-960.avif 960w`,
  };
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Villas & Residences',
  'Apartments & Planning',
  'Site & Structural Works',
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: '01',
    title: 'Contemporary Two-Storey Duplex',
    category: 'Villas & Residences',
    discipline: '3D Elevation & Design',
    phase: 'Architectural Concept',
    location: 'Visakhapatnam, AP',
    caption:
      'Two-storey residence combining warm timber cladding, framed beige portals, glass balcony balustrades, and a cantilevered rooftop pergola.',
    specs: ['3D Elevation', 'Pergola Terrace', 'Glass Balustrade'],
    image: '/media/gallery/plate-01.webp',
    alt: '3D architectural exterior rendering of a two-storey modern house with wood-textured cladding, glass balcony railings, and rooftop pergola',
    layout: 'wide',
  },
  {
    id: '02',
    title: 'Five-Storey Contemporary Stilt Residence',
    category: 'Apartments & Planning',
    discipline: 'Multi-Storey Architecture',
    phase: '3D Visualization',
    location: 'Visakhapatnam, AP',
    caption:
      'G+4 stilt-parking apartment facade balancing stone textures, dark vertical fins, cantilevered green balconies, and perimeter compound detailing.',
    specs: ['Stilt + 4 Floors', 'Facade Articulation', 'Green Balconies'],
    image: '/media/gallery/plate-02.webp',
    alt: '3D exterior rendering of a five-storey modern residential apartment building with stilt parking and landscaped glass balconies',
    layout: 'standard',
  },
  {
    id: '03',
    title: 'Stone-Pillared Pergola Villa',
    category: 'Villas & Residences',
    discipline: 'Architecture & Vastu',
    phase: 'Schematic Elevation',
    location: 'Visakhapatnam, AP',
    caption:
      'Compact urban residence anchored by a textured stone focal column with traditional relief artwork, recessed timber louvers, and an upper garden pergola.',
    specs: ['Stone Cladding', 'Relief Pier', 'Upper Pergola'],
    image: '/media/gallery/plate-03.webp',
    alt: '3D rendering of a modern single-storey residence featuring a stone-clad pillar with relief motif, wood accents, and upper balcony pergola',
    layout: 'standard',
  },
  {
    id: '04',
    title: 'Plinth Beams & Hillside Column Cages',
    category: 'Site & Structural Works',
    discipline: 'Structural Execution',
    phase: 'Substructure · Plinth',
    location: 'Visakhapatnam, AP',
    caption:
      'Water-cured monolithic plinth beam and floor slab grid with tied vertical steel column cages set cleanly against the excavated red-earth hill slope.',
    specs: ['Plinth Grid', 'Column Rebar', 'Slope Retaining'],
    image: '/media/gallery/plate-04.webp',
    alt: 'Foundation construction site in Visakhapatnam showing water-cured concrete plinth beams, vertical column rebar cages, and excavated hillside',
    layout: 'wide',
  },
  {
    id: '05',
    title: 'Bhargav Nivas IV — Classical Apartment',
    category: 'Apartments & Planning',
    discipline: 'Residential Apartments',
    phase: 'Elevation Design',
    location: 'Visakhapatnam, AP',
    caption:
      'Five-storey classical-inspired apartment elevation featuring fluted pilasters, pedimented window surrounds, corner balconies, and ironwork railings.',
    specs: ['Classical Cornices', 'Stilt Parking', 'Corner Balconies'],
    image: '/media/gallery/plate-05.webp',
    alt: '3D exterior rendering of Bhargav Nivas IV classical-style five-storey apartment building with white pilasters and pedimented windows',
    layout: 'standard',
  },
  {
    id: '06',
    title: 'Marble Box & Laser-Cut Screen House',
    category: 'Villas & Residences',
    discipline: 'Architectural Planning',
    phase: '3D Elevation',
    location: 'Visakhapatnam, AP',
    caption:
      'Three-storey contemporary home pairing an upper marble-clad volume with dark vertical timber louvers and a backlit geometric jaali screen.',
    specs: ['Marble Cladding', 'Jaali Screen', 'Timber Louvers'],
    image: '/media/gallery/plate-06.webp',
    alt: '3D architectural rendering of a three-storey contemporary residence with marble cladding, dark wood louvers, and decorative metal screen',
    layout: 'standard',
  },
  {
    id: '07',
    title: 'Double-Layer Retaining Wall Mesh',
    category: 'Site & Structural Works',
    discipline: 'RCC Reinforcement',
    phase: 'Structural Checks',
    location: 'Visakhapatnam, AP',
    caption:
      'High-density two-way steel reinforcement grid tied along an earth-retaining wall footing prior to vertical formwork closure and concreting.',
    specs: ['Double Mat Rebar', 'Cover Blocks', 'Shear Tied Grid'],
    image: '/media/gallery/plate-07.webp',
    alt: 'Close-up of a tall double-layer steel reinforcement bar mesh along an excavated retaining wall with timber bottom shuttering',
    layout: 'standard',
  },
  {
    id: '08',
    title: 'Yenugula Nivas — Terrace & Jaali Villa',
    category: 'Villas & Residences',
    discipline: '2D & 3D Elevations',
    phase: 'Client Approval',
    location: 'Visakhapatnam, AP',
    caption:
      'Single-storey custom villa combining terracotta-and-charcoal contrast planes, floral screen panels, rooftop pergola beams, and glass parapet rails.',
    specs: ['Facade Contrast', 'Floral Jaali', 'Terrace Pergola'],
    image: '/media/gallery/plate-08.webp',
    alt: 'Perspective 3D exterior rendering of Yenugula Nivas modern single-storey residence with terrace pergola and floral jaali panel',
    layout: 'wide',
  },
  {
    id: '09',
    title: 'Commercial Retail AutoCAD Floor Plan',
    category: 'Apartments & Planning',
    discipline: '2D CAD & Space Planning',
    phase: 'Working Drawings',
    location: 'Visakhapatnam, AP',
    caption:
      'Detailed AutoCAD zoning layout mapping departmental bays, 1800mm circulation aisles, cash tills, service lift, electrical room, and dual fire exits.',
    specs: ['AutoCAD Drafting', 'Aisle Flow 1800mm', 'Fire & Service Cores'],
    image: '/media/gallery/plate-09.webp',
    alt: '2D AutoCAD retail commercial floor plan on dark background showing departmental bays, fitting rooms, cash tills, service lift, and fire exits',
    layout: 'standard',
    fit: 'contain',
  },
  {
    id: '10',
    title: 'Retaining Cages & Plumbing Conduits',
    category: 'Site & Structural Works',
    discipline: 'Civil Supervision',
    phase: 'Substructure Services',
    location: 'Visakhapatnam, AP',
    caption:
      'Perimeter retaining-wall steel cages rising around the cured foundation slab alongside staged PVC drainage pipes and concealed electrical conduits.',
    specs: ['Retaining Cages', 'MEP Sleeves', 'Slab Curing'],
    image: '/media/gallery/plate-10.webp',
    alt: 'Construction site showing tall retaining-wall steel reinforcement cages around a curing concrete slab with stacked grey PVC conduit pipes',
    layout: 'standard',
  },
  {
    id: '11',
    title: 'Slab Underpinning & Site Engineering',
    category: 'Site & Structural Works',
    discipline: 'Foundation Retrofitting',
    phase: 'Active Site Crew',
    location: 'Visakhapatnam, AP',
    caption:
      'Targeted sub-slab excavation and concrete underpinning executed beneath an existing overhang by our helmeted field crew and site supervisors.',
    specs: ['Underpinning', 'Safety Protocol', 'Material Staging'],
    image: '/media/gallery/plate-11.webp',
    alt: 'Foundation underpinning site with Ramco Supergrade cement bags stacked under a slab overhang alongside a worker in hard hat safety gear',
    layout: 'wide',
  },
  {
    id: '12',
    title: 'Teal & Terracotta Urban Apartment',
    category: 'Apartments & Planning',
    discipline: 'Multi-Storey Facade',
    phase: 'Design Development',
    location: 'Visakhapatnam, AP',
    caption:
      'Four-storey residential block accented with deep teal mullions, brick-textured piers, perforated white jaali screens, and an angled roof canopy.',
    specs: ['Brick & Jaali', '4-Storey Block', 'Roof Canopy'],
    image: '/media/gallery/plate-12.webp',
    alt: '3D exterior rendering of a four-storey modern apartment building featuring teal accents, brick piers, and perforated white screen panels',
    layout: 'standard',
  },
  {
    id: '13',
    title: 'Recessed Louver & Marble Townhouse',
    category: 'Villas & Residences',
    discipline: '3D Architecture',
    phase: 'Facade Visualization',
    location: 'Visakhapatnam, AP',
    caption:
      'Three-storey urban residence wrapping marble-look volumes around deeply recessed planted balconies, vertical screening louvers, and cantilevered soffits.',
    specs: ['Planter Balconies', 'Privacy Louvers', '3-Storey Elevation'],
    image: '/media/gallery/plate-13.webp',
    alt: '3D rendering of a three-storey residence with cream and grey marble cladding, vertical louvers, glass railings, and balcony planters',
    layout: 'standard',
  },
  {
    id: '14',
    title: 'Gunited Shotcrete Retaining Wall & Shoring',
    category: 'Site & Structural Works',
    discipline: 'Geotechnical & RCC',
    phase: 'Soil Stabilization',
    location: 'Visakhapatnam, AP',
    caption:
      'High-pressure shotcrete/guniting applied across a stepped retaining embankment beneath temporary timber prop shoring and water curing lines.',
    specs: ['Guniting / Shotcrete', 'Prop Shoring', 'Moisture Curing'],
    image: '/media/gallery/plate-14.webp',
    alt: 'Shotcrete gunited retaining wall beneath a building slab overhang supported by vertical wooden props with water curing hose on site',
    layout: 'standard',
  },
  {
    id: '15',
    title: 'Twilight Stairwell & Red-Brick Villa',
    category: 'Villas & Residences',
    discipline: 'Lighting & Elevations',
    phase: 'Dusk 3D Study',
    location: 'Visakhapatnam, AP',
    caption:
      'Contemporary three-storey residence lit for twilight study—featuring a double-height perforated stairwell core, terracotta brick, and circular skylight slab.',
    specs: ['Dusk Lighting', 'Brick Stair Core', 'Roof Skylight'],
    image: '/media/gallery/plate-15.webp',
    alt: 'Twilight 3D architectural rendering of a three-storey contemporary house with tall stairwell glass window, red brick cladding, and warm lighting',
    layout: 'wide',
  },
  {
    id: '16',
    title: 'Green House Five-Storey Stilt Block',
    category: 'Apartments & Planning',
    discipline: 'Apartment Architecture',
    phase: 'Exterior Render',
    location: 'Visakhapatnam, AP',
    caption:
      'Balanced multi-family residential facade combining white framing grids, exposed-brick strips, corner planters, and dedicated stilt parking circulation.',
    specs: ['Stilt+4 Massing', 'Brick Accents', 'Corner Planters'],
    image: '/media/gallery/plate-16.webp',
    alt: '3D exterior rendering of a five-storey residential apartment building with white, grey, and brick-toned geometric balcony frames',
    layout: 'standard',
  },
  {
    id: '17',
    title: 'Wide Wood-Slat Duplex Residence',
    category: 'Villas & Residences',
    discipline: 'Residential Planning',
    phase: 'Concept Rendering',
    location: 'Visakhapatnam, AP',
    caption:
      'Horizontal double-frontage duplex elevation pairing warm cedar-tone framing with beige plaster bands, continuous glass balconies, and planter walls.',
    specs: ['Wide Frontage', 'Timber Framing', 'Boundary Planters'],
    image: '/media/gallery/plate-17.webp',
    alt: '3D architectural rendering of a wide two-storey modern duplex villa with wood-slat accents, glass balcony railings, and planter compound wall',
    layout: 'standard',
  },
  {
    id: '18',
    title: 'Diagonal Band & Jaali Apartment',
    category: 'Apartments & Planning',
    discipline: '3D Elevation & Planning',
    phase: 'Multi-Unit Elevation',
    location: 'Visakhapatnam, AP',
    caption:
      'Four-storey (stilt + 3) apartment showcase anchored by crisp diagonal terracotta ribbons, symmetrical glass balconies, and ventilated jaali screens.',
    specs: ['Diagonal Ribbons', 'Stilt + 3 Units', 'Jaali Ventilation'],
    image: '/media/gallery/plate-18.webp',
    alt: '3D exterior rendering of a four-storey modern apartment building with terracotta diagonal facade bands and decorative white jaali screens',
    layout: 'wide',
  },
  {
    id: '19',
    title: 'Geometric Louver Five-Storey Elevation',
    category: 'Apartments & Planning',
    discipline: 'Architectural Design',
    phase: 'Elevation Study',
    location: 'Visakhapatnam, AP',
    caption:
      'Tall multi-storey elevation pairing dark marble stone bays with crisp white vertical privacy louvers, recessed sconces, and landscaped terraces.',
    specs: ['Vertical Louvers', 'Stone Cladding', 'Stilt Access'],
    image: '/media/gallery/plate-19.webp',
    alt: '3D rendering of a five-storey apartment building with white vertical louvers, black marble accent strip, and wood-slat soffits',
    layout: 'standard',
  },
  {
    id: '20',
    title: 'Multi-Pane Stairwell & Roof Garden Villa',
    category: 'Villas & Residences',
    discipline: 'Architecture & Landscape',
    phase: 'Daylight 3D Study',
    location: 'Visakhapatnam, AP',
    caption:
      'Daytime villa elevation highlighting a glazed black-mullioned stairwell tower, horizontal timber soffits, and an integrated top-floor terrace garden.',
    specs: ['Glazed Stair Tower', 'Terrace Lawn', 'Timber Cladding'],
    image: '/media/gallery/plate-20.webp',
    alt: 'Daytime 3D rendering of a three-storey contemporary home featuring a tall black-framed stairwell window, wood cladding, and rooftop garden',
    layout: 'standard',
  },
  {
    id: '21',
    title: 'Retaining Wall Shuttering & Formwork',
    category: 'Site & Structural Works',
    discipline: 'Formwork & Shuttering',
    phase: 'Structural Alignment',
    location: 'Visakhapatnam, AP',
    caption:
      'Precision plywood shuttering and braced vertical timber supports rigged alongside an adjacent structure before concrete pouring.',
    specs: ['Ply Formwork', 'Plumb Bracing', 'Scaffold Rigging'],
    image: '/media/gallery/plate-21.webp',
    alt: 'Retaining wall construction beside a white residential building showing timber and plywood shuttering formwork braced with wooden props',
    layout: 'standard',
  },
  {
    id: '22',
    title: 'Wood-Slat & Marble Stilt Apartment',
    category: 'Apartments & Planning',
    discipline: 'Multi-Storey Residences',
    phase: 'Exterior Package',
    location: 'Visakhapatnam, AP',
    caption:
      'Five-storey urban apartment composition stacking warm horizontal wood panels against dark marble feature bays and slatted safety railings.',
    specs: ['5-Storey Elevation', 'Wood & Marble', 'Compound Gate'],
    image: '/media/gallery/plate-22.webp',
    alt: '3D rendering of a five-storey apartment building with horizontal wood-slat panels, dark marble-look bay, and stilt parking entrance',
    layout: 'standard',
  },
  {
    id: '23',
    title: 'Cast Retaining Wall & Plaster Keying',
    category: 'Site & Structural Works',
    discipline: 'Civil Works & Finishing',
    phase: 'Post-Strike Inspection',
    location: 'Visakhapatnam, AP',
    caption:
      'Freshly stripped reinforced concrete retaining wall scored with diagonal hack marks to ensure high-bond plaster adhesion beneath upper blockwork.',
    specs: ['Dense Concrete', 'Plaster Keying', 'Capped Blockwork'],
    image: '/media/gallery/plate-23.webp',
    alt: 'Freshly cast concrete retaining wall with diagonal chisel marks for plaster keying and upper concrete block masonry beside a finished building',
    layout: 'standard',
  },
  {
    id: '24',
    title: 'Boundary Retaining Wall Blockwork',
    category: 'Site & Structural Works',
    discipline: 'Masonry & Boundary Works',
    phase: 'Perimeter Execution',
    location: 'Visakhapatnam, AP',
    caption:
      'Hollow-core concrete block masonry courses laid cleanly over the cast foundation wall to raise the perimeter retaining boundary.',
    specs: ['Block Masonry', 'Foundation Tie-In', 'Perimeter Wall'],
    image: '/media/gallery/plate-24.webp',
    alt: 'Under-construction retaining boundary wall showing grey concrete blockwork courses built atop a cast earth-retaining foundation wall',
    layout: 'standard',
  },
  {
    id: '25',
    title: 'Scaffolding Along the Parapet',
    category: 'Site & Structural Works',
    discipline: 'Scaffolding',
    phase: 'Exterior Works',
    location: 'Not specified',
    caption: 'A rooftop view shows how the scaffold runs through the narrow gap between the building and the green mesh screen.',
    specs: ['Timber poles', 'Rope lashings', 'Mesh screen'],
    image: '/media/gallery/plate-25.webp',
    alt: 'Looking down past a concrete parapet at rope-bound scaffold poles and green mesh.',
    layout: 'standard',
    aspectRatio: '16 / 9',
  },
  {
    id: '26',
    title: 'Facade Scaffolding & Mesh Screening',
    category: 'Site & Structural Works',
    discipline: 'Scaffolding',
    phase: 'Exterior Works',
    location: 'Not specified',
    caption: 'From ground level, the green mesh extends up the facade with horizontal scaffold poles projecting through the fabric.',
    specs: ['Facade screening', 'Timber scaffold', 'Mesh ties'],
    image: '/media/gallery/plate-26.webp',
    alt: 'Green mesh tied to scaffolding above a narrow passage between buildings.',
    layout: 'standard',
    aspectRatio: '16 / 9',
  },
];
