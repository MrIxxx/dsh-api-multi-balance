window.__ModuleLoader__.load({
  id: '@local/openrouter-balance',
  factory: function () {
    var STORAGE_KEY = 'or_api_key';
    var PROVIDER_KEY = 'or_api_provider';
    var BASE_URL_KEY = 'or_api_base_url';
    var INTERVAL_KEY = 'or_api_interval';
    var LANG_KEY = 'or_api_lang';
    var PLATE_ID = 'openrouter-balance-plate';

    var timer = null;
    var isFetching = false;

    var LOCALES = {
      en: {
        ui: {
          setKey: 'Set API Key',
          setKeyTip: 'Click to set your API key',
          selectProv: 'Select provider ⚙',
          selectProvTip: 'Could not detect provider by key prefix. Click to select manually.',
          modalTitle: 'API Balance Settings',
          lblProvider: 'Provider',
          optAuto: 'Auto-detect by key prefix',
          lblKey: 'API Key (leave empty to remove)',
          phKey: 'Paste your API key...',
          lblBaseUrl: 'Custom Base URL / Proxy Mirror (optional)',
          phBaseUrl: 'Default (e.g. https://openrouter.ai)',
          lblInterval: 'Auto-refresh interval',
          int30: 'Every 30 seconds',
          int60: 'Every 1 minute',
          int120: 'Every 2 minutes (default)',
          int300: 'Every 5 minutes',
          int0: 'Manual only (on click)',
          lblLang: 'Interface language',
          langAuto: 'Auto (System)',
          btnCancel: 'Cancel',
          btnSave: 'Save',
          timeoutErr: 'Timeout (15s)',
          errPrefix: 'error',
          errHint: 'Left click — retry, ⚙ — settings',
          hintFooter: 'Left click — refresh • Right click or ⚙ — settings',
          notSet: 'not set'
        },
        providers: {
          openrouter: {
            balance: 'OR BALANCE',
            today: 'TODAY',
            month: 'MONTH',
            keyLimit: 'KEY LIMIT',
            tipProvider: 'Provider: OpenRouter',
            tipBalance: 'Balance',
            tipCredits: 'Total credits',
            tipUsage: 'Total usage',
            tipToday: 'Today',
            tipMonth: 'Month',
            tipLimit: 'Key limit'
          },
          polza: {
            balance: 'POLZA BALANCE',
            spent: 'SPENT',
            tipProvider: 'Provider: Polza AI',
            tipBalance: 'Remaining',
            tipSpent: 'Total spent'
          },
          aitunnel: {
            balance: 'AITUNNEL',
            budget: 'KEY BUDGET',
            tipProvider: 'Provider: AITunnel',
            tipBalance: 'Account balance',
            tipBudget: 'Key budget'
          },
          proxyapi: {
            balance: 'PROXYAPI',
            tipProvider: 'Provider: ProxyAPI',
            tipBalance: 'Available'
          }
        }
      },
      ru: {
        ui: {
          setKey: 'Указать ключ API',
          setKeyTip: 'Нажмите, чтобы указать API-ключ',
          selectProv: 'Выберите площадку ⚙',
          selectProvTip: 'Не удалось определить площадку по префиксу. Нажмите, чтобы выбрать вручную.',
          modalTitle: 'Настройки баланса API',
          lblProvider: 'Площадка',
          optAuto: 'Автоопределение по префиксу ключа',
          lblKey: 'API-ключ (оставьте пустым, чтобы удалить)',
          phKey: 'Вставьте API-ключ...',
          lblBaseUrl: 'Свой Base URL / прокси-зеркало (необязательно)',
          phBaseUrl: 'По умолчанию (например, https://openrouter.ai)',
          lblInterval: 'Частота автообновления',
          int30: 'Каждые 30 секунд',
          int60: 'Каждую минуту',
          int120: 'Каждые 2 минуты (по умолчанию)',
          int300: 'Каждые 5 минут',
          int0: 'Только вручную (по клику)',
          lblLang: 'Язык интерфейса',
          langAuto: 'Авто (системный)',
          btnCancel: 'Отмена',
          btnSave: 'Сохранить',
          timeoutErr: 'Таймаут 15с',
          errPrefix: 'ошибка',
          errHint: 'ЛКМ — повторить, ⚙ — настройки',
          hintFooter: 'ЛКМ — обновить • ПКМ или ⚙ — настройки',
          notSet: 'не задан'
        },
        providers: {
          openrouter: {
            balance: 'БАЛАНС OR',
            today: 'СЕГОДНЯ',
            month: 'МЕСЯЦ',
            keyLimit: 'ЛИМИТ КЛЮЧА',
            tipProvider: 'Площадка: OpenRouter',
            tipBalance: 'Баланс',
            tipCredits: 'Пополнено всего',
            tipUsage: 'Потрачено всего',
            tipToday: 'Сегодня',
            tipMonth: 'Месяц',
            tipLimit: 'Лимит ключа'
          },
          polza: {
            balance: 'БАЛАНС POLZA',
            spent: 'ПОТРАЧЕНО',
            tipProvider: 'Площадка: Polza AI',
            tipBalance: 'Остаток',
            tipSpent: 'Потрачено всего'
          },
          aitunnel: {
            balance: 'AITUNNEL',
            budget: 'БЮДЖЕТ КЛЮЧА',
            tipProvider: 'Площадка: AITunnel',
            tipBalance: 'Баланс аккаунта',
            tipBudget: 'Бюджет ключа'
          },
          proxyapi: {
            balance: 'PROXYAPI',
            tipProvider: 'Площадка: ProxyAPI',
            tipBalance: 'Доступно'
          }
        }
      }
    };

    var PROVIDERS = {
      openrouter: {
        name: 'OpenRouter',
        label: 'OR BALANCE',
        currency: '$',
        defaultBaseUrl: 'https://openrouter.ai',
        detect: function (k) { return k.indexOf('sk-or-') === 0; },
        fetchData: function (baseUrl, headers, helpers) {
          var tr = helpers.tr;
          return Promise.all([
            helpers.fetchJson(baseUrl + '/api/v1/auth/key', headers),
            helpers.fetchJson(baseUrl + '/api/v1/credits', headers).catch(function () { return null; })
          ]).then(function (res) {
            var k = (res[0] && res[0].data) || res[0] || {};
            var c = (res[1] && res[1].data) || res[1] || {};
            var tc = parseFloat(c.total_credits);
            var tu = parseFloat(c.total_usage);
            var lr = k.limit_remaining !== null && k.limit_remaining !== undefined ? parseFloat(k.limit_remaining) : null;
            var bal = isFinite(tc) && isFinite(tu) ? tc - tu : lr;
            return {
              cells: [
                { label: tr('providers.openrouter.balance'), val: helpers.fmt(bal, '$'), color: '#4ade80' },
                { label: tr('providers.openrouter.today'), val: helpers.fmt(k.usage_daily, '$') },
                { label: tr('providers.openrouter.month'), val: helpers.fmt(k.usage_monthly, '$') },
                { label: tr('providers.openrouter.keyLimit'), val: lr === null ? '—' : helpers.fmt(lr, '$') }
              ],
              tip: [
                tr('providers.openrouter.tipProvider'),
                tr('providers.openrouter.tipBalance') + ': ' + helpers.fmt(bal, '$'),
                isFinite(tc) ? tr('providers.openrouter.tipCredits') + ': ' + helpers.fmt(tc, '$') : '',
                isFinite(tu) ? tr('providers.openrouter.tipUsage') + ': ' + helpers.fmt(tu, '$') : '',
                tr('providers.openrouter.tipToday') + ': ' + helpers.fmt(k.usage_daily, '$'),
                tr('providers.openrouter.tipMonth') + ': ' + helpers.fmt(k.usage_monthly, '$'),
                tr('providers.openrouter.tipLimit') + ': ' + (lr === null ? tr('ui.notSet') : helpers.fmt(lr, '$')),
                tr('ui.hintFooter')
              ].filter(Boolean).join('\n')
            };
          });
        }
      },
      polza: {
        name: 'Polza AI',
        label: 'POLZA AI',
        currency: '₽',
        defaultBaseUrl: 'https://polza.ai',
        detect: function (k) { return k.indexOf('pza_') === 0 || k.indexOf('sk-pza') === 0; },
        fetchData: function (baseUrl, headers, helpers) {
          var tr = helpers.tr;
          return helpers.fetchJson(baseUrl + '/api/v2/balance', headers).then(function (d) {
            var data = (d && d.data) || d || {};
            var bal = parseFloat(data.amount);
            var spent = parseFloat(data.spentAmount);
            return {
              cells: [
                { label: tr('providers.polza.balance'), val: helpers.fmt(bal, '₽'), color: '#4ade80' },
                { label: tr('providers.polza.spent'), val: helpers.fmt(spent, '₽') }
              ],
              tip: [
                tr('providers.polza.tipProvider'),
                tr('providers.polza.tipBalance') + ': ' + helpers.fmt(bal, '₽'),
                isFinite(spent) ? tr('providers.polza.tipSpent') + ': ' + helpers.fmt(spent, '₽') : '',
                tr('ui.hintFooter')
              ].filter(Boolean).join('\n')
            };
          });
        }
      },
      aitunnel: {
        name: 'AITunnel',
        label: 'AITUNNEL',
        currency: '₽',
        defaultBaseUrl: 'https://aitunnel.ru',
        detect: function (k) { return k.indexOf('sk-aitunnel-') === 0; },
        fetchData: function (baseUrl, headers, helpers) {
          var tr = helpers.tr;
          return helpers.fetchJson(baseUrl + '/v1/aitunnel/balance', headers).then(function (d) {
            var data = (d && d.data) || d || {};
            var bal = parseFloat(data.balance);
            var bud = data.budget !== null && data.budget !== undefined ? parseFloat(data.budget) : null;
            return {
              cells: [
                { label: tr('providers.aitunnel.balance'), val: helpers.fmt(bal, '₽'), color: '#4ade80' },
                { label: tr('providers.aitunnel.budget'), val: bud === null ? '—' : helpers.fmt(bud, '₽') }
              ],
              tip: [
                tr('providers.aitunnel.tipProvider'),
                tr('providers.aitunnel.tipBalance') + ': ' + helpers.fmt(bal, '₽'),
                tr('providers.aitunnel.tipBudget') + ': ' + (bud === null ? tr('ui.notSet') : helpers.fmt(bud, '₽')),
                tr('ui.hintFooter')
              ].join('\n')
            };
          });
        }
      },
      proxyapi: {
        name: 'ProxyAPI',
        label: 'PROXYAPI',
        currency: '₽',
        defaultBaseUrl: 'https://proxyapi.ru',
        detect: function () { return false; },
        fetchData: function (baseUrl, headers, helpers) {
          var tr = helpers.tr;
          return helpers.fetchJson(baseUrl + '/proxyapi/balance', headers).then(function (d) {
            var data = (d && d.data) || d || {};
            var bal = parseFloat(data.balance);
            return {
              cells: [
                { label: tr('providers.proxyapi.balance'), val: helpers.fmt(bal, '₽'), color: '#4ade80' }
              ],
              tip: [
                tr('providers.proxyapi.tipProvider'),
                tr('providers.proxyapi.tipBalance') + ': ' + helpers.fmt(bal, '₽'),
                tr('ui.hintFooter')
              ].join('\n')
            };
          });
        }
      }
    };

    function resolveLang(savedLang) {
      if (savedLang === 'ru' || savedLang === 'en') return savedLang;
      var nav = (typeof navigator !== 'undefined' && navigator.language) ? navigator.language.toLowerCase() : 'en';
      return nav.indexOf('ru') === 0 ? 'ru' : 'en';
    }

    function tr(path) {
      var lang = resolveLang(getCfg().lang);
      var dict = LOCALES[lang] || LOCALES.en;
      var parts = path.split('.');
      var cur = dict;
      for (var i = 0; i < parts.length; i++) {
        if (cur && typeof cur === 'object' && parts[i] in cur) {
          cur = cur[parts[i]];
        } else {
          return path;
        }
      }
      return typeof cur === 'string' ? cur : path;
    }

    function fmt(v, cur) {
      var n = typeof v === 'number' ? v : parseFloat(v);
      if (!isFinite(n)) return '—';
      return cur === '$' ? '$' + n.toFixed(2) : n.toFixed(2) + ' ₽';
    }

    function fetchJson(url, headers) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var tid = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      return fetch(url, {
        headers: headers,
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (tid) clearTimeout(tid);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(function (err) {
        if (tid) clearTimeout(tid);
        if (err && err.name === 'AbortError') throw new Error(tr('ui.timeoutErr'));
        throw err;
      });
    }

    var helpers = { fmt: fmt, fetchJson: fetchJson, tr: tr };

    function getCfg() {
      try {
        return {
          key: localStorage.getItem(STORAGE_KEY) || '',
          provider: localStorage.getItem(PROVIDER_KEY) || 'auto',
          baseUrl: (localStorage.getItem(BASE_URL_KEY) || '').replace(/\/+$/, ''),
          interval: parseInt(localStorage.getItem(INTERVAL_KEY) || '120000', 10),
          lang: localStorage.getItem(LANG_KEY) || 'auto'
        };
      } catch (e) {
        return { key: '', provider: 'auto', baseUrl: '', interval: 120000, lang: 'auto' };
      }
    }

    function saveCfg(cfg) {
      try {
        localStorage.setItem(LANG_KEY, cfg.lang || 'auto');
        localStorage.setItem(INTERVAL_KEY, String(isFinite(cfg.interval) ? cfg.interval : 120000));
        if (cfg.key) {
          localStorage.setItem(STORAGE_KEY, cfg.key);
          localStorage.setItem(PROVIDER_KEY, cfg.provider || 'auto');
          if (cfg.baseUrl) localStorage.setItem(BASE_URL_KEY, cfg.baseUrl.replace(/\/+$/, ''));
          else localStorage.removeItem(BASE_URL_KEY);
        } else {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(PROVIDER_KEY);
          localStorage.removeItem(BASE_URL_KEY);
        }
      } catch (e) {}
    }

    function resolveProvider(key, savedProv) {
      if (savedProv && savedProv !== 'auto' && PROVIDERS[savedProv]) {
        return { id: savedProv, obj: PROVIDERS[savedProv] };
      }
      var ids = Object.keys(PROVIDERS);
      for (var i = 0; i < ids.length; i++) {
        if (PROVIDERS[ids[i]].detect && PROVIDERS[ids[i]].detect(key)) {
          return { id: ids[i], obj: PROVIDERS[ids[i]] };
        }
      }
      return null;
    }

    function updatePosition(plate) {
      if (!plate) return;
      var left = window.innerWidth < 960 ? 325 : 285;
      var rightReserve = 150;
      var maxW = Math.max(120, window.innerWidth - left - rightReserve);
      plate.style.left = left + 'px';
      plate.style.maxWidth = maxW + 'px';
      plate.style.overflow = 'hidden';
    }

    function restartTimer(plate) {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      var cfg = getCfg();
      if (cfg.interval > 0) {
        timer = window.setInterval(function () {
          if (!document.hidden) update(plate, false);
        }, cfg.interval);
      }
    }

    function openSettingsModal(plate) {
      var cfg = getCfg();
      var oldModal = document.getElementById('or-key-modal');
      if (oldModal) oldModal.remove();

      var overlay = document.createElement('div');
      overlay.id = 'or-key-modal';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;-webkit-app-region:no-drag;';

      var box = document.createElement('div');
      box.style.cssText = 'background:#1e2024;border:1px solid rgba(255,255,255,0.15);border-radius:10px;padding:16px 20px;width:410px;box-shadow:0 12px 32px rgba(0,0,0,0.5);font-family:system-ui,-apple-system,sans-serif;color:#e6e8ec;';

      function close() { overlay.remove(); }

      var optionsHtml = '<option value="auto">' + tr('ui.optAuto') + '</option>';
      Object.keys(PROVIDERS).forEach(function (id) {
        var p = PROVIDERS[id];
        optionsHtml += '<option value="' + id + '">' + p.name + (p.currency ? ' (' + p.currency + ')' : '') + '</option>';
      });

      var inputStyle = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:#121316;color:#fff;font-size:12px;outline:none;margin-bottom:10px;';
      var labelStyle = 'display:block;font-size:11px;color:#9ca3af;margin-bottom:4px;';

      box.innerHTML =
        '<div style="font-size:14px;font-weight:600;margin-bottom:12px;">' + tr('ui.modalTitle') + '</div>' +
        '<label style="' + labelStyle + '">' + tr('ui.lblProvider') + '</label>' +
        '<select id="or-prov-select" style="' + inputStyle + '">' + optionsHtml + '</select>' +
        '<label style="' + labelStyle + '">' + tr('ui.lblKey') + '</label>' +
        '<input id="or-key-input" type="password" placeholder="' + tr('ui.phKey') + '" style="' + inputStyle + '" />' +
        '<label style="' + labelStyle + '">' + tr('ui.lblBaseUrl') + '</label>' +
        '<input id="or-base-input" type="text" placeholder="' + tr('ui.phBaseUrl') + '" style="' + inputStyle + '" />' +
        '<label style="' + labelStyle + '">' + tr('ui.lblInterval') + '</label>' +
        '<select id="or-int-select" style="' + inputStyle + '">' +
          '<option value="30000">' + tr('ui.int30') + '</option>' +
          '<option value="60000">' + tr('ui.int60') + '</option>' +
          '<option value="120000">' + tr('ui.int120') + '</option>' +
          '<option value="300000">' + tr('ui.int300') + '</option>' +
          '<option value="0">' + tr('ui.int0') + '</option>' +
        '</select>' +
        '<label style="' + labelStyle + '">' + tr('ui.lblLang') + '</label>' +
        '<select id="or-lang-select" style="' + inputStyle + 'margin-bottom:14px;">' +
          '<option value="auto">' + tr('ui.langAuto') + '</option>' +
          '<option value="en">English</option>' +
          '<option value="ru">Русский</option>' +
        '</select>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button id="or-key-cancel" style="padding:6px 12px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:#9ca3af;font-size:12px;cursor:pointer;">' + tr('ui.btnCancel') + '</button>' +
          '<button id="or-key-save" style="padding:6px 14px;border-radius:6px;border:none;background:#3b82f6;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">' + tr('ui.btnSave') + '</button>' +
        '</div>';

      overlay.appendChild(box);
      document.body.appendChild(overlay);

      var selProv = document.getElementById('or-prov-select');
      var inpKey = document.getElementById('or-key-input');
      var inpBase = document.getElementById('or-base-input');
      var selInt = document.getElementById('or-int-select');
      var selLang = document.getElementById('or-lang-select');

      selProv.value = cfg.provider;
      inpKey.value = cfg.key;
      inpBase.value = cfg.baseUrl;
      selInt.value = String(cfg.interval);
      selLang.value = cfg.lang;

      inpKey.focus();
      inpKey.select();

      function save() {
        saveCfg({
          key: inpKey.value.trim(),
          provider: selProv.value,
          baseUrl: inpBase.value.trim(),
          interval: parseInt(selInt.value, 10),
          lang: selLang.value
        });
        close();
        restartTimer(plate);
        update(plate, true);
      }

      document.getElementById('or-key-cancel').onclick = close;
      document.getElementById('or-key-save').onclick = save;
      box.onkeydown = function (e) {
        if (e.key === 'Enter') save();
        if (e.key === 'Escape') close();
      };
      overlay.onclick = function (e) { if (e.target === overlay) close(); };
    }

    function createPlate() {
      var old = document.getElementById(PLATE_ID);
      if (old) old.remove();

      var plate = document.createElement('div');
      plate.id = PLATE_ID;
      plate.style.cssText = [
        'position:fixed',
        'top:5px',
        'left:285px',
        'z-index:2147483646',
        'display:flex',
        'flex-direction:row',
        'align-items:center',
        'gap:12px',
        'white-space:nowrap',
        '-webkit-app-region:no-drag',
        'padding:2px 10px',
        'border-radius:6px',
        'border:1px solid rgba(255,255,255,0.12)',
        'background:rgba(30,32,36,0.95)',
        'font-family:system-ui,-apple-system,sans-serif',
        'font-variant-numeric:tabular-nums',
        'cursor:pointer',
        'user-select:none'
      ].join(';');

      plate.onmousedown = function (e) { e.stopPropagation(); };
      plate.onclick = function (e) {
        e.stopPropagation();
        if (!getCfg().key) openSettingsModal(plate);
        else update(plate, true);
      };
      plate.oncontextmenu = function (e) {
        e.preventDefault();
        e.stopPropagation();
        openSettingsModal(plate);
      };

      document.body.appendChild(plate);
      updatePosition(plate);
      return plate;
    }

    function setPlateMessage(plate, text, color, tooltip) {
      plate.title = tooltip || '';
      plate.textContent = '';
      var span = document.createElement('span');
      span.style.cssText = 'font-size:11px;font-weight:600;padding:2px 0;color:' + color + ';';
      span.textContent = text;
      plate.appendChild(span);
    }

    function renderCells(plate, items, tooltip) {
      plate.title = tooltip || '';
      plate.textContent = '';

      items.forEach(function (it) {
        var cell = document.createElement('div');
        cell.style.cssText = 'display:flex;flex-direction:column;line-height:1.15;';

        var lbl = document.createElement('span');
        lbl.style.cssText = 'font-size:9px;letter-spacing:.04em;text-transform:uppercase;color:#8e95a2;';
        lbl.textContent = it.label;

        var val = document.createElement('span');
        val.style.cssText = 'font-size:11px;font-weight:600;color:' + (it.color || '#e6e8ec') + ';';
        val.textContent = it.val;

        cell.appendChild(lbl);
        cell.appendChild(val);
        plate.appendChild(cell);
      });

      var gear = document.createElement('span');
      gear.id = 'or-gear-btn';
      gear.style.cssText = 'font-size:12px;color:#8e95a2;padding-left:2px;line-height:1;';
      gear.textContent = '⚙';
      gear.onclick = function (e) {
        e.stopPropagation();
        openSettingsModal(plate);
      };
      plate.appendChild(gear);
    }

    function update(plate, manual) {
      if (isFetching) return;
      var cfg = getCfg();

      if (!cfg.key) {
        setPlateMessage(plate, tr('ui.setKey'), '#60a5fa', tr('ui.setKeyTip'));
        plate.onclick = function (e) { e.stopPropagation(); openSettingsModal(plate); };
        return;
      }

      var resolved = resolveProvider(cfg.key, cfg.provider);
      if (!resolved) {
        setPlateMessage(plate, tr('ui.selectProv'), '#fbbf24', tr('ui.selectProvTip'));
        plate.onclick = function (e) { e.stopPropagation(); openSettingsModal(plate); };
        return;
      }

      plate.onclick = function (e) { e.stopPropagation(); update(plate, true); };

      var prov = resolved.obj;
      var baseUrl = cfg.baseUrl || prov.defaultBaseUrl;
      var headers = { Authorization: 'Bearer ' + cfg.key, Accept: 'application/json' };

      if (manual) plate.style.opacity = '0.65';
      isFetching = true;

      prov.fetchData(baseUrl, headers, helpers).then(function (res) {
        isFetching = false;
        plate.style.opacity = '1';
        renderCells(plate, res.cells, res.tip);
      }).catch(function (err) {
        isFetching = false;
        plate.style.opacity = '1';
        plate.title = prov.name + ' ' + tr('ui.errPrefix') + ': ' + err.message + ' (' + tr('ui.errHint') + ')';
        renderCells(plate, [
          { label: prov.label, val: err.message, color: '#f87171' }
        ], plate.title);
      });
    }

    return {
      inject: [],
      apply: function (ctx) {
        ctx.effect(function () {
          var plate = createPlate();
          update(plate, false);
          restartTimer(plate);

          var onResize = function () { updatePosition(plate); };
          window.addEventListener('resize', onResize);

          return function () {
            if (timer) window.clearInterval(timer);
            window.removeEventListener('resize', onResize);
            if (plate && plate.parentNode) plate.parentNode.removeChild(plate);
          };
        });
      }
    };
  }
});
