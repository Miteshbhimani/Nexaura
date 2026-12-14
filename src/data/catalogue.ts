import rawProducts from './products.json';
import type { CatalogueProduct, CategoryId, SuctionVariant } from '@/types/catalogue';

export const products = rawProducts as CatalogueProduct[];

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  /** General background information, not a catalogue specification. */
  overview: string;
  sourceUrl: string;
}

export const generalSources = {
  plasticPipework: 'https://en.wikipedia.org/wiki/Plastic_pipework',
  irrigation: 'https://en.wikipedia.org/wiki/Irrigation',
  hdpePipe: 'https://en.wikipedia.org/wiki/HDPE_pipe',
  plumbing: 'https://en.wikipedia.org/wiki/Plumbing',
} as const;

export const categories: CategoryDefinition[] = [
  {
    id: 'pvc-suction-hose',
    label: 'PVC suction hoses',
    shortLabel: 'Suction hoses',
    description: 'Corrugated suction hose series in millimetre sizes with 30 m and selected 15 m coils.',
    overview:
      'Flexible corrugated hoses are used to move water, slurry and other media in agricultural and industrial settings. The catalogue lists five suction series with millimetre sizes and coil weights.',
    sourceUrl: generalSources.plasticPipework,
  },
  {
    id: 'pvc-hoses-and-pipes',
    label: 'PVC hoses and pipes',
    shortLabel: 'PVC hoses',
    description: 'Braided, heavy duty, transparent garden and petrol pipe ranges.',
    overview:
      'Braided and transparent PVC pipes are widely used for irrigation, gardening and general fluid transfer. The catalogue groups these by construction, size and colour.',
    sourceUrl: generalSources.irrigation,
  },
  {
    id: 'rigid-pvc-fittings',
    label: 'Rigid PVC fittings',
    shortLabel: 'Rigid fittings',
    description: 'Couplers, elbows, tees, traps and other moulded rigid PVC fittings.',
    overview:
      'Moulded PVC fittings such as elbows, tees, couplers, bends and traps join pipe runs in plumbing and drainage assemblies. Detailed sizes and box quantities are kept in the catalogue table.',
    sourceUrl: generalSources.plasticPipework,
  },
  {
    id: 'swr-selffit',
    label: 'SWR Selffit',
    shortLabel: 'SWR Selffit',
    description: 'SWR drainage fittings in the Selffit range.',
    overview:
      'SWR (soil, waste and rain) drainage fittings carry wastewater and rainwater away from buildings. The Selffit range includes bends, tees, couplers, reducers and traps.',
    sourceUrl: generalSources.plumbing,
  },
  {
    id: 'swr-ringfit',
    label: 'SWR Ringfit',
    shortLabel: 'SWR Ringfit',
    description: 'SWR drainage fittings in the Ringfit range.',
    overview:
      'Ringfit SWR fittings are another jointing style for soil, waste and rain drainage lines, with matching bends, tees, couplers and rings.',
    sourceUrl: generalSources.plumbing,
  },
  {
    id: 'hdpe-pipes',
    label: 'HDPE pipes',
    shortLabel: 'HDPE',
    description: 'HDPE pipe sizes and wall-thickness reference from the catalogue table.',
    overview:
      'HDPE pipe is a flexible plastic pipe used to transfer fluids and gases. Typical uses include water mains, rural irrigation, stormwater and drainage lines. The catalogue carries a wall-thickness reference table on page 15.',
    sourceUrl: generalSources.hdpePipe,
  },
];

export const categoryById = new Map(categories.map((category) => [category.id, category]));

export const featuredSlugs = [
  'com-green',
  'pvc-braided-hose-pipe',
  'rigid-pvc-fittings-elbow',
  'swr-selffit-coupler',
  'hdpe-pipe',
] as const;

export const featuredProducts = featuredSlugs
  .map((slug) => products.find((product) => product.slug === slug))
  .filter((product): product is CatalogueProduct => Boolean(product));

export const company = {
  name: 'Nexaura Polyplast',
  phones: [
    { label: '+91 72019 36066', href: 'tel:+917201936066' },
    { label: '+91 99251 27259', href: 'tel:+919925127259' },
  ],
  whatsapp: {
    label: '+91 72019 36066',
    number: '917201936066',
    href: 'https://wa.me/917201936066',
    messageHref:
      'https://wa.me/917201936066?text=Hello%20Nexaura%20Polyplast%2C%20I%20would%20like%20to%20enquire%20about%20your%20products.',
  },
  email: 'nexaurapolyplast66@gmail.com',
  emailHref: 'mailto:nexaurapolyplast66@gmail.com',
  social: [
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/nexaurapolyplast66?lqvp=anJnN2UyenFkdHd1',
    },
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/share/1FE67GYoU8/?mibextid=wwXIfr',
    },
  ],
  office:
    '506, Icon World Trade, Opp Nand Empire, Near Patidar Chowk, Sadhuvaswani Road, Rajkot, Gujarat 360005',
  unit: 'Radhe Industrial Zone, Jamnagar–Rajkot Highway, near Mota Rampar, Metoda, Gujarat 360110',
  catalogueHref: '/NEXAURA_POLYPLAST_CATALOGUE.pdf',
};

export function getProduct(slug: string | undefined): CatalogueProduct | undefined {
  return slug ? products.find((product) => product.slug === slug) : undefined;
}

/** Human-readable size label that supports both millimetre and inch catalogue entries. */
export function variantSizeLabel(variant: SuctionVariant): string {
  if (typeof variant.sizeMm === 'number' && Number.isFinite(variant.sizeMm)) {
    return `${variant.sizeMm} mm`;
  }
  if (variant.sizeInch) {
    return `${variant.sizeInch} in`;
  }
  return '';
}

export function formatVariant(variant: SuctionVariant): string {
  const size = variantSizeLabel(variant);
  return `${size ? `${size} × ` : ''}${variant.lengthM} m`;
}

export function variantLabel(variant: SuctionVariant): string {
  const size = variantSizeLabel(variant);
  return size ? `${size}, ${variant.lengthM} m coil` : `${variant.lengthM} m coil`;
}

export function relatedProducts(product: CatalogueProduct, limit = 3): CatalogueProduct[] {
  const sameCategory = products.filter(
    (candidate) => candidate.category === product.category && candidate.slug !== product.slug,
  );
  const others = products.filter(
    (candidate) => candidate.category !== product.category && candidate.slug !== product.slug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export interface ProductTechnicalProfile {
  material: string;
  reinforcementOrJoint: string;
  operatingRange: string;
  referenceStandard: string;
  summary: string;
  applications: string[];
  features: string[];
}

const FITTING_ROLE_DESCRIPTIONS: Record<string, { summary: string; applications: string[] }> = {
  elbow: {
    summary: '90° directional fitting designed to route rigid PVC piping cleanly around corners and structural walls.',
    applications: ['90° pipeline turns in plumbing and water distribution', 'Agricultural header and manifold routing', 'Industrial utility water lines'],
  },
  tee: {
    summary: 'Three-way branch fitting for splitting or combining flow across main and secondary rigid PVC lines.',
    applications: ['Branching distribution lines from main supply headers', 'Residential and commercial plumbing risers', 'Irrigation sub-main takeoffs'],
  },
  coupler: {
    summary: 'Straight socket-to-socket sleeve for joining two plain-ended pipes of the same nominal diameter.',
    applications: ['Extending straight pipe runs', 'In-line pipeline repair and replacement', 'Modular irrigation and plumbing assembly'],
  },
  'plain-end-cap': {
    summary: 'Closed-end socket cap used to seal and terminate the end of a rigid PVC pipe run.',
    applications: ['Dead-end pipeline termination', 'Branch line blanking for future expansion', 'Pressure-line end sealing'],
  },
  'reducer-coupler': {
    summary: 'Stepped socket reducer for transitioning smoothly between two different nominal pipe diameters.',
    applications: ['Connecting main headers to smaller branch lines', 'Pump discharge to distribution line transitions', 'Fixture and equipment inlet reductions'],
  },
  'nahani-trap': {
    summary: 'Floor-drain trap fitting engineered to hold a continuous water seal that blocks sewer gases.',
    applications: ['Bathroom and shower floor drainage', 'Utility room and balcony waste outlets', 'Commercial washroom floor drains'],
  },
  'vent-cowl': {
    summary: 'Slotted roof-termination cap fitted atop vertical vent stacks to allow airflow while blocking birds and debris.',
    applications: ['SWR and plumbing vent stack terminations', 'Rooftop odour ventilation outlets', 'Preventing debris ingress in open vent pipes'],
  },
  'p-trap': {
    summary: 'P-shaped water-seal trap connecting horizontal waste outlets to vertical or wall-mounted drainage lines.',
    applications: ['WC, floor-drain, and sanitary fixture traps', 'Preventing backflow of foul gases into interiors', 'Horizontal wall-outlet drainage connections'],
  },
  's-trap': {
    summary: 'S-shaped water-seal trap configured for floor-outlet sanitary drainage connections.',
    applications: ['Floor-outlet sanitary fixture installations', 'Bathroom and utility waste sealing', 'Odour isolation in gravity drainage lines'],
  },
  'q-trap': {
    summary: 'Angled Q-shaped water-seal trap for installations requiring a 45° or sloped outlet orientation.',
    applications: ['Angled sanitary outlet routing', 'Tight-clearance bathroom drainage layouts', 'Gravity waste odour sealing'],
  },
  'bend-87-5': {
    summary: '87.5° drainage bend providing a slight self-cleansing gradient for soil, waste, and rainwater stacks.',
    applications: ['Stack-to-branch directional transitions', 'Offsetting vertical drainage risers', 'External rainwater downcomer routing'],
  },
  'door-bend-87-5': {
    summary: '87.5° drainage bend fitted with a threaded inspection/cleaning door for blockage clearance.',
    applications: ['Accessible turns in multi-storey soil and waste stacks', 'Ground-floor drainage inspection points', 'Kitchen and bathroom main stack bends'],
  },
  'single-tee': {
    summary: 'Single-branch SWR tee connecting a horizontal waste or soil branch into a vertical main stack.',
    applications: ['Floor-level bathroom and kitchen branch tie-ins', 'Rainwater header connections', 'Multi-storey drainage stack junctions'],
  },
  'door-tee': {
    summary: 'Single-branch SWR tee with an integrated screw-cap inspection door opposite the branch.',
    applications: ['High-maintenance kitchen and bathroom stack junctions', 'Periodic rodding and descaling access', 'Commercial building drainage risers'],
  },
  'shoe-bend-45': {
    summary: '45° obtuse bend used at the base of vertical rainwater or waste stacks to redirect flow smoothly.',
    applications: ['Bottom-of-stack rainwater discharge', 'Gentle 45° directional offsets', 'Reducing turbulence at stack transitions'],
  },
  'single-y': {
    summary: '45° angled Y-branch fitting engineered for smooth, low-turbulence entry into main drainage lines.',
    applications: ['Combining two drainage runs with minimal back-pressure', 'Underground and vertical stack branch connections', 'High-flow soil and waste routing'],
  },
  'single-y-with-door': {
    summary: '45° Y-branch fitting with a removable inspection door for easy maintenance at angled junctions.',
    applications: ['Accessible angled branch junctions', 'Commercial kitchen and washroom drainage', 'Blockage inspection in main collectors'],
  },
  reducer: {
    summary: 'Eccentric/concentric SWR reducer connecting 110 mm main lines to 75 mm waste or vent branches.',
    applications: ['Transitioning between 110 mm soil stacks and 75 mm waste lines', 'Vent stack diameter reductions', 'Branch-to-collector sizing'],
  },
  'cross-tee': {
    summary: 'Four-way SWR junction allowing two opposite horizontal branches to enter a single vertical stack.',
    applications: ['Back-to-back bathroom and washroom layouts', 'Space-saving multi-unit apartment shafts', 'Dual-branch drainage collection'],
  },
  'swr-ring': {
    summary: 'Elastomeric rubber sealing ring seated inside Ringfit sockets to create a watertight, flexible push-fit joint.',
    applications: ['Sealing Ringfit SWR pipes and fittings', 'Replacement gasket for push-fit drainage maintenance', 'Absorbing thermal expansion in vertical stacks'],
  },
  'door-cap': {
    summary: 'Threaded inspection cap used to seal access openings on SWR door bends, tees, and cleanouts.',
    applications: ['Sealing inspection ports on SWR Ringfit stacks', 'Replacement cleanout access cap', 'Periodic drain rodding access'],
  },
};

function findFittingRole(slug: string) {
  const sortedKeys = Object.keys(FITTING_ROLE_DESCRIPTIONS).sort((a, b) => b.length - a.length);
  const match = sortedKeys.find((key) => slug.endsWith(key));
  return match ? FITTING_ROLE_DESCRIPTIONS[match] : undefined;
}

export function getProductTechnicalProfile(product: CatalogueProduct): ProductTechnicalProfile {
  if (product.category === 'pvc-suction-hose') {
    return {
      material: 'Plasticized flexible PVC wall with smooth inner bore',
      reinforcementOrJoint: 'Encapsulated rigid PVC spiral helix (anti-collapse)',
      operatingRange: '-5°C to +65°C typical working temperature; vacuum & delivery rated',
      referenceStandard: 'Commercial & Heavy-Duty Agricultural / Industrial Suction',
      summary: `${product.name} is a spiral-reinforced flexible PVC suction and delivery hose designed to withstand negative vacuum pressure without collapsing while maintaining a lightweight, flexible bend radius.`,
      applications: [
        'Agricultural borewell, river, and tank water pumping (centrifugal & trash pumps)',
        'Sprinkler and flood irrigation supply and intake lines',
        'Construction site dewatering, trench drainage, and slurry handling',
        'Industrial mild-chemical, saline water, and dry-bulk granule/powder transfer',
      ],
      features: [
        'Smooth interior bore minimizes friction loss and prevents sediment buildup',
        'Rigid PVC spiral helix resists crushing, kinking, and vacuum collapse',
        'Weather- and UV-resistant outer PVC cover; significantly lighter than rubber hose',
      ],
    };
  }

  if (product.category === 'pvc-hoses-and-pipes') {
    if (product.slug === 'pvc-braided-hose-pipe') {
      return {
        material: 'Three-layer flexible PVC (smooth inner tube + durable outer cover)',
        reinforcementOrJoint: 'High-tensile synthetic polyester yarn braided mesh',
        operatingRange: '-5°C to +65°C typical; higher working/burst pressure than plain tubing',
        referenceStandard: 'Multi-purpose reinforced braided PVC hose (1/2" to 1-1/4")',
        summary: 'Three-layer composite PVC hose reinforced with a tightly woven synthetic yarn braid to resist swelling, twisting, and bursting under pressurized water or air delivery.',
        applications: [
          'Residential, nursery, and commercial garden watering',
          'Pneumatic air compressor lines and workshop tools',
          'Machinery coolant circulation and factory washdown',
          'Construction water supply and agricultural spraying',
        ],
        features: [
          'High-tensile yarn reinforcement prevents radial expansion under pressure',
          'Abrasion- and weather-resistant outer PVC layer in four catalogue colours',
          'Flexible handling with kink resistance across 30 m coils',
        ],
      };
    }

    if (product.slug === 'pvc-heavy-duty-construction-hose') {
      return {
        material: 'Heavy-wall flexible PVC compound for rugged site conditions',
        reinforcementOrJoint: 'Heavy-duty reinforced wall construction (3/4" & 1" sizes)',
        operatingRange: '-5°C to +65°C typical; heavy-duty abrasion & site handling',
        referenceStandard: 'Construction & Civil Site Delivery Hose',
        summary: 'Thick-walled flexible PVC hose engineered for high-wear civil construction environments, wet cutting equipment, and continuous site water transfer.',
        applications: [
          'Construction site water delivery and curing',
          'Wet tile/concrete cutting machine feed lines',
          'Dust suppression and site dewatering',
          'Heavy-duty workshop and industrial washdown',
        ],
        features: [
          'Heavier wall weight (8.6–12.5 Kg per 30 m coil) resists site abrasion',
          'Maintains flexibility across uneven terrain and scaffolding',
          'Available in high-visibility Blue and Yellow catalogue colours',
        ],
      };
    }

    if (product.slug === 'pvc-color-petrol-pipe') {
      return {
        material: 'Flexible translucent/coloured PVC tubing',
        reinforcementOrJoint: 'Single-layer flexible extruded PVC (1/2" to 1-1/4")',
        operatingRange: '-5°C to +60°C typical; verify chemical/fuel compatibility before use',
        referenceStandard: 'Light-duty coloured flexible PVC tubing',
        summary: 'Lightweight, flexible coloured PVC pipe supplied in 30 m coils for general utility, gardening, and light fluid transfer applications.',
        applications: [
          'Domestic and agricultural water transfer',
          'Garden, lawn, and nursery irrigation',
          'Light utility fluid transfer (confirm fluid compatibility on enquiry)',
          'General workshop and property washdown',
        ],
        features: [
          'Lightweight 30 m coils for easy unrolling and storage',
          'Available in Green, Pink, Yellow, and Orange catalogue colours',
          'Smooth inner surface for steady gravity or low-pressure flow',
        ],
      };
    }

    return {
      material: 'Transparent / tinted flexible virgin-grade PVC',
      reinforcementOrJoint: 'Single-layer flexible extruded PVC (1/2" to 1-1/4")',
      operatingRange: '-5°C to +60°C typical outdoor & ambient water temperature',
      referenceStandard: 'Flexible PVC Garden & Utility Pipe',
      summary: 'Colour-transparent flexible PVC garden pipe allowing visual flow monitoring, supplied in 30 m coils for easy handling across lawns, nurseries, and farms.',
      applications: [
        'Residential lawn watering and garden maintenance',
        'Plant nurseries, greenhouses, and landscaping',
        'Car, bike, and outdoor surface washing',
        'Light domestic and agricultural water transfer',
      ],
      features: [
        'Translucent wall lets users visually check water flow',
        'Lightweight, flexible, and easy to coil after use',
        'Supplied in Green, Pink, Yellow, and Orange translucent finishes',
      ],
    };
  }

  if (product.category === 'rigid-pvc-fittings') {
    const role = findFittingRole(product.slug);
    return {
      material: 'Unplasticized Polyvinyl Chloride (uPVC)',
      reinforcementOrJoint: 'Solvent-cement weld socket joint',
      operatingRange: 'Ambient water supply & drainage temperatures (0°C to +60°C)',
      referenceStandard: 'Rigid PVC Plumbing & Drainage Fittings (40 mm – 160 mm)',
      summary:
        role?.summary ??
        'Precision-moulded rigid uPVC fitting engineered for leak-free solvent-weld plumbing, irrigation, and drainage networks.',
      applications: role?.applications ?? [
        'Agricultural and residential water distribution',
        'Rigid PVC plumbing and drainage networks',
        'Industrial cold-water utility lines',
      ],
      features: [
        'Corrosion-, rust-, and scale-resistant uPVC body',
        'Smooth internal bore reduces head loss and prevents clogging',
        'Lightweight and fast to assemble with standard uPVC solvent cement',
      ],
    };
  }

  if (product.category === 'swr-selffit') {
    const role = findFittingRole(product.slug);
    return {
      material: 'Unplasticized Polyvinyl Chloride (uPVC) with UV & impact modifiers',
      reinforcementOrJoint: 'Selfit (Solvent Cement Weld) rigid permanent socket',
      operatingRange: 'Non-pressure gravity Soil, Waste & Rainwater drainage (0°C to +60°C)',
      referenceStandard: 'SWR Drainage Systems (IS 13592 / IS 14735 industry reference)',
      summary:
        role?.summary ??
        'Selfit SWR drainage fitting designed for permanent solvent-cement jointing in concealed and indoor soil, waste, and rainwater lines.',
      applications: role?.applications ?? [
        'Concealed bathroom and kitchen waste branch lines',
        'Indoor gravity soil and waste drainage',
        'Compact plumbing shafts requiring rigid solvent-welded joints',
      ],
      features: [
        'Permanent leak-proof chemical weld via uPVC solvent cement',
        'Smooth inner walls resist scale, grease, and sewage buildup',
        'Immune to rust, corrosion, and common household drain chemicals',
      ],
    };
  }

  if (product.category === 'swr-ringfit') {
    const role = findFittingRole(product.slug);
    return {
      material: 'Unplasticized Polyvinyl Chloride (uPVC) + elastomeric rubber ring',
      reinforcementOrJoint: 'Ringfit (Push-Fit rubber ring) flexible expansion socket',
      operatingRange: 'Non-pressure gravity drainage; absorbs thermal expansion & vibration',
      referenceStandard: 'SWR Ringfit Drainage Systems (IS 13592 / IS 14735 industry reference)',
      summary:
        role?.summary ??
        'Ringfit SWR drainage fitting equipped with a grooved rubber-ring socket that seals tightly while accommodating thermal expansion and building movement.',
      applications: role?.applications ?? [
        'Vertical multi-storey soil and waste main stacks',
        'External building rainwater downcomers exposed to sunlight',
        'Underground drainage lines subject to minor ground movement',
      ],
      features: [
        'Fast push-fit assembly with lubricant—no solvent curing delay',
        'Elastomeric ring acts as an expansion joint to prevent thermal stress cracks',
        'Easy to dismantle or reconfigure during building maintenance',
      ],
    };
  }

  return {
    material: 'High-Density Polyethylene (PE100 / PE80 compound with 2–2.5% carbon black UV stabilizer)',
    reinforcementOrJoint: 'Butt-fusion welding, electrofusion fittings, or compression couplers',
    operatingRange: 'IS 4984:2016 wall-thickness reference (20 mm – 200 mm OD; SDR 41 to SDR 11)',
    referenceStandard: 'IS 4984:2016 Water Supply Reference (confirm SDR / PN class on enquiry)',
    summary:
      'High-Density Polyethylene pipe engineered for pressurized water supply, agricultural lift/micro-irrigation, and submersible pump lines, offering high strength-to-weight ratio and leak-free fusion joints.',
    applications: [
      'Potable and raw water distribution mains',
      'Agricultural submersible/centrifugal pump suction and delivery lines',
      'Drip and sprinkler micro-irrigation main and sub-main lines',
      'Lift irrigation and uneven-terrain buried water networks',
    ],
    features: [
      'Butt-fusion and electrofusion jointing creates monolithic, leak-free pipelines',
      'Carbon-black UV stabilization and blue identification stripes for outdoor/water use',
      'Immune to rust, soil corrosion, and water-hammer surges; flexible in trenches',
    ],
  };
}
