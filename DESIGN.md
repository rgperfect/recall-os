# Recall OS Design System

**Aesthetic:** Calm and focused, like a premium reading app. Quiet surfaces, generous whitespace and ink-blue accents let your notes stay in the foreground.

## Colors

### Brand
- **Primary:** `#2F4A7A` (deep ink blue). Use it for primary actions, active tabs and focus rings. Text on it is `#FFFFFF`.
- **Primary hover:** `#263D66`
- **Primary tint:** `#E8EDF6`. Use it for selected states and subtle highlights.
- **Accent:** `#C98A4B` (soft amber, like lamplight on a page). Use it sparingly, for highlights, citation markers and "new" indicators.
- **Accent tint:** `#F7EEE3`

### Surface
- **Background:** `#F7F6F3` (warm off-white, easy on the eyes)
- **Surface (cards):** `#FFFFFF`
- **Surface raised (modals, popovers):** `#FFFFFF` with a shadow
- **Surface sunken (inputs, capture bar):** `#F0EEEA`
- **Border:** `#E4E1DB`
- **Divider:** `#ECEAE5`

### Text
- **Heading:** `#1F2430`
- **Body:** `#3A3F4B`
- **Muted:** `#7A7F8C`
- **Disabled:** `#B4B7BF`

### Capture type colors (type chips)
Each type has a foreground color for the dot and label, and a tint for the chip background.

| Type | Foreground | Tint |
|---|---|---|
| Thought | `#5B6FB5` (periwinkle) | `#ECEFF9` |
| Link | `#3E8A7E` (sage teal) | `#E6F2EF` |
| Quote | `#A8674A` (clay) | `#F6ECE6` |
| Image | `#8A5FA8` (muted plum) | `#F1EAF6` |

### Feedback
- **Success:** `#3E8A5E`
- **Warning:** `#C98A4B`
- **Error:** `#B5483F`

## Typography

**Google Fonts pairing:** Source Serif 4 for headings and long-form reading, Inter for UI and body.

```
https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Inter:wght@400;500;600&display=swap
```

| Token | Font | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| h1 | Source Serif 4 | 32px | 600 | 40px | -0.2px |
| h2 | Source Serif 4 | 24px | 600 | 32px | -0.1px |
| h3 | Source Serif 4 | 20px | 600 | 28px | 0 |
| body | Inter | 16px | 400 | 26px | 0 |
| reading (note detail) | Source Serif 4 | 18px | 400 | 30px | 0 |
| small | Inter | 14px | 400 | 20px | 0 |
| label | Inter | 12px | 500 | 16px | 0.4px, uppercase |

## Spacing

4px base scale: `4, 8, 12, 16, 24, 32, 48, 64px`

- Inside components: 8 to 16px
- Between cards: 16px
- Between sections: 32 to 48px
- Page margins: 24px on mobile and 64px on desktop. Keep reading content to a max width of 680px.

### Radius and elevation
- **Radius:** 6px for chips, 10px for buttons and inputs, 14px for cards, 20px for the capture bar and bubbles, and 9999px for pills.
- **Shadow (card hover):** `0 2px 8px rgba(31, 36, 48, 0.06)`
- **Shadow (raised):** `0 8px 24px rgba(31, 36, 48, 0.10)`
- **Focus ring:** `0 0 0 3px rgba(47, 74, 122, 0.25)`

## Components

### Capture bar
- **Container:** 56px tall, background `#F0EEEA`, 1px border `#E4E1DB`, 20px radius, 16px horizontal padding.
- **Placeholder:** "Capture a thought, link or quote...", body size, `#7A7F8C`.
- **Focus:** background `#FFFFFF`, border `#2F4A7A`, focus ring.
- **Left side:** type icon (20px), muted.
- **Right side:** small primary button (32px, "Save") and a ghost icon button for attachments.
- **Position:** sticky at the top of the feed, with 24px of space below.

### Note card
- **Container:** background `#FFFFFF`, 1px border `#E4E1DB`, 14px radius, 16px padding (24px on desktop).
- **Top row:** type chip on the left, timestamp (small, muted) on the right.
- **Title:** h3, `#1F2430`, 8px below the top row.
- **Snippet:** body, `#3A3F4B`, clamped at 3 lines.
- **Bottom row:** tag pills with 8px gaps, 12px above.
- **Hover:** card shadow and border `#D6D2CA`. No movement.
- **Quote variant:** a 3px left border in the clay quote color, with the snippet in Source Serif 4 italic.

### Type chip
- 22px tall, 8px horizontal padding, 6px radius.
- Background is the type tint, and text is the type foreground.
- Label style (12px, 500, uppercase), with a 6px dot in the foreground color and 6px before the text.

### Tag pill
- 24px tall, 10px horizontal padding, 9999px radius.
- Background `#F0EEEA`, text small `#3A3F4B`, prefixed with `#` in muted.
- **Hover:** background `#E8EDF6`, text `#2F4A7A`.
- **Selected:** background `#2F4A7A`, text `#FFFFFF`.

### Conversation bubble
- **User:** background `#2F4A7A`, text `#FFFFFF`, right-aligned, max width 75%, 12px by 16px padding, 20px radius with a 6px bottom-right corner.
- **Assistant:** background `#FFFFFF`, 1px border `#E4E1DB`, text `#3A3F4B`, left-aligned, max width 85%, same padding, 20px radius with a 6px bottom-left corner.
- 12px between bubbles and 24px between turns.

### Citation chip
- Inline in assistant bubbles, 20px tall, 6px horizontal padding, 6px radius.
- Background `#F7EEE3`, text `#A8674A`, small at 500 weight, showing a number (`[1]`) or short note title.
- **Hover:** background `#C98A4B`, text `#FFFFFF`, with a popover preview of the source note.

### Primary button
- 40px tall, 16px horizontal padding, 10px radius.
- Background `#2F4A7A`, text `#FFFFFF`, Inter 14px at 500 weight.
- **Hover:** `#263D66`. **Pressed:** `#1F3255`. **Disabled:** `#B4B7BF` background.
- Use only one per view.

### Secondary button
- Same size and radius as the primary button.
- Background `#FFFFFF`, 1px border `#E4E1DB`, text `#1F2430`.
- **Hover:** background `#F0EEEA`.

### Ghost button
- Same size, no background and no border, text `#2F4A7A`.
- **Hover:** background `#E8EDF6`.
- Icon-only version: 36px square.

### Tab navigation
- Horizontal row, 44px tall, 1px bottom border `#ECEAE5`, 24px between tabs.
- **Inactive tab:** Inter 14px at 500 weight, `#7A7F8C`.
- **Active tab:** `#1F2430`, with a 2px bottom indicator in `#2F4A7A`.
- **Hover:** `#3A3F4B`.
- Tabs: Feed, Ask, Tags, Archive.

## Design Principles

Content is the hero, so the interface stays quiet, neutral and out of the way until you reach for it. Every screen has one clear action, and color is used only to signal meaning, such as capture type, citations or the next step. Calm comes from rhythm, through consistent spacing, readable line lengths and gentle motion, so that revisiting your thoughts feels like opening a well-kept book.

## Design Tokens

PRIMARY: #2F4A7A
ACCENT: #C98A4B
SURFACE: #F7F6F3
TEXT: #1F2430
TEXT_MUTED: #7A7F8C
FONT: Inter (UI) with Source Serif 4 (headings)
