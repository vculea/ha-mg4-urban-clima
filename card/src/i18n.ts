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
  no_entity: string;
  not_found: string;
  editor_entity: string;
  editor_title: string;
}

const en: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Schedule a one-off climate run for the MG4.',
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
  no_entity: 'Pick the Session sensor of this integration.',
  not_found: 'Entity not found: {entity}',
  editor_entity: 'Session sensor',
  editor_title: 'Title',
};

const ro: Strings = {
  card_name: 'MG4 Urban Clima',
  card_description: 'Programează o singură pornire a climatizării MG4.',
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
  no_entity: 'Alege senzorul Sesiune al acestei integrări.',
  not_found: 'Entitate negăsită: {entity}',
  editor_entity: 'Senzor sesiune',
  editor_title: 'Titlu',
};

const LANGUAGES: Record<string, Strings> = { en, ro };

export function strings(language: string | undefined): Strings {
  return LANGUAGES[(language || 'en').split('-')[0]] ?? en;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}
