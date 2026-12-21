<!-- posture-class: level1-documentation-profile -->

# Tier-2 documented facts: the statements every served cell carries

Every Tier-2 capability credential on this site that carries a documented structural cell also carries a `notice` object inside its signed subject. The notice repeats the statements below verbatim, names its profile class in a machine-readable `kind` field, and points to this page. This page is the full statement; the notice is its copy in each response.

## Documentation profile (`kind`: `documentation_profile`)

This is a documentation profile, not a recommendation: every cell states what a specification or an operator's own documentation says, no number in this document was produced by executing a payment, no rail is endorsed, no ordering implies a best buy, and no rail is being suggested for use.

Every documentation-derived cell cites the primary source it rests on, by URL, with the date it was retrieved.

Rails are listed alphabetically by rail name. That ordering is fixed and carries no performance meaning.

The same thirteen questions were put to all six rails, in the same fixed order, against each rail's own primary documentation: "Who pays the network fee" on 2026-12-20, "Restitution kinds (refund support)" between 2026-12-19 and 2026-12-21, "Offline verifiability" on 2026-10-10, and the other ten on 2026-10-09; each source's own retrieval date is given beside it.

## Fee-adjacent cells (`kind`: `fee_quotation`)

The fee fields and the fee-bearer cell (who pays the network fee for a payment) carry these statements as well:

These fee facts are a quotation of published fee documentation, not a recommendation: no rail is endorsed, no ordering implies a best buy, and no rail is being suggested for use.

Each fee fact is quoted from the rail's own published fee documentation at the source URL given beside it, retrieved on 2026-12-20.

Every rail's fee facts are quoted from that rail's own published fee documentation, retrieved on the same date by the same procedure.

## Which documents count, and how they were read

This section is on this page only; no credential's notice carries it.

A cell counts the protocol's own documents, the network's own documents, and the documentation of the facilitator the rail list names for that rail; where the rail list names no facilitator, no facilitator's documentation is counted.

On 2026-12-20 and 2026-12-21 the pages at solana.com refused automated reads (HTTP 429, too many requests), so the six cited pages, cited eight times in the rows listed below, were read from the published source files the pages are built from, at the repository commit given for each; each keeps its cited page address and the date it was read.

- x402 on Solana, Who pays the network fee, read 2026-12-20: <https://solana.com/docs/core/fees/fee-structure.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/core/fees/fee-structure.mdx>
- x402 on Solana, Who pays the network fee, read 2026-12-20: <https://solana.com/docs/payments/agentic-payments/x402.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/payments/agentic-payments/x402/index.mdx>
- x402 on Solana, Who pays the network fee, read 2026-12-20: <https://solana.com/docs/tools/kora/guides/x402.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/tools/kora/guides/x402.mdx>
- x402 on Solana, Who pays the network fee, read 2026-12-20: <https://solana.com/docs/tools/x402-facilitator.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/tools/x402-facilitator.mdx>
- x402 on Solana, Restitution kinds (refund support), read 2026-12-20: <https://solana.com/docs/payments/agentic-payments/x402.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/payments/agentic-payments/x402/index.mdx>
- x402 on Solana, Restitution kinds (refund support), read 2026-12-20: <https://solana.com/docs/tools/x402-facilitator.md> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/tools/x402-facilitator.mdx>
- x402 on Solana, Restitution kinds (refund support), read 2026-12-21: <https://solana.com/developers/docs/payments/paywall-api> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/content/docs/en/payments/paywall-api.mdx>
- x402 on Solana, Restitution kinds (refund support), read 2026-12-21: <https://solana.com/llms-full.txt> read from <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/src/app/llms-full.txt/route.ts> (the route above, the page renderer <https://raw.githubusercontent.com/solana-foundation/solana-com/248ae2165b1c3999f962915fa162bee1627abcc5/apps/docs/src/lib/docs/llms.ts>, the 549 English documentation and learn pages it includes and the 224 snippet files those pages inline, each read as a raw file at the same commit; the Request for Startups briefs the route places before the documentation were not read)

## How to read a cell

Each cell carries a value, a disposition, a short statement and a provenance object.

- **Provenance label**, from a fixed set of three: documentation-derived, measured, void. No Tier-2 cell carries the label measured.
- **Disposition**, reported separately from the label: positive (a primary source states the property); confirmed absence (a primary source on the subject was read and does not define the property, which is a finding about that source, not a gap in the reading); partial absence (one half of the question is stated and the other is not); void (the property cannot be established either way from the documents read).
- **Profile**, in each cell's provenance: `documentation_profile` or `fee_quotation`, so a cell read on its own still names the statements that govern it.
- **Sources**: every URL the cell rests on, each with its retrieval date, including documents read that did not answer the question.

The record shape is defined by the shared contract's schema at <https://everydayai.link/schema/contract/1.0/capability>, which pins five of the statements above byte for byte: the documentation profile, sources and ordering statements, and the two fee statements that carry no date. Nothing on this page or in any Tier-2 cell is a measurement, and nothing here is a route to transact.
