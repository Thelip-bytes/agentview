export interface AgentViewConfig {
    url: string;
    urls?: string[];
    actions: string[];
    outputDir: string;
    viewport: {
        width: number;
        height: number;
    };
    fullPage: boolean;
    includeBase64: boolean;
    includeBase64Overlay: boolean;
    waitBetweenActions: number;
    headless: boolean;
    somEnabled: boolean;
    somStyle: 'default' | 'minimalist' | 'colorblind';
    bboxJson: boolean;
    diffMode: boolean;
    previousScreenshot?: string;
    diffThreshold: number;
    axtreeDump: boolean;
    consoleLogs: boolean;
    networkLogs: boolean;
    networkRecording: boolean;
    saveState?: string;
    loadState?: string;
    smartWait?: 'networkidle' | 'domcontentloaded' | 'load';
    device?: string;
    recordVideo: boolean;
    videoDuration: number;
    browser: 'chromium' | 'firefox' | 'webkit' | 'all';
    batchSize: number;
    concurrency: number;
    domSnapshot: boolean;
    elementStates: boolean;
    formIntelligence: boolean;
    selectors?: Record<string, string>;
    performanceMetrics: boolean;
    visualRegression: boolean;
    baselineDir: string;
    setBaseline: boolean;
    annotation?: string;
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
    boundingBoxes?: BoundingBox[];
    somCoordinatesPath?: string;
    diffResult?: DiffResult;
    axtreePath?: string;
    consoleErrors?: ConsoleLogEntry[];
    networkErrors?: NetworkLogEntry[];
    networkTraffic?: NetworkEntry[];
    domSnapshotPath?: string;
    domSnapshot?: DOMSnapshot;
    elementStates?: Record<string, ElementState>;
    formAnalysis?: FormAnalysis;
    performanceMetrics?: PerformanceMetrics;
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
        viewport: {
            width: number;
            height: number;
        };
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
    patternFields: {
        field: string;
        pattern: string;
    }[];
    customValidity: {
        field: string;
        message: string;
    }[];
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
export declare class AgentView {
    private config;
    private stepCount;
    private consoleErrors;
    private networkErrors;
    private networkTraffic;
    private previousScreenshotBuffer?;
    private baselineDir;
    private browserType;
    constructor(config: AgentViewConfig);
    private formatStepIndex;
    execute(): Promise<AgentViewResult>;
    private launchBrowser;
    private createContext;
    private setupLogging;
    private createNetworkEntry;
    private smartNavigate;
    private captureScreenshot;
    private addAnnotation;
    private extractPageContent;
    private performDiff;
    private applySOMOverlay;
    private detectInteractiveElements;
    private removeOverlappingElements;
    private drawSOMOverlays;
    private captureDOMSnapshot;
    private parseDOMStructure;
    private detectElementStates;
    private analyzeForms;
    private collectPerformanceMetrics;
    executeBatch(): Promise<AgentViewResult>;
    private dumpAccessibilityTree;
    private simplifyAccessibilityTree;
    private executeAction;
    private generateSummary;
}
export declare function parseActions(actionsStr: string): string[];
export declare function parseViewport(viewportStr: string): {
    width: number;
    height: number;
};
export declare function parseBatchUrls(urlsStr: string): string[];
export declare function parseSelectors(selectorsStr: string): Record<string, string>;
//# sourceMappingURL=core.d.ts.map