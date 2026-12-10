# GitHub Roles and Responsibilities

## Team Structure

### Frontend Team (@frontend-team)
**Responsibilities:**
- Review all frontend code changes (TypeScript, HTML, SCSS)
- Ensure Angular best practices and style guide compliance
- Validate accessibility and responsive design requirements
- Review component architecture and state management
- Approve UI/UX implementation changes

**Required for:**
- All changes in `/src/` directory
- Styling files (*.scss, *.css)
- Template files (*.html)
- TypeScript/JavaScript files

### Senior Frontend Developer (@senior-frontend-dev)
**Responsibilities:**
- Architectural decisions and code reviews
- Mentoring and guidance for complex features
- Performance optimization reviews
- Breaking change approvals

**Required for:**
- Major architectural changes
- Performance-critical modifications
- Breaking changes to public APIs

### DevOps Team (@devops-team)
**Responsibilities:**
- CI/CD pipeline maintenance and updates
- Build configuration changes
- Deployment and infrastructure code
- Security and compliance reviews
- Branch protection and repository settings

**Required for:**
- All repository changes (global ownership)
- `.github/` directory modifications
- Build configuration files (package.json, angular.json, tsconfig.json)
- Documentation updates

## Review Requirements

### Standard Pull Requests
- Minimum 1 approval from relevant team
- All CI checks must pass
- No merge conflicts

### Critical Changes
- Minimum 2 approvals (including senior developer)
- Extended review period (24 hours minimum)
- Additional testing requirements

### Emergency Hotfixes
- Single approval from senior developer or DevOps lead
- Post-merge review required within 24 hours
- Immediate documentation update required