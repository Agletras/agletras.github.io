import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const dist = path.join(process.cwd(), 'dist')
assert(fs.existsSync(dist), 'Build output must exist before tests run')
for (const page of ['index.html','services/index.html','pricing/index.html','sample-report/index.html','agletras-mcp/index.html','about/index.html','contact/index.html','privacy/index.html','terms/index.html']) {
  const file = path.join(dist, page)
  assert(fs.existsSync(file), `Expected page ${page}`)
  assert(fs.statSync(file).size > 0, `Page ${page} must not be empty`)
}
const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const homeText = home.replaceAll('&amp;', '&')
for (const phrase of ['Turn complex information into practical business decisions.','Check a company or supplier before you pay or sign.','Consultants','Law firms','Builders','Agencies and research firms','SMEs','Research & Market Intelligence','Business & Evidence Intelligence','AI Research & Workflow Automation','Make better decisions with better information.']) {
  assert(homeText.includes(phrase), `Homepage missing: ${phrase}`)
}
assert(home.includes('<title>Agletras | Business Research &amp; Company Checks in India</title>'), 'Homepage title must match the approved SEO title')
const description = home.match(/<meta name="description" content="([^"]+)"/)?.[1] || ''
assert(description.length > 0 && description.length < 160, 'Homepage meta description must be under 160 characters')
const mcp = fs.readFileSync(path.join(dist, 'agletras-mcp/index.html'), 'utf8')
assert(mcp.includes('38 tools'), 'MCP page must show 38 tools')
assert(mcp.includes('DuckDuckGo') && mcp.includes('Wikipedia API'), 'MCP page must disclose external search providers')
assert(mcp.includes('does not guarantee'), 'MCP page must state verification does not guarantee truth')
assert(mcp.includes('only when a user starts it'), 'MCP page must state checks are manually triggered')
assert(!/40 tools/i.test(mcp), 'MCP page must not claim 40 tools')
assert(!/provides\\s+continuous monitoring/i.test(mcp), 'MCP page must not promise automatic monitoring')
const pricing = fs.readFileSync(path.join(dist, 'pricing/index.html'), 'utf8')
for (const price of ['INR 3,000–5,000','INR 10,000–20,000','From INR 5,000','50% advance payment']) assert(pricing.includes(price), `Pricing page missing ${price}`)
const sample = fs.readFileSync(path.join(dist, 'sample-report/index.html'), 'utf8')
assert(sample.includes('Template only'), 'Sample report must be labelled as a template')
assert(sample.includes('Sources with dates'), 'Sample report must include dated sources')
assert(sample.includes('Limitations'), 'Sample report must include limitations')
const contact = fs.readFileSync(path.join(dist, 'contact/index.html'), 'utf8')
for (const field of ['name','email','phone','service','details','consent']) assert(contact.includes(`name="${field}"`), `Contact form missing field ${field}`)
assert(contact.includes('Open email draft'), 'Contact form must provide an enabled mailto action')
assert(contact.includes('mailto:info.agletras@gmail.com'), 'Contact form must address the Agletras inbox directly')
assert(contact.includes('press Send'), 'Contact form must explain the visitor sends from their email app')
assert(!contact.includes('Form delivery setup pending'), 'Contact form must not remain disabled pending DNS')
assert(!contact.includes('cf-turnstile'), 'Mailto form must not load unused third-party Turnstile scripts')
const privacy = fs.readFileSync(path.join(dist, 'privacy/index.html'), 'utf8')
assert(privacy.includes('press Send in their email application'), 'Privacy policy must describe the direct-email workflow')
assert(privacy.includes('does not send form contents to a hosted form processor'), 'Privacy policy must disclose no hosted form processor')
console.log('✓ Agletras consultancy pages, claims, prices, SEO, report template, direct-email contact form and matching privacy notice verified.')
