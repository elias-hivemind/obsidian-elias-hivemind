/**
 * Minimal hand-written ambient declarations for the Obsidian plugin API.
 *
 * This project deliberately does NOT depend on the published `obsidian` npm
 * package. Everything the plugin touches is declared exactly once, inside a
 * single `declare module 'obsidian'` block.
 *
 * Rules that keep this file free of "Duplicate identifier" errors:
 *   1. ONE module block. Never reopen `declare module 'obsidian'` elsewhere.
 *   2. Every name is declared exactly once, with `export`. No bare `declare`
 *      inside the block, which would create a second conflicting binding.
 *   3. Exactly ONE lib.dom augmentation, at the bottom of this file: the
 *      handful of Obsidian DOM helpers the plugin calls (createEl, createDiv,
 *      createSpan, empty, setText). Keep it minimal - redeclaring more of Obsidian's
 *      HTMLElement surface is the single most common source of collisions
 *      with TypeScript's own lib.
 *   4. No top-level import or export in this file, so it stays a global
 *      script containing an ambient module declaration.
 */

declare module 'obsidian' {
  /* ----------------------------------------------------------------- files */

  export abstract class TAbstractFile {
    vault: Vault;
    path: string;
    name: string;
    parent: TFolder | null;
  }

  export class TFile extends TAbstractFile {
    basename: string;
    extension: string;
    stat: { ctime: number; mtime: number; size: number };
  }

  export class TFolder extends TAbstractFile {
    children: TAbstractFile[];
    isRoot(): boolean;
  }

  /* ----------------------------------------------------------------- vault */

  export class Vault {
    /**
     * Name of the vault's configuration folder. The user can rename it, so
     * always read it from here and never hardcode the default name.
     */
    configDir: string;
    getName(): string;
    getMarkdownFiles(): TFile[];
    getFiles(): TFile[];
    getAbstractFileByPath(path: string): TAbstractFile | null;
    read(file: TFile): Promise<string>;
    cachedRead(file: TFile): Promise<string>;
    modify(file: TFile, data: string): Promise<void>;
    create(path: string, data: string): Promise<TFile>;
    createFolder(path: string): Promise<TFolder>;
    rename(file: TAbstractFile, newPath: string): Promise<void>;
  }

  /* -------------------------------------------------------------- metadata */

  export interface LinkCache {
    link: string;
    original: string;
    displayText?: string;
  }

  export interface FrontMatterCache {
    [key: string]: unknown;
    aliases?: string | string[];
    tags?: string | string[];
  }

  export interface HeadingCache {
    heading: string;
    level: number;
  }

  export interface TagCache {
    tag: string;
    position: unknown;
  }

  export interface CachedMetadata {
    links?: LinkCache[];
    embeds?: LinkCache[];
    headings?: HeadingCache[];
    frontmatter?: FrontMatterCache;
    tags?: TagCache[];
  }

  export class MetadataCache {
    resolvedLinks: Record<string, Record<string, number>>;
    unresolvedLinks: Record<string, Record<string, number>>;
    getFileCache(file: TFile): CachedMetadata | null;
    getFirstLinkpathDest(linkpath: string, sourcePath: string): TFile | null;
  }

  /* --------------------------------------------------------------- editing */

  export interface EditorPosition {
    line: number;
    ch: number;
  }

  export class Editor {
    getValue(): string;
    setValue(content: string): void;
    getSelection(): string;
    replaceSelection(replacement: string): void;
    getCursor(pos?: 'from' | 'to' | 'head' | 'anchor'): EditorPosition;
    setCursor(pos: EditorPosition): void;
    getLine(line: number): string;
    lineCount(): number;
    lastLine(): number;
    replaceRange(replacement: string, from: EditorPosition, to?: EditorPosition): void;
    focus(): void;
  }

  export abstract class View {
    app: App;
    containerEl: HTMLElement;
  }

  export class MarkdownView extends View {
    editor: Editor;
    file: TFile | null;
    getViewData(): string;
    setViewData(data: string, clear: boolean): void;
  }

  /* ------------------------------------------------------------- workspace */

  export class WorkspaceLeaf {
    openFile(file: TFile): Promise<void>;
  }

  /** Opaque handle returned by an event subscription (Workspace.on). */
  export class EventRef {}

  export class Workspace {
    getActiveFile(): TFile | null;
    getActiveViewOfType<T extends View>(type: new (...args: never[]) => T): T | null;
    getLeaf(newLeaf?: boolean): WorkspaceLeaf;
    /** File-explorer context menu event (v1.9.0). */
    on(
      name: 'file-menu',
      callback: (menu: Menu, file: TAbstractFile) => void
    ): EventRef;
    /** Editor context menu event (v1.9.0). */
    on(
      name: 'editor-menu',
      callback: (menu: Menu, editor: Editor, view: MarkdownView) => void
    ): EventRef;
  }

  /* ------------------------------------------------------------------- app */

  export interface App {
    vault: Vault;
    workspace: Workspace;
    metadataCache: MetadataCache;
  }

  /* -------------------------------------------------------------------- ui */

  /* ------------------------------------------------------------- menus */

  /** One entry in a Menu (v1.9.0: context menus + the ribbon menu). */
  export class MenuItem {
    setTitle(title: string): this;
    setIcon(icon: string | null): this;
    setDisabled(disabled: boolean): this;
    onClick(callback: () => unknown): this;
  }

  export class Menu {
    addItem(callback: (item: MenuItem) => void): this;
    addSeparator(): this;
    showAtMouseEvent(evt: MouseEvent): void;
    showAtPosition(position: { x: number; y: number }): void;
  }

  export class Notice {
    constructor(message: string | DocumentFragment, duration?: number);
    setMessage(message: string | DocumentFragment): this;
    hide(): void;
  }

  export class Modal {
    app: App;
    containerEl: HTMLElement;
    contentEl: HTMLElement;
    titleEl: HTMLElement;
    constructor(app: App);
    open(): void;
    close(): void;
    onOpen(): void;
    onClose(): void;
  }

  export class ButtonComponent {
    buttonEl: HTMLButtonElement;
    setButtonText(name: string): this;
    setCta(): this;
    setWarning(): this;
    onClick(callback: (evt: MouseEvent) => void): this;
  }

  export class TextComponent {
    inputEl: HTMLInputElement;
    getValue(): string;
    setValue(value: string): this;
    setPlaceholder(placeholder: string): this;
    onChange(callback: (value: string) => void): this;
  }

  export class TextAreaComponent {
    inputEl: HTMLTextAreaElement;
    getValue(): string;
    setValue(value: string): this;
    setPlaceholder(placeholder: string): this;
    onChange(callback: (value: string) => void): this;
  }

  export class ToggleComponent {
    getValue(): boolean;
    setValue(value: boolean): this;
    onChange(callback: (value: boolean) => void): this;
  }

  export class DropdownComponent {
    addOption(value: string, display: string): this;
    getValue(): string;
    setValue(value: string): this;
    onChange(callback: (value: string) => void): this;
  }

  export class SliderComponent {
    setLimits(min: number, max: number, step: number): this;
    setValue(value: number): this;
    getValue(): number;
    setDynamicTooltip(): this;
    onChange(callback: (value: number) => void): this;
  }

  export class Setting {
    settingEl: HTMLElement;
    constructor(containerEl: HTMLElement);
    setName(name: string): this;
    setDesc(desc: string): this;
    setHeading(): this;
    addText(cb: (component: TextComponent) => void): this;
    addTextArea(cb: (component: TextAreaComponent) => void): this;
    addToggle(cb: (component: ToggleComponent) => void): this;
    addDropdown(cb: (component: DropdownComponent) => void): this;
    addSlider(cb: (component: SliderComponent) => void): this;
    addButton(cb: (component: ButtonComponent) => void): this;
  }

  /* ------------------------------------------ declarative settings (1.13.0) */

  export interface SettingControlBase<V, K extends string = string> {
    key: K;
    defaultValue?: V;
    validate?: (value: V) => string | void | Promise<string | void>;
    disabled?: boolean | (() => boolean);
  }

  export interface SettingToggleControl<K extends string = string>
    extends SettingControlBase<boolean, K> {
    type: 'toggle';
  }

  export interface SettingTextControl<K extends string = string>
    extends SettingControlBase<string, K> {
    type: 'text';
    placeholder?: string;
  }

  export interface SettingDropdownControl<K extends string = string>
    extends SettingControlBase<string, K> {
    type: 'dropdown';
    options: Record<string, string>;
  }

  export interface SettingNumberControl<K extends string = string>
    extends SettingControlBase<number, K> {
    type: 'number';
    placeholder?: string;
    min?: number;
    max?: number;
    step?: number | 'any';
  }

  export interface SettingSliderControl<K extends string = string>
    extends SettingControlBase<number, K> {
    type: 'slider';
    min: number;
    max: number;
    step: number;
    displayFormat?: (value: number) => string;
  }

  export type SettingControl<K extends string = string> =
    | SettingToggleControl<K>
    | SettingTextControl<K>
    | SettingDropdownControl<K>
    | SettingNumberControl<K>
    | SettingSliderControl<K>;

  export interface SettingDefinitionBase {
    name: string;
    desc?: string | DocumentFragment;
    aliases?: string[];
    searchable?: boolean | (() => boolean);
    visible?: boolean | (() => boolean);
  }

  export interface SettingDefinitionControl<K extends string = string>
    extends SettingDefinitionBase {
    control: SettingControl<K>;
    render?: never;
  }

  /** Opaque: only passed through to a render callback, never constructed here. */
  export class SettingGroup {
    private __settingGroup: never;
  }

  export interface SettingDefinitionRender extends SettingDefinitionBase {
    control?: never;
    render: (setting: Setting, group: SettingGroup) => void | (() => void);
  }

  export type SettingDefinition<K extends string = string> =
    | SettingDefinitionControl<K>
    | SettingDefinitionRender;

  export interface SettingDefinitionGroup<K extends string = string> {
    type: 'group' | 'list';
    heading?: string;
    cls?: string;
    items?: SettingDefinition<K>[];
    visible?: boolean | (() => boolean);
  }

  export type SettingDefinitionItem<K extends string = string> =
    | SettingDefinition<K>
    | SettingDefinitionGroup<K>;

  export abstract class PluginSettingTab {
    app: App;
    containerEl: HTMLElement;
    constructor(app: App, plugin: Plugin);
    /**
     * Since 1.13.0. Return a non-empty array and Obsidian renders the tab
     * from it - and indexes it for settings search - instead of calling
     * display(). Absent on older versions.
     */
    getSettingDefinitions?(): SettingDefinitionItem[];
    /** Since 1.13.0. Re-reads getSettingDefinitions() and re-renders. */
    update?(): void;
    /** Since 1.13.0. Re-evaluates visible/disabled predicates in place. */
    refreshDomState?(): void;
    /** Since 1.13.0. Reads the current value for a control key. */
    getControlValue?(key: string): unknown;
    /** Since 1.13.0. Persists a new value for a control key. */
    setControlValue?(key: string, value: unknown): void | Promise<void>;
    /** Deprecated since 1.13.0, and still the only path before it. */
    abstract display(): void;
    hide(): void;
  }

  /* --------------------------------------------------------------- network */

  export interface RequestUrlParam {
    url: string;
    method?: string;
    headers?: Record<string, string>;
    body?: string | ArrayBuffer;
    contentType?: string;
    throw?: boolean;
  }

  export interface RequestUrlResponse {
    status: number;
    headers: Record<string, string>;
    text: string;
    json: unknown;
    arrayBuffer: ArrayBuffer;
  }

  export function requestUrl(request: RequestUrlParam | string): Promise<RequestUrlResponse>;

  export function normalizePath(path: string): string;

  /* ---------------------------------------------------------------- plugin */

  export interface PluginManifest {
    id: string;
    name: string;
    version: string;
    minAppVersion: string;
    description: string;
    author: string;
    authorUrl?: string;
    isDesktopOnly?: boolean;
  }

  export interface Command {
    id: string;
    name: string;
    icon?: string;
    callback?: () => unknown;
    checkCallback?: (checking: boolean) => boolean | void;
    editorCallback?: (editor: Editor, view: MarkdownView) => unknown;
  }

  export abstract class Component {
    onload(): void;
    onunload(): void;
    load(): void;
    unload(): void;
    /** Registers an event subscription to be detached on unload (v1.9.0). */
    registerEvent(eventRef: EventRef): void;
  }

  export abstract class Plugin extends Component {
    app: App;
    manifest: PluginManifest;
    constructor(app: App, manifest: PluginManifest);
    addCommand(command: Command): Command;
    addSettingTab(settingTab: PluginSettingTab): void;
    addRibbonIcon(
      icon: string,
      title: string,
      callback: (evt: MouseEvent) => unknown
    ): HTMLElement;
    loadData(): Promise<unknown>;
    saveData(data: unknown): Promise<void>;
  }
}

/* ========================================================================== */
/*      minimal lib.dom augmentation - Obsidian's DOM helpers, and only       */
/*      the five this plugin actually calls (see rule 3 at the top)           */
/* ========================================================================== */

interface DomElementInfo {
  cls?: string | string[];
  text?: string | DocumentFragment;
  attr?: Record<string, string | number | boolean | null>;
  title?: string;
  href?: string;
  prepend?: boolean;
}

interface HTMLElement {
  createEl<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    o?: DomElementInfo,
    callback?: (el: HTMLElementTagNameMap[K]) => void
  ): HTMLElementTagNameMap[K];
  createDiv(o?: DomElementInfo, callback?: (el: HTMLDivElement) => void): HTMLDivElement;
  createSpan(o?: DomElementInfo, callback?: (el: HTMLSpanElement) => void): HTMLSpanElement;
  empty(): void;
  setText(val: string | DocumentFragment): void;
}
