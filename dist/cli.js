#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const core_1 = require("./core");
const program = new commander_1.Command();
program
    .name('agentview')
    .description('AI Agent Web Screenshot Capture Tool - Advanced Vision & Context for AI Agents v2.0')
    .version('2.0.0');
program
    .argument('[url]', 'Target URL to capture (must start with http:// or https://)')
    // ============================================================================
    // Core Options
    // ============================================================================
    .option('-a, --actions <actions>', 'Actions to perform (pipe-separated or JSON array)')
    .option('-o, --output-dir <directory>', 'Output directory for artifacts (default: ./screenshots)')
    .option('-v, --viewport <WxH>', 'Viewport size (default: 1280x720)')
    .option('--full-page', 'Capture full scrollable page (default: false)')
    .option('--base64', 'Include base64 image data in JSON output (default: false)')
    .option('--base64-overlay', 'Include base64 with SoM overlay in JSON output (default: false)')
    .option('--wait <milliseconds>', 'Wait time between actions in ms (default: 1000)')
    .option('--headless', 'Run in headless mode (default: true)')
    .option('--visible', 'Run with visible browser window')
    // ============================================================================
    // Browser Selection
    // ============================================================================
    .option('--browser <type>', 'Browser to use: chromium, firefox, webkit (default: chromium)')
    // ============================================================================
    // Batch Processing
    // ============================================================================
    .option('--urls <urls>', 'Comma-separated list of URLs for batch processing')
    .option('--batch-size <number>', 'Number of URLs to process in each batch (default: 5)')
    .option('--concurrency <number>', 'Number of concurrent browser instances (default: 3)')
    // ============================================================================
    // Vision Augmentation (Set-of-Mark)
    // ============================================================================
    .option('--som', 'Enable Set-of-Mark (SoM) overlays with numbered badges')
    .option('--som-style <style>', 'SoM style: default, minimalist, colorblind (default: default)')
    .option('--bbox-json', 'Output bounding box coordinates as JSON')
    .option('--diff', 'Enable diff mode to highlight changed pixels')
    .option('--previous-screenshot <path>', 'Path to previous screenshot for diff comparison')
    .option('--diff-threshold <number>', 'Threshold for diff detection (0.0-1.0, default: 0.1)')
    // ============================================================================
    // Visual Regression Testing
    // ============================================================================
    .option('--visual-regression', 'Enable visual regression testing against baselines')
    .option('--baseline-dir <directory>', 'Directory for baseline screenshots (default: ./screenshots/baseline)')
    .option('--set-baseline', 'Set current screenshots as baseline for future comparisons')
    // ============================================================================
    // Context Enrichment
    // ============================================================================
    .option('--axtree', 'Dump accessibility tree to JSON')
    .option('--console-logs', 'Capture console errors')
    .option('--network-logs', 'Capture failed network requests (4xx/5xx)')
    .option('--record-net', 'Record all network traffic (more comprehensive than network-logs)')
    // ============================================================================
    // DOM & Form Intelligence
    // ============================================================================
    .option('--snapshot-dom', 'Capture DOM snapshot to JSON')
    .option('--inspect-states', 'Detect and report element states (visible, enabled, focused, etc.)')
    .option('--scan-forms', 'Analyze forms and extract field information')
    .option('--selectors <selectors>', 'Comma-separated list of selectors to inspect (name:selector format)')
    // ============================================================================
    // Workflow Stability
    // ============================================================================
    .option('--save-state <path>', 'Save session state (cookies/storage) to file')
    .option('--load-state <path>', 'Load session state from file')
    .option('--smart-wait <mode>', 'Smart waiting mode: networkidle, load, domcontentloaded')
    // ============================================================================
    // Human Emulation
    // ============================================================================
    .option('--device <name>', 'Mobile device emulation (e.g., "iPhone 13", "Pixel 5")')
    .option('--record-video', 'Record interaction to video file')
    .option('--video-duration <seconds>', 'Video recording duration (default: 5)')
    // ============================================================================
    // Annotations & Output
    // ============================================================================
    .option('--annotate <text>', 'Add text annotation to screenshots')
    .option('--extract-content', 'Extract page content to Markdown')
    .option('--output-format <format>', 'Output format: json, html, all (default: json)')
    .option('--verbose', 'Enable verbose logging output')
    .action(async (url, options) => {
    // Validate URL or batch URLs
    if (!url && !options.urls) {
        console.error('Error: URL or --urls argument is required');
        process.exit(1);
    }
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        console.error('Error: URL must start with http:// or https://');
        process.exit(1);
    }
    // Parse options
    const outputDir = options.outputDir || './screenshots';
    const viewport = options.viewport ? (0, core_1.parseViewport)(options.viewport) : { width: 1280, height: 720 };
    const actions = options.actions ? (0, core_1.parseActions)(options.actions) : [];
    const fullPage = options.fullPage || false;
    const includeBase64 = options.base64 || false;
    const includeBase64Overlay = options.base64Overlay || false;
    const waitBetweenActions = parseInt(options.wait) || 1000;
    const headless = options.visible ? false : (options.headless !== false);
    // Browser Selection
    const browser = options.browser || 'chromium';
    // Batch Processing
    const urls = options.urls ? (0, core_1.parseBatchUrls)(options.urls) : (url ? [url] : []);
    const batchSize = parseInt(options.batchSize) || 5;
    const concurrency = parseInt(options.concurrency) || 3;
    // Vision Augmentation
    const somEnabled = options.som || false;
    const somStyle = options.somStyle || 'default';
    const bboxJson = options.bboxJson || false;
    const diffMode = options.diff || false;
    const previousScreenshot = options.previousScreenshot;
    const diffThreshold = parseFloat(options.diffThreshold) || 0.1;
    // Visual Regression
    const visualRegression = options.visualRegression || false;
    const baselineDir = options.baselineDir;
    const setBaseline = options.setBaseline || false;
    // Context Enrichment
    const axtreeDump = options.axtree || false;
    const consoleLogs = options.consoleLogs || false;
    const networkLogs = options.networkLogs || false;
    const networkRecording = options.recordNet || false;
    // DOM & Form Intelligence
    const domSnapshot = options.snapshotDom || false;
    const elementStates = options.inspectStates || false;
    const formIntelligence = options.scanForms || false;
    const selectors = options.selectors ? (0, core_1.parseSelectors)(options.selectors) : undefined;
    // Workflow Stability
    const saveState = options.saveState;
    const loadState = options.loadState;
    const smartWait = options.smartWait;
    // Human Emulation
    const device = options.device;
    const recordVideo = options.recordVideo || false;
    const videoDuration = parseInt(options.videoDuration) || 5;
    // Annotations & Output
    const annotation = options.annotate;
    const outputFormat = options.outputFormat || 'json';
    const verbose = options.verbose || false;
    // Create agentview instance
    const agentview = new core_1.AgentView({
        url: url || urls[0] || '',
        urls: urls.length > 1 ? urls : undefined,
        actions,
        outputDir,
        viewport,
        fullPage,
        includeBase64,
        includeBase64Overlay,
        waitBetweenActions,
        headless,
        // Browser Selection
        browser,
        // Batch Processing
        batchSize,
        concurrency,
        // Vision Augmentation
        somEnabled,
        somStyle,
        bboxJson,
        diffMode,
        previousScreenshot,
        diffThreshold,
        // Visual Regression
        visualRegression,
        baselineDir,
        setBaseline,
        // Context Enrichment
        axtreeDump,
        consoleLogs,
        networkLogs,
        networkRecording,
        // DOM & Form Intelligence
        domSnapshot,
        elementStates,
        formIntelligence,
        selectors,
        // Performance
        performanceMetrics: false,
        // Workflow Stability
        saveState,
        loadState,
        smartWait,
        // Human Emulation
        device,
        recordVideo,
        videoDuration,
        // Annotations & Output
        annotation,
        extractContent: options.extractContent || false,
        outputFormat,
        verbose
    });
    // Execute and get results
    const result = await agentview.execute();
    // Output JSON to stdout (for AI agent consumption)
    console.log(JSON.stringify(result, null, 2));
    // Exit with appropriate code
    process.exit(result.status === 'success' ? 0 : 1);
});
// Display help if no arguments
if (process.argv.length <= 2) {
    program.help();
}
program.parse(process.argv);
//# sourceMappingURL=cli.js.map