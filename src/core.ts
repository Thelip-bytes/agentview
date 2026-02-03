import * as fs from 'fs';
import * as path from 'path';
import { createCanvas, loadImage, CanvasRenderingContext2D, Image } from 'canvas';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

// ============================================================================
// Type Definitions - Complete AgentView 2.0 Interface
// ============================================================================

export interface AgentViewConfig {
  url: string;
  urls?: string[]; // Batch processing
  actions: string[];
  outputDir: string;
  viewport: { width: number; height: number };
  fullPage: boolean;
  includeBase64: boolean;
  includeBase64Overlay: boolean;
  waitBetweenActions: number;
  headless: boolean;

  // Vision Augmentation
  somEnabled: boolean;
  somStyle: 'default' | 'minimalist' | 'colorblind';
  bboxJson: boolean;
  diffMode: boolean;
  previousScreenshot?: string;
  diffThreshold: number;

  // Context Enrichment
  axtreeDump: boolean;
  consoleLogs: boolean;
  networkLogs: boolean;
  networkRecording: boolean;

  // Workflow Stability
  saveState?: string;
  loadState?: string;
  smartWait?: 'networkidle' | 'domcontentloaded' | 'load';

  // Human Emulation
  device?: string;
  recordVideo: boolean;
  videoDuration: number;

  // NEW: Additional Enhancements
  browser: 'chromium' | 'firefox' | 'webkit' | 'all';
  batchSize: number;
  concurrency: number;

  // DOM & Form Intelligence
  domSnapshot: boolean;
  elementStates: boolean;
  formIntelligence: boolean;
  selectors?: Record<string, string>;

  // Performance
  performanceMetrics: boolean;

  // Visual Regression
  visualRegression: boolean;
  baselineDir: string;
  setBaseline: boolean;

  // Annotations
  annotation?: string;

  // Output options
  outputFormat: 'json' | 'html' | 'all';
  verbose: boolean;
  extractContent?: boolean;
}

export interface StepResult {
  stepIndex: number;
  action: string;
  selector?: string;
  value?: string;
  screenshotPath: string;
  screenshotOverlayPath?: string;
  screenshotDiffPath?: string;
  screenshotBase64?: string;
  screenshotOverlayBase64?: string;
  error?: string;

  // Vision Augmentation
  boundingBoxes?: BoundingBox[];
  somCoordinatesPath?: string;
  diffResult?: DiffResult;

  // Context Enrichment
  axtreePath?: string;
  consoleErrors?: ConsoleLogEntry[];
  networkErrors?: NetworkLogEntry[];
  networkTraffic?: NetworkEntry[];

  // DOM & Form Intelligence
  domSnapshotPath?: string;
  domSnapshot?: DOMSnapshot;
  elementStates?: Record<string, ElementState>;
  formAnalysis?: FormAnalysis;

  // Performance
  performanceMetrics?: PerformanceMetrics;

  // Annotations
  annotation?: string;
  extractedContent?: {
    title: string | null | undefined;
    content: string | null | undefined;
    textContent: string | null | undefined;
    length: number | null | undefined;
    excerpt: string | null | undefined;
    byline: string | null | undefined;
    dir: string | null | undefined;
    siteName: string | null | undefined;
    lang: string | null | undefined;
  };
}

export interface AgentViewResult {
  status: 'success' | 'error' | 'partial';
  targetUrl: string;
  finalUrl: string;
  timestamp: string;
  steps: StepResult[];
  sessionStatePath?: string;
  batchResults?: BatchResult[];
  visualRegressionResult?: VisualRegressionResult;
  error?: {
    message: string;
    step: number;
    url?: string;
  };
  summary?: {
    totalSteps: number;
    successfulSteps: number;
    failedSteps: number;
    totalElements: number;
    formsDetected: number;
    performanceData?: PerformanceMetrics;
  };
}

// ============================================================================
// Vision Augmentation Types
// ============================================================================

export interface BoundingBox {
  id: number;
  tag: string;
  textContent?: string;
  ariaRole?: string;
  placeholder?: string;
  bbox: [number, number, number, number];
  center: [number, number];
  interactive: boolean;
  visible: boolean;
  enabled: boolean;
  states?: ElementState;
}

export interface SOMCoordinates {
  meta: {
    viewport: { width: number; height: number };
    url: string;
    timestamp: string;
    style: string;
  };
  elements: BoundingBox[];
  totalElements: number;
}

export interface DiffResult {
  match: boolean;
  diffPercentage: number;
  diffPixels: number;
  totalPixels: number;
  changedRegions?: Region[];
  diffImagePath?: string;
}

export interface Region {
  x: number;
  y: number;
  width: number;
  height: number;
  changeType: 'added' | 'removed' | 'modified';
}

// ============================================================================
// Context Enrichment Types
// ============================================================================

export interface AccessibilityNode {
  role: string;
  name?: string;
  children?: AccessibilityNode[];
  properties?: Record<string, any>;
}

export interface ConsoleLogEntry {
  type: 'error' | 'warning' | 'log';
  text: string;
  timestamp: string;
  location?: string;
  stackTrace?: string;
}

export interface NetworkEntry {
  id: string;
  url: string;
  method: string;
  status: number;
  statusText?: string;
  timestamp: number;
  duration: number;
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
  contentType?: string;
  contentSize?: number;
  resourceType?: string;
  failure?: string;
}

export interface NetworkLogEntry {
  url: string;
  status: number;
  method: string;
  timestamp: string;
  failure?: string;
}

// ============================================================================
// DOM & Form Intelligence Types
// ============================================================================

export interface DOMSnapshot {
  url: string;
  timestamp: string;
  html: string;
  cleanedHtml: string;
  title?: string;
  meta?: Record<string, string>;
  structure: DOMStructure;
  selectors: SelectorMap;
  forms: FormInfo[];
}

export interface DOMStructure {
  tagName: string;
  id?: string;
  classes?: string[];
  children?: DOMStructure[];
  innerText?: string;
}

export interface SelectorMap {
  [name: string]: string;
}

export interface FormInfo {
  id?: string;
  action: string;
  method: string;
  name?: string;
  elements: FormField[];
  submitButton?: FormSubmitButton;
  validation?: FormValidation;
}

export interface FormField {
  id: number;
  name: string;
  type: string;
  tag: string;
  label?: string;
  placeholder?: string;
  required: boolean;
  readonly: boolean;
  disabled: boolean;
  pattern?: string;
  min?: string | number;
  max?: string | number;
  minLength?: number;
  maxLength?: number;
  value?: string;
  options?: string[];
  checked?: boolean;
  somId?: number;
  bbox?: [number, number, number, number];
}

export interface FormSubmitButton {
  text: string;
  type: string;
  somId?: number;
  bbox?: [number, number, number, number];
}

export interface FormValidation {
  requiredFields: string[];
  patternFields: { field: string; pattern: string }[];
  customValidity: { field: string; message: string }[];
}

export interface FormAnalysis {
  totalForms: number;
  forms: FormInfo[];
  extractableData: {
    inputFields: number;
    selectFields: number;
    textareaFields: number;
    checkboxes: number;
    radioButtons: number;
  };
  recommendations: string[];
}

export interface ElementState {
  visible: boolean;
  enabled: boolean;
  checked?: boolean;
  readonly: boolean;
  focused: boolean;
  valid?: boolean;
  invalid?: boolean;
  required?: boolean;
  expanded?: boolean;
  selected?: boolean;
  value?: string;
  textContent?: string;
  ariaAttributes?: Record<string, string>;
}

// ============================================================================
// Performance Metrics Types
// ============================================================================

export interface PerformanceMetrics {
  timings: {
    startTime: number;
    domainLookupStart: number;
    domainLookupEnd: number;
    connectStart: number;
    connectEnd: number;
    secureConnectionStart: number;
    requestStart: number;
    responseStart: number;
    responseEnd: number;
    domLoading: number;
    domInteractive: number;
    domContentLoaded: number;
    domComplete: number;
    loadEventStart: number;
    loadEventEnd: number;
    firstPaint?: number;
    firstContentfulPaint?: number;
    largestContentfulPaint?: number;
    firstMeaningfulPaint?: number;
    timeToInteractive?: number;
    totalLoadingTime: number;
    totalWorkTime: number;
  };
  resourceUsage: {
    totalRequests: number;
    failedRequests: number;
    totalBytes: number;
    javascriptSize: number;
    cssSize: number;
    imageSize: number;
    fontSize: number;
    otherSize: number;
    resourcesByType: Record<string, number>;
  };
  interactionTiming: {
    clickLatency: number;
    typeLatency: number;
    hoverLatency: number;
    scrollLatency: number;
  };
  scores?: {
    performanceScore: number;
    lcpScore: number;
    ttiScore: number;
    networkScore: number;
  };
}

// ============================================================================
// Batch Processing Types
// ============================================================================

export interface BatchResult {
  url: string;
  status: 'success' | 'error';
  result?: AgentViewResult;
  error?: string;
  duration: number;
  elementsFound: number;
  formsDetected: number;
}

export interface BatchConfig {
  urls: string[];
  outputDir: string;
  concurrency: number;
  globalActions?: string[];
  globalOptions?: Partial<AgentViewConfig>;
}

// ============================================================================
// Visual Regression Types
// ============================================================================

export interface VisualRegressionResult {
  status: 'passed' | 'failed' | 'baseline_created';
  baselineUrl?: string;
  currentUrl?: string;
  similarity: number;
  diffPercentage: number;
  totalDiffPixels: number;
  changedRegions: Region[];
  newElements: Region[];
  removedElements: Region[];
  diffImagePath?: string;
  threshold: number;
  timestamp: string;
}

// ============================================================================
// AgentView 2.0 - Complete Implementation
// ============================================================================

export class AgentView {
  private config: AgentViewConfig;
  private stepCount: number = 0;
  private consoleErrors: ConsoleLogEntry[] = [];
  private networkErrors: NetworkLogEntry[] = [];
  private networkTraffic: NetworkEntry[] = [];
  private previousScreenshotBuffer?: Buffer;
  private baselineDir: string;
  private browserType: any;

  constructor(config: AgentViewConfig) {
    this.config = config;

    // Ensure output directory exists
    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    // Setup baseline directory for visual regression
    this.baselineDir = config.baselineDir || path.join(config.outputDir, 'baseline');
    if (!fs.existsSync(this.baselineDir)) {
      fs.mkdirSync(this.baselineDir, { recursive: true });
    }

    // Load previous screenshot for diff mode
    if (config.diffMode && config.previousScreenshot && fs.existsSync(config.previousScreenshot)) {
      this.previousScreenshotBuffer = fs.readFileSync(config.previousScreenshot);
    }
  }

  private formatStepIndex(): string {
    return this.stepCount.toString().padStart(2, '0');
  }

  async execute(): Promise<AgentViewResult> {
    // Batch processing support
    if (this.config.urls && this.config.urls.length > 1) {
      return this.executeBatch();
    }

    const steps: StepResult[] = [];
    let finalUrl: string = this.config.url;

    try {
      const browser = await this.launchBrowser();
      const context = await this.createContext(browser);
      const page = await context.newPage();

      // Setup logging
      this.setupLogging(page);

      // Initial navigation
      await this.smartNavigate(page, this.config.url);
      finalUrl = page.url();

      // Capture initial screenshot
      const initialResult = await this.captureScreenshot(page, 'initial_load');

      // Apply SoM overlay if enabled
      if (this.config.somEnabled) {
        await this.applySOMOverlay(page, initialResult);
      }

      steps.push(initialResult);

      // Process actions
      for (let i = 0; i < this.config.actions.length; i++) {
        const actionStr = this.config.actions[i];

        if (this.config.waitBetweenActions > 0) {
          await page.waitForTimeout(this.config.waitBetweenActions);
        }

        try {
          const result = await this.executeAction(page, actionStr);

          if (this.config.somEnabled) {
            await this.applySOMOverlay(page, result);
          }

          steps.push(result);
          finalUrl = page.url();
        } catch (actionError: any) {
          const errorStep = await this.captureScreenshot(page, `error_${actionStr.replace(/[^a-zA-Z0-9]/g, '_')}`);
          errorStep.error = actionError.message || String(actionError);

          if (this.config.somEnabled) {
            await this.applySOMOverlay(page, errorStep);
          }

          steps.push(errorStep);

          await browser.close();

          return {
            status: 'error',
            targetUrl: this.config.url,
            finalUrl: page.url(),
            timestamp: new Date().toISOString(),
            steps: steps,
            error: {
              message: actionError.message || String(actionError),
              step: this.stepCount
            }
          };
        }
      }

      await browser.close();

      return {
        status: 'success',
        targetUrl: this.config.url,
        finalUrl: finalUrl,
        timestamp: new Date().toISOString(),
        steps: steps,
        summary: this.generateSummary(steps)
      };

    } catch (error: any) {
      return {
        status: 'error',
        targetUrl: this.config.url,
        finalUrl: finalUrl,
        timestamp: new Date().toISOString(),
        steps: steps,
        error: {
          message: error.message || String(error),
          step: this.stepCount
        }
      };
    }
  }

  // =========================================================================
  // Browser Management (Multi-Browser Support)
  // =========================================================================

  private async launchBrowser(): Promise<any> {
    const { chromium, firefox, webkit } = require('playwright');

    switch (this.config.browser) {
      case 'firefox':
        return await firefox.launch({ headless: this.config.headless });
      case 'webkit':
        return await webkit.launch({ headless: this.config.headless });
      case 'chromium':
      default:
        return await chromium.launch({ headless: this.config.headless });
    }
  }

  private async createContext(browser: any): Promise<any> {
    const { devices } = require('playwright');

    let contextOptions: any = {
      viewport: this.config.viewport,
      ignoreHTTPSErrors: true
    };

    // Device emulation
    if (this.config.device && devices[this.config.device]) {
      const device = devices[this.config.device];
      contextOptions = { ...contextOptions, ...device };
    }

    // Session persistence
    if (this.config.loadState && fs.existsSync(this.config.loadState)) {
      contextOptions.storageState = this.config.loadState;
    }

    // Video recording
    if (this.config.recordVideo) {
      contextOptions.recordVideo = {
        dir: this.config.outputDir,
        size: { width: this.config.viewport.width, height: this.config.viewport.height },
        fps: 30
      };
    }

    return await browser.newContext(contextOptions);
  }

  // =========================================================================
  // Logging & Network Recording
  // =========================================================================

  private setupLogging(page: any): void {
    // Console logging
    if (this.config.consoleLogs) {
      page.on('console', (msg: any) => {
        const entry: ConsoleLogEntry = {
          type: msg.type() as 'error' | 'warning' | 'log',
          text: msg.text(),
          timestamp: new Date().toISOString(),
          location: msg.location()?.url
        };

        if (msg.type() === 'error') {
          entry.stackTrace = msg.location()?.stackTrace;
          this.consoleErrors.push(entry);
        }
      });
    }

    // Network logging
    if (this.config.networkLogs || this.config.networkRecording) {
      page.on('requestfailed', (request: any) => {
        const entry = this.createNetworkEntry(request, 0);
        entry.failure = request.failure()?.errorText;
        this.networkTraffic.push(entry);
        if (request.failure()) {
          this.networkErrors.push({
            url: request.url(),
            status: 0,
            method: request.method(),
            timestamp: new Date().toISOString(),
            failure: request.failure()?.errorText
          });
        }
      });

      page.on('response', (response: any) => {
        const status = response.status();
        if (status >= 400) {
          const entry = this.createNetworkEntry(response.request(), status);
          entry.statusText = response.statusText();
          this.networkTraffic.push(entry);
          this.networkErrors.push({
            url: response.url(),
            status: status,
            method: response.request().method(),
            timestamp: new Date().toISOString()
          });
        } else if (this.config.networkRecording) {
          this.networkTraffic.push(this.createNetworkEntry(response.request(), status));
        }
      });
    }
  }

  private createNetworkEntry(request: any, status: number): NetworkEntry {
    return {
      id: Math.random().toString(36).substr(2, 9),
      url: request.url(),
      method: request.method(),
      status: status,
      timestamp: Date.now(),
      duration: 0,
      requestHeaders: request.headers(),
      responseHeaders: {},
      resourceType: request.resourceType()
    };
  }

  // =========================================================================
  // Smart Navigation
  // =========================================================================

  private async smartNavigate(page: any, url: string): Promise<void> {
    switch (this.config.smartWait) {
      case 'networkidle':
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
        break;
      case 'load':
        await page.goto(url, { waitUntil: 'load', timeout: 30000 });
        break;
      default:
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
  }

  // =========================================================================
  // Screenshot Capture with Annotations
  // =========================================================================

  private async captureScreenshot(page: any, actionDescription: string): Promise<StepResult> {
    const screenshotName = `${this.formatStepIndex()}_${actionDescription.replace(/\s+/g, '_').toLowerCase()}.png`;
    const screenshotPath = path.join(this.config.outputDir, screenshotName);

    await page.screenshot({
      path: screenshotPath,
      fullPage: this.config.fullPage
    });

    const result: StepResult = {
      stepIndex: this.stepCount,
      action: actionDescription,
      screenshotPath: screenshotPath
    };

    // Add annotation if specified
    if (this.config.annotation) {
      await this.addAnnotation(screenshotPath, this.config.annotation);
      result.annotation = this.config.annotation;
    }

    // Generate base64 if requested
    if (this.config.includeBase64) {
      result.screenshotBase64 = fs.readFileSync(screenshotPath, 'base64');
    }

    // Visual diff if enabled
    if (this.config.diffMode && this.previousScreenshotBuffer) {
      const diffResult = await this.performDiff(screenshotPath, this.previousScreenshotBuffer);
      result.diffResult = diffResult;
      if (diffResult.diffImagePath) {
        result.screenshotDiffPath = diffResult.diffImagePath;
      }
    }

    // DOM snapshot if enabled
    if (this.config.domSnapshot) {
      await this.captureDOMSnapshot(page, result);
    }

    // Element states if enabled
    if (this.config.elementStates && this.config.selectors) {
      await this.detectElementStates(page, result);
    }

    // Form intelligence if enabled
    if (this.config.formIntelligence) {
      await this.analyzeForms(page, result);
    }

    // Content extraction if enabled
    if (this.config.extractContent) {
      await this.extractPageContent(page, result);
    }

    // Performance metrics if enabled
    if (this.config.performanceMetrics) {
      await this.collectPerformanceMetrics(page, result);
    }

    this.stepCount++;
    return result;
  }

  // =========================================================================
  // Annotation Support
  // =========================================================================

  private async addAnnotation(imagePath: string, text: string): Promise<void> {
    try {
      const image = await loadImage(imagePath);
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');

      // Draw original image
      ctx.drawImage(image, 0, 0);

      // Draw annotation box
      const padding = 10;
      const fontSize = 16;
      ctx.font = `${fontSize}px Arial`;
      const textWidth = ctx.measureText(text).width;
      const boxWidth = textWidth + padding * 2;
      const boxHeight = fontSize + padding * 2;

      // Background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, 10, boxWidth, boxHeight);

      // Text
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'top';
      ctx.fillText(text, padding, padding);

      // Save
      const buffer = canvas.toBuffer('image/png');
      fs.writeFileSync(imagePath, buffer);

    } catch (error) {
      console.error(`Annotation failed: ${error}`);
    }
  }

  // =========================================================================
  // Content Extraction
  // =========================================================================

  private async extractPageContent(page: any, result: StepResult): Promise<void> {
    try {
      // Get the document content
      const pageContent = await page.evaluate(() => {
        return {
          html: document.documentElement.outerHTML,
          url: window.location.href
        };
      });

      const doc = new JSDOM(pageContent.html, {
        url: pageContent.url
      });

      const reader = new Readability(doc.window.document);
      const article = reader.parse();

      if (article) {
        result.extractedContent = {
          title: article.title,
          content: article.content,
          textContent: article.textContent,
          length: article.length,
          excerpt: article.excerpt,
          byline: article.byline,
          dir: article.dir,
          siteName: article.siteName,
          lang: article.lang
        };

        // Save markdown/text to file as well
        const contentPath = path.join(this.config.outputDir, `${this.formatStepIndex()}_content.md`);
        const markdown = `# ${article.title}\n\n${article.textContent}\n\n<!-- Extracted from ${page.url()} -->`;
        fs.writeFileSync(contentPath, markdown);
      }
    } catch (error: any) {
      console.error(`Content extraction failed: ${error.message}`);
    }
  }

  // =========================================================================
  // Visual Diff Mode
  // =========================================================================

  private async performDiff(imagePath: string, baselineBuffer: Buffer): Promise<DiffResult> {
    try {
      const currentImage = await loadImage(imagePath);
      const baselineImage = await loadImage(baselineBuffer);

      const width = Math.max(currentImage.width, baselineImage.width);
      const height = Math.max(currentImage.height, baselineImage.height);

      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');

      // Draw both images
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(baselineImage, 0, 0);
      ctx.drawImage(currentImage, 0, 0);

      const baselineData = ctx.getImageData(0, 0, width, height);
      ctx.drawImage(currentImage, 0, 0);
      const currentData = ctx.getImageData(0, 0, width, height);

      // Simple pixel comparison
      let diffPixels = 0;
      const totalPixels = width * height;
      const changedRegions: Region[] = [];

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;

          const rDiff = Math.abs(baselineData.data[i] - currentData.data[i]);
          const gDiff = Math.abs(baselineData.data[i + 1] - currentData.data[i + 1]);
          const bDiff = Math.abs(baselineData.data[i + 2] - currentData.data[i + 2]);

          if (rDiff + gDiff + bDiff > 50) {
            diffPixels++;
            // Highlight changed pixels in red
            currentData.data[i] = 255;
            currentData.data[i + 1] = 0;
            currentData.data[i + 2] = 0;
          }
        }
      }

      ctx.putImageData(currentData, 0, 0);

      // Save diff image
      const diffPath = imagePath.replace('.png', '_diff.png');
      const diffBuffer = canvas.toBuffer('image/png');
      fs.writeFileSync(diffPath, diffBuffer);

      const diffPercentage = (diffPixels / totalPixels) * 100;

      return {
        match: diffPercentage <= this.config.diffThreshold,
        diffPercentage: diffPercentage,
        diffPixels: diffPixels,
        totalPixels: totalPixels,
        diffImagePath: diffPath,
        changedRegions: []
      };

    } catch (error) {
      return {
        match: false,
        diffPercentage: 100,
        diffPixels: 0,
        totalPixels: 0
      };
    }
  }

  // =========================================================================
  // Set-of-Mark (SoM) Overlays
  // =========================================================================

  private async applySOMOverlay(page: any, result: StepResult): Promise<void> {
    try {
      const elements = await this.detectInteractiveElements(page);

      if (elements.length === 0) {
        console.error(`⚠️ No interactive elements detected for SoM overlay`);
        return;
      }

      // Generate bounding boxes JSON
      if (this.config.bboxJson) {
        const somCoords: SOMCoordinates = {
          meta: {
            viewport: this.config.viewport,
            url: page.url(),
            timestamp: new Date().toISOString(),
            style: this.config.somStyle
          },
          elements: elements,
          totalElements: elements.length
        };

        const bboxPath = path.join(this.config.outputDir, `${this.formatStepIndex()}_som_coordinates.json`);
        fs.writeFileSync(bboxPath, JSON.stringify(somCoords, null, 2));
        result.somCoordinatesPath = bboxPath;
        result.boundingBoxes = elements;
      }

      // Load original screenshot and apply overlay
      const image = await loadImage(result.screenshotPath);
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      this.drawSOMOverlays(ctx, elements);

      const overlayPath = result.screenshotPath.replace('.png', '_som.png');
      const buffer = canvas.toBuffer('image/png');
      fs.writeFileSync(overlayPath, buffer);
      result.screenshotOverlayPath = overlayPath;

      if (this.config.includeBase64Overlay) {
        result.screenshotOverlayBase64 = buffer.toString('base64');
      }

    } catch (error: any) {
      console.error(`⚠️ SoM overlay failed: ${error.message}`);
    }
  }

  private async detectInteractiveElements(page: any): Promise<BoundingBox[]> {
    const elements: BoundingBox[] = [];
    let elementId = 1;

    try {
      const selectors = [
        'button:not([disabled])',
        'a[href]',
        'input:not([disabled])',
        'textarea:not([disabled])',
        'select:not([disabled])',
        '[role="button"]:not([aria-disabled="true"])',
        '[role="link"]',
        '[role="tab"]',
        '[role="menuitem"]',
        '[onclick]',
        '[tabindex="0"]:not(dialog)',
        '.clickable',
        '[contenteditable="true"]'
      ];

      for (const selector of selectors) {
        try {
          const locators = await page.locator(selector).all();

          for (const locator of locators) {
            try {
              const box = await locator.boundingBox();
              if (!box) continue;
              if (box.width < 5 || box.height < 5) continue;
              if (box.x < 0 || box.y < 0) continue;

              const isVisible = await locator.isVisible();
              if (!isVisible) continue;

              const tag = await locator.evaluate((el: Element) => el.tagName.toLowerCase());
              const textContent = await locator.textContent().catch(() => undefined);
              const placeholder = await locator.getAttribute('placeholder').catch(() => undefined);
              const ariaRole = await locator.getAttribute('role').catch(() => undefined);

              elements.push({
                id: elementId++,
                tag: tag,
                textContent: textContent?.substring(0, 50)?.trim(),
                ariaRole: ariaRole,
                placeholder: placeholder,
                bbox: [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)],
                center: [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)],
                interactive: true,
                visible: isVisible,
                enabled: true
              });
            } catch {
              continue;
            }
          }
        } catch {
          continue;
        }
      }

      const uniqueElements = this.removeOverlappingElements(elements);
      uniqueElements.forEach((el, idx) => el.id = idx + 1);
      return uniqueElements;

    } catch (error: any) {
      return [];
    }
  }

  private removeOverlappingElements(elements: BoundingBox[]): BoundingBox[] {
    const result: BoundingBox[] = [];

    for (const element of elements) {
      const isOverlapping = result.some(existing => {
        const [x1, y1, w1, h1] = existing.bbox;
        const [x2, y2, w2, h2] = element.bbox;
        const overlapX = Math.max(0, Math.min(x1 + w1, x2 + w2) - Math.max(x1, x2));
        const overlapY = Math.max(0, Math.min(y1 + h1, y2 + h2) - Math.max(y1, y2));
        const overlapArea = overlapX * overlapY;
        const elementArea = w1 * h1;
        return overlapArea > elementArea * 0.5;
      });

      if (!isOverlapping) result.push(element);
    }

    return result;
  }

  private drawSOMOverlays(ctx: CanvasRenderingContext2D, elements: BoundingBox[]): void {
    for (const element of elements) {
      const [x, y, width, height] = element.bbox;

      let borderColor = '#FF0000';
      let backgroundColor = 'rgba(255, 0, 0, 0.1)';
      let badgeColor = '#FF0000';
      let textColor = '#FFFFFF';
      let borderWidth = 2;

      switch (this.config.somStyle) {
        case 'minimalist':
          borderWidth = 1;
          backgroundColor = 'rgba(255, 0, 0, 0.05)';
          badgeColor = 'rgba(255, 0, 0, 0.7)';
          break;
        case 'colorblind':
          borderColor = '#0077BB';
          backgroundColor = 'rgba(0, 119, 187, 0.1)';
          badgeColor = '#0077BB';
          break;
      }

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x, y, width, height);

      const badgeSize = 24;
      const safeBadgeX = Math.min(x, ctx.canvas.width - badgeSize - 2);
      const safeBadgeY = Math.min(y, ctx.canvas.height - badgeSize - 2);

      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.roundRect(safeBadgeX, safeBadgeY, badgeSize, badgeSize, 4);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(element.id.toString(), safeBadgeX + badgeSize / 2, safeBadgeY + badgeSize / 2);
    }
  }

  // =========================================================================
  // DOM Snapshot
  // =========================================================================

  private async captureDOMSnapshot(page: any, result: StepResult): Promise<void> {
    try {
      const snapshot = await page.evaluate(() => {
        return {
          html: document.documentElement.outerHTML,
          cleanedHtml: document.documentElement.innerHTML,
          title: document.title,
          meta: Array.from(document.querySelectorAll('meta')).reduce((acc: Record<string, string>, meta: Element) => {
            const name = meta.getAttribute('name') || meta.getAttribute('property');
            if (name) acc[name] = meta.getAttribute('content') || '';
            return acc;
          }, {})
        };
      });

      const domSnapshot: DOMSnapshot = {
        url: page.url(),
        timestamp: new Date().toISOString(),
        html: snapshot.html,
        cleanedHtml: snapshot.cleanedHtml,
        title: snapshot.title,
        meta: snapshot.meta,
        structure: this.parseDOMStructure(document.documentElement),
        selectors: {},
        forms: []
      };

      const snapshotPath = path.join(this.config.outputDir, `${this.formatStepIndex()}_dom_snapshot.json`);
      fs.writeFileSync(snapshotPath, JSON.stringify(domSnapshot, null, 2));
      result.domSnapshotPath = snapshotPath;
      result.domSnapshot = domSnapshot;

    } catch (error: any) {
      console.error(`DOM snapshot failed: ${error.message}`);
    }
  }

  private parseDOMStructure(element: Element): DOMStructure {
    const structure: DOMStructure = {
      tagName: element.tagName.toLowerCase(),
      id: element.id || undefined,
      classes: element.className ? element.className.split(/\s+/) : undefined,
      children: []
    };

    if (element.children) {
      for (let i = 0; i < Math.min(element.children.length, 10); i++) {
        structure.children!.push(this.parseDOMStructure(element.children[i] as Element));
      }
    }

    structure.innerText = (element as HTMLElement).innerText?.substring(0, 100);

    return structure;
  }

  // =========================================================================
  // Element State Detection
  // =========================================================================

  private async detectElementStates(page: any, result: StepResult): Promise<void> {
    try {
      const states: Record<string, ElementState> = {};

      for (const [name, selector] of Object.entries(this.config.selectors || {})) {
        try {
          const locator = page.locator(selector);
          const element = await locator.first();

          if (await element.isVisible()) {
            const box = await element.boundingBox();
            states[name] = {
              visible: true,
              enabled: await element.isEnabled(),
              focused: await element.evaluate((el: Element) => el === document.activeElement),
              readonly: await element.evaluate((el: HTMLInputElement) => el.readOnly),
              value: await element.evaluate((el: HTMLInputElement) => el.value),
              textContent: await element.textContent()
            };

            // Add bbox if available
            if (box) {
              states[name] = { ...states[name], bbox: [box.x, box.y, box.width, box.height] } as any;
            }
          } else {
            states[name] = { visible: false, enabled: false, focused: false, readonly: false };
          }
        } catch {
          states[name] = { visible: false, enabled: false, focused: false, readonly: false };
        }
      }

      result.elementStates = states;

    } catch (error: any) {
      console.error(`Element state detection failed: ${error.message}`);
    }
  }

  // =========================================================================
  // Form Intelligence
  // =========================================================================

  private async analyzeForms(page: any, result: StepResult): Promise<void> {
    try {
      const forms = await page.evaluate(() => {
        const forms = Array.from(document.querySelectorAll('form'));

        return forms.map((form, formIndex) => {
          const formEl = form as HTMLFormElement;
          const elements: any[] = [];

          formEl.querySelectorAll('input, textarea, select').forEach((el, idx) => {
            const input = el as HTMLInputElement;
            const label = document.querySelector(`label[for="${input.id}"]`) as HTMLLabelElement;

            elements.push({
              id: idx + 1,
              name: input.name,
              type: input.type,
              tag: input.tagName.toLowerCase(),
              label: label?.textContent?.trim() || input.getAttribute('aria-label') || '',
              placeholder: input.placeholder,
              required: input.required,
              readonly: input.readOnly,
              disabled: input.disabled,
              pattern: input.pattern,
              min: input.min,
              max: input.max,
              minLength: input.minLength,
              maxLength: input.maxLength,
              value: input.value,
              checked: input.type === 'checkbox' || input.type === 'radio' ? input.checked : undefined,
              options: input.tagName.toLowerCase() === 'select' ?
                Array.from(input.querySelectorAll('option')).map((opt: any) => opt.textContent) : undefined
            });
          });

          const submitBtn = formEl.querySelector('button[type="submit"], input[type="submit"]') as HTMLElement;

          return {
            id: formEl.id || `form-${formIndex}`,
            action: formEl.action,
            method: formEl.method,
            name: formEl.name,
            elements,
            submitButton: submitBtn ? {
              text: submitBtn.textContent?.trim() || '',
              type: (submitBtn as any).type || 'submit'
            } : undefined
          };
        });
      });

      const formAnalysis: FormAnalysis = {
        totalForms: forms.length,
        forms: forms,
        extractableData: {
          inputFields: forms.reduce((acc: number, f: any) => acc + f.elements.filter((e: any) => e.tag === 'input' && e.type === 'text').length, 0),
          selectFields: forms.reduce((acc: number, f: any) => acc + f.elements.filter((e: any) => e.tag === 'select').length, 0),
          textareaFields: forms.reduce((acc: number, f: any) => acc + f.elements.filter((e: any) => e.tag === 'textarea').length, 0),
          checkboxes: forms.reduce((acc: number, f: any) => acc + f.elements.filter((e: any) => e.type === 'checkbox').length, 0),
          radioButtons: forms.reduce((acc: number, f: any) => acc + f.elements.filter((e: any) => e.type === 'radio').length, 0)
        },
        recommendations: []
      };

      // Add recommendations
      if (formAnalysis.extractableData.inputFields > 0) {
        formAnalysis.recommendations.push('Form has input fields that can be auto-filled');
      }
      if (formAnalysis.extractableData.checkboxes > 0) {
        formAnalysis.recommendations.push('Form has checkboxes that may need specific states');
      }
      if (forms.some((f: any) => f.elements.some((e: any) => e.required))) {
        formAnalysis.recommendations.push('Form has required fields - validation needed');
      }

      result.formAnalysis = formAnalysis;

    } catch (error: any) {
      console.error(`Form analysis failed: ${error.message}`);
    }
  }

  // =========================================================================
  // Performance Metrics
  // =========================================================================

  private async collectPerformanceMetrics(page: any, result: StepResult): Promise<void> {
    try {
      const metrics = await page.evaluate(() => {
        const timing = window.performance.timing;

        return {
          timings: {
            startTime: timing.navigationStart,
            domainLookupStart: timing.domainLookupStart,
            domainLookupEnd: timing.domainLookupEnd,
            connectStart: timing.connectStart,
            connectEnd: timing.connectEnd,
            secureConnectionStart: timing.secureConnectionStart,
            requestStart: timing.requestStart,
            responseStart: timing.responseStart,
            responseEnd: timing.responseEnd,
            domLoading: timing.domLoading,
            domInteractive: timing.domInteractive,
            domContentLoaded: timing.domContentLoadedEventEnd,
            domComplete: timing.domComplete,
            loadEventStart: timing.loadEventStart,
            loadEventEnd: timing.loadEventEnd,
            totalLoadingTime: timing.responseEnd - timing.requestStart,
            totalWorkTime: timing.loadEventEnd - timing.navigationStart
          },
          resourceUsage: {
            totalRequests: window.performance.getEntriesByType('resource').length,
            failedRequests: 0,
            totalBytes: 0,
            javascriptSize: 0,
            cssSize: 0,
            imageSize: 0,
            fontSize: 0,
            otherSize: 0,
            resourcesByType: {}
          }
        };
      });

      // Get resource information
      const resourceInfo = await page.evaluate(() => {
        const resources = window.performance.getEntriesByType('resource');
        const byType: Record<string, number> = {};
        let totalBytes = 0;

        resources.forEach((res: any) => {
          const size = res.transferSize || 0;
          totalBytes += size;
          const type = res.initiatorType || 'other';
          byType[type] = (byType[type] || 0) + size;
        });

        return { totalBytes, byType };
      });

      metrics.resourceUsage.totalBytes = resourceInfo.totalBytes;
      metrics.resourceUsage.resourcesByType = resourceInfo.byType;

      result.performanceMetrics = metrics;

    } catch (error: any) {
      console.error(`Performance metrics collection failed: ${error.message}`);
    }
  }

  // =========================================================================
  // Batch Processing
  // =========================================================================

  async executeBatch(): Promise<AgentViewResult> {
    const results: BatchResult[] = [];
    const urls = this.config.urls || [];
    const concurrency = this.config.concurrency || 3;

    for (let i = 0; i < urls.length; i += concurrency) {
      const batch = urls.slice(i, i + concurrency);

      const batchPromises = batch.map(async (url) => {
        const startTime = Date.now();
        try {
          const originalUrl = this.config.url;
          this.config.url = url;

          const result = await this.execute();
          const duration = Date.now() - startTime;

          return {
            url,
            status: result.status === 'success' ? 'success' : 'error',
            result,
            duration,
            elementsFound: result.steps.reduce((acc, s) => acc + (s.boundingBoxes?.length || 0), 0),
            formsDetected: result.steps.reduce((acc, s) => acc + (s.formAnalysis?.totalForms || 0), 0)
          } as BatchResult;
        } catch (error: any) {
          return {
            url,
            status: 'error',
            error: error.message,
            duration: Date.now() - startTime,
            elementsFound: 0,
            formsDetected: 0
          } as BatchResult;
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }

    const successful = results.filter(r => r.status === 'success').length;
    const failed = results.filter(r => r.status === 'error').length;

    return {
      status: failed > 0 ? 'partial' : 'success',
      targetUrl: this.config.url,
      finalUrl: this.config.url,
      timestamp: new Date().toISOString(),
      steps: [],
      batchResults: results,
      summary: {
        totalSteps: results.length,
        successfulSteps: successful,
        failedSteps: failed,
        totalElements: results.reduce((acc, r) => acc + r.elementsFound, 0),
        formsDetected: results.reduce((acc, r) => acc + r.formsDetected, 0)
      }
    };
  }

  // =========================================================================
  // Accessibility Tree
  // =========================================================================

  private async dumpAccessibilityTree(page: any): Promise<void> {
    if (!this.config.axtreeDump) return;

    try {
      const tree = await page.accessibility.snapshot();
      const simplifiedTree = this.simplifyAccessibilityTree(tree);
      const axtreePath = path.join(this.config.outputDir, `${this.formatStepIndex()}_axtree.json`);
      fs.writeFileSync(axtreePath, JSON.stringify(simplifiedTree, null, 2));

    } catch (error: any) {
      console.error(`AXTree dump failed: ${error.message}`);
    }
  }

  private simplifyAccessibilityTree(node: any): any {
    if (!node) return null;

    const simplified: any = {
      role: node.role
    };

    if (node.name) simplified.name = node.name;
    if (node.value && (node.role === 'textbox' || node.role === 'button' || node.role === 'link')) {
      simplified.value = node.value;
    }

    if (node.children && node.children.length > 0) {
      simplified.children = node.children
        .filter((child: any) => !child.role?.includes('generic'))
        .map((child: any) => this.simplifyAccessibilityTree(child))
        .filter((child: any) => child !== null);
    }

    return simplified;
  }

  // =========================================================================
  // Action Execution
  // =========================================================================

  private async executeAction(page: any, actionStr: string): Promise<StepResult> {
    let parts = actionStr.split(':');
    let actionType = parts[0].toLowerCase();
    let selector = parts[1];
    let value = parts.slice(2).join(':');

    const knownActions = [
      'click', 'type', 'scroll', 'scroll_into_view', 'hover',
      'wait', 'navigate', 'goto', 'clear', 'screenshot', 'press'
    ];

    // Check for Selector:Action format (e.g., "button:click" or "input:type:text")
    if (parts.length >= 2 && knownActions.includes(parts[1]?.toLowerCase())) {
      selector = parts[0];
      actionType = parts[1].toLowerCase();
      value = parts.slice(2).join(':');
    }
    // Handle null:action format (e.g. "null:wait:1000")
    else if (actionType === '' || actionType === 'null') {
      actionType = selector.toLowerCase();
      selector = '';
      value = parts.slice(2).join(':');
    }

    switch (actionType) {
      case 'click':
        if (!selector) throw new Error('Click requires selector');

        // Check for coordinate click (x,y)
        if (/^\d+,\d+$/.test(selector)) {
          const [x, y] = selector.split(',').map(Number);
          await page.mouse.click(x, y);
          return await this.captureScreenshot(page, `after_click_${x}_${y}`);
        }

        await page.click(selector);
        return await this.captureScreenshot(page, `after_click_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'type':
        if (!selector) throw new Error('Type requires selector');
        await page.fill(selector, value);
        return await this.captureScreenshot(page, `after_type_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'scroll':
        if (selector && selector !== 'null' && selector !== '') {
          await page.locator(selector).scrollIntoViewIfNeeded();
          return await this.captureScreenshot(page, `after_scroll_into_view_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);
        } else {
          const pixels = parseInt(value) || 500;
          await page.evaluate((p: number) => { document.documentElement.scrollTop += p; }, pixels);
          return await this.captureScreenshot(page, `after_scroll_${pixels}px`);
        }

      case 'hover':
        if (!selector) throw new Error('Hover requires selector');
        await page.hover(selector);
        return await this.captureScreenshot(page, `after_hover_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'wait':
        const ms = parseInt(value) || 1000;
        await page.waitForTimeout(ms);
        return await this.captureScreenshot(page, `after_wait_${ms}ms`);

      case 'wait:networkidle':
        await page.waitForLoadState('networkidle');
        return await this.captureScreenshot(page, 'after_networkidle');

      case 'wait:selector':
        await page.waitForSelector(value, { timeout: 30000 });
        return await this.captureScreenshot(page, `after_wait_selector_${value.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'press':
        if (!selector) throw new Error('Press requires selector');
        await page.press(selector, value);
        return await this.captureScreenshot(page, `after_press_${value}_on_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'navigate':
      case 'goto':
        await this.smartNavigate(page, value);
        return await this.captureScreenshot(page, `after_navigate_${value.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'clear':
        if (!selector) throw new Error('Clear requires selector');
        await page.fill(selector, '');
        return await this.captureScreenshot(page, `after_clear_${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);

      case 'screenshot':
        return await this.captureScreenshot(page, `screenshot_${value || 'manual'}`);

      default:
        throw new Error(`Unknown action type: ${actionType}`);
    }
  }

  // =========================================================================
  // Utility Functions
  // =========================================================================

  private generateSummary(steps: StepResult[]): AgentViewResult['summary'] {
    const successful = steps.filter(s => !s.error).length;
    const failed = steps.filter(s => s.error).length;
    const totalElements = steps.reduce((acc, s) => acc + (s.boundingBoxes?.length || 0), 0);
    const formsDetected = steps.reduce((acc, s) => acc + (s.formAnalysis?.totalForms || 0), 0);

    return {
      totalSteps: steps.length,
      successfulSteps: successful,
      failedSteps: failed,
      totalElements,
      formsDetected
    };
  }
}

// =========================================================================
// Utility Functions
// =========================================================================

export function parseActions(actionsStr: string): string[] {
  if (actionsStr.startsWith('[')) {
    try {
      return JSON.parse(actionsStr);
    } catch {
      throw new Error('Invalid JSON array format for actions');
    }
  }
  return actionsStr.split('|').map(a => a.trim()).filter(a => a.length > 0);
}

export function parseViewport(viewportStr: string): { width: number; height: number } {
  const parts = viewportStr.split('x');
  if (parts.length !== 2) {
    throw new Error('Invalid viewport format. Use WIDTHxHEIGHT (e.g., 1280x720)');
  }

  const width = parseInt(parts[0]);
  const height = parseInt(parts[1]);

  if (isNaN(width) || isNaN(height) || width <= 0 || height <= 0) {
    throw new Error('Viewport dimensions must be positive numbers');
  }

  return { width, height };
}

export function parseBatchUrls(urlsStr: string): string[] {
  return urlsStr.split(',').map(url => url.trim()).filter(url => url.length > 0);
}

export function parseSelectors(selectorsStr: string): Record<string, string> {
  const selectors: Record<string, string> = {};
  selectorsStr.split(',').forEach(sel => {
    const [name, selector] = sel.split(':').map(s => s.trim());
    if (name && selector) selectors[name] = selector;
  });
  return selectors;
}
