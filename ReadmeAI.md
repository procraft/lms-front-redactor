# lms-front-redactor — technical context for agents

Owns rendering of CMS template trees (`HtmlTag`, `Section`, saved blocks) for visitors and the
editor chrome that edits them: wrapper, toolbar, selection store, property forms, catalog. The
landing owns the editor shells, saving and the media library
(`src/components/Redactor2/ReadmeAI.md` of `lms-landing`). Read before changing a render component,
the chrome boundary, selection or tree operations.

## Pitfalls

- A render component must not import editor chrome statically: visitors would download it
  (see «Editor chrome injection»).
- «Скрыть» is `props['data-lms-hidden']`, not `props.hidden`: plain `hidden` from parsed HTML is
  shown by site scripts and must reach visitors (see «Editor shell: catalog, selection, keys, touch»).
- Render code must tolerate a node without `components`: such a node is in saved data and a throw
  during `renderToString` is a 500 for the whole page (see «Render stability»).
- Never splice `components` by hand or select by index: use the tree helpers and
  `requestSelectObject` (see «Tree operations»).
- A new editor window without `data-redactor--modal` ends text editing on every click inside it
  (see «Selection, moving and empty sections»).
- The package has no settings windows for blocks: the app panel shows the form
  (see «Property forms»).
- HtmlTag elements do not carry `data-redactor--component` in the DOM: edit-mode CSS for them
  must not rely on that attribute (see «Catalog fillers, link buttons, accordion»).
- A render component must not add children to void tags (`img`, `br`): an editor-only extra
  child turns into `[null, …]` and React throws (see «Catalog fillers, link buttons, accordion»).

## Editor chrome injection

- `src/editorChrome/index.ts` (`dist/editorChrome`) exports `editorChrome: EditorChrome`: every
  editor-only component that render components show in edit mode (component wrapper, HtmlTag
  settings/editors, inline text editing, the empty-section catalog). The type lives in
  `src/editorChrome/types.ts`.
- The app loads it with one `import('@procraft/lms-front-redactor/dist/editorChrome')` in edit
  mode and passes it to `LmsFrontRedactor` as `editorChrome`; it reaches components through
  `LmsFrontRedactorContext`.
- There is no static fallback: without `editorChrome` in the context, render
  components output content only (no wrapper, toolbar, inline editing, Head code window). A render component must not import editor chrome statically;
  `src/__tests__/renderPath.test.tsx` loads `index`, `HtmlTag`, `Section`, `ContentEditor` and
  `Head` in `jest.isolateModules` and fails if any chrome module is required.
- Things that look editor-related but must stay in the render path: the `muted` attribute effect
  for `<video>` (autoplay needs it for visitors, so it lives in `HtmlTag`), and the
  `EditableContentProxyStyled` container that `ContentEditor` renders without chrome (same DOM as
  `EditableContentProxy` outside text editing, keeps SSR markup stable).
- `@prisma-cms/front-editor` (pulls material-ui 1-beta) is referenced from the render path only by
  `import type`; the runtime `CSSTransform` import sits in the chrome path
  (`nodeToEditorComponentObject`) and has no dependencies.
- The package has one editor behaviour, made for the landing's shell: `Modal2` and
  «Для верстальщика» sit inside the app canvas, the toolbar follows the selection, click and Esc
  select as described below, hidden nodes are dimmed. There is no shell switch: the `shell` prop and
  the `EditorShell` type are gone.

## Render stability

- Every child node rendered by `useRedactorRenderComponents` is wrapped in
  `RedactorNodeErrorBoundary`: a broken node disappears in view mode and shows its error text in
  edit mode. React 17 `renderToString` ignores error boundaries, so a server-side throw still
  makes a 500; known server-side crash causes are guarded in the component itself (`HtmlTag`
  renders only the children for an invalid tag name and converts a string `style` into an object,
  see `src/components/HtmlTag/helpers.ts`).
- `SavedBlock` checks the resolved template's hidden marker too. The reference in the page
  can have empty props even when the shared section is hidden.
- A shared block's edits and in-flight save belong to its id within one `LmsFrontRedactor`
  (`BlockDraftsContext`). Reordering can remount its entire subtree. Release the draft only
  after the last subscriber is gone and the replacement has had a chance to subscribe.
  Saving reports `started(id)` on the save-all event and `key: id` on its result. Only clear
  the draft if it is still the exact snapshot submitted, so edits made during a request survive.
- `SavedBlock` carries the ids of its saved-block ancestors in context. A block that is already an
  ancestor, or deeper than `SAVED_BLOCK_MAX_DEPTH` (5, same as the landing's `LINKED_TEMPLATES_MAX_DEPTH`), renders
  nothing (edit mode: «Блок вложен сам в себя»), and its query is not run.
- When `template(where: { id })` answers without a block (not found, not available) and the page
  node carries an embedded copy (`components`), `SavedBlock` renders that copy. While the query is
  loading it renders nothing; the landing prefetch writes null results to the cache too, so SSR and
  hydration agree.
- `useRedactorRenderComponents` always renders `RedactorParentContext.Provider` (value `null`
  outside edit mode): toggling edit mode or preview must not change the tree shape, or every
  descendant remounts and `RawHtml` scripts run again.
- `RawHtmlIsland` marks its server markup with `data-raw-html-ssr`; React 17 hydration does not
  remove attributes, so scripts the browser already ran while parsing SSR HTML are not run again.
  Scripts run only for mounts created in the browser or after the HTML changed.
- A node without `components` is in saved data. `useRedactorRenderComponents`, `Section` and
  `HtmlTag` read it as an empty list; `src/__tests__/renderPath.test.tsx` renders such nodes with
  `renderToString`. Editor-only tree helpers still expect the array.

## Tree operations

Tree operations are pure functions with tests (`src/helpers/componentsTree.ts`,
`componentLabel.ts`, `linkTarget.ts` next to it); UI code calls them and does not splice
`components` by hand.

- **Parent access goes through `RedactorParentContext`** (`useParentOperations`), not the
  `parent`/`updateParent` props captured at render: a deferred action (undo of a delete, insert from
  a modal) must see the current parent. Outside edit mode its value is `null`.
- **Section HTML**: Monaco edits section contents only. Never replace a Section with its DOM
  wrapper or flatten its columns, widgets or saved blocks. The toolbar explains when to select
  a nested element. `sectionHtmlChanges` compares the original HTML projection with the new HTML,
  retaining editor metadata and original styles when only the contents change. Reject structural
  changes when the projection cannot represent all stored data. Typing into the fallback textarea
  keeps it active even if Monaco loads later.
- **A text block is two nodes**: `HtmlTag div role=text-block-widget` with one child. Delete, move,
  duplicate and "insert after" are lifted to the wrapper by `resolveOperationTarget`; selection goes
  back down through `getSelectionTarget`.
- **Formula** (`helpers/formula`) is an `HtmlTag span` whose props hold the LaTeX source and a ready SVG.
  The SVG goes into the page as is, so everything parsed from HTML passes `serializeFormulaSvg`
  (allow-list of shapes and attributes). Text editing and the code window keep it atomic. The app
  draws formulas: without `pickFormula` the catalog item and the toolbar button are absent.
- **Video by link** (`helpers/videoLink`): a player is an `iframe` with `data-lms-video=<owner's link>`;
  an iframe without the mark came from the site HTML and keeps its old behavior. In edit mode the
  player stands in a `div` (an iframe would swallow clicks); `unwrapPlayer` removes the `div` from
  saved text and HTML code. Changing file ↔ link changes the tag: use `updateKeepingSelection`.
- **Where a new element goes** is decided by `resolveInsertPlace`: inside only for a real container,
  otherwise after the current node. Never insert a block into `h1`/`p`/`img`/`button`.
- **Structural nodes** (`isStructuralComponent`: layout root/header/body/footer, router, landing
  layout) have no delete button. The app decides which catalog buttons it adds
  (`AddWidgetModalContext`).
- **Select by object, not by index**: render keys are indexes, so after a move or insert call
  `requestSelectObject(object)`.
- **Settings** of a block live in the app panel. A component with settings passes `hasSettings` to
  `useRedactorComponentInit`; the toolbar item «Настройки» calls `requestOpenSettings(element)`,
  and the app opens its panel through `subscribeOpenSettings`. Do not open a `Modal2 modal` on the
  first click: its backdrop covers the toolbar and closing it clears the selection.
- **Links do not navigate in edit mode**: the package cancels clicks on `a[href]` inside redactor
  components (capture phase). Editor chrome links are outside components and keep working.
- **Link target** is derived from the address (`applyLinkTarget`): same-site, anchor, `tel:`,
  `mailto:` stay in the tab; other origins get `target="_blank" rel="noopener"`. Saved links keep
  their stored `target`.
- **Saved (shared) blocks cannot be duplicated**: a copy keeps the same `id`, and
  `findComponentInParent` falls back to `id`, so delete/move of the copy would hit the first instance.
- **Undo toast** hides when the address (path + query) changes — the page component is reused on
  client navigation, so unmount alone does not catch it — and when the parent operations unmount;
  «Вернуть» does nothing on another page or once the parent's `isMounted()` is false.

## Selection, moving and empty sections

- **A click selects the innermost block** under the cursor (`useRedactorComponentInit`). Structural
  containers from `isBackgroundComponent` (`LayoutRoot/Body/Header/Footer`, `LandingLayout`,
  `LandingRouter`) are selected only by a direct click, `LandingRouter` only with Alt. The parent is
  chosen through the toolbar («Ещё» → «Выбрать …»), Esc or the breadcrumbs, never by clicking again.
- **Move target** comes from `getBlockActions` for the toolbar, keyboard and inspector.
  Actions target the selection, its transparent text wrapper or a complete question/answer pair.
  Movement stops at sibling boundaries. Columns move horizontally and duplicating one may wrap
  the last column to a new row. There is no move into an ancestor: at a sibling boundary the
  command is unavailable.
  `resolveTopLevelTarget` finds the top-level section for «Добавить секцию ниже».
- **Layout** applies to sections. The page root and columns have no layout command. Only
  `changeSectionColumns` converts a legacy statistics grid recognized by `isLegacyGrid` to
  a Section with Section children, on an explicit layout change.
- **Empty section**: `Section` renders the «+ Добавить элемент» button only in edit mode and marks
  it with `EDITOR_ONLY_ATTRIBUTE`; `nodeToEditorComponentObject` skips such nodes, so the button
  never reaches saved content. Visitors get an empty `div`.
- **Text is committed on mousedown outside** the edited element (`useContentEditable2`), except
  editor chrome matched by `EDITING_CHROME_SELECTOR` (toolbar wrapper, `data-redactor--modal`,
  MUI popovers). The hook writes through `object`/`updateObject` props, never through the React
  fiber: a stale fiber erases a block inserted right after typing. New editor windows must
  carry `data-redactor--modal` (`Modal2` does), or a click in them ends text editing.
  An inspector or block toolbar marked `data-redactor-properties` commits text on mouse down or
  keyboard focus while keeping selection, so the control receives its click and insertion target.
  Restore the original React children even on a clean exit. Otherwise a later edit updates
  detached DOM nodes while the old copy stays on screen.
- **Toolbar** belongs only to the selection, including while editing text. Hover and a dirty
  ancestor must never spawn another toolbar; there are no hover insertion buttons. The toolbar
  stays inside the canvas. `toolbarLift` avoids a heading in a narrow column and
  `columnToolbarShift` moves the first column toolbar clear of a heading above the grid.
- **Columns on phones**: the layout is an inline `style` grid of the section, so `SectionStyled`
  stacks a section below 600px with `!important` only when its `grid-template-columns` is
  `repeat(3,`/`repeat(4,` (both `prop:value` as SSR writes it and `prop: value` as the browser
  does); `grid-template-rows: repeat(3, …)` and `repeat(30, …)` do not match. Children placement
  (`grid-column`/`grid-row`) is reset only inside such a section: in one column an explicit column
  number would add implicit columns. Two columns stay side by side.
  The section setting «На телефоне» (`SECTION_MOBILE_PROP`, `data-lms-mobile`, helpers in
  `helpers/sectionLayout.ts`) overrides this: `stack` stacks any grid, `row` keeps any grid side by
  side. Only catalog layouts (`SECTION_LAYOUTS`) and an explicit choice in the app panel write it;
  sections without it (all older content) keep the rule above, and `getSectionMobileLayout` derives
  their current value from the same rule. The rule above is scoped to `Section`: a legacy div grid
  (`isLegacyGrid`) without the attribute stays side by side for visitors, so its default is `row`.
  `stack` on any element works through `MobileStackStyle`, a global rule by attribute that `HtmlTag`
  renders only when its node carries `data-lms-mobile="stack"`.
- **Accordion widget** ships its own vanilla script and is opened by the `active` class in CSS. It
  must not depend on jQuery: the site does not load it. Its classes are `lms-accordion*`: older
  saved blocks use `.accordion`/`.spoiler-*` with their own jQuery script, and the new CSS and
  `document` click handler must not touch them.

## Selection store

- `src/selection/store.ts` (`dist/selection/store`): module-level `editorSelectionStore`
  (`subscribe` / `getSnapshot` / `set` / `clear(element?)`). `useEditorSelection()` in
  `dist/selection/useEditorSelection` reads it with `useEffect` + `useState` (React 17: no
  `useSyncExternalStore`).
- `useRedactorComponentInit` publishes the snapshot while a component is active in edit mode and
  republishes on a new `object`/`updateObject`/parent. On deactivation or unmount it clears only
  its own snapshot (`clear(element)`), so a component that loses activity after a sibling has
  been selected does not erase the sibling's selection. The existing CustomEvents stay the source
  of truth for activity.
- `parentOps` comes from `useParentOperationsValue` (no subscription): subscribing every component
  to its parent would re-render the whole page on each edit.
- `dist/selection/actions`: `requestSelectObject(object)` (the existing
  `REDACTOR_SELECT_OBJECT_EVENT` for mounted nodes, a pending request consumed on mount otherwise) and
  `requestClearSelection()` (same as a click on the site background).

## Property forms

- `src/components/HtmlTag/properties/{Img,Button,Video}Properties.tsx` hold the form fields only
  (no window, title or close button); props are `HtmlTagPropertiesProps`
  (`object`, `updateObject`, `parentOps?`, `pickFile?`, `onSourcePicked?`). Site pages and the
  default `pickFile` still come from `LmsFrontRedactorContext`.
- Each form is a single full-width column that fits the 316 px side panel and the 390 px phone
  sheet. Only the app panel renders them: the toolbar calls `requestOpenSettings(element)`, the app
  listens via `subscribeOpenSettings` from `dist/selection/actions` and opens its panel for the
  current selection.
- **A file arrives seconds after it was chosen**, so an upload or media library callback never writes
  through the `object`/`updateObject` captured at that moment: a page-root write would restore the
  old siblings. It calls `useApplyFile`, whose patch receives the current node. `updateLatestNode`
  finds that node by the identity label which `useRedactorRenderComponents` passes from the old
  version to the new one on every child update (`trackReplacement`), starting from the nearest
  mounted parent and going up. The label must not reference versions: the original node stays in
  the Apollo cache and would keep them all in memory. Copies must be new objects
  (`cloneComponent`): they have no label, so a file cannot land in a copy. A
  closed form does not cancel the file; when the node is gone the tree stays untouched and a toast
  says where the file is, after a pending «Вернуть» (`waitForAction`). The app panel is outside the tree and must pass `parentOps`.
- **Section appearance** (`helpers/sectionAppearance`) lives in the section's `props.style`, so visitors
  need no extra code. `SECTION_BOX_PROP` (`data-lms-box`) comes with the padding: `SectionStyled` then drops the
  theme margins of the first and last child. Options are recognized by exact values: changing a value
  in `PADDINGS` or `RADIUS` makes published sections read as «set by hand».
- **Table structure** (`helpers/table`): rows and columns are edited from the app panel by the selected cell.
  With merged cells or uneven rows (`isRegularTable`) the buttons are hidden: column numbers differ
  between rows and an edit would shift the content. A cell has no block actions of its own (`isTableFixedPart`),
  the catalog puts a block next to the whole table, and rows are skipped in the path and on Esc.
  «Вернуть» restores by position, so the next structural action must hide its toast.
- The app gets the forms from `editorChrome.properties` (same lazy chunk as the rest of the chrome).

## MUI

- The package uses MUI v5 (`@mui/material`, `@mui/icons-material`) as peer dependencies; the old
  `material-ui` 1-beta is no longer imported from `src`. It still arrives transitively through
  `@prisma-cms/front-editor`.
- Package tests render styled components inside `ThemeProvider` with `src/theme`: several styles
  read `theme.frontRedactor`.

## Editor shell: catalog, selection, keys, touch

- `AddWidgetCatalog` (`editorChrome.AddWidgetCatalog`) is the catalog body without a window: tabs
  «Элементы» (2-column grid for the 292 px panel) and «Раскладки» (`AddBlockModal2/layouts.ts`).
  The app renders it in its left panel; there is no catalog window in the package. App buttons
  still come from `AddWidgetModalContext`, so the panel must sit inside its provider.
- Catalog tabs: `tab` is controlled when given (the catalog only reports clicks through
  `onTabChange`), otherwise it keeps its own tab starting from `initialTab`. The app passes `tab` to
  switch an open panel to «Раскладки».
- In edit mode every component spreads `data-redactor--index` (its index in `parent.components`,
  saved blocks by `id`) from `useRedactorComponentInit`; visitors get no such attribute. DOM parsing
  skips all `data-redactor--` attributes, so it never reaches the tree.
- `LayoutHeader` and `LayoutFooter` accept both elements and layouts. Their roots are
  structural and cannot be moved, duplicated or removed. Blocks inside each area use the
  normal component actions. The catalog, toolbar and clipboard use `appendChildPatch` on
  first insertion to set `props.sharedBlocks` and preserve previously ignored children in
  `props.legacyComponents`. Use `editableChildren` for rendering these areas.
- `duplicateBlock` and `pasteComponent` clear section and column anchors recursively on copies.
  Keep `cloneComponent` lossless for restore operations. Preserve arbitrary HTML ids and the original
  tree. A clipboard entry records whether its source was a column separately from the saved block.
  On a selected column paste another column after it, and ordinary content inside it.
- The toolbar and the empty section call `requestOpenCatalog` for the landing's panel; with no
  listener the request goes nowhere.
  `defaultCatalogPosition` chooses after the selection, or inside empty containers, columns and
  shared areas. `resolveCatalogInsertPlace` respects explicit before/inside/after across catalog
  tabs. A missing target must never redirect into the page root. Grid children are columns only.
  `insertFromCatalog` inserts a clone and calls `requestSelectObject`. Without a selection or
  explicit position the app can pass a page root as `{ object, updateObject }` to append there.
- Click (`useRedactorComponentInit`): inline formatting inside text
  (`shouldPassSelectionToParent`) leaves the click to its parent, a text block wrapper hands the
  selection to its element; Alt keeps the deepest node. On touch (`helpers/touch`) there is no hover
  frame and a tap on selected text does not start inline editing. Desktop text clicks pass the
  pointer position to `useContentEditable2` for direct editing. A range or Alt+F10 opens the
  formatting toolbar. Leaving without changing the markup must not write an update.
- In the button inspector a new intent alone leaves the saved href intact. Checking it dispatches
  `lms-editor-preview-target` on document with `detail.href`; only the host controls preview.
- Esc: `useContentEditable2` ends text editing first (commit, selection stays), then the active
  `RedactorComponentWrapper` calls `requestSelectParent` (`getParentSelectionTarget`; the page root
  and the site background clear the selection). Inputs, textareas and modals keep their Esc.
- `startInlineEdit(element)` (`dist/selection/inlineEdit`) starts inline editing of the selected
  node (the phone sheet's «Править на месте»); it works only when that text can be edited.
- Hidden nodes: «Скрыть» writes the editor marker `props['data-lms-hidden']` (`HIDDEN_NODE_PROP`,
  `dist/helpers/hiddenNode`), never the HTML `hidden` attribute. Parsed HTML puts a plain `hidden`
  into `props.hidden`, and live sites reveal such nodes with `el.hidden = false`, so they are rendered
  as before. Without edit mode `useRedactorRenderComponents` skips marked nodes entirely (an attribute
  alone loses to an inline `style.display`). In edit mode they show at 0.45 opacity with «Скрыто»
  (`editorChrome.EditModeStyle`, only with `inEditMode` and `editorChrome`). A marked root object
  passed to `LmsFrontRedactor` itself is not filtered.
- Section labels: `getComponentLabel` uses the owner-given `object.name` of a non-root `Section`
  (`getSectionName`) unless it is empty, `Section`, `Inline section`, or the component name. A
  saved block (`object.id`) keeps the generic label: its `name` is the template's name, shared by
  every copy. Other components ignore `name`: templates give HtmlTag technical names (`Row`,
  `Flex Row`, `CSS Inline`).

## Catalog fillers, link buttons, accordion

- **New paragraph and heading focus**: both catalog insertion paths pass `'catalog'` to
  `requestSelectObject`. An active empty paragraph or heading consumes this one-shot request
  (`useContentEditable2`), then places the caret after enabling editing. A placeholder alone
  cannot trigger focus on load, selection, duplication or undo.
- A newly inserted empty image consumes the same catalog request once. The site library
  opens when the image is active, even if the inspector is closed. A late choice only updates
  the original mounted image. Cancelling leaves the selected image available for manual setup.
- **Empty text from the catalog** («Текст», «Заголовок», «Подзаголовок») has no text node: the
  element carries `PLACEHOLDER_NODE_PROP` (`data-lms-placeholder`, `helpers/placeholderNode`) and
  `LmsFrontRedactorGlobalStyle` (edit mode only) draws it with `:empty::before` of zero width, so
  the caret stays at the line start. `HtmlTag` drops the attribute outside edit mode and
  `useRedactorRenderComponents` skips an empty marked node for visitors. Older filler texts
  (buttons, accordion «Вопрос N») are still selected whole on edit start (`isPlaceholderText`).
- **Video without a file** (`helpers/emptyVideo`): visitors get nothing. The canvas shows the same `video` with a
  text drawn by `GlobalStyle` (another element in its place would drop the selection when a file arrives) and
  `data-lms-unconfigured=noVideo`, which the publish warning collects and `NodeToHtml` strips. Only a catalog video is
  treated this way (`CATALOG_VIDEO_PROP`): a video from site HTML may get its file from a script.
- **Enter in a heading** starts plain text: only the first line keeps the heading tag
  (`lineHosts` in `helpers/paragraphBlocks`), the global style shows the same look while typing.
- **Lesson blocks** («Правило», «Цитата», «Таблица», `buttons/EditorBlockLesson`) are plain sections and tags with
  section appearance, not components. After insertion the first empty text of the section is edited
  (`getInsertedTarget`).
- **Link button**: a catalog button carries `LINK_BUTTON_PROP` (`helpers/buttonLink`). With
  `data-href` it renders `<a href>` (`NEW_TAB_PROP` adds `target=_blank rel=noopener`), visitors
  get no `data-lms-*`/`data-href`. In edit mode a marked button is always `<a>`: switching tag while
  the owner types the address would remount the element and drop the selection. The model tag stays
  `button` (form, labels, toolbar unchanged). Buttons without the marker (all older content) keep
  `<button>` + click JS; the form never adds the marker and shows «Открывать в новой вкладке» only
  for marked buttons.
- **Accordion** (`helpers/accordion`): the catalog block has `ACCORDION_INITIAL_ITEMS` items.
  `HtmlTag` renders `editorChrome.AccordionAddItem` («+ Добавить вопрос», `EDITOR_ONLY_ATTRIBUTE`)
  in edit mode only. It listens to the native click and stops it,
  otherwise the block's own selection handler (on the DOM node, before React) takes the click.
  The editor recognizes `div[role=accordion]` with `role=spoiler` children in legacy and new templates.
  `resolveAccordionSelection` applies structural actions to the pair, preserving style/script nodes.
  `appendAccordionItem` takes classes from the destination item, adding after selection or at end.
  It matches the question and the answer by `role`: hand-edited HTML leaves whitespace nodes between.
  Keep at least one pair as the template and turn paragraph breaks in its text into inline breaks.
- **Toolbar and label** sit outside the frame (`chromePlacement.getChromePlacement`): above, below
  when the shell top bar (`html` padding) leaves no room, inside at the visible top only for a frame
  taller than the screen. Positions are recomputed on container mutations, `html` style/class
  changes (version banner, shell panels), `ResizeObserver` on the element/container/`html`, scroll,
  resize and `transitionend`.
- **Hover label** clears on `mouseleave` (unless the pointer went to the element's own wrapper
  buttons) and when another element becomes active.
- **Layout schemes** in the catalog panel are `AddBlockModal2/LayoutPreview` (plain grid divs), not
  `Section`: the app panel is outside the editor context, where `Section` renders no columns.
- **Catalog items** are `role="menuitem"` in `role="menu"`: `AddWidgetModalButtonStyled` sets the
  role through `attrs`, which overrides older test roles (`addButton`, `addImage`) and the app's
  buttons; arrow keys move focus.
- **«Для верстальщика»** (`StateEditor`) is placed inside the canvas above the shell panels
  (`getV2CanvasFrame`).
