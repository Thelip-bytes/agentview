# AgentView CLI 2.0 - Advanced Features Guide

**AgentView CLI 2.0** introduces powerful capabilities for AI agents, including Set-of-Mark (SoM) overlays, accessibility tree dumps, session persistence, and more. These features fundamentally change how AI agents interact with websites - instead of guessing which element to click, they can reference numbered badges with precise coordinates.

## Table of Contents

1. [Vision Augmentation](#vision-augmentation)
   - [Set-of-Mark (SoM) Overlays](#set-of-mark-som-overlays)
   - [Bounding Box JSON](#bounding-box-json)
   - [Diff Mode](#diff-mode)
2. [Context Enrichment](#context-enrichment)
   - [Accessibility Tree](#accessibility-tree)
   - [Console & Network Logs](#console--network-logs)
3. [Workflow Stability](#workflow-stability)
   - [Session Persistence](#session-persistence)
   - [Smart Waiting](#smart-waiting)
4. [Human Emulation](#human-emulation)
   - [Mobile Emulation](#mobile-emulation)
   - [Video Recording](#video-recording)
5. [Complete Examples](#complete-examples)

---

## Vision Augmentation

### Set-of-Mark (SoM) Overlays

**The Game-Changer for AI Agents**

Without SoM: AI must guess: "Click the blue search button in the top right corner" ❌
With SoM: AI sees numbered badges and commands: "click:2" ✅

#### Basic Usage
```bash
agentview "https://wikipedia.org" --som
```

#### Available Styles
```bash
# Default style (red boxes, white numbers)
agentview "https://example.com" --som --som-style default

# Minimalist (subtle overlays, less visual clutter)
agentview "https://example.com" --som --som-style minimalist

# Colorblind-friendly (high contrast blue/yellow scheme)
agentview "https://example.com" --som --som-style colorblind
```

#### How It Works

1. **Detection**: Automatically finds all interactive elements:
   - Buttons (`<button>`, `[role="button"]`)
   - Links (`<a>`)
   - Inputs (`<input>`, `<textarea>`, `<select>`)
   - Clickable elements (`[onclick]`, `[tabindex="0"]`)

2. **Filtering**: Removes elements that are:
   - Hidden or invisible
   - Obscured by other elements
   - Too small (< 5×5 pixels)
   - Outside the viewport

3. **Labeling**: Assigns unique IDs (1, 2, 3...) to each element

4. **Overlay**: Draws numbered badges on the screenshot

#### Output Files

```
output-dir/
├── 00_initial_load.png           # Original screenshot
├── 00_initial_load_som.png       # Screenshot with SoM overlay
└── 01_som_coordinates.json       # Element metadata and coordinates
```

#### AI Agent Usage Pattern

```json
{
  "status": "success",
  "steps": [{
    "action": "initial_load",
    "screenshotOverlayPath": "./output/00_initial_load_som.png",
    "boundingBoxes": [
      {"id": 1, "tag": "button", "textContent": "Search", "bbox": [800, 100, 100, 40]},
      {"id": 2, "tag": "input", "placeholder": "Enter search...", "bbox": [600, 100, 200, 40]},
      {"id": 3, "tag": "a", "textContent": "Help", "bbox": [900, 50, 50, 30]}
    ]
  }]
}
```

AI Agent Command:
```
"Click button #1" → agentview --actions "click:1" → Success! ✅
```

---

### Bounding Box JSON

Export precise element coordinates for programmatic use.

```bash
agentview "https://example.com" --bbox-json
```

#### Output Format (`som_coordinates.json`)

```json
{
  "meta": {
    "viewport": {"width": 1280, "height": 720},
    "url": "https://example.com",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "style": "default"
  },
  "elements": [
    {
      "id": 1,
      "tag": "button",
      "textContent": "Submit Form",
      "placeholder": null,
      "ariaRole": "button",
      "bbox": [256, 206, 120, 44],
      "center": [316, 228],
      "interactive": true,
      "visible": true,
      "enabled": true
    }
  ],
  "totalElements": 1
}
```

#### Field Definitions

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Unique identifier (1, 2, 3...) |
| `tag` | string | HTML tag name (button, input, a, etc.) |
| `textContent` | string | Visible text content (truncated to 50 chars) |
| `placeholder` | string | Input placeholder text |
| `bbox` | [x, y, w, h] | Bounding box coordinates |
| `center` | [x, y] | Center point of element |
| `interactive` | boolean | Is element interactive? |
| `visible` | boolean | Is element visible? |
| `enabled` | boolean | Is element enabled? |

#### Use Cases

**Programmatic Click**:
```python
import json

with open('som_coordinates.json') as f:
    data = json.load(f)
    
# Find submit button and click it
submit_btn = data['elements'][0]
x, y, w, h = submit_btn['bbox']
center_x, center_y = submit_btn['center']

# Use coordinates for precision clicking
```

**Visual Verification**:
```python
# Verify element exists at expected location
def verify_element(element_id, expected_bbox):
    data = json.load(open('som_coordinates.json'))
    element = data['elements'][element_id - 1]
    return element['bbox'] == expected_bbox
```

---

### Diff Mode

Compare before/after screenshots to detect visual changes.

```bash
agentview "https://example.com" \
  --diff \
  --previous-screenshot "/path/to/before.png"
```

#### Use Cases

- **Verify actions worked**: Did the menu open after clicking?
- **Detect dynamic content**: Did new items appear after scrolling?
- **UI testing**: Did the button change state?

#### How It Works

1. Loads the previous screenshot
2. Compares pixel-by-pixel
3. Highlights changed regions in the output
4. Reports what changed

#### Example Output

```json
{
  "status": "success",
  "steps": [{
    "action": "after_click",
    "diffAnalysis": {
      "changedPixels": 15234,
      "changedRegions": [
        {"x": 100, "y": 200, "width": 300, "height": 100}
      ],
      "changePercentage": 2.5
    }
  }]
}
```

---

## Context Enrichment

### Accessibility Tree

Dump the simplified accessibility tree for semantic understanding.

```bash
agentview "https://example.com" --axtree
```

#### Why Accessibility Trees?

- **Semantic map** of the page structure
- **Screen reader** perspective of the page
- **Element names** and roles clearly defined
- **Filtered** to remove noise (generic containers)

#### Output Format (`axtree.json`)

```json
{
  "role": "root",
  "name": "Example Domain",
  "children": [
    {
      "role": "banner",
      "name": "",
      "children": [
        {
          "role": "heading",
          "name": "Example Domain"
        }
      ]
    },
    {
      "role": "main",
      "name": "",
      "children": [
        {
          "role": "paragraph",
          "name": "This domain is for use in illustrative examples in documents."
        },
        {
          "role": "link",
          "name": "Learn more",
          "value": "https://www.iana.org/help/example-domains"
        }
      ]
    }
  ]
}
```

#### AI Agent Integration

```python
# Find clickable elements semantically
def find_clickable_elements(axtree):
    clickable = []
    def traverse(node):
        if node.get('role') in ['button', 'link', 'menuitem']:
            clickable.append({
                'name': node.get('name'),
                'role': node.get('role'),
                'path': node.get('path', [])
            })
        if node.get('children'):
            for child in node['children']:
                traverse(child)
    traverse(axtree)
    return clickable
```

---

### Console & Network Logs

Capture JavaScript errors and failed network requests.

```bash
agentview "https://example.com" --console-logs --network-logs
```

#### Console Logs

Captures `console.error()` calls and JavaScript exceptions.

```json
{
  "consoleErrors": [
    {
      "type": "error",
      "text": "Uncaught ReferenceError: jQuery is not defined",
      "timestamp": "2024-01-15T10:30:01.000Z",
      "location": "https://example.com/app.js:42"
    }
  ]
}
```

#### Network Logs

Captures failed requests (4xx, 5xx status codes).

```json
{
  "networkErrors": [
    {
      "url": "https://api.example.com/users",
      "status": 500,
      "method": "GET",
      "timestamp": "2024-01-15T10:30:02.000Z"
    },
    {
      "url": "https://example.com/images/logo.png",
      "status": 404,
      "method": "GET",
      "timestamp": "2024-01-15T10:30:03.000Z"
    }
  ]
}
```

#### Use Case: Debugging Failed Actions

```bash
# When a button click does nothing visually...
agentview "https://example.com" \
  --actions "click:submit-button" \
  --console-logs --network-logs
```

**AI Agent can then determine:**
- ❌ "The button is broken" (wrong conclusion)
- ✅ "API returned 500 Error - backend is down" (correct diagnosis)

---

## Workflow Stability

### Session Persistence

Save and load browser sessions (cookies, localStorage, etc.).

#### Save Session (After Login)
```bash
agentview "https://example.com" \
  --actions "type:input#email:user@example.com|type:input#password:secret123|click:button#login" \
  --save-state "/tmp/session.json"
```

#### Load Session (Stay Logged In)
```bash
agentview "https://example.com/dashboard" \
  --load-state "/tmp/session.json"
```

#### Use Cases

- **Multi-step workflows** requiring authentication
- **Testing authenticated features**
- **Avoiding repeated logins**
- **Session sharing** between runs

#### How It Works

Uses Playwright's `storageState` API:
```typescript
// Save
await context.storageState({ path: 'session.json' });

// Load
const context = await browser.newContext({
  storageState: 'session.json'
});
```

---

### Smart Waiting

Replace hardcoded waits with intelligent synchronization.

```bash
# Wait for network idle (no pending requests)
agentview "https://example.com" \
  --actions "wait:networkidle"

# Wait for specific element to appear
agentview "https://example.com" \
  --actions "wait:selector:.success-message"

# Wait for page load
agentview "https://example.com" \
  --smart-wait load
```

#### Comparison

```bash
# ❌ Fragile - waits exact time regardless of actual state
--wait 5000

# ✅ Reliable - waits until network is idle
--smart-wait networkidle

# ✅ Targeted - waits for specific element
--actions "wait:selector:.loaded-content"
```

#### Performance Benefits

| Method | Typical Wait | SoM Average | Savings |
|--------|-------------|-------------|---------|
| Fixed wait (5s) | 5s | 0.5-2s | 60-90% |
| Network idle | Variable | 0.5-2s | Adaptive |
| Element selector | Variable | Immediate | Immediate |

---

## Human Emulation

### Mobile Emulation

Test how pages render on mobile devices.

```bash
# iPhone 13
agentview "https://example.com" --device "iPhone 13"

# Pixel 5
agentview "https://example.com" --device "Pixel 5"

# iPad Pro
agentview "https://example.com" --device "iPad Pro (12.9-inch)"
```

#### Available Devices

Run `agentview --help` to see all available devices, including:
- iPhone SE, 12, 13, 14, 15 (and Pro variants)
- iPad Air, Pro, Mini
- Pixel 5, 6, 7
- Samsung Galaxy S series
- Kindle Fire HDX
- And more...

#### What Gets Emulated

```json
{
  "viewport": {"width": 390, "height": 844},
  "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)...",
  "deviceScaleFactor": 3,
  "isMobile": true,
  "hasTouch": true
}
```

#### Use Cases

- **Responsive design testing**
- **Mobile-specific bugs**
- **Touch interaction testing**
- **Mobile SEO verification**

---

### Video Recording

Record interactions as video for debugging.

```bash
# Record 5-second clip (default)
agentview "https://example.com" --record-video

# Record 10-second clip
agentview "https://example.com" \
  --actions "click:button|wait:2000" \
  --record-video --video-duration 10
```

#### Output

```
output-dir/
├── 00_initial_load.webm        # Video recording
└── ...
```

#### Use Cases

- **Debug animations**
- **Capture transient states** (toast notifications, loading spinners)
- **Visual debugging** for CI/CD pipelines
- **Documentation** of expected behavior

---

## Complete Examples

### Example 1: Complete SoM Workflow

```bash
# Capture Wikipedia with SoM overlays and full context
agentview "https://www.wikipedia.org" \
  --output-dir "./wikipedia-som" \
  --som \
  --bbox-json \
  --som-style default \
  --axtree \
  --console-logs \
  --network-logs \
  --viewport "1280x720"
```

**Generated Files:**
```
wikipedia-som/
├── 00_initial_load.png              # Original
├── 00_initial_load_som.png          # With numbered badges
├── 01_som_coordinates.json          # Element metadata
├── 02_axtree.json                   # Accessibility tree
└── logs.json                        # Console & network errors
```

---

### Example 2: Authenticated Dashboard Test

```bash
# Step 1: Login and save session
agentview "https://app.example.com/login" \
  --actions "type:input#email:test@example.com|type:input#password:secret123|click:button#login" \
  --save-state "./session.json" \
  --output-dir "./login-test"

# Step 2: Access dashboard with saved session
agentview "https://app.example.com/dashboard" \
  --load-state "./session.json" \
  --som \
  --bbox-json \
  --output-dir "./dashboard-test"
```

---

### Example 3: Mobile Responsive Test

```bash
# Test same page on desktop and mobile
agentview "https://example.com" \
  --viewport "1920x1080" \
  --output-dir "./desktop-test"

agentview "https://example.com" \
  --device "iPhone 13" \
  --output-dir "./mobile-test"
```

---

### Example 4: Debug Failed Action

```bash
# When a button click doesn't work...
agentview "https://example.com" \
  --actions "click:button#submit" \
  --console-logs \
  --network-logs \
  --output-dir "./debug-test"

# Check logs.json for the real issue
cat ./debug-test/logs.json
```

---

### Example 5: AI Agent Integration (Python)

```python
import subprocess
import json
import os

class AgentViewClient:
    """Python client for AgentView CLI"""
    
    def __init__(self, agentview_path="/workspace/agentview/dist/cli.js"):
        self.agentview_path = agentview_path
    
    def capture_with_som(self, url, output_dir):
        """Capture screenshot with SoM overlays"""
        cmd = [
            "node", self.agentview_path,
            url,
            "--output-dir", output_dir,
            "--som",
            "--bbox-json",
            "--axtree"
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        return json.loads(result.stdout)
    
    def execute_action(self, url, action, output_dir):
        """Execute an action and capture result"""
        cmd = [
            "node", self.agentview_path,
            url,
            "--actions", action,
            "--output-dir", output_dir,
            "--som",
            "--bbox-json"
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        return json.loads(result.stdout)
    
    def click_by_id(self, url, element_id, output_dir):
        """Click element by SoM ID"""
        action = f"click:{element_id}"
        return self.execute_action(url, action, output_dir)

# Usage
client = AgentViewClient()

# Capture page with SoM
result = client.capture_with_som(
    "https://wikipedia.org",
    "/tmp/wikipedia-som"
)

# AI can now reference element IDs
# "Click button #2 (Search)"
result = client.click_by_id(
    "https://wikipedia.org",
    "2",  # Search button
    "/tmp/wikipedia-action"
)
```

---

## Command Reference

### Vision Augmentation

| Flag | Description |
|------|-------------|
| `--som` | Enable Set-of-Mark overlays |
| `--som-style <style>` | Style: default, minimalist, colorblind |
| `--bbox-json` | Export bounding box coordinates |
| `--diff` | Enable diff mode |
| `--previous-screenshot <path>` | Previous screenshot for diff |

### Context Enrichment

| Flag | Description |
|------|-------------|
| `--axtree` | Dump accessibility tree |
| `--console-logs` | Capture console errors |
| `--network-logs` | Capture failed network requests |

### Workflow Stability

| Flag | Description |
|------|-------------|
| `--save-state <path>` | Save session state |
| `--load-state <path>` | Load session state |
| `--smart-wait <mode>` | Smart waiting: networkidle, load, domcontentloaded |

### Human Emulation

| Flag | Description |
|------|-------------|
| `--device <name>` | Mobile device emulation |
| `--record-video` | Record video of interaction |
| `--video-duration <s>` | Video duration (default: 5) |

---

## Performance Considerations

| Feature | Time Overhead | Recommended Use |
|---------|--------------|-----------------|
| Basic screenshot | ~100-500ms | Always |
| SoM overlays | +200-500ms | When AI needs visual guidance |
| AXTree dump | +100-300ms | For semantic understanding |
| Console logs | Minimal | When debugging |
| Video recording | +500ms-2s | For animation debugging |
| Mobile emulation | Minimal | Mobile testing |

---

## Next Steps

1. **Start with SoM overlays** - biggest impact for AI agents
2. **Add session persistence** for authenticated workflows
3. **Use smart waiting** instead of hardcoded delays
4. **Enable logging** when debugging issues
5. **Test mobile** for responsive designs

For questions or issues, see the main README.md or create an issue on GitHub.
