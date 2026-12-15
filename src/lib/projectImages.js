// Local project images: drop files into src/assets/projects/ named after the project slug,
// e.g. campusquest.png, vpnlens.jpg, sparklines.png + sparklines-tui.png (shown split).
// Anything without a local file falls back to the original remote screenshot (if any).
const files = import.meta.glob('../assets/projects/*.{png,jpg,jpeg,webp,avif,gif,svg}', {
  eager: true, query: '?url', import: 'default',
})

const bySlug = {}
for (const [path, url] of Object.entries(files)) {
  const slug = path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase()
  bySlug[slug] = url
}

export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// extra slugs that are shown together (split) for one project
const GROUPS = { sparklines: ['sparklines', 'sparklines-tui'] }

export function imagesFor(project) {
  const slug = slugify(project.t)
  const local = (GROUPS[slug] || [slug]).map((s) => bySlug[s]).filter(Boolean)
  if (local.length) return local
  return project.img ? [project.img] : []
}
