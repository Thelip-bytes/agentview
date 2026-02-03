# AgentView CLI - Visual Examples Gallery

## Summary

✅ **29 screenshots** created across **7 example scenarios**

---

## Example 01: Basic Website Capture
📁 **Folder:** `01-basic-website/`
📸 **Screenshots:** 1

**Command:**
```bash
agentview "https://example.com"
```

**What it demonstrates:**
- Simple URL capture
- Initial page load screenshot
- No actions required

**Screenshot:** `00_initial_load.png` - Plain screenshot of example.com homepage

---

## Example 02: Wikipedia Article with Scrolling
📁 **Folder:** `02-wikipedia-article/`
📸 **Screenshots:** 4

**Command:**
```bash
agentview "https://en.wikipedia.org/wiki/Artificial_intelligence" \
  --actions "null:scroll:300|null:scroll:300|null:scroll:300"
```

**What it demonstrates:**
- Progressive scrolling through long content
- Tracking page state at different scroll positions
- AI agent monitoring of article content

**Screenshots:**
1. `00_initial_load.png` - Top of article
2. `01_after_scroll_300px.png` - After scrolling 300px
3. `02_after_scroll_300px.png` - After scrolling another 300px (600px total)
4. `03_after_scroll_300px.png` - After scrolling another 300px (900px total)

---

## Example 03: Search Form Interaction
📁 **Folder:** `03-wikipedia-search/`
📸 **Screenshots:** 4

**Command:**
```bash
agentview "https://www.wikipedia.org" \
  --actions "type:input#searchInput:Machine learning|click:button"
```

**What it demonstrates:**
- Form field interaction (typing)
- Button clicking
- CSS selector usage
- Visual feedback after each action

**Screenshots:**
1. `00_initial_load.png` - Wikipedia homepage
2. `01_after_type_input_searchinput.png` - After typing "Machine learning" in search box
3. `02_after_click_button.png` - After clicking search button
4. `01_error_input_searchinput_type__machine_learning_.png` - Error screenshot from failed first attempt (demonstrates error handling)

**Key Learning:** The action format is `action:selector:value`

---

## Example 04: Multi-Field Form Submission
📁 **Folder:** `04-form-submission/`
📸 **Screenshots:** 6

**Command:**
```bash
agentview "https://httpbin.org/forms/post" \
  --actions "type:input[name='custname']:John Doe|type:input[name='custtel']:555-1234|type:textarea:This is a test order|click:input[value='small']|click:button[type='submit']"
```

**What it demonstrates:**
- Multiple input types (text, tel, textarea)
- Attribute-based selectors (`[name='...']`, `[value='...']`)
- Error handling when actions fail
- Capturing error states for AI analysis

**Screenshots:**
1. `00_initial_load.png` - Empty form
2. `01_after_type_input_name__custname__.png` - After typing name
3. `02_after_type_input_name__custtel__.png` - After typing phone
4. `03_after_type_textarea.png` - After typing order details
5. `04_after_click_input_value__small__.png` - After selecting pizza size
6. `05_error_click_button_type__submit__.png` - Error when submit button not found (useful for AI debugging)

---

## Example 05: Infinite Scroll Pattern
📁 **Folder:** `05-hacker-news/`
📸 **Screenshots:** 4

**Command:**
```bash
agentview "https://news.ycombinator.com" \
  --actions "null:scroll:400|null:scroll:400|null:scroll:400"
```

**What it demonstrates:**
- Capturing infinite-scroll content feeds
- Progressive page state tracking
- Content monitoring for AI agents

**Screenshots:**
1. `00_initial_load.png` - Top of Hacker News
2. `01_after_scroll_400px.png` - After scrolling 400px
3. `02_after_scroll_400px.png` - After scrolling 800px total
4. `03_after_scroll_400px.png` - After scrolling 1200px total

---

## Example 06: Base64 Output for Vision Models
📁 **Folder:** `06-base64-output/`
📸 **Screenshots:** 3

**Command:**
```bash
agentview "https://example.com" \
  --actions "null:scroll:200|null:wait:500" \
  --base64
```

**What it demonstrates:**
- Base64-encoded image output
- Direct integration with vision-capable AI models
- JSON output containing image data

**Screenshots:**
1. `00_initial_load.png`
2. `01_after_scroll_200px.png`
3. `02_after_wait_500ms.png`

**Special Feature:** All screenshots also include base64-encoded data in the JSON output under `screenshotBase64` field.

**JSON Output Sample:**
```json
{
  "steps": [
    {
      "stepIndex": 0,
      "action": "initial_load",
      "screenshotPath": ".../00_initial_load.png",
      "screenshotBase64": "iVBORw0KGgoAAAANSUhEUgAABQAAAALQCAIAAABAH0oB..."
    }
  ]
}
```

---

## Example 07: Full-Page Multi-Step Workflow
📁 **Folder:** `07-multi-step/`
📸 **Screenshots:** 7

**Command:**
```bash
agentview "https://example.com" \
  --actions "null:scroll:200|null:wait:300|null:scroll:200|null:wait:300|null:screenshot:midpoint|null:scroll:200" \
  --full-page
```

**What it demonstrates:**
- Complex multi-action workflows
- Manual screenshots with `null:screenshot:name`
- Full-page capture with `--full-page`
- Combining different action types
- Timing control with `wait` actions

**Screenshots:**
1. `00_initial_load.png` - Initial full-page load
2. `01_after_scroll_200px.png` - After first scroll
3. `02_after_wait_300ms.png` - After first wait
4. `03_after_scroll_200px.png` - After second scroll
5. `04_after_wait_300ms.png` - After second wait
6. `05_screenshot_midpoint.png` - Manual midpoint screenshot
7. `06_after_scroll_200px.png` - Final scroll

---

## Visual Gallery

### Screenshot 1: Basic Website
![Example 01 - Basic Website](01-basic-website/00_initial_load.png)
*Simple capture of example.com*

### Screenshot 2: Wikipedia Initial
![Example 02 - Wikipedia Start](02-wikipedia-article/00_initial_load.png)
*Top of Artificial Intelligence Wikipedia article*

### Screenshot 3: Wikipedia After Scroll
![Example 02 - Wikipedia Scrolled](02-wikipedia-article/02_after_scroll_300px.png)
*After scrolling 600px through the article*

### Screenshot 4: Search Input
![Example 03 - Search Type](03-wikipedia-search/01_after_type_input_searchinput.png)
*Wikipedia search box after typing "Machine learning"*

### Screenshot 5: Form Fields
![Example 04 - Form Filled](04-form-submission/03_after_type_textarea.png)
*Multi-field form with all data entered*

### Screenshot 6: Hacker News Scroll
![Example 05 - Hacker News](05-hacker-news/02_after_scroll_400px.png)
*Hacker News after scrolling 800px*

### Screenshot 7: Multi-Step Process
![Example 07 - Multi-Step](07-multi-step/05_screenshot_midpoint.png)
*Midpoint manual screenshot in full-page mode*

---

## Key Insights

### Error Handling
The tool captures error states, which is crucial for AI agents:
- Failed selectors are documented
- Visual context at failure point is preserved
- AI can analyze what went wrong

### Progressive Capture
Every action produces a screenshot:
- AI agents can track visual changes
- Easy to debug complex workflows
- Complete history of interactions

### Flexible Output
- File paths for storage and retrieval
- Base64 for direct AI vision model input
- JSON structure for programmatic parsing

---

## File Structure

```
examples/
├── README.md                    # This documentation
├── run-all-examples.sh          # Script to run all examples
├── 01-basic-website/
│   └── 00_initial_load.png
├── 02-wikipedia-article/
│   ├── 00_initial_load.png
│   ├── 01_after_scroll_300px.png
│   ├── 02_after_scroll_300px.png
│   └── 03_after_scroll_300px.png
├── 03-wikipedia-search/
│   ├── 00_initial_load.png
│   ├── 01_after_type_input_searchinput.png
│   ├── 02_after_click_button.png
│   └── 01_error_input_searchinput_type__machine_learning_.png
├── 04-form-submission/
│   ├── 00_initial_load.png
│   ├── 01_after_type_input_name__custname__.png
│   ├── 02_after_type_input_name__custtel__.png
│   ├── 03_after_type_textarea.png
│   ├── 04_after_click_input_value__small__.png
│   └── 05_error_click_button_type__submit__.png
├── 05-hacker-news/
│   ├── 00_initial_load.png
│   ├── 01_after_scroll_400px.png
│   ├── 02_after_scroll_400px.png
│   └── 03_after_scroll_400px.png
├── 06-base64-output/
│   ├── 00_initial_load.png
│   ├── 01_after_scroll_200px.png
│   └── 02_after_wait_500ms.png
└── 07-multi-step/
    ├── 00_initial_load.png
    ├── 01_after_scroll_200px.png
    ├── 02_after_wait_300ms.png
    ├── 03_after_scroll_200px.png
    ├── 04_after_wait_300ms.png
    ├── 05_screenshot_midpoint.png
    └── 06_after_scroll_200px.png
```

---

## Usage Statistics

- **Total Screenshots:** 29
- **Successful Captures:** 27
- **Error Captures:** 2 (valuable for debugging)
- **Examples:** 7 distinct use cases
- **Websites:** example.com, Wikipedia, httpbin.org, Hacker News

---

## How to Use These Examples

1. **Browse the screenshots** to understand what each example captures
2. **Review the commands** to learn the action syntax
3. **Check the JSON output** (shown in terminal when running) for metadata
4. **Modify the commands** to suit your needs
5. **Integrate into your AI agent** using the provided code samples

For complete documentation, see the main [README.md](../README.md)
