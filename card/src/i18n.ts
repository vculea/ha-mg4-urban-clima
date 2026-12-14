interface Strings {
  card_name: string;
  card_description: string;
  temperature: string;
  cancel: string;
  stop_climate: string;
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
  schedule_options: string;
  front_defrost: string;
  front_defrost_hint: string;
  rear_heater: string;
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
  weekly_ready: string;
  weekly_paused: string;
  schedule_switch: string;
  enable_schedule: string;
  disable_schedule: string;
  schedule_disabled: string;
  charging_title: string;
  climate_title: string;
  charging_empty: string;
  battery: string;
  charging: string;
  status_label: string;
  charging_status: string;
  charger_charging: string;
  current_limit: string;
  grid_power: string;
  range: string;
  editor_battery_soc: string;
  editor_battery_capacity: string;
  editor_battery_range: string;
  editor_charging_eta: string;
  editor_charging_target: string;
  editor_charging_limit: string;
  editor_charging_status: string;
  ready_now: string;
  ready_at: string;
  editor_charging_power: string;
  editor_charger_switch: string;
  editor_current_limit: string;
  editor_grid_power: string;
  refresh_data: string;
  editor_refresh_button: string;
}

const en: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Schedule climate runs for the MG4.',
  temperature: 'Temperature',
  cancel: 'Cancel',
  stop_climate: 'Stop climate',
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
  schedule_options: 'Also start',
  front_defrost: 'Front defrost',
  front_defrost_hint: 'Runs at the car\'s own 22 °C instead of the air conditioning, and only when the car is colder than the temperature.',
  rear_heater: 'Rear window and mirrors',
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
  weekly_ready: 'Weekly schedules active',
  weekly_paused: 'Weekly schedules disabled',
  schedule_switch: 'Weekly schedule',
  enable_schedule: 'Enable schedule',
  disable_schedule: 'Disable schedule',
  schedule_disabled: 'Disabled',
  charging_title: 'Charging',
  climate_title: 'Climate',
  charging_empty: 'Choose the charging entities in the card settings.',
  battery: 'Battery',
  charging: 'Charging',
  status_label: 'Status',
  charging_status: 'Charging status',
  charger_charging: 'EV Charger Charging',
  current_limit: 'EV Charger Current limit',
  grid_power: 'EM4 Retea Power',
  range: 'Range',
  editor_battery_soc: 'Battery percentage',
  editor_battery_capacity: 'Battery capacity',
  editor_battery_range: 'Estimated range',
  editor_charging_eta: 'Remaining charging time',
  editor_charging_target: 'Target charge level',
  editor_charging_limit: 'Charging current limit',
  editor_charging_status: 'Charging status',
  ready_now: 'Ready now',
  ready_at: 'Ready at {time}',
  editor_charging_power: 'Charging power',
  editor_charger_switch: 'EV Charger Charging switch',
  editor_current_limit: 'EV Charger Current limit',
  editor_grid_power: 'EM4 Retea Power',
  refresh_data: 'Update car data',
  editor_refresh_button: 'Update vehicle data button',
};

const ro: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Programează porniri ale climatizării MG4.',
  temperature: 'Temperatură',
  cancel: 'Anulează',
  stop_climate: 'Oprește climatizarea',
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
  schedule_options: 'Pornește și',
  front_defrost: 'Dezaburire față',
  front_defrost_hint: 'Rulează la cei 22 °C ai mașinii, în locul aerului condiționat, și doar când mașina este mai rece decât temperatura.',
  rear_heater: 'Lunetă și oglinzi',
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
  weekly_ready: 'Programări săptămânale active',
  weekly_paused: 'Programări săptămânale dezactivate',
  schedule_switch: 'Programare săptămânală',
  enable_schedule: 'Activează programarea',
  disable_schedule: 'Dezactivează programarea',
  schedule_disabled: 'Dezactivată',
  charging_title: 'Încărcare',
  climate_title: 'Climatizare',
  charging_empty: 'Alege entitățile de încărcare din setările cardului.',
  battery: 'Baterie',
  charging: 'Încărcare',
  status_label: 'Stare',
  charging_status: 'Stare încărcare',
  charger_charging: 'EV Charger Charging',
  current_limit: 'Limită curent EV Charger',
  grid_power: 'EM4 Retea Power',
  range: 'Autonomie',
  editor_battery_soc: 'Procent baterie',
  editor_battery_capacity: 'Capacitate baterie',
  editor_battery_range: 'Autonomie estimată',
  editor_charging_eta: 'Timp rămas încărcare',
  editor_charging_target: 'Nivel țintă încărcare',
  editor_charging_limit: 'Limită curent încărcare',
  editor_charging_status: 'Stare încărcare',
  ready_now: 'Gata acum',
  ready_at: 'Gata la {time}',
  editor_charging_power: 'Putere de încărcare',
  editor_charger_switch: 'Comutator EV Charger Charging',
  editor_current_limit: 'Limită curent EV Charger',
  editor_grid_power: 'EM4 Retea Power',
  refresh_data: 'Actualizează datele mașinii',
  editor_refresh_button: 'Buton actualizare date vehicul',
};

const LANGUAGES: Record<string, Strings> = { en, ro };

export function strings(language: string | undefined): Strings {
  return LANGUAGES[(language || 'en').split('-')[0]] ?? en;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}
