// Creates the GitHub draft release before electron-builder uploads to it.
// electron-builder uploads files in parallel, and when no release exists yet each upload
// creates its own draft, so files end up split across duplicate drafts. With the draft
// already there, every upload finds it and goes into the same release.
import { readFileSync } from 'node:fs'

const token = process.env.GH_TOKEN
if (!token) {
  console.error('GH_TOKEN is not set. See RELEASES.md.')
  process.exit(1)
}

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const config = readFileSync(new URL('../electron-builder.yml', import.meta.url), 'utf8')
const owner = config.match(/^\s+owner:\s*(\S+)/m)?.[1]
const repo = config.match(/^\s+repo:\s*(\S+)/m)?.[1]
if (!owner || !repo) {
  console.error('Could not read publish owner/repo from electron-builder.yml.')
  process.exit(1)
}

const tag = `v${version}`
const api = `https://api.github.com/repos/${owner}/${repo}/releases`
const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type -- plain JS file, no types
async function call(url, init) {
  const res = await fetch(url, { ...init, headers })
  if (!res.ok)
    throw new Error(`${init?.method ?? 'GET'} ${url} failed: ${res.status} ${await res.text()}`)
  return res.json()
}

// The list includes drafts (the tags endpoint doesn't), so check it for this version.
const existing = (await call(`${api}?per_page=100`)).find((r) => r.tag_name === tag)
if (existing) {
  console.log(
    `${existing.draft ? 'Draft' : 'Published'} release ${tag} already exists, not creating another.`
  )
} else {
  await call(api, {
    method: 'POST',
    body: JSON.stringify({ tag_name: tag, name: version, draft: true })
  })
  console.log(`Created draft release ${tag}.`)
}
