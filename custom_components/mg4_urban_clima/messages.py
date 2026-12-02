"""Texts of the persistent notifications, in the language of Home Assistant.

Notifications are created from code, so they cannot use the translation
files that entity and config-flow strings use.
"""

from __future__ import annotations

TITLE = {
    "en": "MG4 climate schedule",
    "ro": "Programare climatizare MG4",
}

MESSAGES: dict[str, dict[str, str]] = {
    "en": {
        "time_limit": "The session reached its time limit. The climate was turned off where possible; the target {target} °C was not confirmed.",
        "max_starts": "The climate ran the allowed {starts} time(s) and the target {target} °C was not reached. No further commands were sent.",
        "missed": "Home Assistant was not running at the scheduled time ({start}). The climate was not started.",
        "interrupted": "Home Assistant stopped while a climate session was running. No further commands were sent; the car ends its own run after about 10 minutes.",
        "manual_control": "The climate was already on or was started by someone else, so it was left alone. No commands were sent.",
        "unlocked": "The car is unlocked, so control was handed back. No further commands were sent.",
        "door_open": "A door is open, so control was handed back. No further commands were sent.",
        "low_battery": "The battery is {soc}% and the car is not plugged in; at least {min_battery}% is needed. The climate was not started.",
        "unreliable_data": "The car did not report reliable data after several refresh attempts. No further commands were sent.",
        "command_refused": "The car refused the climate command. No further commands were sent.",
        "command_unconfirmed": "The car did not confirm the climate command in time. No further commands were sent; check the car.",
        "error": "The session stopped because of an unexpected error. No further commands were sent; see the Home Assistant log.",
    },
    "ro": {
        "time_limit": "Sesiunea a atins limita de timp. Climatizarea a fost oprită unde a fost posibil; ținta de {target} °C nu a fost confirmată.",
        "max_starts": "Climatizarea a rulat de {starts} ori (limita) și ținta de {target} °C nu a fost atinsă. Nu au mai fost trimise comenzi.",
        "missed": "Home Assistant nu rula la ora programată ({start}). Climatizarea nu a fost pornită.",
        "interrupted": "Home Assistant s-a oprit în timpul unei sesiuni. Nu au mai fost trimise comenzi; mașina își încheie singură ciclul după aproximativ 10 minute.",
        "manual_control": "Climatizarea era deja pornită sau a fost pornită de altcineva, deci nu a fost atinsă. Nu au fost trimise comenzi.",
        "unlocked": "Mașina este descuiată, deci controlul a fost cedat. Nu au mai fost trimise comenzi.",
        "door_open": "O ușă este deschisă, deci controlul a fost cedat. Nu au mai fost trimise comenzi.",
        "low_battery": "Bateria este {soc}% și mașina nu este conectată la încărcător; sunt necesare cel puțin {min_battery}%. Climatizarea nu a fost pornită.",
        "unreliable_data": "Mașina nu a furnizat date fiabile după mai multe încercări de actualizare. Nu au mai fost trimise comenzi.",
        "command_refused": "Mașina a refuzat comanda de climatizare. Nu au mai fost trimise comenzi.",
        "command_unconfirmed": "Mașina nu a confirmat la timp comanda de climatizare. Nu au mai fost trimise comenzi; verifică mașina.",
        "error": "Sesiunea s-a oprit din cauza unei erori neașteptate. Nu au mai fost trimise comenzi; vezi jurnalul Home Assistant.",
    },
}


def title(language: str) -> str:
    return TITLE.get(language, TITLE["en"])


def message(language: str, result: str, **values: object) -> str:
    texts = MESSAGES.get(language, MESSAGES["en"])
    template = texts.get(result) or MESSAGES["en"].get(result, result)
    try:
        return template.format(**values)
    except (KeyError, IndexError):
        return template
