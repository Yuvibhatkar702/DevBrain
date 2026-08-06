export function getGitContent(topicTitle: string, moduleTitle: string): string {
  const contentMap: Record<string, string> = {
    // Module 1
    "What is Version Control?": `
      <h2>⚡ What is Version Control?</h2>
      <p><strong>Version Control</strong> (or Source Control) is a system that records changes to a file or set of files over time so that you can recall specific versions later. It allows multiple developers to collaborate on a single project without overwriting each other's work.</p>
      <h3>🎯 Key Benefits</h3>
      <ul>
        <li><strong>Collaboration:</strong> Multiple people can work on the same codebase simultaneously.</li>
        <li><strong>History:</strong> Every change is tracked (who made it, when, and why).</li>
        <li><strong>Revert/Undo:</strong> You can easily roll back to a previous stable state if a bug is introduced.</li>
        <li><strong>Branching:</strong> Experimental features can be developed in isolation without breaking the main product.</li>
      </ul>
    `,
    "Git vs SVN": `
      <h2>⚡ Git vs SVN</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Git</th><th>SVN (Subversion)</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Architecture</strong></td><td>Distributed Version Control System (DVCS).</td><td>Centralized Version Control System (CVCS).</td></tr>
          <tr><td><strong>Local Repository</strong></td><td>Every developer has a full local copy of the repository history.</td><td>Developers only have the working copy; history relies on the central server.</td></tr>
          <tr><td><strong>Offline Work</strong></td><td>Full commits, branching, and logs work offline.</td><td>Requires a network connection to commit or view history.</td></tr>
          <tr><td><strong>Speed</strong></td><td>Extremely fast (most operations are local).</td><td>Slower (requires network trips for most operations).</td></tr>
        </tbody>
      </table>
    `,
    
    // Core Concepts
    "Working Directory, Staging Area, Local Repo": `
      <h2>⚡ Git's Three Main States</h2>
      <p>Files in Git reside in one of three main conceptual areas:</p>
      <ol>
        <li><strong>Working Directory:</strong> The single checkout of one version of the project. This is where you actually edit files on your disk.</li>
        <li><strong>Staging Area (Index):</strong> A file (usually contained in your Git directory) that stores information about what will go into your next commit.</li>
        <li><strong>Local Repository (HEAD):</strong> Where Git stores the metadata and object database for your project. This is the history of your commits.</li>
      </ol>
      <p><em>Workflow:</em> You modify files in your working directory &rarr; you stage them (<code>git add</code>) &rarr; you commit them to the local repo (<code>git commit</code>).</p>
    `,

    // Commands
    "git add": `
      <h2>⚡ git add</h2>
      <p>The <code>git add</code> command moves changes from the <strong>Working Directory</strong> to the <strong>Staging Area</strong>. It tells Git that you want to include updates to a particular file in the next commit.</p>
      <h3>🎯 Usage</h3>
      <ul>
        <li><code>git add file.txt</code> : Stages a specific file.</li>
        <li><code>git add .</code> : Stages all new, modified, and deleted files in the current directory.</li>
        <li><code>git add -p</code> : Interactively stages "hunks" (chunks) of code, allowing you to selectively stage parts of a file.</li>
      </ul>
    `,
    "git commit": `
      <h2>⚡ git commit</h2>
      <p>The <code>git commit</code> command captures a snapshot of the project's currently staged changes. Committed snapshots can be thought of as "safe" versions of a project—Git will never change them unless you explicitly ask it to.</p>
      <h3>🎯 Usage</h3>
      <ul>
        <li><code>git commit -m "Commit message"</code> : Commits staged changes with a descriptive message.</li>
        <li><code>git commit --amend</code> : Modifies the very last commit (useful for fixing a typo in the commit message or adding a file you forgot to stage).</li>
      </ul>
    `,
    
    // Branching & Merging
    "git merge vs git rebase": `
      <h2>⚡ git merge vs git rebase</h2>
      <p>Both commands are designed to integrate changes from one branch into another, but they do it in very different ways.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>git merge</th><th>git rebase</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Operation</strong></td><td>Creates a new "merge commit" that ties the two histories together.</td><td>Moves (or replays) a sequence of commits to a new base commit.</td></tr>
          <tr><td><strong>History Tree</strong></td><td>Preserves the exact history, including feature branches (can look messy).</td><td>Rewrites history to create a perfectly linear project history.</td></tr>
          <tr><td><strong>Safety</strong></td><td>Non-destructive. Safe for shared/public branches.</td><td>Destructive (rewrites history). <strong>Never rebase a public/shared branch!</strong></td></tr>
        </tbody>
      </table>
    `,
    "git reset (--soft, --mixed, --hard)": `
      <h2>⚡ git reset</h2>
      <p>The <code>git reset</code> command is a powerful tool used to undo local changes. It essentially moves the <code>HEAD</code> pointer backwards in time.</p>
      <h3>🎯 Modes</h3>
      <ul>
        <li><code>git reset --soft HEAD~1</code> : Moves HEAD back one commit, but leaves the files in your Staging Area and Working Directory untouched. (Best for rewriting a commit message).</li>
        <li><code>git reset --mixed HEAD~1</code> (Default): Moves HEAD back, un-stages the files (removes from Staging Area), but keeps the changes in your Working Directory.</li>
        <li><code>git reset --hard HEAD~1</code> : <strong>DANGEROUS.</strong> Moves HEAD back and completely deletes any uncommitted changes in your Working Directory. You will lose work!</li>
      </ul>
    `
  };

  if (contentMap[topicTitle]) {
    return contentMap[topicTitle];
  }

  // Smart fallback for "vs" topics
  if (topicTitle.toLowerCase().includes(' vs ') || topicTitle.toLowerCase().includes('difference')) {
    const parts = topicTitle.split(/ vs /i);
    const termA = parts[0] ? parts[0].trim() : 'Command A';
    const termB = parts[1] ? parts[1].trim() : 'Command B';
    return `
      <h2>⚡ Git Comparison: \${termA} vs \${termB}</h2>
      <p>Understanding the difference between <strong>\${termA}</strong> and <strong>\${termB}</strong> is crucial for maintaining a clean and collaborative Git history.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Comparison Criteria</th><th>\${termA}</th><th>\${termB}</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Impact on History</strong></td><td>Usually preserves chronological commit history</td><td>May alter, rewrite, or stash history temporarily</td></tr>
          <tr><td><strong>Collaboration Safety</strong></td><td>Safe for public branches</td><td>Use with caution on shared branches</td></tr>
          <tr><td><strong>Primary Goal</strong></td><td>Integration and saving state</td><td>Cleaning up history or isolating changes</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>Git offers multiple ways to achieve the same result. Use <strong>\${termA}</strong> when you want standard integration, and <strong>\${termB}</strong> when you need specialized workflow management.</p>
    `;
  }

  return `
    <h2>⚡ \${topicTitle}</h2>
    <p><strong>\${topicTitle}</strong> is a key concept within <em>\${moduleTitle}</em>.</p>
    
    <h3>🎯 Core Concepts & Usage</h3>
    <p>In distributed version control, understanding this concept allows you to manage code collaboration, track bugs, and safely test experimental features without affecting the main production codebase.</p>
    
    <ul>
      <li><strong>Local vs Remote:</strong> Be aware if this command/concept operates only on your local <code>.git</code> directory or if it communicates with a remote server (like GitHub/GitLab).</li>
      <li><strong>Destructiveness:</strong> Always check if this operation can permanently overwrite uncommitted work in your working directory.</li>
    </ul>

    <h3>💡 Pro Tip</h3>
    <p>Many advanced Git users alias <strong>\${topicTitle}</strong> commands in their <code>~/.gitconfig</code> to speed up daily terminal workflows. Mastering this separates junior developers from senior engineers who can quickly untangle merge conflicts and detached HEAD states.</p>
  `;
}
