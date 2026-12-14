# Cerințe

Ce a cerut proprietarul pentru MG4 Urban Clima. Detaliile și limitările sunt în [plan-climatizare-mg4.md](../plan-climatizare-mg4.md).

## Cerința inițială

- Un proiect separat, instalabil în Home Assistant din repository (Marketplace).
- Utilizatorul setează zilele, ora de pornire și temperatura dorită pentru programări săptămânale.
- Ora este momentul **pornirii**, nu ora la care temperatura trebuie atinsă.
- Climatizarea se oprește singură după ~10 minute; dacă ținta nu e atinsă, se repornește, în limita comenzilor acceptate de mașină.
- Ținta e atinsă fără toleranță (încălzire: ≥ țintă; răcire: ≤ țintă). Dacă mașina e deja la țintă, nu pornește. La atingere, sesiunea se încheie. Durata maximă a sesiunii: 60 de minute (plafon, nu garanție).
- Dacă mașina nu e conectată la încărcător, bateria trebuie să fie ≥ 20%.
- Dacă mașina e descuiată sau o ușă se deschide, integrarea cedează controlul și nu mai trimite comenzi.
- Dacă Home Assistant e oprit la ora programată, pornirea e ratată, nu executată ulterior; utilizatorul e notificat.
- Datele mașinii se actualizează înainte de decizii (butonul MG SAIC); dacă nu sunt fiabile, reîncercare limitată, apoi oprire și notificare.

## Decizii confirmate

- Domeniu `mg4_urban_clima`; Home Assistant minim 2026.11.0; instalare prin Marketplace.
- Interfață: senzor pentru starea sesiunii și un card Lovelace dedicat.
- Maximum 2 porniri per sesiune (configurabil).
- Dacă bugetul de comenzi SAIC era deja consumat: se încearcă oricum; la primul refuz se oprește și se notifică.
- Temperatura interioară se acceptă doar dacă `data_freshness` este `live` și senzorul a fost scris după actualizare; altfel datele sunt considerate nefiabile.
- Cardul afișează atât temperatura interioară folosită de sesiune, cât și temperatura exterioară raportată de mașină.
- Cardul afișează temperaturile interioară și exterioară pe același rând, deasupra stării programării.
- Cardul folosește pictograme distincte pentru temperatura din interiorul mașinii și cea din exterior.
- Cardul grupează valorile încărcării într-o secțiune colapsabilă „Încărcare”, iar programările și informațiile climatizării într-o secțiune colapsabilă „Climatizare”; entitățile încărcătorului se aleg din setările cardului.
- Cardul permite adăugarea cu „+”, editarea și ștergerea mai multor programări săptămânale, fiecare cu zile, oră și temperatură proprii.
- Cardul nu afișează mesajul despre fusul orar; programările folosesc în continuare fusul orar al Home Assistant.
- La adăugarea cardului, entitățile de baterie și încărcare sunt completate automat când pot fi identificate; utilizatorul le poate verifica sau modifica din configurator.
- Bateria afișează procentul, energia calculată din procent și capacitate (53.0 kWh dacă nu există senzor de capacitate) și autonomia; încărcarea afișează timpul rămas și ținta, iar „Gata acum” când timpul rămas este 0.
- Entitățile sugerate sunt completate și la deschiderea configuratorului unui card deja existent, fără a suprascrie alegerile utilizatorului.
- În timpul climatizării, cardul afișează lângă stare un buton roșu de oprire; la apăsare, trimite oprirea către mașină numai după verificarea datelor proaspete și a condițiilor de siguranță. Programările săptămânale rămân neschimbate.
- Programarea unică, butonul ei de salvare și afișarea ultimului rezultat sunt eliminate.
- Acțiunile de adăugare, editare și ștergere a programărilor sunt butoane compacte cu pictograme.
- Fiecare programare săptămânală poate fi dezactivată și reactivată individual, fără a fi ștearsă; când este dezactivată, pornirile ei viitoare nu se execută.
- Dacă o programare începe în timpul unei sesiuni, noua temperatură se aplică după ciclul curent, dacă limitele și verificările de siguranță permit.
- Fiecare programare poate cere, opțional și independent, dezaburirea față și încălzirea lunetei (care încălzește și oglinzile); ambele pornesc la începutul sesiunii, când rulează programarea.
- Dezaburirea față ține locul aerului condiționat în acea sesiune și rulează la temperatura fixă a mașinii; temperatura programării stabilește doar când se oprește. Dacă mașina este deja mai caldă decât temperatura programării, nu se pornește nimic.
- Încălzirea lunetei și a oglinzilor consumă o comandă SAIC, numărată la limita de porniri; se trimite o singură dată pe sesiune, înaintea climatizării, și nu se oprește din integrare.
- O dezaburire pornită de altcineva se consideră control local, ca aerul condiționat.
- Notificările sunt notificări persistente Home Assistant.
- Dacă MG SAIC redenumește entitățile mașinii (de exemplu la o versiune nouă), integrarea le regăsește automat după finalul numelui (de exemplu „_interior_temperature”), la pornire și la deschiderea setărilor, fără a atinge entitățile care există încă sau pe cele lăsate goale de utilizator.
- La apăsarea unui rând din secțiunea de încărcare (baterie, timp de încărcare, stare/putere, întrerupătorul încărcătorului, limita de curent, putere rețea), cardul deschide fereastra Home Assistant a entității respective, cu istoricul ei; comutatorul și cursorul își păstrează comportamentul.
- Cardul are un buton „Actualizează datele mașinii” care apasă butonul MG SAIC de actualizare a datelor vehiculului, ca datele afișate să fie reîmprospătate la cerere; butonul este găsit automat și poate fi ales din configuratorul cardului.
- Testarea pe mașină doar cu acord separat explicit.
