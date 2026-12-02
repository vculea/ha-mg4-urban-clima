import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { fill, strings } from './i18n';
import {
  canArm,
  canCancel,
  clampTemperature,
  startProblem,
  toInputValue,
  toIso,
} from './schedule';

const DOMAIN = 'mg4_urban_clima';
const CARD = 'mg4-urban-clima-card';

interface CardConfig {
  type?: string;
  entity?: string;
  title?: string;
}

interface HassEntity {
  state: string;
  attributes: Record<string, any>;
}

interface Hass {
  language?: string;
  locale?: { language?: string };
  states: Record<string, HassEntity>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
}

class Mg4UrbanClimaCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _start: { state: true },
    _temperature: { state: true },
    _error: { state: true },
    _busy: { state: true },
  };

  hass?: Hass;
  private _config: CardConfig = {};
  /** What the user typed; null until touched, so the saved schedule shows. */
  private _start: string | null = null;
  private _temperature: number | null = null;
  private _error = '';
  private _busy = false;

  static getConfigElement(): HTMLElement {
    return document.createElement(`${CARD}-editor`);
  }

  static getStubConfig(hass: Hass): CardConfig {
    const entity = Object.keys(hass.states).find(
      (id) => id.startsWith('sensor.') && 'last_result' in (hass.states[id].attributes ?? {}) && 'max_starts' in hass.states[id].attributes,
    );
    return { entity: entity ?? '' };
  }

  setConfig(config: CardConfig): void {
    this._config = { ...config };
  }

  getCardSize(): number {
    return 4;
  }

  private get _t() {
    return strings(this.hass?.locale?.language ?? this.hass?.language);
  }

  protected render(): TemplateResult {
    const t = this._t;
    const id = this._config.entity;
    if (!id) return this._message(t.no_entity);
    const entity = this.hass?.states[id];
    if (!entity) return this._message(fill(t.not_found, { entity: id }));

    const a = entity.attributes;
    const startValue = this._start ?? toInputValue(a.start);
    const temperature = this._temperature ?? a.target_temperature ?? 21;
    const state = entity.state;
    const editable = canArm(state);
    const hasInteriorTemperature =
      a.interior_temperature !== null && a.interior_temperature !== undefined;
    const hasExteriorTemperature =
      a.exterior_temperature !== null && a.exterior_temperature !== undefined;
    const locale = this.hass?.locale?.language ?? this.hass?.language;
    const when = (iso: string | null) =>
      iso ? new Date(iso).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }) : '';

    return html`<ha-card .header=${this._config.title ?? t.card_name}>
      <div class="content">
        ${hasInteriorTemperature || hasExteriorTemperature
          ? html`<div class="temps">
              ${hasInteriorTemperature
                ? html`<span class="detail temp-item">
                    <ha-icon icon="mdi:car-seat" aria-hidden="true"></ha-icon>
                    <span>${t.interior}: ${a.interior_temperature} °C</span>
                  </span>`
                : nothing}
              ${hasExteriorTemperature
                ? html`<span class="detail temp-item">
                    <ha-icon icon="mdi:car" aria-hidden="true"></ha-icon>
                    <span>${t.exterior}: ${a.exterior_temperature} °C</span>
                  </span>`
                : nothing}
            </div>`
          : nothing}
        <div class="status status-${state}">${t.state[state] ?? state}</div>
        ${state === 'armed' && a.start
          ? html`<div class="detail">
              ${t.scheduled_for} ${when(a.start)} · ${t.temperature}: ${a.target_temperature} °C
            </div>`
          : nothing}
        ${state === 'running'
          ? html`<div class="detail">
              ${t.starts}: ${a.starts ?? 0}/${a.max_starts}
              ${a.deadline
                ? html` · ${t.until} ${when(a.deadline)} · ${t.temperature}: ${a.target_temperature} °C`
                : nothing}
            </div>`
          : nothing}

        <div class="row">
          <label>
            <span>${t.start}</span>
            <input
              type="datetime-local"
              .value=${startValue}
              ?disabled=${!editable || this._busy}
              @input=${(e: Event) => this._edit('start', (e.target as HTMLInputElement).value)}
            />
          </label>
          <label>
            <span>${t.temperature}</span>
            <input
              type="number"
              min=${a.min_temperature ?? 17}
              max=${a.max_temperature ?? 33}
              step=${a.temperature_step ?? 1}
              .value=${String(temperature)}
              ?disabled=${!editable || this._busy}
              @input=${(e: Event) =>
                this._edit('temperature', (e.target as HTMLInputElement).value)}
            />
          </label>
        </div>

        ${this._error ? html`<div class="error">${this._error}</div>` : nothing}

        <div class="buttons">
          ${editable
            ? html`<button class="primary" ?disabled=${this._busy} @click=${this._arm}>
                ${state === 'armed' ? t.rearm : t.arm}
              </button>`
            : nothing}
          ${canCancel(state)
            ? html`<button ?disabled=${this._busy} @click=${this._cancel}>${t.cancel}</button>`
            : nothing}
        </div>

        ${a.last_result
          ? html`<div class="last">
              <div class="label">${t.last_result}</div>
              <div>
                <strong>${t.result[a.last_result] ?? a.last_result}</strong>
                ${a.last_result_at ? html` · ${when(a.last_result_at)}` : nothing}
              </div>
              ${a.last_message ? html`<div class="detail">${a.last_message}</div>` : nothing}
            </div>`
          : nothing}
      </div>
    </ha-card>`;
  }

  private _message(text: string): TemplateResult {
    return html`<ha-card><div class="content">${text}</div></ha-card>`;
  }

  private _edit(field: 'start' | 'temperature', value: string): void {
    this._error = '';
    if (field === 'start') this._start = value;
    else this._temperature = value === '' ? null : Number(value);
  }

  private async _arm(): Promise<void> {
    const t = this._t;
    const entity = this.hass?.states[this._config.entity ?? ''];
    if (!entity || !this.hass) return;
    const a = entity.attributes;
    const input = this._start ?? toInputValue(a.start);
    const problem = startProblem(input, Date.now());
    if (problem) {
      this._error = problem === 'missing' ? t.problem_missing : t.problem_past;
      return;
    }
    const temperature = clampTemperature(
      this._temperature ?? a.target_temperature ?? 21,
      a.min_temperature ?? 17,
      a.max_temperature ?? 33,
      a.temperature_step ?? 1,
    );
    await this._call('arm', { start: toIso(input), temperature });
  }

  private async _cancel(): Promise<void> {
    await this._call('cancel', {});
  }

  private async _call(service: string, data: Record<string, unknown>): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._error = '';
    try {
      await this.hass.callService(DOMAIN, service, data, { entity_id: this._config.entity });
      this._start = null;
      this._temperature = null;
    } catch (err: any) {
      this._error = err?.message ?? String(err);
    } finally {
      this._busy = false;
    }
  }

  static styles = css`
    .content {
      padding: 0 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .status {
      font-size: 1.2em;
      font-weight: 500;
    }
    .status-armed {
      color: var(--primary-color);
    }
    .status-refreshing {
      color: var(--warning-color, #ef6c00);
    }
    .status-running::before {
      content: '';
      display: inline-block;
      width: 0.55em;
      height: 0.55em;
      margin-right: 0.5em;
      border-radius: 50%;
      background: var(--success-color, #43a047);
      vertical-align: 0.05em;
      animation: running-pulse 1.5s ease-in-out infinite;
    }
    @keyframes running-pulse {
      50% {
        opacity: 0.45;
        transform: scale(0.75);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .status-running::before {
        animation: none;
      }
    }
    .detail,
    .label {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .temps {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
    }
    .temp-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .temp-item ha-icon {
      width: 18px;
      height: 18px;
      --mdc-icon-size: 18px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1 1 140px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    input {
      font: inherit;
      padding: 8px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 4px;
    }
    .buttons {
      display: flex;
      gap: 8px;
    }
    button {
      font: inherit;
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled,
    input:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .error {
      color: var(--error-color);
    }
    .last {
      border-top: 1px solid var(--divider-color);
      padding-top: 12px;
    }
  `;
}

// --- visual editor -----------------------------------------------------------

class Mg4UrbanClimaCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };

  hass?: Hass;
  private _config: CardConfig = {};

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  protected render(): TemplateResult {
    const t = strings(this.hass?.locale?.language ?? this.hass?.language);
    const labels: Record<string, string> = { entity: t.editor_entity, title: t.editor_title };
    const schema = [
      {
        name: 'entity',
        required: true,
        selector: { entity: { filter: { integration: DOMAIN, domain: 'sensor' } } },
      },
      { name: 'title', selector: { text: {} } },
    ];
    return html`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${schema}
      .computeLabel=${(field: { name: string }) => labels[field.name] ?? field.name}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  private _changed(event: CustomEvent): void {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: event.detail.value },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get(CARD)) customElements.define(CARD, Mg4UrbanClimaCard);
if (!customElements.get(`${CARD}-editor`)) {
  customElements.define(`${CARD}-editor`, Mg4UrbanClimaCardEditor);
}

const en = strings('en');
const cards = ((window as any).customCards ??= []) as Array<Record<string, unknown>>;
if (!cards.some((card) => card.type === CARD)) {
  cards.push({
    type: CARD,
    name: en.card_name,
    description: en.card_description,
    preview: false,
  });
}
