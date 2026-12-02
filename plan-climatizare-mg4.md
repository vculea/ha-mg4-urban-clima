# Plan: climatizare programată MG4 în Home Assistant

## Scop

Un proiect separat, într-un repository propriu, instalabil în Home Assistant din acel repository. Integrarea va programa climatizarea unui MG4 EV Urban prin entitățile și acțiunile integrării MG SAIC deja instalate. Nu modifică proiectul EV Charging Dynamic Power.

## Cerințe confirmate

- Utilizatorul setează data, ora de pornire și temperatura dorită, apoi armează o singură programare. Temperatura se setează dintr-un helper; programarea este refăcută manual pentru următoarea folosire.
- Data și ora sunt momentul **pornirii**, nu ora la care temperatura trebuie să fie deja atinsă.
- Automatizarea încearcă să încălzească iarna sau să răcească vara. Climatizarea la distanță se oprește singură după aproximativ 10 minute; dacă temperatura nu a fost atinsă, integrarea încearcă să o repornească, în limitele impuse de mașină.
- Temperatura este considerată atinsă fără toleranță: la încălzire când temperatura interioară este cel puțin ținta, la răcire când este cel mult ținta. Dacă este deja la țintă, climatizarea nu pornește.
- Când ținta este atinsă, sesiunea se încheie. Durata maximă a unei sesiuni este 60 de minute; acesta este un plafon, nu o garanție că mașina acceptă comenzi atât timp.
- Dacă mașina nu este conectată la încărcător, bateria trebuie să fie cel puțin 20%. Acest prag nu este obligatoriu când mașina este conectată.
- Dacă mașina este descuiată sau o ușă se deschide, integrarea cedează controlul: încheie sesiunea fără alte comenzi către climatizare.
- Dacă Home Assistant este oprit la ora programată, pornirea este ratată, nu executată ulterior; utilizatorul este notificat.
- Solicită actualizarea datelor mașinii înainte de decizii, folosind butonul MG SAIC de actualizare. Dacă actualizarea nu furnizează date fiabile, reîncearcă limitat, apoi oprește încercările și notifică.

## Entități identificate pe instanța actuală

Acestea sunt exemple pentru configurarea primei mașini, nu ID-uri care trebuie codate fix în integrare:

| Rol | Entitate |
|---|---|
| Actualizare | `button.living_room_mg_mg4_ev_urban_update_vehicle_data` |
| Climatizare | `climate.living_room_mg_mg4_ev_urban_climate` |
| Temperatură interioară | `sensor.living_room_mg_mg4_ev_urban_interior_temperature` |
| Temperatură setată pentru climatizare | `number.living_room_mg_mg4_ev_urban_climate_target_temperature` |
| Pornire / oprire climatizare | `switch.living_room_mg_mg4_ev_urban_air_conditioning` |
| Modul raportat | `sensor.living_room_mg_mg4_ev_urban_climate_mode` |
| Prospețime stare mașină | `sensor.living_room_mg_mg4_ev_urban_data_freshness` |
| Actualizare în curs | `binary_sensor.living_room_mg_mg4_ev_urban_data_refresh` |
| Baterie | `sensor.living_room_mg_mg4_ev_urban_state_of_charge` |
| Conectare încărcător | `binary_sensor.living_room_mg_mg4_ev_urban_charging_gun_state` |
| Încuietoare | `lock.living_room_mg_mg4_ev_urban_lock` |
| Uși | `binary_sensor.living_room_mg_mg4_ev_urban_door_front_left`, `door_front_right`, `door_rear_left`, `door_rear_right`, cu același prefix |
| Erori comenzi | `event.living_room_mg_mg4_ev_urban_command_errors` |

În Home Assistant, entitatea de climatizare indică intervalul 17–33 °C, în pași de 1 °C. Verifică limitele și capabilitățile la configurare, nu presupune că sunt identice pentru toate mașinile.

## Limitări constatate

1. **Comenzi MG limitate.** Documentația MG SAIC spune că SAIC limitează comenzile la trei între pornirile mașinii cu cheia. Atât pornirea, cât și oprirea pot consuma o comandă, iar comenzile trimise anterior din aplicația MG sau Home Assistant pot consuma bugetul. Nu există garanția că sunt disponibile trei sau că se pot obține 60 de minute. O limită de maximum două porniri, pentru a încerca să rămână o comandă de oprire, a fost propusă, dar **nu a fost confirmată**.
2. **Prospețimea temperaturii.** Senzorul `data_freshness` distinge `live`, `cached` și `failed` pentru starea mașinii. În sursa MG SAIC 1.6.0, senzorul de temperatură poate păstra ultima valoare validă chiar după o citire nouă, fără atribut propriu care să indice asta. Atributul `current_temperature` al climatizării citește valoarea brută din stare, dar nu are marcaj individual de prospețime și nu aplică aceeași filtrare a valorilor anormale. Este necesară o decizie explicită despre folosirea lui după un refresh `live`; nu s-a primit încă acceptul pentru această limitare.
3. **Întârziere la preluarea controlului.** Descuierea, ușile și temperatura sunt cunoscute doar la ultima actualizare primită. Integrarea nu poate garanta detectarea instantanee sau că o schimbare scurtă între actualizări a fost observată.
4. **Erorile de comandă.** MG SAIC poate raporta refuzul prin entitatea de eveniment și notificare, fără ca acțiunea Home Assistant să ridice o eroare care oprește automatizarea. Verifică evenimentul și confirmarea stării înainte de a presupune că o comandă a reușit.
5. **Control manual.** Nu presupune că o climatizare deja pornită aparține aplicației. Nu opri climatizarea pornită de utilizator și nu trimite comenzi după preluarea controlului. Dacă proprietatea sau starea mașinii nu se poate determina în siguranță, încheie încercările și notifică; ciclul propriu al mașinii ar trebui să se oprească după aproximativ 10 minute, dar asta nu este o garanție oferită de integrație.

## Plan de implementare pentru proiectul nou

1. Creează un repository separat pentru o integrare custom Home Assistant, cu manifest, metadate de instalare din repository, documentație și teste. Nu crea și nu modifica acest proiect în repository-ul EV Charging Dynamic Power.
2. Configurează prin interfața Home Assistant entitățile mașinii și identifică automat entități asociate doar când identificarea este sigură; permite corectarea lor. Nu presupune ID-urile de mai sus sau o singură mașină.
3. Oferă data și ora, temperatura și armarea programării, plus o stare vizibilă a sesiunii și a ultimului rezultat. Clarifică înainte de implementare dacă acestea vor fi entități proprii ale integrării sau helper-e Home Assistant și cum sunt afișate în dashboard.
4. Implementează o sesiune cu termen absolut și verificări înainte de fiecare comandă: actualizare MG, date valide și suficient de recente, mașină încuiată, uși închise, conectare/baterie și control local. Folosește modul care trimite temperatura aleasă; documentația MG SAIC indică setarea temperaturii înaintea pornirii climatizării.
5. Reînnoiește doar după un ciclu încheiat și numai în limita de comenzi convenită. La atingerea țintei sau a limitei de timp, încearcă oprirea numai când se poate confirma că integrarea deține controlul și mașina este încă închisă. La descuiere, ușă deschisă, control local, date nefiabile sau eroare, nu reporni; explică motivul și orice incertitudine.
6. La restart Home Assistant, nu porni o programare ratată și nu relua automat comenzile unei sesiuni întrerupte. Asigură anularea și dezarmarea fără reporniri ulterioare.
7. Testează cu entități și comenzi simulate: încălzire și răcire, țintă deja atinsă, actualizări întârziate / cache / eșuate, valori invalide, refuz și limită de comenzi, baterie și conectare, uși / descuiere, control manual, anulare și restart. Verifică inclusiv ce comenzi au fost trimise și în ce ordine.
8. Testează efectiv pe mașină numai după acord separat explicit, cu monitorizare și cu avertisment că datele și comenzile pot întârzia sau eșua.

## Decizii deschise

- Cum se confirmă sau se acceptă prospețimea temperaturii pentru fiecare decizie; dacă nu există o metodă suficient de sigură, cere îndrumare înainte de implementarea comenzilor.
- Bugetul maxim de porniri și comportamentul când bugetul SAIC era deja consumat înainte de sesiune.
- Cum sunt reprezentate în interfață programarea, armarea, anularea și starea; dacă este nevoie ulterior de calendar cu mai multe evenimente.
- Metoda exactă de instalare din repository și versiunile Home Assistant suportate.

## Referințe

- [MG SAIC 1.6.0: climatizare și limita de comenzi](https://github.com/townsmcp/mg-saic-ha/blob/1.6.0/docs/controls.md)
- [MG SAIC 1.6.0: prospețimea datelor](https://github.com/townsmcp/mg-saic-ha/blob/1.6.0/docs/power-management.md)
- [MG SAIC 1.6.0: sursa senzorului de temperatură](https://github.com/townsmcp/mg-saic-ha/blob/1.6.0/custom_components/mg_saic/sensor.py)
- [MG SAIC 1.6.0: sursa entității climate](https://github.com/townsmcp/mg-saic-ha/blob/1.6.0/custom_components/mg_saic/climate.py)
