# Branching Strategy

## Branch Structure

### Main Branches

#### `main`
- **Purpose:** Production-ready code
- **Protection:** Fully protected, no direct pushes
- **Merge:** Only from `dev` via PR with full review
- **Deployment:** Automatic to production environment

#### `dev`
- **Purpose:** Integration branch for features
- **Protection:** Protected, no direct pushes
- **Merge:** From feature branches via PR
- **Deployment:** Automatic to staging environment

### Supporting Branches

#### Feature Branches
- **Naming:** `feature/[ticket-id]-[short-description]`
- **Example:** `feature/PROJ-123-user-authentication`
- **Source:** Branch from `dev`
- **Merge:** Into `dev` via PR
- **Lifetime:** Delete after merge

#### Bugfix Branches
- **Naming:** `bugfix/[ticket-id]-[short-description]`
- **Example:** `bugfix/PROJ-456-login-validation`
- **Source:** Branch from `dev`
- **Merge:** Into `dev` via PR
- **Lifetime:** Delete after merge

#### Hotfix Branches
- **Naming:** `hotfix/[ticket-id]-[short-description]`
- **Example:** `hotfix/PROJ-789-critical-security-fix`
- **Source:** Branch from `main`
- **Merge:** Into both `main` and `dev` via separate PRs
- **Lifetime:** Delete after merge

#### Release Branches
- **Naming:** `release/[version]`
- **Example:** `release/1.2.0`
- **Source:** Branch from `dev`
- **Merge:** Into `main` and back to `dev`
- **Purpose:** Final testing and bug fixes before release

## Workflow Process

### Feature Development
1. Create feature branch from `dev`
2. Implement feature with regular commits
3. Push branch and create PR to `dev`
4. Code review and CI checks
5. Merge and delete feature branch

### Release Process
1. Create release branch from `dev`
2. Final testing and bug fixes
3. Update version numbers and changelog
4. Create PR to `main`
5. After merge, tag release and merge back to `dev`

### Hotfix Process
1. Create hotfix branch from `main`
2. Implement critical fix
3. Create PR to `main` (expedited review)
4. After merge, create PR to merge into `dev`
5. Tag hotfix release

## Branch Protection Rules

### `main` Branch
- Require PR reviews (2 approvals)
- Require status checks to pass
- Require branches to be up to date
- Restrict pushes to administrators only
- Require linear history

### `dev` Branch
- Require PR reviews (1 approval)
- Require status checks to pass
- Require branches to be up to date
- Allow force pushes for administrators only