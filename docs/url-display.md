# URL display

`UrlDisplay` (in `src/components/ui/url-display/`) renders an absolute http(s) URL on one line: its address, cut with an ellipsis when the line is short, then one chip for each group of query parameters that the caller's rules fold away. Rules belong to the caller; the component has no built-in UTM or tracking policy.

```tsx
<UrlDisplay
  value={destination}
  queryRules={[{ id: 'utm', match: (name) => name.startsWith('utm_') }]}
  renderQueryGroup={(group) => <UrlQueryChip>{group.id}</UrlQueryChip>}
  link
/>
```

The address is the authored URL without its scheme and without the grouped parameters. The other parameters keep their authored order and encoding, empty segments such as a trailing `&` are dropped, and the fragment stays. A bare root path loses its trailing slash when nothing follows it. No `?` or `&` is ever drawn next to a chip.

| Value                                        | Address                 | Chips |
| -------------------------------------------- | ----------------------- | ----- |
| `https://ex.com/a?utm_source=x&utm_medium=y` | `ex.com/a`              | utm   |
| `https://ex.com/a?page=2&utm_source=x#notes` | `ex.com/a?page=2#notes` | utm   |
| `https://ex.com/?utm_source=x`               | `ex.com`                | utm   |

Only an absolute http(s) URL is parsed: a host must follow the scheme, and whitespace, control characters and backslashes are refused. Any other value, such as a scheme-less host, a relative path, another scheme or plain text, shows unchanged, never folded and never linked. Folding is presentation only: store, copy and navigate with the original URL. The address carries it as its `title`, and with `link` it opens the original in a new tab, without underline and in the primary color on hover. Chips stay outside the anchor, because buttons never nest in links.

The address and each chip share the line equally and never grow past their natural width, so a part that needs less keeps its width and hands the rest on. The root is shrink-to-fit with `min-width: 0` and `max-width: 100%`; place it where it can shrink, as a flex item with `min-width: 0` at every level.

`renderQueryGroup` is required and called once per non-empty group, in rule order, with `{ id, entries }`; entries are `{ name, value }`, decoded, in URL order. The first rule whose `match(name)` accepts a parameter owns it; without rules nothing folds. Return a `UrlQueryChip`: a button with an optional leading `icon` and a label that ellipsizes. It spreads native button props, so it can be a Base UI trigger or a panel toggle. Its material is the popover surface at chip scale (menu gradient, hairline edge, a short lift), so a chip and the layer it opens read as one material; hover and being open lay the menu highlight over it.

## Destinations

Link lists and the detail header use `DestinationUrlDisplay`, which applies the module's `destinationQueryRules` (`utm_` parameters) and calls `renderUtm({ entries, templates })`. `templates` holds the names of the saved UTM templates the entries match. They load in the browser, and only for a row that has UTM parameters, so until they arrive, or if the request fails, there are none.

`DestinationUtmChip` shows the template icon and the first matching name, plus `+N` when more match. Otherwise it shows the tag icon and the distinct non-empty values joined with `·`, ordered Source, Medium, Campaign, Content, Term and then other `utm_` parameters in URL order, or `utm` when every value is empty. A template matches when each of its non-blank fields occurs exactly once with the same decoded value and each blank field is absent. Repeated or extra `utm_` parameters prevent a match; other parameters and the fragment do not. A match shows equal values, not that the template was applied.

In lists the chip opens a popover. Editors of an unarchived link get the template select and the five fields; Save writes only the destination against the version the edit started from. Unsaved values survive outside presses, focus leaving and the chip itself; Cancel or Escape discards them, and nothing closes the popover while a save runs. If the link changed meanwhile, it reloads and the form says `This link changed since you opened it`, with its fields and Save disabled; Reload next to Cancel drops the unsaved values to show the latest ones. Everyone else reads the parameters. In the detail header the chip toggles a panel under the header like the title, tags and note: editors change the page draft, which the save bar publishes. In both, choosing a template sets all five values and blank template values remove parameters.

Previews on fictional data: `/ui#components-url-display`, `/ui#links-destination-utm-chip` and `/ui#links-link-utm-popover-form`.
