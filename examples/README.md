# AgentView CLI Examples

This folder contains practical examples demonstrating AgentView's capabilities for AI agent visual context capture.

## Examples Overview

### Example 01: Basic Website Capture
**Location:** `01-basic-website/`
**Command:**
```bash
agentview "https://example.com" --output-dir "01-basic-website"
```
**Purpose:** Demonstrates simple screenshot capture of a webpage with no actions. This is the foundation for any AI agent workflow - capturing the initial page state.

**Expected Output:** 1 screenshot showing the initial page load.

---

### Example 02: Wikipedia Article with Scrolling
**Location:** `02-wikipedia-article/`
**Command:**
```bash
agentview "https://en.wikipedia.org/wiki/Artificial_intelligence" \
  --output-dir "02-wikipedia-article" \
  --actions "null:scroll:300|null:scroll:300|null:scroll:300" \
  --viewport "1280x720"
```
**Purpose:** Shows how to capture progressive scrolling through long content pages. AI agents can track visual changes as users scroll down.

**Expected Output:** 4 screenshots showing the article at different scroll positions (top, after 300px, 600px, 900px).

---

### Example 03: Search Form Interaction
**Location:** `03-wikipedia-search/`
**Command:**
```bash
agentview "https://www.wikipedia.org" \
  --output-dir "03-wikipedia-search" \
  --actions "type:input#searchInput:Machine learning|click:button" \
  --viewport "1280x720"
```
**Purpose:** Demonstrates form interaction - typing into a search field and clicking a button. This is essential for AI agents that need to simulate user interactions.

**Expected Output:** 3 screenshots showing:
1. Initial page load
2. After typing "Machine learning" in the search box
3. After clicking the search button

**Key Learning:** How to use the `type:` and `click:` actions with CSS selectors.

---

### Example 04: Multi-Field Form Submission
**Location:** `04-form-submission/`
**Command:**
```bash
agentview "https://httpbin.org/forms/post" \
  --output-dir "04-form-submission" \
  --actions "type:input[name='custname']:John Doe|type:input[name='custtel']:555-1234|type:textarea:This is a test order|click:input[value='small']|click:button[type='submit']" \
  --viewport "1280x720"
```
**Purpose:** Shows complex multi-field form filling with different input types. Demonstrates error handling when selectors aren't found.

**Expected Output:** 6 screenshots showing each form field being filled. May fail on the final submit if the button selector doesn't match, but captures the error state.

**Key Learning:** 
- How to handle multiple different input types
- Attribute-based selectors (`[name='...']`, `[value='...']`)
- Error handling when actions fail

---

### Example 05: Infinite Scroll Pattern
**Location:** `05-hacker-news/`
**Command:**
```bash
agentview "https://news.ycombinator.com" \
  --output-dir "05-hacker-news" \
  --actions "null:scroll:400|null:scroll:400|null:scroll:400" \
  --viewport "1280x720"
```
**Purpose:** Demonstrates capturing infinite-scroll style pages where content loads as the user scrolls. Useful for AI agents monitoring content feeds.

**Expected Output:** 4 screenshots showing progressive scrolling through the news list.

**Key Learning:** How to capture page state at different scroll positions for content monitoring.

---

### Example 06: Base64 Output for Vision Models
**Location:** `06-base64-output/`
**Command:**
```bash
agentview "https://example.com" \
  --output-dir "06-base64-output" \
  --actions "null:scroll:200|null:wait:500" \
  --viewport "1280x720" \
  --base64
```
**Purpose:** Shows how to get base64-encoded images directly in the JSON output, perfect for passing to vision-capable AI models.

**Expected Output:** JSON output with `screenshotBase64` fields containing base64-encoded image data (visible when viewing the full output).

**Key Learning:** 
- Using the `--base64` flag
- Base64 encoding for AI vision model integration
- The output includes both file paths and base64 data

---

### Example 07: Full-Page Multi-Step Workflow
**Location:** `07-multi-step/`
**Command:**
```bash
agentview "https://example.com" \
  --output-dir "07-multi-step" \
  --actions "null:scroll:200|null:wait:300|null:scroll:200|null:wait:300|null:screenshot:midpoint|null:scroll:200" \
  --viewport "1280x720" \
  --full-page
```
**Purpose:** Complex workflow demonstrating multiple action types, waits, manual screenshots, and full-page capture.

**Expected Output:** 7 screenshots capturing the entire workflow including a manual midpoint screenshot.

**Key Learning:**
- Combining multiple action types
- Using `null:screenshot:name` for manual screenshots
- Full-page capture with `--full-page`
- Timing control with `wait` actions

---

## Action Syntax Reference

All actions follow this format:
```
action:selector:value
```

### Available Actions:

| Action | Syntax | Description |
|--------|--------|-------------|
| **Type** | `type:selector:text` | Type text into an input field |
| **Click** | `click:selector` | Click on an element |
| **Scroll** | `null:scroll:pixels` | Scroll by number of pixels |
| **Wait** | `null:wait:milliseconds` | Pause execution |
| **Hover** | `hover:selector` | Hover over an element |
| **Press** | `press:selector:key` | Press a key |
| **Screenshot** | `null:screenshot:name` | Manual screenshot |

### Combining Actions:
Separate multiple actions with pipes (`|`):
```bash
--actions "type:input:search text|click:button|null:scroll:500"
```

---

## Running All Examples

Execute this command to run all examples:
```bash
cd /workspace/agentview

# Example 1: Basic
node dist/cli.js "https://example.com" --output-dir "examples/01-basic-website"

# Example 2: Wikipedia with scrolling
node dist/cli.js "https://en.wikipedia.org/wiki/Artificial_intelligence" \
  --output-dir "examples/02-wikipedia-article" \
  --actions "null:scroll:300|null:scroll:300|null:scroll:300"

# Example 3: Search form
node dist/cli.js "https://www.wikipedia.org" \
  --output-dir "examples/03-wikipedia-search" \
  --actions "type:input#searchInput:Machine learning|click:button"

# Example 4: Form submission
node dist/cli.js "https://httpbin.org/forms/post" \
  --output-dir "examples/04-form-submission" \
  --actions "type:input[name='custname']:John Doe|type:input[name='custtel']:555-1234|type:textarea:Test order"

# Example 5: Hacker News scrolling
node dist/cli.js "https://news.ycombinator.com" \
  --output-dir "examples/05-hacker-news" \
  --actions "null:scroll:400|null:scroll:400|null:scroll:400"

# Example 6: Base64 output
node dist/cli.js "https://example.com" \
  --output-dir "examples/06-base64-output" \
  --base64

# Example 7: Multi-step workflow
node dist/cli.js "https://example.com" \
  --output-dir "examples/07-multi-step" \
  --actions "null:scroll:200|null:wait:300|null:screenshot:midpoint|null:scroll:200" \
  --full-page
```

---

## AI Agent Integration Tips

### Python Integration
```python
import subprocess
import json
import os

def capture_for_agent(url, actions, output_dir):
    """Capture screenshots for AI agent visual context."""
    
    # Build command
    cmd = [
        'node', '/workspace/agentview/dist/cli.js',
        url,
        '--output-dir', output_dir,
        '--actions', '|'.join(actions)
    ]
    
    # Execute
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    # Parse JSON
    data = json.loads(result.stdout)
    
    if data['status'] == 'success':
        print(f"✓ Captured {len(data['steps'])} steps")
        for step in data['steps']:
            print(f"  Step {step['stepIndex']}: {step['action']}")
            print(f"    → {step['screenshotPath']}")
    else:
        print(f"✗ Error: {data['error']['message']}")
    
    return data

# Usage
actions = [
    "null:scroll:300",
    "type:input#search:search term",
    "click:button"
]

result = capture_for_agent(
    "https://example.com",
    actions,
    "/tmp/screenshots"
)
```

### Monitoring Workflow
For AI agents that need to monitor websites:
```bash
# Initial capture
agentview "https://news.site.com" --output-dir "run_001"

# Later, check for changes
agentview "https://news.site.com" --output-dir "run_002"

# Compare screenshots to detect changes
```

---

## Output Format

All examples produce JSON output like this:
```json
{
  "status": "success",
  "targetUrl": "https://example.com",
  "finalUrl": "https://example.com/",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "steps": [
    {
      "stepIndex": 0,
      "action": "initial_load",
      "screenshotPath": "./examples/01-basic-website/00_initial_load.png"
    },
    {
      "stepIndex": 1,
      "action": "after_scroll_300px",
      "screenshotPath": "./examples/01-basic-website/01_after_scroll_300px.png"
    }
  ]
}
```

---

## Next Steps

These examples demonstrate AgentView's core capabilities. For production use:

1. **Error Handling**: The tool gracefully handles failed actions by capturing the error state
2. **Base64 Output**: Use `--base64` for direct vision model integration
3. **Viewport Control**: Adjust `--viewport` for mobile vs desktop views
4. **Full Page**: Use `--full-page` for long-form content

See the main README.md for complete documentation.
