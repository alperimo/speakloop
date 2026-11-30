# Speakloop asset sources

## Feed photography

Feed photos are temporary visual prompts referenced from the Unsplash image CDN in `src/content/catalog.ts`. Speakloop does not bundle or rehost those photos. Their current URLs identify the images:

| Catalog name | Unsplash image |
| --- | --- |
| `train` | [photo-1750261346474-bebd65e5b6cd](https://images.unsplash.com/photo-1750261346474-bebd65e5b6cd) |
| `city` | [photo-1519608487953-e999c86e7455](https://images.unsplash.com/photo-1519608487953-e999c86e7455) |
| `cafe` | [photo-1445116572660-236099ec97a0](https://images.unsplash.com/photo-1445116572660-236099ec97a0) |
| `friends` | [photo-1529156069898-49953e39b3ac](https://images.unsplash.com/photo-1529156069898-49953e39b3ac) |
| `market` | [photo-1488459716781-31db52582fe9](https://images.unsplash.com/photo-1488459716781-31db52582fe9) |
| `beach` | [photo-1507525428034-b723cf961d3e](https://images.unsplash.com/photo-1507525428034-b723cf961d3e) |
| `kitchen` | [photo-1556911220-e15b29be8c8f](https://images.unsplash.com/photo-1556911220-e15b29be8c8f) |
| `park` | [photo-1470770841072-f978cf4d019e](https://images.unsplash.com/photo-1470770841072-f978cf4d019e) |
| `home` | [photo-1600210492486-724fe5c67fb0](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) |
| `food` | [photo-1546549032-9571cd6b27df](https://images.unsplash.com/photo-1546549032-9571cd6b27df) |
| `street` | [photo-1519501025264-65ba15a82390](https://images.unsplash.com/photo-1519501025264-65ba15a82390) |

The [Unsplash License](https://unsplash.com/license) permits free personal and commercial use without requiring attribution. It does not permit compiling Unsplash images to reproduce a similar or competing image service. Unsplash also notes that copyright permission does not automatically clear every depicted person's likeness, private property, or trademark. These photos are used as small contextual prompts in a speaking-practice product, not as a stock-image library.

These are direct CDN image URLs, not Unsplash API results. If the project switches to the Unsplash API, follow its separate attribution and linking guidelines.

## Join In portraits

Emma, Alex, and Sophie use the three local WebP portraits in `public/avatars/`. They are character art made for Speakloop and are not fetched from the Unsplash URLs above.

## YouTube videos

YouTube clips are embedded from their original YouTube pages. Speakloop does not download, store, or rehost them. The creator and YouTube player remain visible in the embedded player.
