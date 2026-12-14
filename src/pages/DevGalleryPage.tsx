import { ClothingRailHero } from '@/components/ui/product-rail-gallery';
import { garmentDemoItems } from '@/dev/demo';

/** Development-only preview of the original garment presentation. */
export function DevGalleryPage() {
  return (
    <div className="site-container py-12">
      <p className="eyebrow">Development preview</p>
      <h1 className="mt-3 text-3xl font-semibold">Original garment rail</h1>
      <div className="mt-10">
        <ClothingRailHero
          items={garmentDemoItems}
          heading="Garment rail"
          caption="This preview is only available in development builds."
          autoplay={false}
        />
      </div>
    </div>
  );
}
