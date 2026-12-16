# strataboot.org

Main landing site and brand assets for **Strataboot** — an open-source, vendor-neutral layered OCI and `bootc` image ecosystem for robotics, drones, and embedded Linux.

## Brand Assets (`assets/brand/`)

| File | Use |
|---|---|
| `strataboot-avatar-512.png` / `-1024.png` | Square `1:1` GitHub & Quay.io organization avatars |
| `strataboot-avatar.svg` | Vector source for the square avatar |
| `strataboot-mark.svg` / `-light.svg` / `-mono.svg` | Transparent V1 vector marks (dark, light, monochrome) |
| `strataboot-wordmark-dark.svg` / `-light.svg` | Horizontal logo lockups (`strataboot`) |
| `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` | Browser & touch icons |
| `og-card.png` (`1200×630`) | Open Graph / GitHub social preview banner |

## Local Preview & Deployment

```bash
# Preview locally
cf dev

# Deploy to Cloudflare Workers Static Assets (strataboot.org)
cf deploy .
```
