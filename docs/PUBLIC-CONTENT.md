# Portfolio content source

The private Second Brain repository owns editable portfolio records under
`80-Public-Portfolio/records/`. Each Markdown file declares an `id` matching
its collection-relative path, for example
`contributions/dbs-coding-camp-2026`. That folder also owns referenced files
under `public/media/` and `public/sketches/`. Older notes under `drafts/` are
preserved but are not an Astro input.

Markdown and Git are the canonical content system. Obsidian (including the
existing `obsidian-git` plugin), GitHub, and existing development tools are
interchangeable editing interfaces over the same source. No separate CMS or
content repository is part of the publishing architecture; Sveltia, Decap, and
a custom CMS are not introduced.

The public site repository owns Astro code, schemas, checks, and deployment.
It reads the private source from the sibling
`../second-brain/80-Public-Portfolio` checkout locally. Set
`PORTFOLIO_SOURCE_ROOT` when the repositories are checked out elsewhere. CI
sparsely checks out only `80-Public-Portfolio` and sets that variable to its
checkout path. Builds fail when the source records are missing.

Every record in the private source must declare `publication_status` as
`draft`, `review`, `ready`, or `published`. Local preview includes every
status. Production and manual publish builds include only records with
`publication_status: published`. `draft`, `review`, and `ready` are preview-only.
Markdown metadata is the single publication authority.
Private owner notes do not belong in this source folder; keep them in their
normal Second Brain owners.
Production stages only assets referenced by published records; fixture-only
records cannot be published. Published dependencies must also be published. A preview build
may include the backlog and its media, so its artifact is for local review.

Private Obsidian owner notes remain separate from this portfolio source. When a
private note becomes a public candidate, extract a public-safe record into this
folder; the site reads only this source folder, never the private owner note.
An owner may
link to an approved public record through an HTTPS `public_sources` URL. Review
wording, evidence, attribution, permissions, and media before setting
`publication_status: published`. Published HTML and assets are public even though the content
Git repository is private.

External Medium and DEV writing is provider-owned and never copied into this
directory. The normalized feed adapters live in `src/lib/external-writing.ts`;
`src/data/external-writing.ts` contains only provider configuration and
portfolio-owned relationship overrides. LinkedIn is the exception: it has no
suitable public read feed, so reviewed link cards remain manual under
`80-Public-Portfolio/records/social/`.

The portfolio offers a reading convenience layer for supported self-authored posts: Medium pages
use the provider body fetched during the build, while the static DEV reader shell fetches the
selected article in the visitor's browser. Both use a small HTML allowlist, retain a prominent
original-provider link, use the provider URL as canonical, and permit only HTTPS remote images
with lazy loading. Provider bodies are never committed as portfolio records; a body-rendering
failure leaves the original link available.

Keep private evidence, drafts, and original editable media in their existing
owners. Reviewed derivatives belong under `80-Public-Portfolio/public/media/<record-id>/` and are
referenced by a record's `media` array.
