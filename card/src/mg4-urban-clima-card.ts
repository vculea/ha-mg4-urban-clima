import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { fill, strings } from './i18n';
import { validTemperature } from './schedule';

const DOMAIN = 'mg4_urban_clima';
const CARD = 'mg4-urban-clima-card';
// Used when no battery capacity sensor reports a usable value.
const NOMINAL_BATTERY_KWH = 53.0;

interface CardConfig {
  type?: string;
  entity?: string;
  title?: string;
  battery_soc?: string;
  battery_capacity?: string;
  battery_range?: string;
  charging_eta?: string;
  charging_target?: string;
  charging_status?: string;
  charging_limit?: string;
  charging_power?: string;
  charger_switch?: string;
  current_limit?: string;
  grid_power?: string;
  refresh_button?: string;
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

interface WeeklySchedule {
  id: string;
  time: string;
  days: number[];
  temperature: number;
  front_defrost?: boolean;
  rear_heater?: boolean;
  enabled?: boolean;
}

function inferCardConfig(hass: Hass | undefined, entity?: string): CardConfig {
  if (!hass) return {};
  const find = (domain: string, terms: string[], excluded: string[] = []): string | undefined => {
    const ids = Object.keys(hass.states).filter((id) => id.startsWith(`${domain}.`));
    const searchableOf = (id: string) =>
      `${id} ${hass.states[id].attributes?.friendly_name ?? ''}`.toLowerCase();
    for (const term of terms) {
      const match = ids.find((id) => {
        const searchable = searchableOf(id);
        return searchable.includes(term) && !excluded.some((item) => searchable.includes(item));
      });
      if (match) return match;
    }
    return undefined;
  };

  return {
    entity,
    battery_soc: find('sensor', ['state_of_charge', 'battery percentage', 'battery_soc', 'soc']),
    battery_capacity: find('sensor', ['total battery capacity', 'battery capacity', 'battery_capacity', 'usable capacity'], ['measured']),
    battery_range: find('sensor', ['electric range', 'battery range', 'battery_range'], ['added', 'v2l', 'charging']),
    charging_eta: find('sensor', ['remaining charging time', 'remaining charge time', 'time to full']),
    charging_target: find('sensor', ['target soc', 'target state of charge', 'charge target']),
    charging_status: find('sensor', ['charging status', 'charge status', 'charger status']),
    charging_limit: find('sensor', ['charging current limit', 'charge current limit']),
    charging_power: find('sensor', ['charging power', 'charge power', 'charging_power']),
    charger_switch: find('switch', ['charger charging', 'charging switch', 'charge switch']),
    current_limit: find('number', ['charger current', 'current limit', 'charging current']),
    grid_power: find('sensor', ['retea power', 'grid power', 'network power', 'power grid']),
        refresh_button: find('button', ['update_vehicle_data', 'update vehicle data']),
  };
}

class Mg4UrbanClimaCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _error: { state: true },
    _busy: { state: true },
    _weeklyEditing: { state: true },
    _weeklyTime: { state: true },
    _weeklyTemperature: { state: true },
    _weeklyDays: { state: true },
    _weeklyFrontDefrost: { state: true },
    _weeklyRearHeater: { state: true },
  };

  private _hass?: Hass;
  get hass(): Hass | undefined {
    return this._hass;
  }
  set hass(value: Hass | undefined) {
    const old = this._hass;
    this._hass = value;
    if (value && !old) {
      const inferred = inferCardConfig(value, this._config.entity);
      const explicit = Object.fromEntries(
        Object.entries(this._config).filter(([, selected]) => selected !== undefined && selected !== ''),
      ) as CardConfig;
      this._config = { ...inferred, ...explicit };
    }
    this.requestUpdate('hass', old);
  }
  private _config: CardConfig = {};
  private _error = '';
  private _busy = false;
  private _weeklyEditing: string | null = null;
  private _weeklyTime = '';
  private _weeklyTemperature = '21';
  private _weeklyDays: number[] = [];
  private _weeklyFrontDefrost = false;
  private _weeklyRearHeater = false;

  static getConfigElement(): HTMLElement {
    return document.createElement(`${CARD}-editor`);
  }

  static getStubConfig(hass: Hass): CardConfig {
    const entity = Object.keys(hass.states).find(
      (id) => id.startsWith('sensor.') && 'weekly_schedules' in (hass.states[id].attributes ?? {}) && 'max_starts' in hass.states[id].attributes,
    );
    return inferCardConfig(hass, entity);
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
    const minTemperature = a.min_temperature ?? 17;
    const maxTemperature = a.max_temperature ?? 33;
    const temperatureStep = a.temperature_step ?? 1;
    const schedules: WeeklySchedule[] = Array.isArray(a.weekly_schedules) ? a.weekly_schedules : [];
    const hasEnabledSchedule = schedules.some((schedule) => schedule.enabled !== false);
    const state = entity.state;
    const hasInteriorTemperature =
      a.interior_temperature !== null && a.interior_temperature !== undefined;
    const hasExteriorTemperature =
      a.exterior_temperature !== null && a.exterior_temperature !== undefined;
    const locale = this.hass?.locale?.language ?? this.hass?.language;
    const when = (iso: string | null) =>
      iso ? new Date(iso).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }) : '';
    const selectedEntity = (entityId?: string) =>
      entityId ? this.hass?.states[entityId] : undefined;
    const valueOf = (entityId?: string): string => {
      if (!entityId) return '';
      const selected = selectedEntity(entityId);
      if (!selected) return fill(t.not_found, { entity: entityId });
      const value = selected.state;
      const unit = selected.attributes.unit_of_measurement;
      return unit ? `${value}${unit === '%' ? '' : ` ${unit}`}` : value;
    };
    const percentOf = (entityId?: string): string => {
      const selected = selectedEntity(entityId);
      const unit = selected?.attributes.unit_of_measurement;
      if (!selected || (unit && unit !== '%') || !Number.isFinite(Number(selected.state))) {
        return valueOf(entityId);
      }
      return `${selected.state} %`;
    };
    const batteryRange = valueOf(this._config.battery_range);
    const socValue = Number(selectedEntity(this._config.battery_soc)?.state);
    const capacityValue = Number(selectedEntity(this._config.battery_capacity)?.state);
    const batteryCapacityKwh =
      Number.isFinite(capacityValue) && capacityValue > 0 ? capacityValue : NOMINAL_BATTERY_KWH;
    const batteryDetail = Number.isFinite(socValue)
      ? `${((socValue / 100) * batteryCapacityKwh).toFixed(1)} / ${batteryCapacityKwh.toFixed(1)} kWh`
      : '';
    const etaEntity = selectedEntity(this._config.charging_eta);
    const etaUnit = etaEntity?.attributes.unit_of_measurement;
    const remainingMinutes = Number(etaEntity?.state) * (etaUnit === 'h' ? 60 : 1);
    const readyNow = Number.isFinite(remainingMinutes) && remainingMinutes <= 0;
    const etaTotalMinutes = Math.round(remainingMinutes);
    const etaText =
      etaUnit === 'min' && etaTotalMinutes > 60
        ? [
            `${Math.floor(etaTotalMinutes / 60)} h`,
            etaTotalMinutes % 60 ? `${etaTotalMinutes % 60} min` : '',
          ].filter(Boolean).join(' ')
        : valueOf(this._config.charging_eta);
    const isCharging = Number.isFinite(remainingMinutes) && remainingMinutes > 0;
    const readyAt = isCharging
      ? new Date(Date.now() + remainingMinutes * 60_000).toLocaleTimeString(locale, {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';
    const chargingValue = [etaText, percentOf(this._config.charging_target)]
      .filter(Boolean)
      .join(' → ');
    const chargingLimitEntity = selectedEntity(this._config.charging_limit);
    const chargingLimitText = chargingLimitEntity ? `${chargingLimitEntity.state} A` : '';
    const chargingEntityIds = [
      this._config.battery_soc,
      this._config.battery_capacity,
      this._config.battery_range,
      this._config.charging_eta,
      this._config.charging_target,
      this._config.charging_status,
      this._config.charging_limit,
      this._config.charging_power,
      this._config.charger_switch,
      this._config.current_limit,
      this._config.grid_power,
    ];
    const hasChargingEntities = chargingEntityIds.some(Boolean);
    const currentLimitEntity = selectedEntity(this._config.current_limit);
    const currentLimitMin = Number(currentLimitEntity?.attributes.min);
    const currentLimitMax = Number(currentLimitEntity?.attributes.max);
    const currentLimitStep = Number(currentLimitEntity?.attributes.step);
    const currentLimitValue = Number(currentLimitEntity?.state);
    const hasCurrentLimitRange =
      Number.isFinite(currentLimitMin) &&
      Number.isFinite(currentLimitMax) &&
      currentLimitMax > currentLimitMin;
    const gridPower = Number(selectedEntity(this._config.grid_power)?.state);
    const gridPowerClass = gridPower > 0 ? 'grid-import' : gridPower < 0 ? 'grid-export' : '';
    const chargingSwitch = selectedEntity(this._config.charger_switch);
    const chargingSwitchUnavailable =
      !chargingSwitch || ['unknown', 'unavailable'].includes(chargingSwitch.state);

    return html`<ha-card .header=${this._config.title ?? t.card_name}>
      <div class="content">
        ${this._config.refresh_button
          ? html`<div class="refresh-row">
              <button class="refresh-button" ?disabled=${this._busy} @click=${this._refreshCarData}>
                <ha-icon icon="mdi:refresh" aria-hidden="true"></ha-icon>
                <span>${t.refresh_data}</span>
              </button>
            </div>`
          : nothing}
        <details class="panel" open>
          <summary class="panel-heading">
            <ha-icon class="panel-icon" icon="mdi:ev-station" aria-hidden="true"></ha-icon>
            <span>${t.charging_title}</span>
            <ha-icon class="panel-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
          </summary>
          <div class="panel-content">
            ${!hasChargingEntities
              ? html`<div class="detail">${t.charging_empty}</div>`
              : nothing}
            ${this._config.battery_soc || this._config.battery_capacity || this._config.battery_range
              ? html`<div class="charge-row clickable"
                  @click=${(e: Event) => this._moreInfo(e, this._config.battery_soc ?? this._config.battery_capacity ?? this._config.battery_range)}>
                  <ha-icon class="charge-icon battery-icon" icon="mdi:battery" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${t.battery}</span>
                    ${batteryDetail
                      ? html`<span class="detail">${batteryDetail}</span>`
                      : nothing}
                  </div>
                  <strong class="charge-value">
                    ${percentOf(this._config.battery_soc)}
                    ${batteryRange ? html` <span class="charge-secondary">~ ${batteryRange}</span>` : nothing}
                  </strong>
                </div>`
              : nothing}
            ${this._config.charging_eta
              ? html`<div class="charge-row clickable ${isCharging ? 'is-charging' : ''}"
                  @click=${(e: Event) => this._moreInfo(e, this._config.charging_eta)}>
                  <ha-icon class="charge-icon" icon="mdi:timer-sand" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${t.charging} ~</span>
                    ${readyNow
                      ? html`<span class="detail">${t.ready_now}</span>`
                      : readyAt
                        ? html`<span class="detail">${fill(t.ready_at, { time: readyAt })}</span>`
                        : nothing}
                  </div>
                  <strong class="charge-value">${chargingValue}</strong>
                </div>`
              : nothing}
            ${this._config.charging_status || this._config.charging_power
              ? html`<div class="charge-row clickable"
                  @click=${(e: Event) => this._moreInfo(e, this._config.charging_power ?? this._config.charging_status)}>
                  <ha-icon class="charge-icon status-icon" icon="mdi:ev-station" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${t.status_label}</span>
                    ${this._config.charging_status
                      ? html`<span class="detail">${valueOf(this._config.charging_status)}${chargingLimitText ? ` / ${chargingLimitText}` : ''}</span>`
                      : nothing}
                  </div>
                  ${this._config.charging_power
                    ? html`<strong class="charge-value power-value">${valueOf(this._config.charging_power)}</strong>`
                    : nothing}
                </div>`
              : nothing}
            ${this._config.charger_switch
              ? html`<div class="charge-row clickable"
                  @click=${(e: Event) => this._moreInfo(e, this._config.charger_switch)}>
                  <ha-icon class="charge-icon" icon="mdi:power-plug" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${t.charger_charging}</span>
                  <input class="charge-toggle" type="checkbox" role="switch"
                    aria-label=${t.charger_charging}
                    .checked=${live(chargingSwitch?.state === 'on')}
                    ?disabled=${this._busy || chargingSwitchUnavailable}
                    @change=${(e: Event) => this._setCharging(
                      this._config.charger_switch!,
                      (e.target as HTMLInputElement).checked,
                    )} />
                </div>`
              : nothing}
            ${this._config.current_limit
              ? html`<div class="charge-row clickable"
                  @click=${(e: Event) => this._moreInfo(e, this._config.current_limit)}>
                  <ha-icon class="charge-icon" icon="mdi:current-ac" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${t.current_limit}</span>
                  ${currentLimitEntity && hasCurrentLimitRange
                    ? html`<input class="current-limit" type="range"
                        aria-label=${t.current_limit}
                        min=${currentLimitMin} max=${currentLimitMax}
                        step=${Number.isFinite(currentLimitStep) && currentLimitStep > 0 ? currentLimitStep : 1}
                        .value=${live(Number.isFinite(currentLimitValue) ? String(currentLimitValue) : '')}
                        ?disabled=${this._busy || !Number.isFinite(currentLimitValue)}
                        @change=${(e: Event) => this._setCurrentLimit(
                          this._config.current_limit!,
                          Number((e.target as HTMLInputElement).value),
                        )} />`
                    : nothing}
                  <strong class="charge-value">${valueOf(this._config.current_limit)}</strong>
                </div>`
              : nothing}
            ${this._config.grid_power
              ? html`<div class="charge-row clickable"
                  @click=${(e: Event) => this._moreInfo(e, this._config.grid_power)}>
                  <ha-icon class="charge-icon" icon="mdi:transmission-tower" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${t.grid_power}</span>
                  <strong class="charge-value ${gridPowerClass}">${valueOf(this._config.grid_power)}</strong>
                </div>`
              : nothing}
          </div>
        </details>

        <details class="panel climate-panel" open>
          <summary class="panel-heading">
            <ha-icon class="panel-icon" icon="mdi:car-defrost-front" aria-hidden="true"></ha-icon>
            <span>${t.climate_title}</span>
            <ha-icon class="panel-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
          </summary>
          <div class="panel-content">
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
        <div class="status-row">
          <div class="status status-${state === 'idle' && hasEnabledSchedule ? 'armed' : state}">
            ${state === 'idle' && schedules.length
              ? hasEnabledSchedule ? t.weekly_ready : t.weekly_paused
              : t.state[state] ?? state}
          </div>
          ${state === 'running'
            ? html`<button class="icon-button stop-button" aria-label=${t.stop_climate}
                title=${t.stop_climate} ?disabled=${this._busy} @click=${this._cancel}>
                <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
              </button>`
            : nothing}
        </div>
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
                      ${schedule.front_defrost
                        ? html`<span class="schedule-badge">${t.front_defrost}</span>`
                        : nothing}
                      ${schedule.rear_heater
                        ? html`<span class="schedule-badge">${t.rear_heater}</span>`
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
                ${a.front_defrost_available || a.rear_heater_available
                  ? html`<div class="label">${t.schedule_options}</div>
                    <div class="day-list">
                      ${a.front_defrost_available
                        ? html`<button class="day ${this._weeklyFrontDefrost ? 'selected' : ''}"
                            aria-pressed=${this._weeklyFrontDefrost} ?disabled=${this._busy}
                            @click=${() => { this._weeklyFrontDefrost = !this._weeklyFrontDefrost; this._error = ''; }}>${t.front_defrost}</button>`
                        : nothing}
                      ${a.rear_heater_available
                        ? html`<button class="day ${this._weeklyRearHeater ? 'selected' : ''}"
                            aria-pressed=${this._weeklyRearHeater} ?disabled=${this._busy}
                            @click=${() => { this._weeklyRearHeater = !this._weeklyRearHeater; this._error = ''; }}>${t.rear_heater}</button>`
                        : nothing}
                    </div>
                    ${this._weeklyFrontDefrost ? html`<div class="detail">${t.front_defrost_hint}</div>` : nothing}`
                  : nothing}
                <div class="buttons">
                  <button class="primary" ?disabled=${this._busy} @click=${this._saveWeekly}>${t.save_schedule}</button>
                  <button ?disabled=${this._busy} @click=${() => { this._weeklyEditing = null; this._error = ''; }}>${t.cancel}</button>
                </div>
              </div>`
            : nothing}
          </div>
        </details>

        ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}

      </div>
    </ha-card>`;
  }

  private _message(text: string): TemplateResult {
    return html`<ha-card><div class="content">${text}</div></ha-card>`;
  }

  private _moreInfo(event: Event, entityId?: string): void {
    // The switch and the slider keep their own behaviour.
    if (!entityId || (event.target as HTMLElement).closest('input')) return;
    this.dispatchEvent(
      new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }),
    );
  }

  private async _refreshCarData(): Promise<void> {
    await this._callEntity('button', 'press', this._config.refresh_button ?? '');
  }

  private async _cancel(): Promise<void> {
    await this._call('cancel', {});
  }

  private async _setCharging(entityId: string, enabled: boolean): Promise<void> {
    await this._callEntity('switch', enabled ? 'turn_on' : 'turn_off', entityId);
  }

  private async _setCurrentLimit(entityId: string, value: number): Promise<void> {
    await this._callEntity('number', 'set_value', entityId, { value });
  }

  private _editWeekly(schedule?: WeeklySchedule): void {
    this._weeklyEditing = schedule?.id ?? '';
    this._weeklyTime = schedule?.time ?? '';
    this._weeklyTemperature = String(schedule?.temperature ?? 21);
    this._weeklyDays = [...(schedule?.days ?? [])];
    this._weeklyFrontDefrost = schedule?.front_defrost ?? false;
    this._weeklyRearHeater = schedule?.rear_heater ?? false;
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
        front_defrost: Boolean(a.front_defrost_available) && this._weeklyFrontDefrost,
        rear_heater: Boolean(a.rear_heater_available) && this._weeklyRearHeater,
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
    return this._callEntity(DOMAIN, service, this._config.entity ?? '', data);
  }

  private async _callEntity(
    domain: string,
    service: string,
    entityId: string,
    data: Record<string, unknown> = {},
  ): Promise<boolean> {
    if (!this.hass || !entityId) return false;
    this._busy = true;
    this._error = '';
    try {
      await this.hass.callService(domain, service, data, { entity_id: entityId });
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
      gap: 10px;
    }
    .panel {
      overflow: hidden;
      border-bottom: 1px solid var(--divider-color);
    }
    .panel-heading {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 0;
      color: var(--primary-text-color);
      font-weight: 600;
      cursor: pointer;
      list-style: none;
    }
    .panel-heading::-webkit-details-marker {
      display: none;
    }
    .panel-icon {
      color: var(--primary-color);
      --mdc-icon-size: 22px;
    }
    .panel-chevron {
      width: 20px;
      height: 20px;
      margin-inline-start: auto;
      color: var(--secondary-text-color);
      --mdc-icon-size: 20px;
      transition: transform 0.18s ease;
    }
    .panel[open] .panel-chevron {
      transform: rotate(180deg);
    }
    .panel-content {
      display: flex;
      flex-direction: column;
      gap: 0;
      padding: 0 0 12px;
    }
    .charge-row {
      display: flex;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      padding: 4px 0;
    }
    .charge-row.clickable {
      cursor: pointer;
    }
    .charge-icon {
      flex: 0 0 26px;
      color: var(--primary-color);
      --mdc-icon-size: 26px;
    }
    .battery-icon,
    .status-icon,
    .is-charging .charge-icon,
    .is-charging .charge-value,
    .is-charging .charge-label > span:first-child {
      color: var(--success-color, #43a047);
    }
    .charge-label {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .charge-value {
      flex: 0 0 auto;
      color: var(--primary-text-color);
      font-size: 1.05em;
      font-weight: 400;
      text-align: end;
      overflow-wrap: anywhere;
    }
    .charge-secondary {
      font-weight: 400;
    }
    .power-value {
      color: var(--success-color, #43a047);
    }
    .grid-import {
      color: var(--error-color, #db4437);
    }
    .grid-export {
      color: var(--success-color, #43a047);
    }
    .charge-toggle {
      appearance: none;
      box-sizing: border-box;
      position: relative;
      flex: 0 0 46px;
      width: 46px;
      height: 26px;
      padding: 0;
      margin: 0;
      border: 2px solid var(--secondary-text-color, #757575);
      border-radius: 13px;
      background: transparent;
      cursor: pointer;
    }
    .charge-toggle::after {
      content: '';
      position: absolute;
      top: 4px;
      inset-inline-start: 4px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--secondary-text-color, #757575);
      transition: inset-inline-start 0.15s ease;
    }
    .charge-toggle:checked {
      border-color: var(--primary-color);
    }
    .charge-toggle:checked::after {
      inset-inline-start: calc(100% - 18px);
      background: var(--primary-color);
    }
    .charge-toggle:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .charge-toggle:focus-visible,
    .current-limit:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 3px;
    }
    .current-limit {
      flex: 1 1 100px;
      min-width: 80px;
      accent-color: var(--primary-color);
    }
    @media (prefers-reduced-motion: reduce) {
      .panel-chevron,
      .charge-toggle::after {
        transition: none;
      }
    }
    .status {
      font-size: 1.2em;
      font-weight: 500;
    }
    .status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .stop-button {
      flex: none;
      color: var(--error-color, #db4437);
      border-color: var(--error-color, #db4437);
    }
    .stop-button:focus-visible {
      outline: 2px solid var(--error-color, #db4437);
      outline-offset: 3px;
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
    .refresh-row {
      display: flex;
      justify-content: flex-end;
    }
    .refresh-button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--primary-color);
    }
    .refresh-button ha-icon {
      --mdc-icon-size: 20px;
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
    input[type='range'] {
      padding: 0;
      border: 0;
      background: transparent;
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
  `;
}

// --- visual editor -----------------------------------------------------------

class Mg4UrbanClimaCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };

  private _hass?: Hass;
  get hass(): Hass | undefined {
    return this._hass;
  }
  set hass(value: Hass | undefined) {
    const old = this._hass;
    this._hass = value;
    if (value && !old) {
      const inferred = inferCardConfig(value, this._config.entity);
      const explicit = Object.fromEntries(
        Object.entries(this._config).filter(([, selected]) => selected !== undefined && selected !== ''),
      ) as CardConfig;
      this._config = { ...inferred, ...explicit };
    }
    this.requestUpdate('hass', old);
  }
  private _config: CardConfig = {};

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  protected render(): TemplateResult {
    const t = strings(this.hass?.locale?.language ?? this.hass?.language);
    const labels: Record<string, string> = {
      entity: t.editor_entity,
      title: t.editor_title,
      battery_soc: t.editor_battery_soc,
      battery_capacity: t.editor_battery_capacity,
      battery_range: t.editor_battery_range,
      charging_eta: t.editor_charging_eta,
      charging_target: t.editor_charging_target,
      charging_status: t.editor_charging_status,
      charging_limit: t.editor_charging_limit,
      charging_power: t.editor_charging_power,
      charger_switch: t.editor_charger_switch,
      current_limit: t.editor_current_limit,
      grid_power: t.editor_grid_power,
      refresh_button: t.editor_refresh_button,
    };
    const schema = [
      {
        name: 'entity',
        required: true,
        selector: { entity: { filter: { integration: DOMAIN, domain: 'sensor' } } },
      },
      { name: 'title', selector: { text: {} } },
      { name: 'battery_soc', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'battery_capacity', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'battery_range', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charging_eta', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charging_target', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charging_status', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charging_limit', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charging_power', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'charger_switch', selector: { entity: { filter: { domain: 'switch' } } } },
      { name: 'current_limit', selector: { entity: { filter: { domain: 'number' } } } },
      { name: 'grid_power', selector: { entity: { filter: { domain: 'sensor' } } } },
      { name: 'refresh_button', selector: { entity: { filter: { domain: 'button' } } } },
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
