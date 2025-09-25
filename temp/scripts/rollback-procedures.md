# Emergency Rollback Procedures - BRANCH-001

## Overview
This document provides comprehensive rollback procedures for the Home Dashboard integration feature branch. These procedures ensure quick recovery to a stable state if issues arise during development or deployment.

## Stable Restore Point
- **Commit Hash:** 8b0c3a2
- **Commit Message:** "Fix login redirect issue - Update authentication to use consistent secureTokenStorage"
- **Branch:** main
- **Date:** Latest stable commit
- **Status:** Production ready with all core features working

## Quick Emergency Rollback (1-2 minutes)

### Scenario 1: Feature Branch Issues - Return to Main
```bash
# Switch back to main branch immediately
git checkout main

# Verify you're on main branch
git branch --show-current

# Start development server to verify functionality
npm run dev
```

### Scenario 2: Main Branch Corrupted - Hard Reset
```bash
# Switch to main branch
git checkout main

# Hard reset to stable commit (DESTRUCTIVE - loses uncommitted changes)
git reset --hard 8b0c3a2

# Force push to remote (if main branch was pushed with issues)
# WARNING: Only use if absolutely necessary
git push --force-with-lease origin main

# Verify application works
npm run dev
```

### Scenario 3: Complete Repository Reset
```bash
# Fetch latest from remote
git fetch origin

# Reset main to remote state
git checkout main
git reset --hard origin/main

# Clean untracked files
git clean -fd

# Verify functionality
npm run dev
```

## Detailed Rollback Procedures

### 1. Development Environment Rollback

#### Step 1: Assess the Situation
```bash
# Check current branch and status
git status
git log --oneline -5

# Check if development server is running
curl -f http://localhost:5173/ || echo "Server not responding"
```

#### Step 2: Safe Rollback to Main
```bash
# Stash any uncommitted changes (optional - saves work)
git stash push -m "Emergency stash before rollback"

# Switch to main branch
git checkout main

# Verify main branch is clean
git status

# Pull latest changes from remote
git pull origin main
```

#### Step 3: Verify Functionality
```bash
# Install dependencies (if needed)
npm install

# Start development server
npm run dev

# Test in browser: http://localhost:5173/
# Verify login functionality works
# Verify task management works
# Verify home profile works
```

### 2. Production Environment Rollback

#### Step 1: Immediate Response
```bash
# Switch to main branch
git checkout main

# Reset to known stable commit
git reset --hard 8b0c3a2

# Build production version
npm run build

# Verify build succeeds
ls -la dist/
```

#### Step 2: Deploy Stable Version
```bash
# Deploy the stable build
# (Deployment commands depend on your hosting setup)

# Verify production site is working
# Test critical user paths:
# - User login/registration
# - Task creation and management
# - Home profile management
```

### 3. Database Rollback (if needed)

#### Xano Database Considerations
- **Authentication Data:** User accounts and tokens are managed by Xano
- **Task Data:** Tasks created during testing may need cleanup
- **Home Profile Data:** Profile data may need restoration

#### Database Cleanup Script
```bash
# Note: These are manual steps in Xano admin panel
# 1. Login to Xano admin: https://x8gd-ip42-19oh.n7e.xano.io/
# 2. Navigate to Database tables
# 3. Review and clean test data if necessary:
#    - task table: Remove test tasks created during development
#    - home_profile table: Verify profile data integrity
#    - user table: Ensure user accounts are intact
```

## Rollback Verification Checklist

### ✅ System Health Check
- [ ] Git repository is on stable main branch (8b0c3a2)
- [ ] Development server starts without errors
- [ ] Application loads at http://localhost:5173/
- [ ] No console errors in browser developer tools
- [ ] All dependencies installed correctly

### ✅ Feature Functionality Check
- [ ] **Authentication System**
  - [ ] Login modal opens and functions
  - [ ] User can log in with valid credentials
  - [ ] User profile loads after login
  - [ ] Logout functionality works
  
- [ ] **Task Management System**
  - [ ] Kanban board loads with tasks
  - [ ] Task creation works in all columns
  - [ ] Task editing modal opens and saves changes
  - [ ] Task drag-and-drop functions correctly
  - [ ] Task counts display correctly in column headers

- [ ] **Home Management System**
  - [ ] My Home page loads correctly
  - [ ] Home profile section displays
  - [ ] Profile editing modal works
  - [ ] Maintenance schedule section functions
  - [ ] Service providers section works

### ✅ API Integration Check
- [ ] Authentication API calls succeed
- [ ] Task API calls return proper data
- [ ] Home profile API calls work
- [ ] Error handling displays user-friendly messages
- [ ] Network requests complete without 500 errors

## Prevention Measures

### Before Making Changes
1. **Always create feature branches** from stable main
2. **Document current state** before major changes
3. **Test thoroughly** in development environment
4. **Create backup commits** at stable points

### During Development
1. **Commit frequently** with descriptive messages
2. **Test after each major change**
3. **Keep main branch stable** - never commit directly
4. **Use pull requests** for code review

### Emergency Contacts
- **Repository Owner:** hubhiv
- **Remote Repository:** https://github.com/hubhiv/staging.git
- **Development Server:** http://localhost:5173/
- **API Endpoints:** 
  - Auth: https://x8gd-ip42-19oh.n7e.xano.io/api:9dYqAX_u
  - Home: https://x8gd-ip42-19oh.n7e.xano.io/api:vUhMdCxR

## Recovery Time Estimates
- **Quick Branch Switch:** 30 seconds
- **Hard Reset Rollback:** 1-2 minutes
- **Full Environment Reset:** 3-5 minutes
- **Production Rollback:** 5-10 minutes (depending on deployment)

## Post-Rollback Actions
1. **Investigate root cause** of the issue
2. **Document lessons learned**
3. **Update rollback procedures** if needed
4. **Plan safer approach** for future changes
5. **Communicate status** to stakeholders

---

**Last Updated:** 2025-09-14  
**Tested With:** Commit 8b0c3a2  
**Status:** Ready for use
