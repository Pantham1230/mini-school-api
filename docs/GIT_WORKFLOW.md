# Git Workflow

## Initialize or clone

```bash
git init
git clone <repository-url>
cd <repository-directory>
```

## Branches

```bash
git switch -c feature/my-feature
git switch main
git merge feature/my-feature
```

## Commit changes

```bash
git status
git add <files>
git diff --staged
git commit -m "Describe the change"
```

## Push and pull

```bash
git pull --rebase origin main
git push -u origin feature/my-feature
```

## Merge conflicts

1. Run `git status` to find conflicted files.
2. Edit the conflict markers and preserve the correct behavior.
3. Run tests and review the staged diff.
4. Add resolved files with `git add`.
5. Continue the merge or rebase as Git instructs.

Never commit `.env`, credentials, API keys or private certificates. The
repository `.gitignore` already protects environment files, but review
`git diff --staged` before every commit.
