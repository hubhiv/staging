#!/bin/bash

# Emergency Rollback Script - BRANCH-001
# This script provides automated rollback to stable main branch state
# Usage: ./scripts/emergency-rollback.sh [option]
# Options: quick, hard, complete

set -e  # Exit on any error

# Configuration
STABLE_COMMIT="8b0c3a2"
MAIN_BRANCH="main"
REMOTE_NAME="origin"
DEV_SERVER_PORT="5173"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in a git repository
check_git_repo() {
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        log_error "Not in a git repository!"
        exit 1
    fi
}

# Check if stable commit exists
check_stable_commit() {
    if ! git cat-file -e "$STABLE_COMMIT" 2>/dev/null; then
        log_error "Stable commit $STABLE_COMMIT not found!"
        exit 1
    fi
}

# Kill development server if running
kill_dev_server() {
    log_info "Checking for running development server..."
    
    # Try to find and kill npm/node processes running on port 5173
    if command -v lsof > /dev/null; then
        PID=$(lsof -ti:$DEV_SERVER_PORT 2>/dev/null || true)
        if [ ! -z "$PID" ]; then
            log_warning "Killing development server (PID: $PID)"
            kill $PID 2>/dev/null || true
            sleep 2
        fi
    fi
    
    # Alternative method for Windows/systems without lsof
    pkill -f "vite" 2>/dev/null || true
    pkill -f "npm run dev" 2>/dev/null || true
}

# Quick rollback - just switch to main branch
quick_rollback() {
    log_info "Performing quick rollback to main branch..."
    
    # Stash any uncommitted changes
    if ! git diff --quiet || ! git diff --cached --quiet; then
        log_warning "Stashing uncommitted changes..."
        git stash push -m "Emergency rollback stash - $(date)"
    fi
    
    # Switch to main branch
    log_info "Switching to main branch..."
    git checkout $MAIN_BRANCH
    
    # Pull latest changes
    log_info "Pulling latest changes from remote..."
    git pull $REMOTE_NAME $MAIN_BRANCH || log_warning "Could not pull from remote"
    
    log_success "Quick rollback completed!"
}

# Hard rollback - reset to stable commit
hard_rollback() {
    log_warning "Performing hard rollback - this will lose uncommitted changes!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_info "Rollback cancelled."
        exit 0
    fi
    
    # Switch to main branch
    log_info "Switching to main branch..."
    git checkout $MAIN_BRANCH
    
    # Hard reset to stable commit
    log_warning "Resetting to stable commit $STABLE_COMMIT..."
    git reset --hard $STABLE_COMMIT
    
    # Clean untracked files
    log_info "Cleaning untracked files..."
    git clean -fd
    
    log_success "Hard rollback completed!"
}

# Complete rollback - reset everything including remote
complete_rollback() {
    log_error "DANGER: Complete rollback will reset remote repository!"
    log_warning "This should only be used in extreme emergencies!"
    read -p "Are you absolutely sure? Type 'RESET' to continue: " -r
    echo
    if [[ $REPLY != "RESET" ]]; then
        log_info "Complete rollback cancelled."
        exit 0
    fi
    
    # Fetch from remote
    log_info "Fetching from remote..."
    git fetch $REMOTE_NAME
    
    # Switch to main branch
    log_info "Switching to main branch..."
    git checkout $MAIN_BRANCH
    
    # Reset to stable commit
    log_warning "Resetting to stable commit $STABLE_COMMIT..."
    git reset --hard $STABLE_COMMIT
    
    # Clean everything
    log_info "Cleaning all untracked files..."
    git clean -fdx
    
    # Force push to remote (DANGEROUS)
    log_error "Force pushing to remote - this affects all developers!"
    git push --force-with-lease $REMOTE_NAME $MAIN_BRANCH
    
    log_success "Complete rollback completed!"
}

# Verify rollback success
verify_rollback() {
    log_info "Verifying rollback success..."
    
    # Check current branch
    CURRENT_BRANCH=$(git branch --show-current)
    if [ "$CURRENT_BRANCH" != "$MAIN_BRANCH" ]; then
        log_error "Not on main branch! Currently on: $CURRENT_BRANCH"
        return 1
    fi
    
    # Check current commit
    CURRENT_COMMIT=$(git rev-parse --short HEAD)
    log_info "Current commit: $CURRENT_COMMIT"
    
    # Check if npm dependencies are installed
    if [ ! -d "node_modules" ]; then
        log_warning "Node modules not found. Installing dependencies..."
        npm install
    fi
    
    # Try to build the project
    log_info "Testing build process..."
    if npm run build > /dev/null 2>&1; then
        log_success "Build successful!"
    else
        log_error "Build failed! Manual intervention required."
        return 1
    fi
    
    log_success "Rollback verification completed!"
    return 0
}

# Start development server for testing
start_dev_server() {
    log_info "Starting development server for testing..."
    log_info "Server will be available at: http://localhost:$DEV_SERVER_PORT"
    log_info "Press Ctrl+C to stop the server"
    
    npm run dev
}

# Main script logic
main() {
    echo "========================================"
    echo "  Emergency Rollback Script - BRANCH-001"
    echo "========================================"
    echo
    
    # Check prerequisites
    check_git_repo
    check_stable_commit
    
    # Kill any running development server
    kill_dev_server
    
    # Determine rollback type
    ROLLBACK_TYPE=${1:-"quick"}
    
    case $ROLLBACK_TYPE in
        "quick")
            quick_rollback
            ;;
        "hard")
            hard_rollback
            ;;
        "complete")
            complete_rollback
            ;;
        *)
            log_error "Invalid option: $ROLLBACK_TYPE"
            echo "Usage: $0 [quick|hard|complete]"
            echo "  quick    - Switch to main branch (safe)"
            echo "  hard     - Reset to stable commit (loses changes)"
            echo "  complete - Reset everything including remote (DANGEROUS)"
            exit 1
            ;;
    esac
    
    # Verify the rollback worked
    if verify_rollback; then
        echo
        log_success "Rollback completed successfully!"
        echo
        echo "Next steps:"
        echo "1. Test the application: npm run dev"
        echo "2. Verify functionality in browser"
        echo "3. Investigate what went wrong"
        echo "4. Plan a safer approach for future changes"
        echo
        
        read -p "Start development server now? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            start_dev_server
        fi
    else
        log_error "Rollback verification failed! Manual intervention required."
        exit 1
    fi
}

# Run main function with all arguments
main "$@"
