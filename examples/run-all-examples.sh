#!/bin/bash

# AgentView CLI - Example Runner
# This script runs all examples and demonstrates the tool's capabilities

set -e  # Exit on error

echo "=========================================="
echo "AgentView CLI - Example Scenarios"
echo "=========================================="
echo ""

AGENTVIEW_BIN="/workspace/agentview/dist/cli.js"
EXAMPLES_DIR="/workspace/agentview/examples"

# Color output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to run an example
run_example() {
    local name=$1
    local url=$2
    local actions=$3
    local output_dir=$4
    local description=$5
    
    echo -e "${BLUE}▶ Example $name${NC}"
    echo "  Description: $description"
    echo "  URL: $url"
    
    if [ -n "$actions" ]; then
        echo "  Actions: $actions"
    fi
    
    echo ""
    
    # Create output directory
    mkdir -p "$output_dir"
    
    # Run the command
    if [ -n "$actions" ]; then
        node "$AGENTVIEW_BIN" "$url" --output-dir "$output_dir" --actions "$actions" --viewport "1280x720" --wait 500
    else
        node "$AGENTVIEW_BIN" "$url" --output-dir "$output_dir" --viewport "1280x720"
    fi
    
    echo ""
    echo -e "${GREEN}✓ Completed: $name${NC}"
    echo "-------------------------------------------"
    echo ""
}

# Run all examples
run_example "01: Basic Website Capture" \
    "https://example.com" \
    "" \
    "$EXAMPLES_DIR/01-basic-website" \
    "Simple screenshot capture with no actions"

run_example "02: Wikipedia Article Scrolling" \
    "https://en.wikipedia.org/wiki/Artificial_intelligence" \
    "null:scroll:300|null:scroll:300|null:scroll:300" \
    "$EXAMPLES_DIR/02-wikipedia-article" \
    "Progressive scrolling through long content"

run_example "03: Search Form Interaction" \
    "https://www.wikipedia.org" \
    "type:input#searchInput:Machine learning|click:button" \
    "$EXAMPLES_DIR/03-wikipedia-search" \
    "Form filling and button clicking"

run_example "04: Multi-Field Form" \
    "https://httpbin.org/forms/post" \
    "type:input[name='custname']:John Doe|type:input[name='custtel']:555-1234|type:textarea:This is a test" \
    "$EXAMPLES_DIR/04-form-submission" \
    "Multiple form field interactions"

run_example "05: Infinite Scroll Pattern" \
    "https://news.ycombinator.com" \
    "null:scroll:400|null:scroll:400|null:scroll:400" \
    "$EXAMPLES_DIR/05-hacker-news" \
    "Scrolling through content feeds"

run_example "06: Base64 Output Demo" \
    "https://example.com" \
    "null:scroll:200|null:wait:500" \
    "$EXAMPLES_DIR/06-base64-output" \
    "Base64-encoded images for vision models" \
    --base64

run_example "07: Full-Page Multi-Step" \
    "https://example.com" \
    "null:scroll:200|null:wait:300|null:screenshot:midpoint|null:scroll:200" \
    "$EXAMPLES_DIR/07-multi-step" \
    "Complex workflow with manual screenshots" \
    --full-page

echo ""
echo "=========================================="
echo "All Examples Completed!"
echo "=========================================="
echo ""
echo "Screenshots saved to: $EXAMPLES_DIR"
echo ""
echo "Example directories:"
find "$EXAMPLES_DIR" -type d -name "??-*" | sort

echo ""
echo "Total screenshots created:"
find "$EXAMPLES_DIR" -name "*.png" | wc -l

echo ""
echo "Next steps:"
echo "  1. Review the screenshots in each example folder"
echo "  2. Check the JSON output for each run"
echo "  3. See examples/README.md for detailed documentation"
echo "  4. Integrate AgentView into your AI agent workflows"
echo ""
