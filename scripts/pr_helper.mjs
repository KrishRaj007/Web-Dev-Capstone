// Set GITHUB_TOKEN env var before running this script
const TOKEN = process.env.GITHUB_TOKEN;
const REPO_OWNER = 'KrishRaj007';
const REPO_NAME = 'Web-Dev-Capstone';

export async function createPullRequest({ title, head, base = 'main', body }) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'CareerForge-PR-Creator',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, head, base, body }),
  });

  if (res.status === 201) {
    const data = await res.json();
    console.log(`\x1b[32mSuccessfully created PR #${data.number}: ${data.html_url}\x1b[0m`);
    return data;
  } else {
    const err = await res.text();
    throw new Error(`Failed to create PR: HTTP ${res.status} - ${err}`);
  }
}

export async function mergePullRequest(prNumber) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls/${prNumber}/merge`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'CareerForge-PR-Creator',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ merge_method: 'squash' }),
  });

  if (res.status === 200) {
    const data = await res.json();
    console.log(`\x1b[32mMerged PR #${prNumber} successfully!\x1b[0m`);
    return data;
  } else {
    const err = await res.text();
    throw new Error(`Failed to merge PR #${prNumber}: HTTP ${res.status} - ${err}`);
  }
}

// CLI usage: node scripts/pr_helper.mjs create <title> <head> <body> [shouldMerge]
if (process.argv[1]?.endsWith('pr_helper.mjs')) {
  const [,, action, title, head, body, shouldMerge] = process.argv;
  if (action === 'create') {
    const pr = await createPullRequest({ title, head, body });
    if (shouldMerge === 'true' || shouldMerge === '1') {
      await mergePullRequest(pr.number);
    }
  }
}
