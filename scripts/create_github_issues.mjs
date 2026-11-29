import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_OWNER = 'KrishRaj007';
const REPO_NAME = 'Web-Dev-Capstone';
const isDryRun = process.argv.includes('--dry-run');
const TOKEN = process.env.GITHUB_TOKEN;

if (!TOKEN && !isDryRun) {
  console.error('\x1b[31m[ERROR] GITHUB_TOKEN environment variable is missing.\x1b[0m');
  console.log('\nTo run this script:');
  console.log('1. Generate a token at: https://github.com/settings/tokens (classic with "repo" or fine-grained with "Issues: Read and write")');
  console.log('2. Set it in PowerShell:');
  console.log('   $env:GITHUB_TOKEN="ghp_your_token_here"');
  console.log('3. Run:');
  console.log('   node scripts/create_github_issues.mjs\n');
  process.exit(1);
}

const markdownPath = path.resolve(__dirname, '..', 'GITHUB_ISSUES.md');
if (!fs.existsSync(markdownPath)) {
  console.error(`\x1b[31m[ERROR] Could not find GITHUB_ISSUES.md at ${markdownPath}\x1b[0m`);
  process.exit(1);
}

const markdownContent = fs.readFileSync(markdownPath, 'utf-8');

// Parse issues
const issueRegex = /### Issue #(P\d+-\d+):\s*(.+)\n([\s\S]*?)(?=(?:### Issue #P\d+-\d+:|$))/g;
const issues = [];

let match;
while ((match = issueRegex.exec(markdownContent)) !== null) {
  const issueId = match[1];
  const title = match[2].trim();
  const rawBody = match[3].trim();

  // Extract labels
  const labelMatch = rawBody.match(/- \*\*Labels\*\*:\s*([^\n]+)/);
  const labels = labelMatch
    ? labelMatch[1].split(',').map((l) => l.trim().replace(/`/g, ''))
    : [];

  issues.push({
    issueId,
    title: `[${issueId}] ${title}`,
    body: `### Reference: ${issueId}\n\n${rawBody}\n\n---\n*Created automatically via CareerForge Capstone Setup*`,
    labels,
  });
}

console.log(`\x1b[36mFound ${issues.length} issues in GITHUB_ISSUES.md to open on https://github.com/${REPO_OWNER}/${REPO_NAME}\x1b[0m\n`);

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createIssue(issue, index) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`;
  
  const payload = {
    title: issue.title,
    body: issue.body,
    labels: issue.labels,
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'CareerForge-Issue-Creator',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 201) {
      const data = await response.json();
      console.log(`\x1b[32m[${index + 1}/${issues.length}] Created #${data.number}: ${issue.title} -> ${data.html_url}\x1b[0m`);
      return true;
    } else if (response.status === 403) {
      const err = await response.text();
      if (err.includes('rate limit') || err.includes('abuse')) {
        console.warn(`\x1b[33mRate limit hit. Pausing 30 seconds before retrying issue ${issue.issueId}...\x1b[0m`);
        await sleep(30000);
        return createIssue(issue, index);
      }
      console.error(`\x1b[31m[${index + 1}/${issues.length}] Forbidden on "${issue.title}": ${err}\x1b[0m`);
      return false;
    } else {
      const err = await response.text();
      console.error(`\x1b[31m[${index + 1}/${issues.length}] Failed to create "${issue.title}": HTTP ${response.status} - ${err}\x1b[0m`);
      return false;
    }
  } catch (error) {
    console.error(`\x1b[31m[${index + 1}/${issues.length}] Network error on "${issue.title}": ${error.message}\x1b[0m`);
    return false;
  }
}

async function run() {
  if (isDryRun) {
    console.log(`\x1b[33m[DRY RUN] Parsed ${issues.length} issues successfully:\x1b[0m`);
    for (let i = 0; i < Math.min(5, issues.length); i++) {
      console.log(`  - ${issues[i].title} (Labels: ${issues[i].labels.join(', ')})`);
    }
    console.log(`  ... and ${issues.length - 5} more issues.`);
    console.log(`\n\x1b[32mDry run complete. Ready to publish when GITHUB_TOKEN is provided.\x1b[0m`);
    return;
  }

  let createdCount = 0;
  for (let i = 0; i < issues.length; i++) {
    const success = await createIssue(issues[i], i);
    if (success) createdCount++;
    // Polite delay to avoid GitHub secondary rate limits
    await sleep(750);
  }

  console.log(`\n\x1b[32mSuccessfully created ${createdCount}/${issues.length} issues on GitHub!\x1b[0m`);
}

run();
