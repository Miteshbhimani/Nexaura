# External research and added content

Research carried out 2026-12-07 at the user's request to add more content from the internet.

## Contextual photography

Two openly licensed images were downloaded into `public/images/context/` and are shown as **contextual** images on the Products page (`src/components/sections/ProductKnowledge.tsx`):

| File | Source | License | Use |
| --- | --- | --- | --- |
| `irrigation-pivot.webp` | https://images.unsplash.com/photo-1600266189529-58cc5dc3d63d | Unsplash License | Irrigation equipment context |
| `irrigated-field.webp` | https://images.unsplash.com/photo-1569817254398-908cdf243100 | Unsplash License | Irrigated farmland context |

Both were checked by loading the files and viewing them before use. They are not presented as Nexaura products, factory images or customer sites.

## General product information

Category overviews were added to `src/data/catalogue.ts` and shown in the Product Knowledge section plus a clearly labelled card on each product detail page. Sources:

- https://en.wikipedia.org/wiki/Plastic_pipework — general definition and uses of plastic pipe.
- https://en.wikipedia.org/wiki/Irrigation — irrigation methods and water distribution context.
- https://en.wikipedia.org/wiki/HDPE_pipe — HDPE pipe uses (water mains, rural irrigation, stormwater/drainage).
- https://en.wikipedia.org/wiki/Plumbing — drainage and fitting context.

The copy is deliberately general and is labelled as background information, not a catalogue specification.

## Deliberately not added

- Competitor or manufacturer product photos found online: no licence to reuse them as Nexaura product imagery, and they could misrepresent what is actually supplied.
- Prices, certifications, client logos, factory claims, stock or delivery promises from other websites: these remain excluded by the sourcing rules.
- Unverified dimensions, pressure ratings or SDR values: the catalogue PDF stays the authority, and fitting/HDPE tables remain linked rather than re-typed.
- Testimonials or "trusted by" logos: the brief excludes unsourced social proof.

If the user can supply licensed product photography or approved technical data from a named source, those can be added with the appropriate attribution.
