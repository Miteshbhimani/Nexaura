export type CategoryId =
  | 'pvc-suction-hose'
  | 'pvc-hoses-and-pipes'
  | 'rigid-pvc-fittings'
  | 'swr-selffit'
  | 'swr-ringfit'
  | 'hdpe-pipes';

export interface SuctionVariant {
  /** Metric hose diameter, when the catalogue lists the size in millimetres. */
  sizeMm?: number;
  /** Imperial hose diameter, when the catalogue lists the size in inches. */
  sizeInch?: string;
  lengthM: number;
  /** Catalogue weight range in kilograms, as printed on the cited source page. */
  weightKg: [number, number];
}

export interface CatalogueProduct {
  slug: string;
  name: string;
  category: CategoryId;
  sourcePage: number;
  image: string;
  colors?: string[];
  variants?: SuctionVariant[];
  specificationStatus?: 'refer-to-catalogue-page';
}
