import type { RailGarment } from '@/components/ui/product-rail-gallery';

/** Development-only garment demo preserved from the supplied gallery example. */
export const garmentDemoItems: RailGarment[] = [
  {
    id: 'studio-tee',
    name: 'Studio Tee',
    kind: 'tee',
    color: '#6f8f9d',
    trim: '#405f6e',
    tag: 'Cotton',
    details: ['Cut: Regular', 'Fabric: Cotton jersey', 'Care: Machine wash'],
  },
  {
    id: 'field-knit',
    name: 'Field Knit',
    kind: 'knit',
    color: '#8b7d62',
    trim: '#5c513d',
    tag: 'Merino',
    details: ['Cut: Relaxed', 'Fabric: Merino blend', 'Care: Wash cold'],
  },
  {
    id: 'north-hoodie',
    name: 'North Hoodie',
    kind: 'hoodie',
    color: '#42607a',
    trim: '#2a4359',
    tag: 'Fleece',
    details: ['Cut: Regular', 'Fabric: Brushed fleece', 'Care: Machine wash'],
  },
  {
    id: 'atlas-jacket',
    name: 'Atlas Jacket',
    kind: 'jacket',
    color: '#7a5b46',
    trim: '#4f3829',
    tag: 'Outer layer',
    details: ['Cut: Regular', 'Fabric: Woven shell', 'Care: Spot clean'],
  },
];
