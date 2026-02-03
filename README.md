# AgentView CLI

**AgentView** is a powerful CLI tool designed for AI agents to capture screenshots of webpages and track visual changes after user actions. Instead of having AI agents directly interact with browsers through complex automation, they can use AgentView to get reliable visual snapshots.

## Why AgentView?

Traditional browser automation for AI agents is fragile and complex because:
- Browser state management is error-prone
- Network issues can break entire workflows
- Action execution timing is difficult to control
- Debugging failures requires deep browser knowledge

AgentView solves these problems by providing:
- **Simple CLI interface** - AI agents can call a single command
- **Visual snapshots** - Every action produces a screenshot
- **Predictable output** - Clean JSON format for easy parsing
- **Error resilience** - Graceful failure with visual context
- **Headless operation** - Runs without visible browser window

## Installation

```bash
# Clone and install
git clone https://github.com/yourusername/agentview.git
cd agentview
npm install

# Build the project
npm run build

# Install Playwright browsers
npx playwright install chromium
```

## For Web Developers

If you are building a website and want to use AgentView to validate your changes or run visual regression tests:

### 1. Local Setup
You can link the package locally to use it in your terminal while developing:

```bash
# In the agentview directory
npm link

# Now you can use 'agentview' command anywhere
agentview http://localhost:3000 --headless
```

### 2. Validating UI States
Use AgentView to quickly verify how your app looks in different states without manually clicking through:

```bash
# Check validation errors on a form
agentview "http://localhost:3000/login" \
  --actions "#submit:click|null:wait:500" \
  --output-dir "./test-results/login-error"
```

### 3. Visual Regression Pipeline
You can incorporate AgentView into your build scripts to ensure no visual regressions:

```json
// In your package.json scripts
{
  "test:visual": "agentview http://localhost:3000 --output-dir ./snapshots/current && diff ./snapshots/baseline ./snapshots/current"
}
```

## Quick Start

### Basic Screenshot
```bash
agentview "https://example.com"
```

### With Actions
```bash
agentview "https://google.com" \
  --actions "input[name='q']:type:'Playwright docs'|input[name='btnK']:click"
```

### With Options
```bash
agentview "https://example.com" \
  --actions "button:click" \
  --viewport "1920x1080" \
  --full-page \
  --output-dir "./my-screenshots"
```

## Command Reference

### Syntax
```bash
agentview <url> [options]
```

### Arguments

| Argument | Description |
|----------|-------------|
| `url` | Target URL to capture (required, must start with http:// or https://) |

### Options

| Option | Short | Description |
|--------|-------|-------------|
| `--actions <actions>` | `-a` | Actions to perform (pipe-separated or JSON array) |
| `--output-dir <dir>` | `-o` | Output directory for screenshots (default: `./screenshots`) |
| `--viewport <WxH>` | `-v` | Viewport size (default: `1280x720`) |
| `--full-page` | - | Capture full scrollable page (default: false) |
| `--base64` | - | Include base64 image data in JSON output (default: false) |
| `--wait <ms>` | - | Wait time between actions in milliseconds (default: 1000) |
| `--headless` | - | Run in headless mode (default: true) |
| `--visible` | - | Run with visible browser window |
| `--help` | - | Display help information |
| `--version` | - | Display version information |

## Action Syntax

Actions define what interactions to perform on the page. They follow this format:

```
selector:action:value
```

### Supported Actions

| Action | Syntax | Description |
|--------|--------|-------------|
| Click | `selector:click` | Click on an element |
| Type | `selector:type:text` | Type text into an input field |
| Scroll | `selector:scroll_into_view` or `null:scroll:500` | Scroll to element or by pixels |
| Hover | `selector:hover` | Hover over an element |
| Press | `selector:press:Enter` | Press a key on an element |
| Wait | `null:wait:2000` | Wait for specified milliseconds |
| Navigate | `null:navigate:https://...` | Navigate to a new URL |
| Clear | `selector:clear` | Clear an input field |
| Screenshot | `null:screenshot:name` | Capture an additional screenshot |

### Action Examples

```bash
# Click a button
agentview "https://example.com" -a "button#submit:click"

# Type text and click
agentview "https://example.com" \
  -a "input[name='email']:type:'test@example.com'|button:click"

# Scroll down 500px
agentview "https://example.com" -a "null:scroll:500"

# Hover and wait
agentview "https://example.com" -a "div.menu:hover|null:wait:2000"

# Complex workflow
agentview "https://example.com" \
  -a "input:search:type:'AI agents'|button:search:click|div.result:scroll_into_view|null:screenshot:after_search"
```

## JSON Output Format

AgentView outputs JSON to stdout for easy parsing by AI agents:

```json
{
  "status": "success",
  "targetUrl": "https://example.com",
  "finalUrl": "https://example.com/page2",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "steps": [
    {
      "stepIndex": 0,
      "action": "initial_load",
      "screenshotPath": "./screenshots/00_initial_load.png",
      "screenshotBase64": "..."
    },
    {
      "stepIndex": 1,
      "action": "after_type",
      "selector": "input[name='q']",
      "value": "search term",
      "screenshotPath": "./screenshots/01_after_type_input[name='q'].png"
    }
  ]
}
```

### Output Schema

| Field | Type | Description |
|-------|------|-------------|
| `status` | `string` | `"success"` or `"error"` |
| `targetUrl` | `string` | Original URL requested |
| `finalUrl` | `string` | Final URL after all actions |
| `timestamp` | `string` | ISO 8601 timestamp |
| `steps` | `array` | Array of step results |
| `error` | `object` | Error details (only on failure) |

### Step Schema

| Field | Type | Description |
|-------|------|-------------|
| `stepIndex` | `number` | Sequential step number |
| `action` | `string` | Action performed |
| `selector` | `string` | CSS selector (if applicable) |
| `value` | `string` | Input value (if applicable) |
| `screenshotPath` | `string` | Path to screenshot file |
| `screenshotBase64` | `string` | Base64 image data (if --base64 used) |
| `error` | `string` | Error message (if action failed) |

## AI Agent Integration Example

### Python Example

```python
import subprocess
import json

def capture_website(url, actions):
    """Capture website screenshots for AI agent visual context."""
    
    # Build command
    cmd = [
        'agentview', url,
        '--actions', '|'.join(actions),
        '--output-dir', '/tmp/agentview',
        '--base64'  # Include base64 for direct vision model input
    ]
    
    # Execute
    result = subprocess.run(
        cmd,
        capture_output=True,
        text=True
    )
    
    # Parse JSON output
    data = json.loads(result.stdout)
    
    if data['status'] == 'success':
        print(f"Captured {len(data['steps'])} steps")
        for step in data['steps']:
            print(f"  Step {step['stepIndex']}: {step['action']}")
            if 'screenshotBase64' in step:
                # Use with vision models
                vision_input = step['screenshotBase64']
    else:
        print(f"Error: {data['error']['message']}")
    
    return data
```

### JavaScript/Node.js Example

```javascript
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

async function captureForAgent(url, actions, outputDir) {
  const actionsStr = JSON.stringify(actions);
  
  const cmd = `agentview "${url}" \
    --actions '${actionsStr}' \
    --output-dir "${outputDir}" \
    --base64`;
  
  try {
    const output = execSync(cmd, { encoding: 'utf-8' });
    const result = JSON.parse(output);
    
    // Process each step's screenshot
    result.steps.forEach(step => {
      if (step.screenshotBase64) {
        const imagePath = path.join(outputDir, `step_${step.stepIndex}.png`);
        fs.writeFileSync(
          imagePath, 
          Buffer.from(step.screenshotBase64, 'base64')
        );
      }
    });
    
    return result;
  } catch (error) {
    console.error('Capture failed:', error.message);
    return null;
  }
}
```

### LangChain Integration

```python
from langchain.tools import BaseTool
import subprocess
import json

class AgentViewCapture(BaseTool):
    name = "capture_website"
    description = "Capture website screenshots with visual context for AI agents"
    
    def _run(self, url: str, actions: list[str] = None):
        cmd = ['agentview', url]
        
        if actions:
            cmd.extend(['--actions', '|'.join(actions)])
        
        cmd.extend(['--base64', '--output-dir', '/tmp/captures'])
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        return json.loads(result.stdout)
    
    def _arun(self, url: str, actions: list[str] = None):
        raise NotImplementedError("Use synchronous version")
```

## Error Handling

AgentView provides detailed error information when actions fail:

```json
{
  "status": "error",
  "targetUrl": "https://example.com",
  "finalUrl": "https://example.com",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "steps": [...],
  "error": {
    "message": "Selector not found: #fake-element",
    "step": 2
  }
}
```

Common errors and solutions:

| Error | Cause | Solution |
|-------|-------|----------|
| `Selector not found` | Element doesn't exist | Check page structure, add wait action |
| `Navigation timeout` | Page didn't load | Check URL, increase timeout |
| `Invalid action` | Unknown action type | Verify action syntax |

## Best Practices

1. **Use specific selectors** - Prefer IDs and data attributes over generic selectors
2. **Add wait actions** - For dynamic content, use `null:wait:2000` between actions
3. **Use base64 for vision models** - Pass `--base64` to get direct image data
4. **Capture full page when needed** - Use `--full-page` for long pages
5. **Separate runs** - Use unique output directories for each session

## License

MIT
