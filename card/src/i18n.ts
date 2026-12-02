interface Strings {
  card_name: string;
  card_description: string;
  temperature: string;
  cancel: string;
  state: Record<string, string>;
  interior: string;
  exterior: string;
  starts: string;
  until: string;
  temperature_range: string;
  problem_temperature: string;
  no_entity: string;
  not_found: string;
  editor_entity: string;
  editor_title: string;
  weekly_title: string;
  weekly_empty: string;
  add_schedule: string;
  edit_schedule: string;
  delete_schedule: string;
  days: string;
  weekdays: string[];
  schedule_time: string;
  save_schedule: string;
  problem_days: string;
  problem_time: string;
  pending_target: string;
  timezone: string;
  weekly_ready: string;
  weekly_paused: string;
  schedule_switch: string;
  enable_schedule: string;
  disable_schedule: string;
  schedule_disabled: string;
}

const en: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Schedule climate runs for the MG4.',
  temperature: 'Temperature',
  cancel: 'Cancel',
  state: {
    idle: 'Idle',
    refreshing: 'Refreshing car data',
    running: 'Climate running',
  },
  interior: 'Inside',
  exterior: 'Outside',
  starts: 'Starts used',
  until: 'Ends by',
  temperature_range: 'Allowed: {min}–{max} °C, step {step} °C.',
  problem_temperature: 'Enter a temperature from {min} to {max} °C, in steps of {step} °C.',
  no_entity: 'Pick the Session sensor of this integration.',
  not_found: 'Entity not found: {entity}',
  editor_entity: 'Session sensor',
  editor_title: 'Title',
  weekly_title: 'Weekly schedules',
  weekly_empty: 'No weekly schedules yet.',
  add_schedule: 'Add schedule',
  edit_schedule: 'Edit',
  delete_schedule: 'Delete',
  days: 'Days',
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  schedule_time: 'Time',
  save_schedule: 'Save schedule',
  problem_days: 'Select at least one day.',
  problem_time: 'Choose a time.',
  pending_target: 'Next cycle: {temperature} °C',
  timezone: 'Times use Home Assistant time zone: {timezone}',
  weekly_ready: 'Weekly schedules active',
  weekly_paused: 'Weekly schedules disabled',
  schedule_switch: 'Weekly schedule',
  enable_schedule: 'Enable schedule',
  disable_schedule: 'Disable schedule',
  schedule_disabled: 'Disabled',
};

const ro: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Programează porniri ale climatizării MG4.',
  temperature: 'Temperatură',
  cancel: 'Anulează',
  state: {
    idle: 'Inactiv',
    refreshing: 'Se actualizează datele mașinii',
    running: 'Climatizare pornită',
  },
  interior: 'În interior',
  exterior: 'În exterior',
  starts: 'Porniri folosite',
  until: 'Se încheie până la',
  temperature_range: 'Permis: {min}–{max} °C, pas {step} °C.',
  problem_temperature: 'Introdu o temperatură între {min} și {max} °C, în pași de {step} °C.',
  no_entity: 'Alege senzorul Sesiune al acestei integrări.',
  not_found: 'Entitate negăsită: {entity}',
  editor_entity: 'Senzor sesiune',
  editor_title: 'Titlu',
  weekly_title: 'Programări săptămânale',
  weekly_empty: 'Nu există programări săptămânale.',
  add_schedule: 'Adaugă programare',
  edit_schedule: 'Editează',
  delete_schedule: 'Șterge',
  days: 'Zile',
  weekdays: ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'],
  schedule_time: 'Ora',
  save_schedule: 'Salvează programarea',
  problem_days: 'Selectează cel puțin o zi.',
  problem_time: 'Alege ora.',
  pending_target: 'Ciclul următor: {temperature} °C',
  timezone: 'Orele folosesc fusul orar Home Assistant: {timezone}',
  weekly_ready: 'Programări săptămânale active',
  weekly_paused: 'Programări săptămânale dezactivate',
  schedule_switch: 'Programare săptămânală',
  enable_schedule: 'Activează programarea',
  disable_schedule: 'Dezactivează programarea',
  schedule_disabled: 'Dezactivată',
};

const LANGUAGES: Record<string, Strings> = { en, ro };

export function strings(language: string | undefined): Strings {
  return LANGUAGES[(language || 'en').split('-')[0]] ?? en;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}
