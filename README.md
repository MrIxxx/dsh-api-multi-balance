# API Balance Plate (`@local/openrouter-balance`)

[Русский](README.ru.md) | **English**

A lightweight client-side plugin for **DeepSeek Harness (DSH)**: displays your remaining API balance, spend, and key limits right in the top window bar. Works completely standalone without any backend server.

## Appearance

| Top Bar Plate & Detailed Tooltip | Settings Modal |
| :---: | :---: |
| ![Balance widget in DSH header](assets/preview-en.jpg) | ![API Balance settings modal](assets/settings-en.jpg) |

## A Little Backstory (and Author's Disclaimer)

To be completely upfront: I am not a programmer. I just really needed a simple, clear indicator in the DSH window to keep an eye on my balance suddenly draining during agent runs, and to easily switch between different API providers (OpenRouter, Polza AI, AITunnel, ProxyAPI).

Since I don't really know how to write code from scratch yet, AI assistants helped me hugely in building this plugin — **DeepSeek Harness** itself and **Google Gemini**.

I apologize in advance to developers for keeping everything super simple in a single file. At first, I really wanted to structure the project at least somewhat modularly, but I haven't fully figured out how to properly load separate modules and assets in the DSH client yet, so I stuck with the most reliable monolithic approach. So for now, it is what it is :) If anyone wants to suggest or submit a PR showing how to cleanly split this into modules without breaking the Desktop client, I would be more than happy!

## Supported Providers

The plugin automatically detects your provider by its API key prefix (or lets you pick one manually in the settings):

| Provider | Key Prefix | Displayed Metrics |
| :--- | :--- | :--- |
| **OpenRouter** | `sk-or-...` | Account balance (`$`), today's and monthly spend, remaining key limit (`limit_remaining`) |
| **Polza AI** | `pza_...`, `sk-pza...` | Remaining balance (`₽`) and total spent |
| **AITunnel** | `sk-aitunnel-...` | Account balance (`₽`) and key budget |
| **ProxyAPI** | *manual selection* | Available account balance (`₽`) |

## Installation

### Option 1: Via DSH UI (Easiest)
1. Open **Plugins** in DeepSeek Harness and click **+ Add Plugin** in the top-right corner.
2. Paste the GitHub repository URL into the input field:
   ```text
   https://github.com/MrIxxx/dsh-api-multi-balance
   ```
   *(or `github:MrIxxx/dsh-api-multi-balance`)*
3. Click **Install**, then reload the window (`Ctrl+R` / `F5`) if needed.

### Option 2: Via CLI
Run the following command in your terminal:
```bash
dsh plugin --profile web add "github:MrIxxx/dsh-api-multi-balance"
```
*(Or if `dsh` is not installed globally: `npx -p @deepseek-ai/dsh dsh plugin --profile web add "github:MrIxxx/dsh-api-multi-balance"`)*

### Option 3: Manual Installation
1. Clone or extract this repository into your DSH plugins folder:
   - **Windows:** `C:\Users\<YourName>\.dsh\plugins\dsh-api-multi-balance`
   - **macOS / Linux:** `~/.dsh/plugins/dsh-api-multi-balance`
2. Restart DeepSeek Harness and enable the plugin in **Plugins**.

## Controls & Settings

- **Left-click on the plate** — force refresh data (opens settings if no API key is set yet).
- **Right-click on the plate or click `⚙`** — opens the settings modal:
  - **Provider:** auto-detect by key prefix or select manually from the dropdown.
  - **API Key:** stored locally in your browser's `localStorage` (`or_api_key`). To remove the key, leave the field empty and click "Save".
  - **Custom Base URL / Proxy Mirror:** override the default API endpoint (useful when routing through a reverse proxy).
  - **Auto-refresh interval:** every 30 sec, 1 min, 2 min (default), 5 min, or manual only (on click).
  - **Interface language:** `Auto (System)`, `English`, or `Русский`.

## Localization

All code and translations are intentionally bundled inside `client.js` (in the `LOCALES` object) so the plugin loads reliably in the DSH Desktop client without extra network requests or module resolution issues.

- **How language selection works:** in `Auto` mode, the plugin checks `navigator.language` — if the system language is Russian (`ru`), the Russian UI is used; otherwise, it defaults to English (`en`).
- **How to add a new language:**
  1. Open `client.js` and duplicate the `en: { ... }` block inside the `LOCALES` object under a new language code (e.g., `zh` or `de`).
  2. Translate the strings under the `ui` and `providers` sections.
  3. Add a new `<option value="your_code">Language Name</option>` to the `#or-lang-select` dropdown inside `openSettingsModal` and allow that code in `resolveLang()`.

## How to Add a New Provider

Adding a new provider does not require changing any rendering logic — just add its definition in two places inside `client.js`:

1. **Add the provider configuration to the `PROVIDERS` object:**

```javascript
myprovider: {
  name: 'MyProvider',             // Name shown in the settings dropdown
  label: 'MYPROVIDER',            // Cell label shown on error
  currency: '$', // Currency symbol ('$' or '₽')
  defaultBaseUrl: 'https://example.com',
  detect: function (k) {          // Auto-detect by key prefix (or return false)
    return k.indexOf('sk-my-') === 0;
  },
  fetchData: function (baseUrl, headers, helpers) {
    var tr = helpers.tr;
    return helpers.fetchJson(baseUrl + '/v1/balance', headers).then(function (d) {
      var data = (d && d.data) || d || {};
      var bal = parseFloat(data.balance);
      return {
        cells: [
          { label: tr('providers.myprovider.balance'), val: helpers.fmt(bal, '$'), color: '#4ade80' }
        ],
        tip: [
          tr('providers.myprovider.tipProvider'),
          tr('providers.myprovider.tipBalance') + ': ' + helpers.fmt(bal, '$'),
          tr('ui.hintFooter')
        ].join('\n')
      };
    });
  }
}
```

The `helpers` object passed to `fetchData` provides three built-in utilities:
- `helpers.fetchJson(url, headers)` — performs a `GET` request with a 15-second timeout and parses JSON;
- `helpers.fmt(value, currency)` — formats numbers (`$12.34` or `12.34 ₽`, or `—` if invalid);
- `helpers.tr(path)` — resolves a localized string from `LOCALES`.

2. **Add translation keys to `LOCALES.en.providers` and `LOCALES.ru.providers`:**

```javascript
myprovider: {
  balance: 'MYP BALANCE',
  tipProvider: 'Provider: MyProvider',
  tipBalance: 'Balance'
}
```

## Notes & Limitations

- **Network requests:** sent directly from the renderer process (Chromium) via `fetch`, meaning the plugin respects your OS/Chromium system proxy settings (`HTTPS_PROXY` set for Node.js is not read by browser `fetch`).
- **Resource saving:** when the DSH window is minimized or hidden (`document.hidden`), background polling automatically pauses.
- **Privacy:** your API key is stored strictly in your local profile's `localStorage` and is never sent anywhere other than your selected provider's API endpoint.
