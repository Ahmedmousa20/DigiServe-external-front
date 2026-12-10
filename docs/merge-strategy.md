# Merge Strategy

## Merge Methods

### Squash and Merge (Preferred)
**When to use:**
- Feature branches into `dev`
- Small bug fixes
- Single-purpose changes

**Benefits:**
- Clean, linear history
- Single commit per feature
- Easy to revert changes
- Simplified changelog generation

**Process:**
1. All commits in PR are squashed into one
2. Commit message follows conventional format
3. Original branch is automatically deleted

### Merge Commit
**When to use:**
- Release branches into `main`
- Hotfix branches
- When preserving commit history is important

**Benefits:**
- Preserves complete development history
- Shows merge points clearly
- Maintains context of parallel development

### Rebase and Merge
**When to use:**
- Small, clean PRs with good commit messages
- When linear history is desired without squashing
- Individual commits have value

**Requirements:**
- All commits must have meaningful messages
- No merge commits in the PR
- Clean, logical commit sequence

## Commit Message Standards

### Conventional Commits Format
```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

### Examples
```
feat(auth): add user login functionality

fix(validation): resolve email format validation issue

docs: update API documentation for user endpoints

style(components): format button component code

refactor(services): simplify user data service logic
```

## Merge Requirements

### All Merges
- [ ] All CI checks pass
- [ ] Required reviewers approved
- [ ] No merge conflicts
- [ ] Branch is up to date with target

### Feature to Dev
- [ ] Squash and merge preferred
- [ ] Single approval from frontend team
- [ ] All tests pass
- [ ] Linting passes

### Dev to Main
- [ ] Merge commit required
- [ ] Two approvals (including senior developer)
- [ ] Full test suite passes
- [ ] Performance benchmarks met
- [ ] Security scan passes

### Hotfix Merges
- [ ] Can use any merge method
- [ ] Single approval from senior developer or DevOps
- [ ] Critical tests pass
- [ ] Post-merge monitoring required

## Conflict Resolution

### Prevention
- Keep branches up to date with target
- Regular rebasing of long-running features
- Coordinate changes in shared files

### Resolution Process
1. Pull latest changes from target branch
2. Resolve conflicts locally
3. Test thoroughly after resolution
4. Push resolved changes
5. Request re-review if significant changes

### Complex Conflicts
- Involve original authors of conflicting code
- Consider pair programming for resolution
- Document resolution decisions
- Add tests to prevent similar conflicts