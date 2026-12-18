# lms-front-redactor — technical context for agents

## Editor chrome injection (site editor redesign, R1)

- `src/editorChrome/index.ts` (`dist/editorChrome`) exports `editorChrome: EditorChrome`: every
  editor-only component that render components show in edit mode (component wrapper, HtmlTag
  settings/editors, inline text editing, the empty-section catalog). The type lives in
  `src/editorChrome/types.ts`.
- The app loads it with one `import('@procraft/lms-front-redactor/dist/editorChrome')` in edit
  mode and passes it to `LmsFrontRedactor` as `editorChrome`; it reaches components through
  `LmsFrontRedactorContext`.
- Since R2 (Ш4) there is no static fallback: without `editorChrome` in the context, render
  components output content only (no wrapper, toolbar, settings windows, inline editing, Head code
  window). A render component must not import editor chrome statically;
  `src/__tests__/renderPath.test.tsx` loads `index`, `HtmlTag`, `Section`, `ContentEditor` and
  `Head` in `jest.isolateModules` and fails if any chrome module is required.
- Things that look editor-related but must stay in the render path: the `muted` attribute effect
  for `<video>` (autoplay needs it for visitors, so it lives in `HtmlTag`), and the
  `EditableContentProxyStyled` container that `ContentEditor` renders without chrome (same DOM as
  `EditableContentProxy` outside text editing, keeps SSR markup stable).
- `@prisma-cms/front-editor` (pulls material-ui 1-beta) is referenced from the render path only by
  `import type`; the runtime `CSSTransform` import sits in the chrome path
  (`nodeToEditorComponentObject`) and has no dependencies.
- `shell?: 'v1' | 'v2'` (default `'v1'`) is only carried in the context for the app's shell.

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
  `REDACTOR_SELECT_OBJECT_EVENT`, fired after 50 ms so React renders the new tree first) and
  `requestClearSelection()` (same as a click on the site background).

## Property forms (Ш8a)

- `src/components/HtmlTag/properties/{Img,Button,Video}Properties.tsx` hold the form fields only
  (no window, title or close button); props are `HtmlTagPropertiesProps`
  (`object`, `updateObject`, `pickFile?`, `onSourcePicked?`, `layout?`). Site pages and the
  default `pickFile` still come from `LmsFrontRedactorContext`.
- `layout="panel"` (default) is a single full-width column that fits the 316 px side panel and the
  390 px phone sheet; `layout="modal"` renders a bare fragment so the v1 window styles
  (`ImgWrapperModalStyled` etc.) apply to the same markup as before.
- v1 wrappers render the forms inside their `Modal2`. With `shell === 'v2'` they never open the
  window: neither on click nor on `REDACTOR_OPEN_SETTINGS_EVENT`. The toolbar still calls
  `requestOpenSettings(element)`; the app listens via `subscribeOpenSettings` from
  `dist/selection/actions` and opens its panel for the current selection.
- The app gets the forms from `editorChrome.properties` (same lazy chunk as the rest of the chrome).

## MUI

- The package uses MUI v5 (`@mui/material`, `@mui/icons-material`) as peer dependencies; the old
  `material-ui` 1-beta is no longer imported from `src`. It still arrives transitively through
  `@prisma-cms/front-editor`.
- Package tests render styled components inside `ThemeProvider` with `src/theme`: several styles
  read `theme.frontRedactor`.

## Shell v2: catalog, selection, keys, touch (R3)

- `AddWidgetCatalog` (`editorChrome.AddWidgetCatalog`) is the catalog body without a window: tabs
  «Элементы» (2-column grid for the 292 px panel) and «Раскладки» (`AddBlockModal2/layouts.ts`, the
  same list the v1 «Добавить секцию» window uses). `layout="modal"` renders only the elements with
  the v1 markup; `AddWidgetModal` (v1) renders it that way. App buttons still come from
  `AddWidgetModalContext`, so the panel must sit inside its provider.
- Catalog tabs: `tab` is controlled when given (the catalog only reports clicks through
  `onTabChange`), otherwise it keeps its own tab starting from `initialTab`. The app passes `tab` to
  switch an open panel to «Раскладки».
- In edit mode every component spreads `data-redactor--index` (its index in `parent.components`,
  saved blocks by `id`) from `useRedactorComponentInit`; visitors get no such attribute. DOM parsing
  skips all `data-redactor--` attributes, so it never reaches the tree.
- Insertion from the panel goes through `dist/catalog/insertPlace`: `resolveCatalogInsertPlace`
  (built on `resolveInsertPlace`; no selection → end of the page root; a layout goes after the
  top-level section, like «Добавить секцию ниже») and `insertFromCatalog` (inserts a clone and calls
  `requestSelectObject`). The page root (`LandingRouter` renders it with `RedactorParentContext`
  `null`) is passed by the app as `{ object, updateObject }`.
- v2 click (`useRedactorComponentInit`): inline formatting inside text
  (`shouldPassSelectionToParent`) leaves the click to its parent, a text block wrapper hands the
  selection to its element; Alt keeps the deepest node. On touch (`helpers/touch`) there is no hover
  frame and a tap on selected text does not start inline editing.
- v2 Esc: `useContentEditable2` ends text editing first (commit, selection stays), then the active
  `RedactorComponentWrapper` calls `requestSelectParent` (`getParentSelectionTarget`; the page root
  and the site background clear the selection). Inputs, textareas and modals keep their Esc.
- `startInlineEdit(element)` (`dist/selection/inlineEdit`) is the same as a second click in v1; it
  works only for the selected node whose text can be edited.
- Hidden nodes (`props.hidden`): without edit mode `useRedactorRenderComponents` does not render
  them at all (the native `hidden` attribute alone loses to an inline `style.display`, e.g. a grid
  section). In edit mode the node is rendered with the attribute: v2 shows it at 0.45 opacity with
  «Скрыто» (`editorChrome.EditModeStyle`, rendered by `LmsFrontRedactor` only with `inEditMode` and
  `shell === 'v2'`); v1 shows it as the browser does (hidden unless its style sets `display`). A
  hidden root object passed to `LmsFrontRedactor` itself is not filtered.
- Section labels: `getComponentLabel` uses the owner-given `object.name` of a non-root `Section`
  (`getSectionName`) unless it is empty, `Section`, `Inline section`, or the component name. A
  saved block (`object.id`) keeps the generic label: its `name` is the template's name, shared by
  every copy. Other components ignore `name`: templates give HtmlTag technical names (`Row`,
  `Flex Row`, `CSS Inline`).
