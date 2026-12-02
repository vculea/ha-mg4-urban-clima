# Cerințe

Ce a cerut proprietarul pentru MG4 Urban Clima. Detaliile și limitările sunt în [plan-climatizare-mg4.md](../plan-climatizare-mg4.md).

## Cerința inițială

- Un proiect separat, instalabil în Home Assistant din repository (HACS).
- Utilizatorul setează data, ora de pornire și temperatura dorită, apoi armează **o singură** programare; o refă manual pentru următoarea folosire.
- Data și ora sunt momentul **pornirii**, nu ora la care temperatura trebuie atinsă.
- Climatizarea se oprește singură după ~10 minute; dacă ținta nu e atinsă, se repornește, în limita comenzilor acceptate de mașină.
- Ținta e atinsă fără toleranță (încălzire: ≥ țintă; răcire: ≤ țintă). Dacă mașina e deja la țintă, nu pornește. La atingere, sesiunea se încheie. Durata maximă a sesiunii: 60 de minute (plafon, nu garanție).
- Dacă mașina nu e conectată la încărcător, bateria trebuie să fie ≥ 20%.
- Dacă mașina e descuiată sau o ușă se deschide, integrarea cedează controlul și nu mai trimite comenzi.
- Dacă Home Assistant e oprit la ora programată, pornirea e ratată, nu executată ulterior; utilizatorul e notificat.
- Datele mașinii se actualizează înainte de decizii (butonul MG SAIC); dacă nu sunt fiabile, reîncercare limitată, apoi oprire și notificare.

## Decizii confirmate

- Domeniu `mg4_urban_clima`; Home Assistant minim 2026.11.0; instalare prin HACS.
- Interfață: entități proprii (dată/oră, temperatură, armat, stare sesiune, ultim rezultat) și un card Lovelace dedicat.
- Maximum 2 porniri per sesiune (configurabil).
- Dacă bugetul de comenzi SAIC era deja consumat: se încearcă oricum; la primul refuz se oprește și se notifică.
- Temperatura interioară se acceptă doar dacă `data_freshness` este `live` și senzorul a fost scris după actualizare; altfel datele sunt considerate nefiabile.
- Cardul afișează atât temperatura interioară folosită de sesiune, cât și temperatura exterioară raportată de mașină.
- Cardul afișează temperaturile interioară și exterioară pe același rând, deasupra stării programării.
- Cardul folosește pictograme distincte pentru temperatura din interiorul mașinii și cea din exterior.
- Cardul afișează temperatura țintă lângă data și ora programării.
- Cardul permite adăugarea cu „+”, editarea și ștergerea mai multor programări săptămânale, fiecare cu zile, oră și temperatură proprii; programarea unică existentă rămâne disponibilă.
- Acțiunile de adăugare, editare și ștergere a programărilor sunt butoane compacte cu pictograme.
- Fiecare programare săptămânală poate fi dezactivată și reactivată individual, fără a fi ștearsă; când este dezactivată, pornirile ei viitoare nu se execută.
- Dacă o programare începe în timpul unei sesiuni, noua temperatură se aplică după ciclul curent, dacă limitele și verificările de siguranță permit.
- Notificările sunt notificări persistente Home Assistant.
- Testarea pe mașină doar cu acord separat explicit.
