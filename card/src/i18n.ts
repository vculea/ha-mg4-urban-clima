interface Strings {
  card_name: string;
  card_description: string;
  start: string;
  temperature: string;
  arm: string;
  rearm: string;
  cancel: string;
  state: Record<string, string>;
  result: Record<string, string>;
  last_result: string;
  scheduled_for: string;
  interior: string;
  exterior: string;
  starts: string;
  until: string;
  problem_missing: string;
  problem_past: string;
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
  oneoff_title: string;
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
  start: 'Start at',
  temperature: 'Temperature',
  arm: 'Save',
  rearm: 'Edit',
  cancel: 'Cancel',
  state: {
    idle: 'Not armed',
    armed: 'Active',
    refreshing: 'Refreshing car data',
    running: 'Climate running',
  },
  result: {
    target_reached: 'Target reached',
    already_at_target: 'Already at target',
    time_limit: 'Time limit reached',
    max_starts: 'Start limit reached',
    cancelled: 'Cancelled',
    missed: 'Missed',
    interrupted: 'Interrupted',
    manual_control: 'Climate controlled elsewhere',
    unlocked: 'Car unlocked',
    door_open: 'Door open',
    low_battery: 'Battery too low',
    unreliable_data: 'Unreliable data',
    command_refused: 'Command refused',
    command_unconfirmed: 'Command not confirmed',
    error: 'Error',
  },
  last_result: 'Last result',
  scheduled_for: 'Starts at',
  interior: 'Inside',
  exterior: 'Outside',
  starts: 'Starts used',
  until: 'Ends by',
  problem_missing: 'Pick a start date and time.',
  problem_past: 'The start must be in the future.',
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
  oneoff_title: 'One-off schedule',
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
  start: 'Pornire la',
  temperature: 'Temperatură',
  arm: 'Salvează',
  rearm: 'Editează',
  cancel: 'Anulează',
  state: {
    idle: 'Nearmat',
    armed: 'Activă',
    refreshing: 'Se actualizează datele mașinii',
    running: 'Climatizare pornită',
  },
  result: {
    target_reached: 'Țintă atinsă',
    already_at_target: 'Deja la țintă',
    time_limit: 'Limită de timp atinsă',
    max_starts: 'Limită de porniri atinsă',
    cancelled: 'Anulat',
    missed: 'Ratat',
    interrupted: 'Întrerupt',
    manual_control: 'Climatizare controlată din altă parte',
    unlocked: 'Mașină descuiată',
    door_open: 'Ușă deschisă',
    low_battery: 'Baterie prea scăzută',
    unreliable_data: 'Date nefiabile',
    command_refused: 'Comandă refuzată',
    command_unconfirmed: 'Comandă neconfirmată',
    error: 'Eroare',
  },
  last_result: 'Ultimul rezultat',
  scheduled_for: 'Pornește la',
  interior: 'În interior',
  exterior: 'În exterior',
  starts: 'Porniri folosite',
  until: 'Se încheie până la',
  problem_missing: 'Alege data și ora de pornire.',
  problem_past: 'Pornirea trebuie să fie în viitor.',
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
  oneoff_title: 'Programare unică',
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
