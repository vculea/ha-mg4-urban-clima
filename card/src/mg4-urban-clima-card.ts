import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { fill, strings } from './i18n';
import {
  canArm,
  canCancel,
  startProblem,
  toInputValue,
  toIso,
  validTemperature,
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
  config?: { time_zone?: string };
  states: Record<string, HassEntity>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
}

interface WeeklySchedule {
  id: string;
  time: string;
  days: number[];
  temperature: number;
  enabled?: boolean;
}

class Mg4UrbanClimaCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _start: { state: true },
    _temperature: { state: true },
    _error: { state: true },
    _busy: { state: true },
    _weeklyEditing: { state: true },
    _weeklyTime: { state: true },
    _weeklyTemperature: { state: true },
    _weeklyDays: { state: true },
  };

  hass?: Hass;
  private _config: CardConfig = {};
  /** What the user typed; null until touched, so the saved schedule shows. */
  private _start: string | null = null;
  private _temperature: string | null = null;
  private _error = '';
  private _busy = false;
  private _weeklyEditing: string | null = null;
  private _weeklyTime = '';
  private _weeklyTemperature = '21';
  private _weeklyDays: number[] = [];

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
    const minTemperature = a.min_temperature ?? 17;
    const maxTemperature = a.max_temperature ?? 33;
    const temperatureStep = a.temperature_step ?? 1;
    const schedules: WeeklySchedule[] = Array.isArray(a.weekly_schedules) ? a.weekly_schedules : [];
    const hasEnabledSchedule = schedules.some((schedule) => schedule.enabled !== false);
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
        <div class="status status-${state === 'idle' && hasEnabledSchedule ? 'armed' : state}">
          ${state === 'idle' && schedules.length
            ? hasEnabledSchedule ? t.weekly_ready : t.weekly_paused
            : t.state[state] ?? state}
        </div>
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
        ${a.pending_temperature != null
          ? html`<div class="detail">${fill(t.pending_target, { temperature: a.pending_temperature })}</div>`
          : nothing}

        <section class="weekly">
          <div class="section-header">
            <strong>${t.weekly_title}</strong>
            <button class="icon-button add" aria-label=${t.add_schedule} title=${t.add_schedule}
              ?disabled=${this._busy} @click=${() => this._editWeekly()}>
              <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
            </button>
          </div>
          ${this.hass?.config?.time_zone
            ? html`<div class="detail">${fill(t.timezone, { timezone: this.hass.config.time_zone })}</div>`
            : nothing}
          ${schedules.length
            ? html`<div class="schedule-list">
                ${schedules.map((schedule) => html`
                  <div class="schedule ${schedule.enabled === false ? 'schedule-disabled' : ''}">
                    <div class="schedule-info">
                      <strong class="schedule-time">${schedule.time}</strong>
                      <span class="schedule-temp">${schedule.temperature} °C</span>
                      ${schedule.enabled === false
                        ? html`<span class="schedule-badge">${t.schedule_disabled}</span>`
                        : nothing}
                      <span class="detail schedule-days">${schedule.days.map((day) => t.weekdays[day]).join(' · ')}</span>
                    </div>
                    <div class="schedule-actions">
                      <input class="schedule-toggle" type="checkbox" role="switch"
                        aria-label=${`${t.schedule_switch} ${schedule.time}, ${schedule.days.map((day) => t.weekdays[day]).join(', ')}`}
                        title=${schedule.enabled === false ? t.enable_schedule : t.disable_schedule}
                        .checked=${live(schedule.enabled !== false)}
                        ?disabled=${this._busy}
                        @change=${(e: Event) => this._setWeeklyEnabled(schedule.id, (e.target as HTMLInputElement).checked)} />
                      <button class="icon-button" aria-label=${`${t.edit_schedule} ${schedule.time}`}
                        title=${t.edit_schedule} ?disabled=${this._busy}
                        @click=${() => this._editWeekly(schedule)}>
                        <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
                      </button>
                      <button class="icon-button" aria-label=${`${t.delete_schedule} ${schedule.time}`}
                        title=${t.delete_schedule} ?disabled=${this._busy}
                        @click=${() => this._deleteWeekly(schedule.id)}>
                        <ha-icon icon="mdi:delete" aria-hidden="true"></ha-icon>
                      </button>
                    </div>
                  </div>
                `)}
              </div>`
            : html`<div class="detail">${t.weekly_empty}</div>`}
          ${this._weeklyEditing !== null
            ? html`<div class="schedule-editor">
                <div class="row">
                  <label><span>${t.schedule_time}</span>
                    <input type="time" .value=${this._weeklyTime}
                      ?disabled=${this._busy}
                      @input=${(e: Event) => { this._weeklyTime = (e.target as HTMLInputElement).value; this._error = ''; }} />
                  </label>
                  <label><span>${t.temperature}</span>
                    <input type="number" min=${minTemperature} max=${maxTemperature} step=${temperatureStep}
                      .value=${this._weeklyTemperature} ?disabled=${this._busy}
                      @input=${(e: Event) => { this._weeklyTemperature = (e.target as HTMLInputElement).value; this._error = ''; }} />
                    <span class="detail">${fill(t.temperature_range, { min: minTemperature, max: maxTemperature, step: temperatureStep })}</span>
                  </label>
                </div>
                <div class="label">${t.days}</div>
                <div class="day-list">
                  ${t.weekdays.map((day, index) => html`<button
                    class="day ${this._weeklyDays.includes(index) ? 'selected' : ''}"
                    aria-pressed=${this._weeklyDays.includes(index)}
                    ?disabled=${this._busy}
                    @click=${() => this._toggleDay(index)}>${day}</button>`)}
                </div>
                <div class="buttons">
                  <button class="primary" ?disabled=${this._busy} @click=${this._saveWeekly}>${t.save_schedule}</button>
                  <button ?disabled=${this._busy} @click=${() => { this._weeklyEditing = null; this._error = ''; }}>${t.cancel}</button>
                </div>
              </div>`
            : nothing}
        </section>

        ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}

        <strong class="oneoff-title">${t.oneoff_title}</strong>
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
              min=${minTemperature}
              max=${maxTemperature}
              step=${temperatureStep}
              .value=${String(temperature)}
              ?disabled=${!editable || this._busy}
              @input=${(e: Event) =>
                this._edit('temperature', (e.target as HTMLInputElement).value)}
            />
            <span class="detail">${fill(t.temperature_range, {
              min: minTemperature,
              max: maxTemperature,
              step: temperatureStep,
            })}</span>
          </label>
        </div>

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
    else this._temperature = value;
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
    const temperature = this._temperature ?? String(a.target_temperature ?? 21);
    const min = a.min_temperature ?? 17;
    const max = a.max_temperature ?? 33;
    const step = a.temperature_step ?? 1;
    if (!validTemperature(temperature, min, max, step)) {
      this._error = fill(t.problem_temperature, { min, max, step });
      return;
    }
    await this._call('arm', { start: toIso(input), temperature: Number(temperature) });
  }

  private async _cancel(): Promise<void> {
    await this._call('cancel', {});
  }

  private _editWeekly(schedule?: WeeklySchedule): void {
    this._weeklyEditing = schedule?.id ?? '';
    this._weeklyTime = schedule?.time ?? '';
    this._weeklyTemperature = String(schedule?.temperature ?? 21);
    this._weeklyDays = [...(schedule?.days ?? [])];
    this._error = '';
  }

  private _toggleDay(day: number): void {
    this._weeklyDays = this._weeklyDays.includes(day)
      ? this._weeklyDays.filter((item) => item !== day)
      : [...this._weeklyDays, day].sort((a, b) => a - b);
    this._error = '';
  }

  private async _saveWeekly(): Promise<void> {
    const a = this.hass?.states[this._config.entity ?? '']?.attributes;
    if (!a || this._weeklyEditing === null) return;
    const min = a.min_temperature ?? 17;
    const max = a.max_temperature ?? 33;
    const step = a.temperature_step ?? 1;
    if (!this._weeklyTime) this._error = this._t.problem_time;
    else if (!this._weeklyDays.length) this._error = this._t.problem_days;
    else if (!validTemperature(this._weeklyTemperature, min, max, step)) {
      this._error = fill(this._t.problem_temperature, { min, max, step });
    } else {
      const data: Record<string, unknown> = {
        time: this._weeklyTime,
        days: this._weeklyDays,
        temperature: Number(this._weeklyTemperature),
      };
      if (this._weeklyEditing) data.schedule_id = this._weeklyEditing;
      if (await this._call('save_weekly_schedule', data)) this._weeklyEditing = null;
    }
  }

  private async _deleteWeekly(id: string): Promise<void> {
    if (await this._call('delete_weekly_schedule', { schedule_id: id })) {
      if (this._weeklyEditing === id) this._weeklyEditing = null;
    }
  }

  private async _setWeeklyEnabled(id: string, enabled: boolean): Promise<void> {
    await this._call('set_weekly_schedule_enabled', { schedule_id: id, enabled });
  }

  private async _call(service: string, data: Record<string, unknown>): Promise<boolean> {
    if (!this.hass) return false;
    this._busy = true;
    this._error = '';
    try {
      await this.hass.callService(DOMAIN, service, data, { entity_id: this._config.entity });
      if (service === 'arm' || service === 'cancel') {
        this._start = null;
        this._temperature = null;
      }
      return true;
    } catch (err: any) {
      this._error = err?.message ?? String(err);
      return false;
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
    .weekly {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border-top: 1px solid var(--divider-color);
      padding-top: 14px;
    }
    .section-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .add {
      color: var(--primary-color);
    }
    .icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 8px;
    }
    .icon-button ha-icon {
      width: 20px;
      height: 20px;
      --mdc-icon-size: 20px;
    }
    .schedule-list {
      display: grid;
      gap: 8px;
    }
    .schedule {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
    }
    .schedule-info {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 12px;
      flex: 1 1 180px;
    }
    .schedule-time { font-size: 1.2em; }
    .schedule-temp { color: var(--primary-color); font-weight: 500; }
    .schedule-disabled .schedule-time,
    .schedule-disabled .schedule-temp { color: var(--secondary-text-color); }
    .schedule-badge {
      color: var(--secondary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 0.75em;
    }
    .schedule-days { flex-basis: 100%; }
    .schedule-actions, .day-list { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .schedule-toggle {
      appearance: none;
      box-sizing: border-box;
      position: relative;
      width: 44px;
      height: 24px;
      padding: 0;
      margin: 0 6px;
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      background: var(--secondary-text-color, #757575);
      cursor: pointer;
    }
    .schedule-toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      inset-inline-start: 2px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--text-primary-color, #fff);
      transition: inset-inline-start 0.15s ease;
    }
    .schedule-toggle:checked { background: var(--primary-color); border-color: var(--primary-color); }
    .schedule-toggle:checked::after { inset-inline-start: calc(100% - 20px); }
    .schedule-toggle:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) {
      .schedule-toggle::after { transition: none; }
    }
    .day { padding: 6px 10px; }
    .day.selected {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .schedule-editor {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 12px;
    }
    .oneoff-title {
      border-top: 1px solid var(--divider-color);
      padding-top: 14px;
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
      min-width: 0;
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
