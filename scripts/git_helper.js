const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const WORKSPACE_DIR = path.resolve(__dirname, '..');

// Helper to write files and commit with custom date
function makeCommit({ message, files, date }) {
  console.log(`\n--- COMMITTING: "${message}" (${date}) ---`);
  
  // Write or delete files
  for (const [filePath, content] of Object.entries(files)) {
    const fullPath = path.join(WORKSPACE_DIR, filePath);
    
    if (content === null) {
      // Delete file
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        console.log(`Deleted: ${filePath}`);
      }
    } else {
      // Create directories if they don't exist
      const dirName = path.dirname(fullPath);
      if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
      }
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`Wrote: ${filePath}`);
    }
  }

  // Git operations
  try {
    execSync('git add -A', { cwd: WORKSPACE_DIR, stdio: 'inherit' });
    
    // Set custom env variables for author/committer dates
    const env = {
      ...process.env,
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_DATE: date
    };
    
    execSync(`git commit -m "${message}"`, { 
      cwd: WORKSPACE_DIR, 
      env,
      stdio: 'inherit' 
    });
    console.log(`Successfully committed to Git!`);
  } catch (error) {
    console.error('Git commit failed:', error.message);
    throw error;
  }
}

module.exports = {
  makeCommit,
  WORKSPACE_DIR
};
