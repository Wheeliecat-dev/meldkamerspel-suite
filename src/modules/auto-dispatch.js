MKS.module({
    id: 'auto-dispatch',
    name: 'Automatisch alarmeren',
    short: 'Auto-alarm',
    icon: '🤖',
    category: 'auto',
    description: 'Alarmeert je eigen nieuwe inzetten (rood, nog niets onderweg) voor je, één voor één, terwijl jij iets anders doet. '
        + 'Meldt het spel bij een inzet in rood "Missende voertuigen", dan stuurt het precies die erbij. '
        + 'Per inzet leest het de eisen uit de spelgegevens, laat het spel zelf de dichtstbijzijnde voertuigen kiezen (net als een inzetvoorstel) '
        + 'en drukt op Alarmeren. Alleen als alles beschikbaar is en binnen de maximale afstand; anders slaat het de inzet over. '
        + 'Spraakaanvragen (patiënten en gevangenen) krijgen vanzelf het beste passende ziekenhuis of de beste cel. '
        + 'Gebruikt de missiefilters: inzetten die je verbergt (ook met Creditfilter) worden niet aangeraakt. '
        + 'Start vanzelf zodra het spel open is en gaat na een storing vanzelf verder. Stoppen kan met de knop in de missiefilterbalk of in het menu.',
    tagline: 'Start vanzelf',
    warning: '<b>Dit speelt het spel voor je.</b> Het verstuurt echte voertuigen naar echte inzetten en kiest ziekenhuizen en cellen, '
        + 'zonder dat jij elke keer kijkt. Automatisch spelen kan tegen de spelregels van Meldkamerspel zijn; je account is je eigen risico. '
        + 'Inzetten met eisen die het script niet kent (bijv. opleidingen of uitrusting) worden overgeslagen. '
        + 'Het draait zolang dit tabblad open is, ook na herladen; in een tweede tabblad start het niet.',
    confirmOn: 'Let op: deze module alarmeert inzetten automatisch voor je, met echte voertuigen.\n\n'
        + 'Automatisch spelen kan tegen de spelregels zijn. Het begint meteen, en elke keer dat je het spel opent '
        + '(uit te zetten met "Vanzelf starten").\n\nAanzetten?',
    at: 'ready',
    frames: 'all',
    pages: /^\/(missions\/\d+\/?|vehicles\/\d+(\/(patient|gefangener)\/-?\d+)?\/?)?$/,
    pageNote: 'Op de kaartpagina (en onzichtbaar in het alarmeer- en voertuigvenster)',
    live: true,
    settings: [
        { key: 'autoStart', group: 'Tempo', label: 'Vanzelf starten en hervatten', type: 'bool', default: true,
            help: 'Begint zodra het spel open is, en gaat na fouten vanzelf weer verder (na 10 minuten, bij herhaling tot een uur). '
                + 'Klik je zelf op Stop, dan blijft het uit tot je op Start klikt.' },
        { key: 'maxKm', group: 'Voertuigen kiezen', label: 'Maximale afstand', type: 'number', default: 25, min: 1, max: 500, step: 1, unit: 'km',
            help: 'Hemelsbreed. Is één van de gekozen voertuigen verder weg, dan wordt de inzet overgeslagen.' },
        { key: 'airKm', parent: 'maxKm', label: 'Maximale afstand helikopters', type: 'number', default: 100, min: 1, max: 500, step: 5, unit: 'km',
            help: 'Lifeliner, Politiehelikopter, SAR-heli en FBO-Heli vliegen en mogen van verder komen.' },
        { key: 'needAll', group: 'Voertuigen kiezen', label: 'Alleen als alles beschikbaar is', type: 'bool', default: true,
            help: 'Uit: stuurt ook als het spel meldt dat er voertuigen tekort zijn (stuurt dan wat er wel is).' },
        { key: 'ownJobOnly', parent: 'needAll', label: 'Niet als gewone voertuigen', type: 'text', default: 'TS-BO, TS-GO',
            help: 'Voertuigsoorten met komma\'s ertussen die alleen gaan als een inzet ze zelf vraagt, niet als gewone tankautospuit, '
                + 'slangenwagen of voor water. Bijvoorbeeld: TS-BO, TS-GO, TS-IB, TS-Spoor, DB-RI.' },
        { key: 'ignoreShort', parent: 'needAll', label: 'Tekort negeren bij', type: 'text', default: 'Incidentenbestrijder',
            help: 'Namen met komma\'s ertussen, zoals het spel ze noemt ("te weinig: 1 Incidentenbestrijder"). '
                + 'Is alleen hiervan te weinig, dan gaat de rest toch. Telt nog wel mee in de tekortlijst.' },
        { key: 'topUp', group: 'Voertuigen kiezen', label: 'Bijsturen bij rode melding', type: 'bool', default: true,
            help: 'Ook inzetten waar al voertuigen zijn, maar het spel "Missende voertuigen" meldt: stuurt alleen wat daar staat. '
                + 'Wacht tot er niets meer onderweg is, zodat er niets dubbel gaat.' },
        { key: 'patients', group: 'Patiënten', label: 'Patiënten: ambulance, MMT en OvD-G', type: 'bool', default: true,
            help: 'Leest per patiënt wat nodig is ("We benodigen: MMT-Arts, OvD-G"): een ambulance per patiënt, '
                + 'één MMT tegelijk (de volgende in een latere ronde als het nog nodig is) en hooguit één OvD-G per inzet. '
                + 'Ook bij inzetten waar al voertuigen staan.' },
        { key: 'ovdgFrom', parent: 'patients', label: 'OvD-G vanaf zoveel patiënten', type: 'number', default: 5, min: 0, max: 100, step: 1,
            help: 'Een nieuwe inzet met zoveel patiënten of meer krijgt een OvD-G mee, ook als de inzet er zelf niet om vraagt, '
                + 'als die vrij is en binnen de maximale afstand. '
                + 'Geen OvD-G vrij: de rest gaat toch. 0 = uit.' },
        { key: 'patientLane', parent: 'patients', label: 'Eigen venster voor patiëntenzorg', type: 'bool', default: true,
            help: 'Een gestarte inzet die alleen nog op patiëntenzorg wacht (ambulance, MMT, OvD-G) krijgt die uit een eigen verborgen venster, '
                + 'naast de gewone ronde. Zo wachten patiënten niet achter de grote nieuwe inzetten, en de grote inzetten niet achter de patiënten. '
                + 'Wat al onderweg is gaat er af.' },
        { key: 'bigCredits', group: 'Grote inzetten', label: 'Grote inzet vanaf', type: 'number', default: 15000, min: 0, max: 100000, step: 500, unit: 'credits',
            help: 'Inzetten gaan altijd op volgorde van credits, hoogste eerst. Wordt een grote inzet overgeslagen omdat er iets te weinig is, '
                + 'dan houdt het zijn zeldzame voertuigen vast: kleinere inzetten krijgen die even niet. Alleen voor inzetten met minstens twee keer zoveel credits. 0 = niets vasthouden.' },
        { key: 'rareMax', parent: 'bigCredits', label: 'Zeldzaam: hooguit zoveel vrij', type: 'number', default: 2, min: 0, max: 20, step: 1,
            help: 'Een voertuigsoort die de grote inzet nodig heeft en waarvan er zoveel of minder vrij zijn (of geen), wordt voor die inzet bewaard.' },
        { key: 'holdMin', parent: 'bigCredits', label: 'Bewaren voor grote inzet', type: 'number', default: 20, min: 1, max: 120, step: 1, unit: 'min',
            help: 'Daarna mogen kleinere inzetten ze weer gebruiken, zodat niets voorgoed vastloopt. De grote inzet wordt ondertussen elke minuut opnieuw bekeken.' },
        { key: 'bigPatients', parent: 'bigCredits', label: 'Grote inzet: meer dan zoveel patiënten', type: 'number', default: 30, min: 0, max: 500, step: 5,
            help: 'Daar mogen ambulances in delen: te weinig of te ver weg houdt de rest niet tegen. De patiënten vragen daarna zelf '
                + 'om de rest ("We benodigen: ambulance") en die gaan in de volgende rondes. 0 = uit.' },
        { key: 'onlyVisible', group: 'Voertuigen kiezen', label: 'Alleen zichtbare inzetten', type: 'bool', default: true,
            help: 'Je eigen inzetten die je met de missiefilters verbergt, worden overgeslagen. Teaminzetten gaan ook als ze verborgen zijn.' },
        // New keys (was mainWindows/quickWindows), so an old saved count does not hold these back.
        { key: 'mainLanes', group: 'Tempo', label: 'Grote ronde: vensters', type: 'number', default: 3, min: 1, max: 6, step: 1,
            help: 'Zoveel onzichtbare vensters werken tegelijk de lijst af, hoogste credits eerst. Eén venster doet ongeveer 160 inzetten per uur. '
                + 'Meer vensters maken de pagina zwaarder.' },
        { key: 'quickLane', group: 'Extra rondes', label: 'Snelle baan voor kleine inzetten', type: 'bool', default: true,
            help: 'Een extra onzichtbaar venster voor kleine inzetten (onder de grens hieronder, één of twee voertuigen) en rode inzetten die nog maar zoveel missen, '
                + 'elke paar seconden, los van de grote ronde door de hele lijst. Een auto die de ene kant net stuurde, kiest de andere niet.' },
        { key: 'quickMax', parent: 'quickLane', label: 'Snelle baan: tot', type: 'number', default: 1000, min: 0, max: 20000, step: 100, unit: 'credits' },
        { key: 'quickLanes', parent: 'quickLane', label: 'Snelle baan: vensters', type: 'number', default: 5, min: 1, max: 8, step: 1,
            help: 'Zoveel onzichtbare vensters werken tegelijk de kleine inzetten af.' },
        { key: 'quickUnits', parent: 'quickLane', label: 'Snelle baan: hooguit', type: 'number', default: 1, min: 1, max: 5, step: 1, unit: 'voertuig(en)' },
        { key: 'singleCar', group: 'Voertuigen kiezen', label: 'Eén voertuig per inzet', type: 'bool', default: false,
            help: 'Elke inzet krijgt precies één voertuig van de aangevinkte types (eigen lijst), het dichtstbijzijnde vrije: je eigen inzetten, '
                + 'en met "Meedoen aan teaminzetten" ook teaminzetten en -evenementen. Gaat voor "alles sturen". Klik op de naam voor de lijst.' },
        { key: 'teamMissions', group: 'Extra rondes', label: 'Meedoen aan teaminzetten', type: 'bool', default: false,
            help: 'Eén voertuig naar gedeelde teaminzetten en teamevenementen. Klik op de naam voor de voertuigtypes en uitleg.' },
        { key: 'teamFull', parent: 'teamMissions', label: 'Teaminzetten en -evenementen: alles sturen wat nodig is', type: 'bool', default: false,
            help: 'Niet één voertuig, maar alles wat de teaminzet nog mist, zoals bij je eigen inzetten: de rode melding "Missende voertuigen", '
                + 'patiënten, of de hele inzet als er nog niemand is. Wacht zolang er voertuigen onderweg zijn (patiëntenzorg gaat meteen). Maximale afstand en '
                + '"Alleen als alles beschikbaar is" gelden ook hier. Geldt ook voor teamevenementen en geplande teaminzetten.' },
        { key: 'eventFocus', parent: 'teamMissions', label: 'Focus: teamevenementen', type: 'bool', default: false,
            help: 'Alles op één teamevenement: het best betalende dat nog iets mist. Het krijgt wat het nog mist (de rode melding, of de hele inzet als er nog niemand is), '
                + 'ook brandweer, elke minuut opnieuw bekeken. Is het compleet, dan gaat de focus naar het volgende best betalende; de andere evenementen wachten tot dan. Wat een evenement nog mist, wordt bewaard: je eigen inzetten en de snelle baan '
                + 'krijgen alleen voertuigen die geen open evenement nu kan gebruiken. Gewone teaminzetten blijven zoals ingesteld.' },
        { key: 'eventComplete', parent: 'eventFocus', label: 'Teamevenementen: alleen als het compleet kan', type: 'bool', default: true,
            help: 'Er gaat pas iets naar een evenement als alles wat het nog mist er ook bij kan (binnen de afstand). Kan dat niet, dan gaat de focus naar het '
                + 'volgende evenement en wordt dit na 15 minuten opnieuw bekeken. Een Natuurbrand die 4 HOvD mist, hield anders 100+ voertuigen vast.' },
        { key: 'eventKm', parent: 'eventFocus', label: 'Teamevenementen: maximale afstand', type: 'number', default: 40, min: 5, max: 300, step: 5, unit: 'km',
            help: 'Helikopters mogen verder (hun eigen grens).' },
        { key: 'pauseSec', parent: 'maxPerHour', label: 'Pauze tussen inzetten', type: 'number', default: 4, min: 1, max: 60, step: 1, unit: 'sec' },
        { key: 'scanSec', parent: 'maxPerHour', label: 'Lijst opnieuw bekijken', type: 'number', default: 20, min: 5, max: 300, step: 5, unit: 'sec' },
        { key: 'retryMin', parent: 'maxPerHour', label: 'Overgeslagen inzet opnieuw proberen na', type: 'number', default: 5, min: 1, max: 120, step: 1, unit: 'min' },
        { key: 'maxPerHour', group: 'Tempo', label: 'Maximaal per uur', type: 'number', default: 1000, min: 1, max: 2000, step: 10 },
        { key: 'transport', group: 'Spraakaanvragen', label: 'Spraakaanvragen afhandelen', type: 'bool', default: true,
            help: 'Patiënten naar het beste passende ziekenhuis, gevangenen naar de beste cel: goedkoopst, dan dichtstbij. '
                + 'Volle, te dure of te verre bestemmingen en ziekenhuizen zonder de juiste afdeling vallen af.' },
        { key: 'destCost', parent: 'transport', label: 'Maximale kosten bestemming (team)', type: 'select', default: '20',
            options: [['0', '0 %'], ['10', '10 %'], ['20', '20 %'], ['30', '30 %'], ['40', '40 %'], ['50', '50 % (alles)']] },
        { key: 'destKm', parent: 'transport', label: 'Maximale afstand bestemming', type: 'number', default: 0, min: 0, max: 500, step: 5, unit: 'km', help: '0 = geen grens.' },
        { key: 'ownKm', parent: 'transport', label: 'Voorrang eigen ziekenhuis', type: 'number', default: 5, min: 0, max: 100, step: 1, unit: 'km',
            help: 'Bij gelijke kosten wint je eigen ziekenhuis of cel, zolang die niet meer dan zoveel km verder is.' },
        { key: 'anyDept', parent: 'transport', label: 'Ook naar ziekenhuizen zonder de juiste afdeling', type: 'bool', default: false,
            help: 'Een ziekenhuis met de juiste afdeling gaat nog steeds voor (meer credits). Is er geen, dan gaat de patiënt naar een ziekenhuis '
                + 'met "Afdeling: Nee" in plaats van te wachten of vrijgelaten te worden: minder bonus, maar wel vervoerd.' },
        { key: 'release', parent: 'transport', label: 'Vrijlaten als er geen bestemming is', type: 'bool', default: false,
            help: 'Geen passend ziekenhuis of cel: patiënt niet vervoeren of gevangenen vrijlaten, zodat het voertuig weer vrij is. '
                + 'Kost je de credits voor dat vervoer. Uit: de spraakaanvraag blijft staan en komt in de tekortlijst.' },
        { key: 'sendBack', group: 'Patiënten', label: 'Klaar op patiënten na: rest terug naar post', type: 'bool', default: true,
            help: 'Is de voortgangsbalk van een inzet leeg (0%, het werk is gedaan) en wacht die alleen nog op patiëntenzorg (ambulance, OvD-G, MMT, Lifeliner), '
                + 'dan gaan je andere voertuigen daar (ter plaatse en onderweg) terug naar de post. Niet bij inzetten met arrestanten.' },
        { key: 'planned', group: 'Extra rondes', label: 'Geplande inzetten meedoen', type: 'bool', default: true,
            help: 'Bewakingen en evenementen uit de lijst "Geplande inzetten": alleen als ze genoeg opleveren per voertuig per uur, '
                + 'kort voor de start, na de gewone inzetten, en nooit met zeldzame eenheden.' },
        { key: 'plannedMin', parent: 'planned', label: 'Gepland: minimaal per voertuig per uur', type: 'number', default: 400, min: 0, max: 5000, step: 50, unit: 'credits',
            help: 'Credits van de inzet gedeeld door voertuigen x duur. Je gemiddelde over al je voertuigen ligt rond de 200.' },
        { key: 'plannedLead', parent: 'planned', label: 'Gepland: sturen vanaf', type: 'number', default: 25, min: 5, max: 180, step: 5, unit: 'min voor de start',
            help: 'Eerder sturen houdt voertuigen langer vast; te laat en ze zijn er niet op tijd.' },
        { key: 'plannedSkip', parent: 'planned', label: 'Gepland: nooit met', type: 'text',
            default: 'drone_police, at_o, at_c, at_m, bike_police, police_horse, ovdp, polizeihubschrauber, kdow_orgl, fire_aviation, wildfire_command',
            help: 'Eisen (spelnamen) waarvoor je eenheden te zeldzaam zijn om uren vast te zitten.' },
        { key: 'reloadMin', parent: 'maxPerHour', label: 'Pagina verversen elke', type: 'number', default: 120, min: 0, max: 1440, step: 10, unit: 'min',
            help: 'Een lang open spelpagina wordt traag en zwaar. Ververst tussen twee rondes door en gaat daarna vanzelf verder. 0 = nooit '
                + '(behalve als het geheugen bijna vol is).' },
    ],

    run(ctx) {
        const W = ctx.W;
        const WORKER = 'mks-auto-worker:';
        const MSG = 'mks-auto-dispatch';
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const missionId = (location.pathname.match(/^\/missions\/(\d+)/) || [])[1];

        // Requirement key (einsaetze.json) -> AAO slot, or vt:<vehicle type id> for
        // vehicles that only exist as a type. Checked against the help pages.
        const MAP = {
            firetrucks: 'fire', battalion_chief_vehicles: 'elw', elw3: 'elw3', mobile_command_vehicles: 'elw2',
            platform_trucks: 'dlk', heavy_rescue_vehicles: 'rw', water_tankers: 'gwl2wasser', mobile_air_vehicles: 'gwa',
            gwmess: 'gwmesstechnik', hazmat_vehicles: 'gwgefahrgut', spokesman: 'spokesman', foam: 'foam', arff: 'arff',
            elw_airport: 'elw_airport', brush_truck: 'brush_truck', search_and_rescue: 'search_and_rescue', boats: 'boot',
            diver_units: 'gw_taucher', water_rescue: 'gw_wasserrettung',
            police_cars: 'fustw', police_motorcycle: 'police_motorcycle', police_helicopters: 'polizeihubschrauber',
            ovdp: 'ovd_p', hondengeleider: 'hondengeleider', lebefkw: 'lebefkw', grukw: 'grukw', gefkw: 'gefkw',
            // police_horse counts horses: the game's police_horse_count field adds up the
            // horses per truck (its riders), the police_horse field would count trucks.
            bike_police: 'bike_police', police_horse: 'police_horse_count', military_police: 'military_police',
            bomb_disposal: 'bomb_disposal', bomb_disposal_robot: 'bomb_disposal_robot', traffic_patrol: 'traffic_patrol',
            traffic_unit: 'any_traffic_unit', car_carrier: 'car_carrier', car_carrier_large: 'car_carrier_large',
            coastal_boat: 'coastal_boat',
            at_c: 'at_c', at_o: 'at_o', at_m: 'at_m',
            industrial_response_engine: 'industrial_response_engine', industrial_response_fire_engine: 'industrial_response_fire_engine',
            hazard_response_material: 'hazard_response_material', hazard_response_suits: 'hazard_response_suits',
            hazard_response_disinfection: 'hazard_response_disinfection', hazard_response_disinfection_large: 'hazard_response_disinfection_large',
            railway_fire_engine: 'railway_fire_engine', railway_fire_equipment_container: 'railway_fire_equipment_container',
            railway_electric_response: 'railway_electric_response', thatched_firefighting: 'thatched_firefighting',
            livestock_hoist: 'livestock_hoist',
            fire_extinguisher_robot: 'fire_extinguisher_robot', fire_boat: 'fire_boat', // see UNIT_TYPES
            water_needed: 'wasser_amount', foam_needed: 'foam_amount', min_pump_speed: 'water_damage_pump_value',
            ambulances: 'rtw',
            // "tankautospuiten of hulpverleningsvoertuigen" / "hulpverleningsvoertuigen of redvoertuigen"
            oneof_fire_engine_or_rescue: 'fire', oneof_fire_rescue_or_ladder: 'rw',
            mass_casualty: 'vt:101', mass_casualty_advanced: 'vt:100', traffic_inspector: 'vt:99',
            railway_elw: 'vt:145', railway_recovery: 'vt:146', wildfire_command: 'vt:87',
            // The VW-NB carries it: its checkbox has wildfire_equipment="1" (seen in a mission window).
            wildfire_equipment: 'wildfire_equipment',
            disaster_response: 'vt:90', disaster_response_equipment: 'vt:91', drone_police: 'vt:128',
            bomb_disposal_dogs: 'vt:116', bomb_disposal_patrol: 'vt:119', bomb_disposal_diver: 'vt:117', bomb_disposal_boat: 'vt:118',
            railway_material: 'vt:148',
            // Not a slot on the game's preset form (or the slot picks another vehicle,
            // like care_service = Verzorger): send the exact vehicle type.
            care_service_command: 'vt:124', coastal_guard_boat: 'vt:77', coastal_helicopter: 'vt:80', drone_fire: 'vt:129',
            wasserwerfer: 'vt:84', detention_unit: 'vt:64', fire_aviation: 'vt:85', search_and_rescue_engine: 'vt:93', search_and_rescue_equipment: 'vt:94', rescue_dog_units: 'vt:97',
            // Only named in the red box ("Verzorgingseenheid"), not a requirement key: the DB-VZ.
            care_service: 'care_service',
        };

        // Newer units: sent through the game's own preset field when the mission window
        // has one, otherwise by vehicle type (first = the one that drives by itself;
        // BMH-BRB = 159 is a container that needs a truck).
        const UNIT_TYPES = { fire_extinguisher_robot: ['157', '159'], fire_boat: ['158'] };
        function slotsToTypes(plan, hasSlot, hasType) {
            const out = { ...plan, slots: { ...plan.slots }, vt: { ...plan.vt }, vtCaptions: { ...plan.vtCaptions } };
            for (const [k, types] of Object.entries(UNIT_TYPES)) {
                if (!(out.slots[k] > 0) || hasSlot(k)) continue;
                const id = types.find(hasType) || types[0];
                out.vt[id] = (out.vt[id] || 0) + out.slots[k];
                out.vtCaptions[id] = VT_CAPTION[id];
                delete out.slots[k];
            }
            return out;
        }

        // Trained personnel -> the vehicle whose whole crew has that training, and
        // its minimum crew. "2x Verzorger" = 1 DB-VZ (2 to 4 Verzorgers on board).
        // Keyed by the name in "Missende personeel" and by the einsaetze.json key.
        // Personnel that depends on the responders on scene (DB-VZ = 120, DB-AH = 122).
        const CARE_KINDS = [{ re: /verzorger|care_service/i, vt: '120' }, { re: /hygi|clean_service/i, vt: '122' }];
        const PERSONNEL = [
            { names: ['verzorger', 'care_service'], to: 'care_service', crew: 2 },
            { names: ['hygiënemedewerker', 'clean_service'], to: 'vt:122', crew: 2 },
            { names: ['handcrew', 'wildfire'], to: 'vt:86', crew: 7 },
            { names: ['gevaarlijke stoffen eenheid', 'hazard_material_response'], to: 'vt:135', crew: 4 },
            { names: ['ontsmettings eenheid', 'hazard_suits_response'], to: 'vt:140', crew: 6 },
            { names: ['teamlid usar', 'search_and_rescue'], to: 'search_and_rescue', crew: 5 },
        ];
        const personnelFor = (name) => PERSONNEL.find((p) => p.names.includes(String(name).toLowerCase().trim()));
        const VT_CAPTION = { 64: 'ME Aanhoudingseenheid', 77: 'KW-boot', 80: 'SAR-heli', 84: 'Waterwerper', 85: 'FBO-Heli', 124: 'DB-PC-LOG', 129: 'DB-TDV', 87: 'DA-LA-NB', 90: 'TS-STH', 91: 'HVH-STH', 93: 'TS-USAR', 94: 'VW-USAR', 97: 'DB–Speurhonden', 99: 'DB-VOA',
            100: 'GGB', 101: 'NHT', 116: 'DB-Explosievenhonden', 117: 'DB-Explosievenduikers', 118: 'BA-DDG', 119: 'DB-TEV', 128: 'DB-DRONE',
            145: 'OvD-ICB', 146: 'VW-VZ-ICB', 148: 'GM-ICB', 86: 'DB-Handcrew', 122: 'DB-AH', 135: 'DB-GS', 140: 'DB-BO',
            157: 'DB-BRB', 158: 'Blusboot', 159: 'BMH-BRB' };

        // Names the game uses in "Benodigde X" and in the red "Missende voertuigen"
        // box -> requirement key. Solved from 229 help pages against /einsaetze.json.
        const LABELS = {
            // "1 Elk voertuig" (Splinter in oog): anything will do, a single ambulance is the right one.
            'elk voertuig': 'ambulances',
            'we missen: 1 waterpomp': 'firetrucks',
            'tankautospuiten': 'firetrucks', 'waterpomp': 'firetrucks', 'waterpompen': 'firetrucks', 'slangenwagens': 'water_tankers', 'redvoertuigen': 'platform_trucks',
            "ovd-b's": 'battalion_chief_vehicles', 'water': 'water_needed', 'tankautospuiten (terreinvaardig)': 'brush_truck',
            'hulpverleningsvoertuigen': 'heavy_rescue_vehicles', 'signalisatie voertuigen': 'traffic_unit', 'noodhulpeenheden': 'police_cars',
            'schuimblusvoertuig': 'foam', 'svm': 'foam_needed', "hovd's": 'mobile_command_vehicles', 'biketeams': 'bike_police',
            'adviseurs gevaarlijke stoffen': 'hazmat_vehicles', 'me flexbussen': 'grukw', 'ambulances': 'ambulances', 'dm-p': 'police_motorcycle',
            'tankautospuiten of hulpverleningsvoertuigen': 'oneof_fire_engine_or_rescue', 'voorlichters': 'spokesman', 'da-la-nb': 'wildfire_command',
            'fbo-heli': 'fire_aviation', 'fbo-helicopters': 'fire_aviation', 'fbo-helicopter': 'fire_aviation', 'fbo-helikopters': 'fire_aviation', 'fbo-helikopter': 'fire_aviation', 'commandowagen': 'elw3', 'adembeschermingsvoertuigen': 'mobile_air_vehicles',
            'waterongevallenvoertuigen / oppervlaktereddingsteams': 'diver_units', 'min. pomp capaciteit': 'min_pump_speed',
            'officiers van dienst politie': 'ovdp', 'officieren van dienst - politie': 'ovdp', 'officieren van dienst politie': 'ovdp', 'natuurbrandbestrijding uitrusting': 'wildfire_equipment', 'natuurbrandbestrijding vrachtwagen of haakarmbak': 'wildfire_equipment', 'me commandovoertuigen': 'lebefkw',
            'crashtender': 'arff', 'afo/osc': 'elw_airport', 'bootaanhanger (woa of ba-rb)': 'boats', 'verkenningseenheden': 'gwmess',
            'hondengeleider': 'hondengeleider', 'aanhoudingseenheden': 'detention_unit', 'siv-p of dm-p': 'traffic_patrol', 'db-voa': 'traffic_inspector',
            'at operators': 'at_o', 'at commandanten': 'at_c', 'at materiaalwagens': 'at_m',
            'strandvoertuigen (quad, dat-rb of khv)': 'water_rescue', 'bereden brigade (paarden)': 'police_horse', 'bereden brigade eenheden (paarden)': 'police_horse',
            // Singular with a count of 1: "1 Bereden Brigade eenheid (paard)".
            'bereden brigade (paard)': 'police_horse', 'bereden brigade eenheid (paard)': 'police_horse',
            'waterwerper': 'wasserwerfer', 'db-av': 'gefkw', 'rb-k of rb-g': 'coastal_boat', 'kleine of grote reddingsboot': 'coastal_boat', 'kleine of grote reddingsboten': 'coastal_boat', 'sar-heli(s)': 'coastal_helicopter', 'kw-boot': 'coastal_guard_boat',
            'politie helikopters': 'police_helicopters', 'politiehelikopters': 'police_helicopters', 'politiehelikopter': 'police_helicopters', 'nht': 'mass_casualty', 'ggb': 'mass_casualty_advanced', 'berger-k': 'car_carrier',
            'hulpverleningsvoertuigen of redvoertuigen': 'oneof_fire_rescue_or_ladder', 'kmar eenheid': 'military_police', 'db-tev': 'bomb_disposal_patrol',
            'db-icb of ts-spoor': 'railway_fire_engine', 'ovd-icb': 'railway_elw', 'ts-sth': 'disaster_response', 'hvh-sth': 'disaster_response_equipment',
            'berger-g': 'car_carrier_large', 'db-drone': 'drone_police', 'db-ri of ria': 'thatched_firefighting', 'sb-ba, sb-ib of as': 'industrial_response_engine',
            'db-tdv': 'drone_fire', 'gph, db-gp of rc-gaspakken': 'hazard_response_suits', 'db-bo, ts-bo of boh-dc': 'hazard_response_disinfection',
            'gsh, db-gs of rc-gevaarlijke stoffen': 'hazard_response_material', 'db-vi of via': 'livestock_hoist', 'db-pc-log': 'care_service_command',
            'dienstvoertuigen usar': 'search_and_rescue', 'db–speurhonden': 'rescue_dog_units', 'vw-usar': 'search_and_rescue_equipment',
            'ts-ib': 'industrial_response_fire_engine', 'db-go, ts-go of goh-dc': 'hazard_response_disinfection_large',
            'db-explosievenhonden': 'bomb_disposal_dogs', 'vw-vz-icb': 'railway_recovery', 'bm-vths of bu-vths': 'railway_electric_response',
            'gm-icb': 'railway_material', 'ts-usar': 'search_and_rescue_engine', 'hsh-icb of vw-hs': 'railway_fire_equipment_container',
            'eod eenheid': 'bomb_disposal', 'rc-explosievenrobot': 'bomb_disposal_robot', 'db-explosievenduikers': 'bomb_disposal_diver', 'ba-ddg': 'bomb_disposal_boat',
            'db-brb, rc-bu-brb of bmh-brb': 'fire_extinguisher_robot', 'blusrobot': 'fire_extinguisher_robot', 'blusrobots': 'fire_extinguisher_robot',
            'blusboot': 'fire_boat', 'blusboten': 'fire_boat',
            // Seen only in the red box.
            'verzorgingseenheden': 'care_service', 'officier van dienst brandweer': 'battalion_chief_vehicles',
            'hoofd officier van dienst': 'mobile_command_vehicles', 'ab': 'mobile_air_vehicles',
            'slangenwagen, watertankwagen of gelijkwaardige haakarmbak': 'water_tankers',
        };
        // Every vehicle type by its full name, for red boxes that name the type
        // itself ("Officier van Dienst - Politie", "Dienstbus Arrestantenvervoer").
        // Last resort after LABELS: those cover more vehicles per name.
        const VT_NAMES = {
            "SI-2": 0, "TS 8/9": 1, "Autoladder": 2, "DA - Officier van Dienst": 3, "Hulpverleningsvoertuig": 4,
            "Adembeschermingsvoertuig": 5, "TST 8/9": 6, "TST 6/7": 7, "TST 4/5": 8, "TS 4/5": 9, "Slangenwagen": 10,
            "Verkenningseenheid Brandweer": 11, "TST-NB 8/9": 12, "TST-NB 6/7": 14, "TST-NB 4/5": 15, "Ambulance": 16,
            "TS 6/7": 17, "Hoogwerker": 18, "DA - Hoofdofficier van Dienst": 19, "DA": 20, "DB Klein": 21, "DA Noodhulp": 22,
            "Lifeliner": 23, "DA - Adviseur Gevaarlijke stoffen": 24, "DB Noodhulp": 25, "Haakarmvoertuig": 26,
            "Adembeschermingshaakarmbak": 27, "Politiehelikopter": 28, "Watertankhaakarmbak": 29, "Zorgambulance": 30,
            "Commandovoertuig": 31, "Commandohaakarmbak": 32, "Waterongevallenvoertuig": 33, "Watertankwagen": 34,
            "Officier van Dienst - Politie": 35, "Waterongevallenaanhanger": 36, "MMT-Auto": 37,
            "Officier van Dienst - Geneeskunde": 38, "ME Commandovoertuig": 39, "ME Flexbus": 40, "Crashtender (8x8)": 41,
            "Crashtender (6x6)": 42, "Crashtender (4x4)": 43, "Airport Fire Officer / On Scene Commander": 44,
            "Dompelpomphaakarmbak": 45, "DM-Politie": 46, "DA Hondengeleider": 47, "DB Hondengeleider": 48, "PM-OR": 49,
            "Materieelvoertuig - Oppervlakteredding": 49, "TS-OR": 50, "Tankautospuit - Oppervlakteredding": 50,
            "HulpverleningsHaakarmbak": 51, "Rapid Responder": 52, "AT-Commandant": 53, "AT-Operator": 54, "AT-Materiaalwagen": 55,
            "DA Voorlichter": 56, "DA Officier van Dienst - Geneeskundig / Rapid Responder": 57, "DB Arrestantenvervoer": 58,
            "Noodhulp - Onopvallend": 59, "DB Biketeam": 60, "Slangenhaakarmbak": 61, "TS-HV": 62,
            "Tankautospuit-Hulpverlening": 62, "DM - Rapid Responder": 63, "ME Aanhoudingseenheid": 64,
            "DA Terreinwaardig - Reddingsbrigade": 65, "Kusthulpverleningsvoertuig": 66, "Bootaanhanger Reddingsbrigade": 67,
            "SB": 68, "SBH": 69, "SBA": 70, "MSA": 71, "DPA": 72, "Vrachtwagen - Bereden Brigade": 73,
            "Bereden Brigade Aanhanger": 74, "Dienstauto terreinvaardig - Noodhulp": 75, "Quad": 76, "KW-boot": 77, "RB-K": 78,
            "RB-G": 79, "SAR-heli": 80, "DA-RWS": 81, "Dienstvoertuig weginspecteur Rijkswaterstaat": 81, "DM-RWS": 82,
            "Dienstmotor weginspecteur Rijkswaterstaat": 82, "DA-SIG": 83, "Signalisatievoertuig": 83, "Waterwerper": 84,
            "FBO-Heli": 85, "DB-Handcrew": 86, "DA-LA-NB": 87, "VW-NB": 88, "NBH": 89, "TS-STH": 90, "HVH-STH": 91, "DB-USAR": 92,
            "TS-USAR": 93, "VW-USAR": 94, "DM-USAR": 95, "Quad-USAR": 96, "DB–Speurhonden": 97, "SIV-P": 98, "DB-VOA": 99,
            "GGB": 100, "NHT": 101, "MC-Ambulance": 102, "MICU": 103, "Berger-K": 104, "Berger-G": 105, "Berger-K (RWS)": 106,
            "Berger-G (RWS)": 107, "Berger-K (Politie)": 108, "Berger-G (Politie)": 109, "DAT-KMAR": 110, "DB-KMAR": 111,
            "DM-KMAR": 112, "DAT-EOD": 113, "DB-EOD": 114, "VW-EOD": 115, "DB-Explosievenhonden": 116,
            "DB-Explosievenduikers": 117, "BA-DDG": 118, "DB-TEV": 119, "DB-VZ": 120, "VZH": 121, "DB-AH": 122, "VZH-AH": 123,
            "DB-PC-LOG": 124, "DB-LOG": 125, "VW-LOG": 126, "BMH-LOG": 127, "DB-DRONE": 128, "DB-TDV": 129, "SB-BA": 130,
            "SB-IB": 131, "AS": 132, "TS-IB": 133, "GSH": 134, "DB-GS": 135, "GPH": 136, "DB-GP": 137, "BOH-DC": 138, "TS-BO": 139,
            "DB-BO": 140, "GOH-DC": 141, "TS-GO": 142, "DB-GO": 143, "DB-ICB": 144, "OvD-ICB": 145, "VW-VZ-ICB": 146,
            "HA-ICB": 147, "GM-ICB": 148, "HSH-ICB": 149, "VW-HS": 150, "BM-VTHS": 151, "TS-Spoor": 152, "DB-RI": 153, "RIA": 154,
            "DB-VI": 155, "VIA": 156, "DB-BRB": 157, "Blusboot": 158, "BMH-BRB": 159
        };

        // Long drives of the last 7 days: [lat, lon, time, vehicle type, km, credits].
        // Read by Automatisch uitbreiden to place new posts where they save the most driving.
        const FAR_KEY = 'mks.autoDispatch.longDrives.v1';
        function recordLongDrives(pos, drives, credits) {
            if (!pos || !drives || !drives.length) return;
            let list;
            try { list = JSON.parse(GM_getValue(FAR_KEY, '[]')) || []; } catch (e) { list = []; }
            const since = Date.now() - 7 * 86400000;
            list = list.filter((x) => x[2] >= since);
            for (const [vt, km] of drives) list.push([Math.round(pos[0] * 1e4) / 1e4, Math.round(pos[1] * 1e4) / 1e4, Date.now(), vt, km, Number(credits) || 0]);
            if (list.length > 5000) list = list.slice(-5000);
            GM_setValue(FAR_KEY, JSON.stringify(list));
        }

        // Vehicle types chosen for team missions (panel menu); null = the default.
        // Separate lists for team missions and team events (planned team missions count as events).
        // ['none'] = do not join that kind at all.
        const TYPES_KEY = { team: 'mks.autoDispatch.teamTypes', event: 'mks.autoDispatch.eventTypes', single: 'mks.autoDispatch.singleTypes' };
        const loadTeamTypes = (kind = 'team') => { try { const v = JSON.parse(GM_getValue(TYPES_KEY[kind], '[]')); return Array.isArray(v) && v.length ? v.map(String) : null; } catch (e) { return null; } };

        // Lower case, no " - ", and the long words the game abbreviates in type names.
        // "DB-BO, TS-BO or BOH-DC": the game sometimes writes "or" for "of".
        const normName = (s) => String(s).toLowerCase().replace(/\s+[-–]\s+/g, ' ').replace(/\s+/g, ' ').replace(/ or /g, ' of ').trim()
            .replace(/^dienstbus\b/, 'db').replace(/^dienstauto\b/, 'da').replace(/^dienstmotor\b/, 'dm');
        const VT_BY_NAME = new Map(Object.entries(VT_NAMES).map(([n, id]) => [normName(n), id]));

        // Singular and plural of the same Dutch name, word by word: "Noodhulpeenheid" /
        // "noodhulpeenheden", "ME Flexbus" / "me flexbussen", "Slangenwagen" / "slangenwagens",
        // "Officier van Dienst Politie" / "officiers van dienst politie".
        const pluralsOf = (w) => [w, `${w}s`, `${w}en`, `${w}'s`, `${w}’s`, `${w}${w.slice(-1)}en`, w.replace(/heid$/, 'heden')];
        const sameWord = (a, b) => pluralsOf(a).includes(b) || pluralsOf(b).includes(a);
        function sameName(x, y) {
            const a = x.split(' '), b = y.split(' ');
            return a.length === b.length && a.every((w, i) => sameWord(w, b[i]));
        }

        // One name from the red box -> requirement key. Tries the exact name, a name
        // with extra words after it ("Berger-K om het slepen te beginnen"),
        // singular/plural, a vehicle type by its full name, and finally a vehicle
        // type caption from the page.
        function keyForName(name, typeIds) {
            const n = normName(name.replace(/\.$/, ''));
            if (LABELS[n]) return LABELS[n];
            const prefix = Object.keys(LABELS).filter((l) => n.startsWith(`${l} `)).sort((a, b) => b.length - a.length)[0];
            if (prefix) return LABELS[prefix];
            const loose = Object.keys(LABELS).find((l) => sameName(n, l));
            if (loose) return LABELS[loose];
            if (VT_BY_NAME.has(n)) return `vt:${VT_BY_NAME.get(n)}`;
            if (typeIds && typeIds[n]) return `vt:${typeIds[n]}`;
            return null;
        }

        // "Arrestanten moeten vervoerd worden." has no count. When a police car on scene
        // can take them, the mission window lists cells under that car and the worker
        // picks one (prisonerCell). Only when no car there can: one more Noodhulp each
        // round, and if the box is still red the next round sends another.
        const PRISONERS = /,?\s*arrestanten moeten (?:worden )?vervoerd(?: worden)?\.?/i;
        const addPrisonerCar = (plan) => { plan.slots.fustw = Math.max(plan.slots.fustw || 0, 1); };

        // Text of the red box -> { slots, vt, vtCaptions, unknown }.
        // Horses go by truck: a VW-BB carries 4, so "8 Police Horses" = 2 VW-BB (type 73).
        // Selecting by the horse count of the trucks kept failing ("te weinig: 2 Police Horses").
        function horsesToTrucks(out) {
            const n = Number(out.slots.police_horse_count) || 0;
            if (!n) return out;
            delete out.slots.police_horse_count;
            out.vt['73'] = Math.max(out.vt['73'] || 0, Math.ceil(n / 4));
            out.vtCaptions['73'] = 'VW-BB';
            return out;
        }
        // "Missende voertuigen: 1 DB-PC-LOG, 2 SB-BA, SB-IB of AS, 2.000 Water"
        // Items start with a number; names can contain commas themselves.
        function fromMissing(text, typeIds) {
            const out = { slots: {}, vt: {}, vtCaptions: {}, unknown: [] };
            let body = String(text).replace(/\s+/g, ' ').trim();
            // The red notification can say "We missen: 1 Waterpomp" (or any
            // other count). Treat the full phrase as a fire-engine requirement,
            // preserving the requested number: 2 means two TS/TST slots, etc.
            const waterPump = body.match(/^we missen:\s*([\d.]+)\s+waterpompen?\.?$/i);
            if (waterPump) {
                out.slots.fire = Number(waterPump[1].replace(/\./g, ''));
                return out;
            }
            if (PRISONERS.test(body)) { body = body.replace(PRISONERS, ''); addPrisonerCar(out); }
            body = body.replace(/^[^:]*:\s*/, '').replace(/^[\s,]+|[\s,]+$/g, '').trim();
            for (const item of body.split(/,\s*(?=[\d.]+\s)/)) {
                // "Elk voertuig" can come without a count.
                const m = item.trim().replace(/^elk voertuig/i, '1 $&').match(/^([\d.]+)\s+(.+?)\.?$/);
                if (!m) { if (item.trim()) out.unknown.push(item.trim()); continue; }
                const count = Number(m[1].replace(/\./g, ''));
                const key = keyForName(m[2], typeIds);
                const to = key && (key.startsWith('vt:') ? key : MAP[key]);
                if (!to) { out.unknown.push(m[2].trim()); continue; }
                if (to.startsWith('vt:')) {
                    const id = to.slice(3);
                    out.vt[id] = (out.vt[id] || 0) + count;
                    out.vtCaptions[id] = VT_CAPTION[id] || m[2].trim();
                } else out.slots[to] = (out.slots[to] || 0) + count;
            }
            return horsesToTrucks(out);
        }

        // "Missende personeel: 2x Verzorger, 7x Handcrew" -> [[name, count]].
        const personnelItems = (text) => [...String(text).replace(/\s+/g, ' ').replace(/^[^:]*:\s*/, '')
            .matchAll(/(\d+)\s*x\s*([^,]+)/gi)].map((m) => [m[2].trim().replace(/\.$/, ''), Number(m[1])]);

        // Trained personnel -> vehicles, merged into a plan with max, not sum: a
        // DB-VZ the red box already asks for brings its Verzorgers along.
        function addPersonnel(plan, items, label = (n) => `Personeel: ${n}`) {
            for (const [name, n] of items) {
                const p = personnelFor(name);
                if (!p) { plan.unknown.push(label(name, n)); continue; }
                const need = Math.ceil(n / p.crew);
                if (p.to.startsWith('vt:')) {
                    const id = p.to.slice(3);
                    plan.vt[id] = Math.max(plan.vt[id] || 0, need);
                    plan.vtCaptions[id] = VT_CAPTION[id] || name;
                } else plan.slots[p.to] = Math.max(plan.slots[p.to] || 0, need);
            }
        }

        // Patient needs: "We benodigen: MMT-Arts, OvD-G" per patient (mission list)
        // or "5x We benodigen: OvD-G" for five patients (mission window).
        // One OvD-G leads all patients; MMT and ambulance are one per patient.
        const PATIENT_NEED = { 'ovd-g': 'ovdg', 'mmt-arts': 'mmt', 'mmt': 'mmt', 'ambulance': 'amb', 'ambulances': 'amb', 'micu': 'micu' };
        // Patient-only missions whose patient needs a special vehicle instead of an ambulance.
        // The mission data does not say so (only the patient line does): Interfacilitair
        // Transport (1103) = MICU (vehicle type 103).
        const PATIENT_VT = { 1103: '103' };
        function patientNeeds(text) {
            const out = { ovdg: false, mmt: 0, amb: 0, micu: 0, unknown: [] };
            const re = /(?:(\d+)\s*x\s*)?We benodigen:\s*(.+?)(?=(?:\d+\s*x\s*)?We benodigen:|$)/gi;
            for (const m of String(text).replace(/\s+/g, ' ').matchAll(re)) {
                const n = Number(m[1] || 1);
                for (const raw of m[2].split(',')) {
                    const name = raw.trim().replace(/\.$/, '');
                    if (!name) continue;
                    const k = PATIENT_NEED[name.toLowerCase()];
                    if (k === 'ovdg') out.ovdg = true;
                    else if (k) out[k] += n;
                    else if (!out.unknown.includes(name)) out.unknown.push(name);
                }
            }
            return out;
        }

        const vehicleId = (location.pathname.match(/^\/vehicles\/(\d+)/) || [])[1];
        if (missionId || vehicleId) {
            // Inside a mission or vehicle window: only act in our own hidden iframe.
            if (window.top === window.self || !window.name.startsWith(WORKER)) return { stop() {} };
            if (missionId) worker();
            else if (/^\/vehicles\/\d+\/?$/.test(location.pathname)) transportWorker();
            return { stop() {} };
        }
        if (window.top !== window.self) return { stop() {} };
        return controller();

        /* ========================================================================
         * TRANSPORT WORKER — hidden iframe on /vehicles/:id for a vehicle in
         * status 5. Same choice as the Bestemmingfilter module: drop full,
         * too expensive, too far and wrong-department destinations, then
         * cheapest first, then nearest (own buildings get ownKm head start).
         * Clicking the button is the game's own GET to /patient/:id or
         * /gefangener/:id.
         * ==================================================================== */
        async function transportWorker() {
            let job;
            try { job = JSON.parse(window.name.slice(WORKER.length)); } catch (e) { return; }
            const report = (result, detail = {}) => window.parent.postMessage({ [MSG]: true, id: job.id, result, ...detail }, location.origin);
            const doneKey = `mks-auto-sent-v${job.id}-${job.token}`;
            if (job.kind !== 'transport' || String(job.id) !== vehicleId) return;
            try { if (sessionStorage.getItem(doneKey)) return; } catch (e) { /* ignore */ }
            const go = (a, detail) => {
                try { sessionStorage.setItem(doneKey, '1'); } catch (e) { /* ignore */ }
                report('sending', detail);
                a.click();
            };

            try {
                if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
                await sleep(300);
                // A request page has the "Spraakaanvraag" heading or destination buttons
                // (cells may come without that heading). Neither: already answered.
                const asking = document.getElementById('h2_sprechwunsch')
                    || document.querySelector('a[href*="/patient/"], a[href*="/gefangener/"]');
                if (!asking) {
                    const h = [...document.querySelectorAll('h1, h2, h3')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 3).join(' | ');
                    report('skip', { reason: `geen spraakaanvraag op de voertuigpagina (${h || 'geen kopjes'})`, gone: true });
                    return;
                }

                const all = destinations();
                const { best, why } = bestDestination(all, job);
                if (best) {
                    go(best.a, { mode: best.kind, dest: best.name, km: best.dist, cost: best.cost, noDept: best.kind === 'hospital' && !best.dep ? true : undefined });
                    return;
                }

                // Nothing fits. Kind from the page when there are no candidates at all.
                // "...met een specialisatie vervoerd worden: Cardiologie" names the department.
                const kind = all[0]?.kind || (document.querySelector('a[href*="/gefangener/"]') ? 'cell' : 'hospital');
                const dep = ((document.querySelector('.alert')?.textContent || '').replace(/\s+/g, ' ').match(/worden:\s*([^.]+)/) || [])[1];
                const need = kind === 'cell'
                    ? (why.vol ? 'Cellen (alles vol)' : 'Cel binnen kosten/afstand')
                    : why['geen afdeling'] && !why.vol ? `Ziekenhuis met afdeling ${dep ? dep.trim() : '(onbekend)'}`
                        : why.vol ? 'Ziekenhuisbedden (alles vol)' : 'Ziekenhuis binnen kosten/afstand';
                const reasons = Object.entries(why).map(([k, n]) => `${n} ${k}`).join(', ') || 'geen bestemmingen';
                const release = document.querySelector(`a[href$="/${kind === 'cell' ? 'gefangener' : 'patient'}/-1"]`);
                if (job.release && release) {
                    go(release, { mode: 'release', dest: kind === 'cell' ? 'gevangenen vrijgelaten' : 'patiënt niet vervoerd', unknownNeeds: [need] });
                    return;
                }
                // No candidates at all: keep what the page showed, to find out why from the log.
                const page = all.length ? undefined : {
                    alert: (document.querySelector('.alert')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 200),
                    links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => /patient|gefangene|transport/i.test(h)).slice(0, 8),
                    buttons: [...document.querySelectorAll('#h2_sprechwunsch ~ * a.btn, .btn-group a.btn')].map((a) => a.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)).slice(0, 8),
                };
                report('skip', { reason: `geen passende ${kind === 'cell' ? 'cel' : 'ziekenhuis'} (${reasons})`, unknownNeeds: [need], page });
            } catch (e) {
                ctx.err(e);
                report('error', { reason: e.message || String(e) });
            }
        }

        // Drop what does not fit, then: enough room for everyone in the car first
        // (orange cell buttons have fewer free cells than prisoners on board),
        // cheapest, nearest (own buildings get ownKm head start).
        function bestDestination(all, job) {
            const why = {};
            const fit = all.filter((c) => {
                const r = destReason(c, job);
                if (r) why[r] = (why[r] || 0) + 1;
                return !r;
            });
            const rank = (c) => (isNaN(c.dist) ? 1e9 : c.dist) - (c.own ? job.ownKm : 0);
            const short = (c) => (c.a.classList.contains('btn-warning') ? 1 : 0);
            // With "ook zonder afdeling": the right department still goes first (its bonus).
            const best = fit.sort((x, y) => Number(!x.dep) - Number(!y.dep) || short(x) - short(y) || x.cost - y.cost || rank(x) - rank(y))[0];
            return { best, why };
        }

        // Destination rows, as the Bestemmingfilter module reads them. root: the
        // whole page, or one car's cell list in a mission window.
        function destinations(root = document) {
            const num = (s) => {
                const m = String(s).replace(/\./g, '').match(/-?\d+(?:,\d+)?/);
                return m ? parseFloat(m[0].replace(',', '.')) : NaN;
            };
            const txt = (tr, i) => (i >= 0 && tr.cells[i] ? tr.cells[i].textContent.trim() : '');
            const isRed = (el) => !!el && (el.classList.contains('btn-danger') || el.classList.contains('danger') || el.classList.contains('label-danger'));
            const DEST = 'a[href*="/patient/"]:not([href$="/-1"]), a[href*="/gefangener/"]:not([href$="/-1"])';
            const out = [];
            const seen = new Set();
            for (const table of root.querySelectorAll('table')) {
                const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim().toLowerCase());
                const iDist = heads.findIndex((h) => h.startsWith('afstand'));
                if (iDist < 0) continue;
                const iFree = heads.findIndex((h) => h.startsWith('vrij'));
                const iCost = heads.findIndex((h) => h.startsWith('kosten') || h.startsWith('belasting'));
                const iDep = heads.findIndex((h) => h.startsWith('afdeling'));
                for (const tr of table.querySelectorAll('tbody > tr')) {
                    const a = tr.querySelector(DEST);
                    if (!a) continue;
                    seen.add(a);
                    const kind = /\/gefangener\//.test(a.getAttribute('href')) ? 'cell' : 'hospital';
                    const free = iFree >= 0 ? num(txt(tr, iFree).split('/')[0]) : Infinity;
                    const red = isRed(a) || isRed(tr) || (iFree >= 0 && isRed(tr.cells[iFree] && tr.cells[iFree].querySelector('.label')));
                    out.push({
                        // The name cell also holds distance and bed badges: keep the part before them.
                        a, kind, own: table.id === 'own-hospitals', name: txt(tr, 0).replace(/\s+/g, ' ').split(/\s\d+(?:,\d+)?\s*km\b/)[0],
                        dist: num(txt(tr, iDist)),
                        free: red ? 0 : (isNaN(free) ? Infinity : free),
                        cost: iCost >= 0 ? num(txt(tr, iCost)) || 0 : 0,
                        dep: kind === 'cell' || iDep < 0 || !!(tr.cells[iDep] && tr.cells[iDep].querySelector('.label-success')),
                    });
                }
            }
            // Cells can also be loose buttons with distance, free cells and cost in the text.
            for (const a of root.querySelectorAll('a[href*="/gefangener/"]:not([href$="/-1"])')) {
                if (seen.has(a)) continue;
                const t = a.textContent.replace(/\s+/g, ' ');
                const km = t.match(/(\d+(?:[.,]\d+)?)\s*km/);
                const pct = t.match(/(\d+)\s*%/);
                const freeTxt = t.match(/vrij\w*\s*(?:cel\w*)?\s*:?\s*(\d+)/i);
                out.push({
                    // "Politiebureau Leusden (BT 33) (Vrije cellen: 0, afstand: 0,26 km)"; team cells
                    // have no space before the bracket and end with "Afdrachtpercentage: 0%".
                    a, kind: 'cell', own: !pct, name: t.split(/\s*\(vrij/i)[0].trim().slice(0, 60),
                    dist: km ? parseFloat(km[1].replace(',', '.')) : NaN,
                    free: isRed(a) ? 0 : (freeTxt ? Number(freeTxt[1]) : Infinity),
                    cost: pct ? Number(pct[1]) : 0,
                    dep: true,
                });
            }
            return out;
        }

        function destReason(c, job) {
            if (c.a.classList.contains('disabled')) return 'niet beschikbaar';
            if (c.free <= 0) return 'vol';
            if (c.kind === 'hospital' && !c.dep && !job.anyDept) return 'geen afdeling';
            if (c.cost > job.destCost) return 'te duur';
            if (job.destKm > 0 && c.dist > job.destKm) return 'te ver';
            return '';
        }

        /* ========================================================================
         * WORKER — runs in the hidden iframe on /missions/:id. The controller
         * puts the job in window.name. Selection is the game's own AAO code
         * (aaoClickHandler) on a hidden preset element, so nearest vehicles,
         * trailers, "X of Y" groups and ignore_aao work exactly as in the game.
         * ==================================================================== */
        async function worker() {
            let job;
            try { job = JSON.parse(window.name.slice(WORKER.length)); } catch (e) { return; }
            const report = (result, detail = {}) => window.parent.postMessage({ [MSG]: true, id: job.id, result, ...detail }, location.origin);
            // window.name survives the post after Alarmeren: never act twice on one job.
            const doneKey = `mks-auto-sent-${job.id}-${job.token}`;
            if (job.kind === 'transport' || String(job.id) !== missionId) return;
            try { if (sessionStorage.getItem(doneKey)) return; } catch (e) { /* ignore */ }

            try {
                // The game finishes its vehicle table (distances, AAO data) on load.
                if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
                await sleep(300);
                // A team mission first checks whether we are in already (nothing to load then).
                if (job.team && !job.full) { await teamWorker(job, report, doneKey); return; }
                // Team mission, everything it needs ("Teaminzetten: alles sturen"): the same
                // flow as our own missions below, once it can receive vehicles.
                if (job.team && !document.getElementById('alert_btn')) { report('skip', { reason: 'kan (nog) geen voertuigen ontvangen', notYet: true }); return; }
                // The quick lane first tries with the nearest vehicles the window lists: for one
                // unit those are enough, and loading the full list costs seconds per mission.
                if (!job.fast) await loadMissing(); // all vehicles, not only the nearest listed
                dropAvoided(job.avoid);


                // The red "Missende voertuigen" box is what the mission still needs
                // now. It only counts vehicles that have arrived, so wait while
                // anything is still driving there.
                // "Shown" is the box's own display, not offsetParent: in our hidden
                // frame layout-based checks are not reliable.
                const shown = (el) => !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none';
                const box = document.getElementById('missing_text');
                const missingText = shown(box) ? box.textContent.replace(/\s+/g, ' ').trim() : '';
                const driving = !!document.querySelector('#mission_vehicle_driving tbody tr');
                const present = !!document.querySelector('#mission_vehicle_at_mission tbody tr');
                // What the patients still need ("5x We benodigen: OvD-G"): the box in
                // this window, or the per-patient lines the controller read in the list.
                const pBox = document.getElementById('patient_missing_requirements');
                const pText = !job.patients ? ''
                    : (shown(pBox) && pBox.textContent.replace(/\s+/g, ' ').trim()) || job.patientText || '';
                const pNeed = patientNeeds(pText);
                const mode = missingText ? 'missing' : present && pText ? 'patients' : 'full';
                // Arrestants on a car on scene: that car needs a cell, not another car
                // sent. Does not wait for vehicles still driving.
                const prisonerCars = [...document.querySelectorAll('.prison-select')].filter((b) => b.querySelector('a[href*="/gefangener/"]'));
                if (prisonerCars.length) { await prisonerCell(job, prisonerCars[0], report, doneKey); return; }
                // "Eén voertuig per inzet": one of the ticked types, like a team mission.
                if (job.single) { await teamWorker(job, report, doneKey); return; }
                // Verzorgers and Arbeidshygiëne grow with the responders on scene, so the red
                // box only asks for them once units arrive. Waiting for everything still driving
                // before sending them left missions open a long time: send those now, unless
                // one of that kind is already on its way.
                let earlyCare = null;
                if (driving && missingText && job.topUp && !job.patientOnly) {
                    const drivingTypes = new Set([...document.querySelectorAll('#mission_vehicle_driving a[vehicle_type_id]')].map((a) => a.getAttribute('vehicle_type_id')));
                    const items = [...box.querySelectorAll('[data-requirement-type]')]
                        .filter((x) => x.getAttribute('data-requirement-type') !== 'vehicles')
                        .flatMap((x) => personnelItems(x.textContent.replace(/\s+/g, ' ').trim()))
                        .filter(([n]) => CARE_KINDS.some((k) => k.re.test(n) && !drivingTypes.has(k.vt)));
                    if (items.length) {
                        earlyCare = { slots: {}, vt: {}, vtCaptions: {}, unknown: [] };
                        addPersonnel(earlyCare, items);
                    }
                }
                // A team event in focus has other players driving there all the time: waiting
                // for that meant 106 waits in 3 hours on one Natuurbrand. With a red box it
                // goes now, minus what is on its way (below).
                const pastDriving = job.dropFar && missingText && !earlyCare && !job.patientOnly;
                // Patients do not wait for the fire trucks still driving: their ambulance, MMT
                // and OvD-G go now, minus those already on their way (below). Waiting for
                // everything to arrive left patient top-ups behind for many minutes.
                const earlyPatients = job.patients && !!pText && !pNeed.unknown.length && !job.patientVt
                    && (job.patientOnly || (driving && !earlyCare && !pastDriving));
                if (job.patientOnly && !earlyPatients) { report('skip', { reason: pNeed.unknown.length ? `patiënten, kan niet sturen: ${pNeed.unknown.join(', ')}` : 'geen patiëntenzorg meer nodig' }); return; }
                if (driving && !earlyCare && !pastDriving && !earlyPatients) { report('wait', { reason: 'wacht: voertuigen onderweg' }); return; }
                if (mode === 'full' && present) { report('skip', { reason: 'al voertuigen ter plaatse, geen rode melding', covered: true }); return; }
                if (mode !== 'full' && !job.topUp) { report('skip', { reason: 'rode melding, bijsturen staat uit' }); return; }
                if (pNeed.unknown.length) {
                    report('skip', { reason: `patiënten, kan niet sturen: ${pNeed.unknown.join(', ')}`, unknownNeeds: pNeed.unknown.map((u) => `Patiënt: ${u}`) });
                    return;
                }
                if (!job.fast) await loadAllVehicles();
                dropAvoided(job.avoid); // loadAllVehicles can add rows again

                let plan = mode === 'patients' || earlyPatients ? { slots: {}, vt: {}, vtCaptions: {} }
                    : { slots: job.slots || {}, vt: job.vt || {}, vtCaptions: job.vtCaptions || {} };
                if (earlyCare) plan = earlyCare;
                else if (mode === 'missing' && !earlyPatients) {
                    // Vehicle type captions in this window, for names that are a type ("DB-PC-LOG").
                    const typeIds = {};
                    document.querySelectorAll('input.vehicle_checkbox[vehicle_type_id]').forEach((c) => {
                        const cap = c.closest('tr')?.getAttribute('vehicle_type');
                        if (cap) typeIds[cap.toLowerCase()] = c.getAttribute('vehicle_type_id');
                    });
                    // Only the vehicles part: personnel or other lines are unknown, not ignored.
                    const parts = [...box.querySelectorAll('[data-requirement-type]')];
                    const vehText = parts.length ? parts.filter((p) => p.getAttribute('data-requirement-type') === 'vehicles').map((p) => p.textContent).join(', ') : missingText;
                    plan = fromMissing(vehText, typeIds);
                    // "Missende personeel: 2x Verzorger" becomes vehicles with that crew;
                    // any other kind of line is unknown, not ignored.
                    parts.filter((p) => p.getAttribute('data-requirement-type') !== 'vehicles').forEach((p) => {
                        const t = p.textContent.replace(/\s+/g, ' ').trim();
                        // "We missen: 34000 L. water"
                        const amount = t.match(/([\d.]+)\s*l\.?\s*(water|svm|schuim)/i);
                        // "We missen: Pomp Capaciteit: 2.000"
                        const pump = t.match(/pomp\s*capaciteit:?\s*([\d.]+)/i);
                        if (PRISONERS.test(t)) addPrisonerCar(plan);
                        else if (/elk voertuig/i.test(t)) plan.slots.rtw = Math.max(plan.slots.rtw || 0, 1);
                        else if (/person/i.test(p.getAttribute('data-requirement-type')) || /^missende? personeel/i.test(t)) addPersonnel(plan, personnelItems(t));
                        else if (pump) plan.slots.water_damage_pump_value = (plan.slots.water_damage_pump_value || 0) + Number(pump[1].replace(/\./g, ''));
                        else if (amount) {
                            const k = /water/i.test(amount[2]) ? 'wasser_amount' : 'foam_amount';
                            plan.slots[k] = (plan.slots[k] || 0) + Number(amount[1].replace(/\./g, ''));
                        } else plan.unknown.push(t);
                    });
                    if (plan.unknown.length) {
                        report('skip', { reason: `rode melding, kan niet sturen: ${plan.unknown.join(', ')}`, unknownNeeds: plan.unknown });
                        return;
                    }
                }
                plan = slotsToTypes(plan,
                    (k) => (W.aao_types || []).some((t) => t[0] === k) || !!document.querySelector(`input.vehicle_checkbox[${k}]`),
                    (id) => !!document.querySelector(`input.vehicle_checkbox[vehicle_type_id="${id}"]`));
                if (pastDriving && driving) {
                    // The red box only counts vehicles that arrived: each vehicle on its way
                    // (anyone's) takes one need it fits off the list. Types we do not have
                    // ourselves are not known here and are not taken off.
                    const fits = {};
                    document.querySelectorAll('input.vehicle_checkbox[vehicle_type_id]').forEach((c) => {
                        const t = c.getAttribute('vehicle_type_id');
                        if (!fits[t]) fits[t] = Object.keys(plan.slots).filter((k) => !/_amount$|_value$/.test(k) && c.getAttribute(k) != null && c.getAttribute(k) !== '0');
                    });
                    plan = { ...plan, slots: { ...plan.slots }, vt: { ...plan.vt } };
                    for (const a of document.querySelectorAll('#mission_vehicle_driving a[vehicle_type_id]')) {
                        const t = a.getAttribute('vehicle_type_id');
                        if (plan.vt[t] > 0) { plan.vt[t]--; continue; }
                        const k = (fits[t] || []).find((x) => plan.slots[x] > 0);
                        if (k) plan.slots[k]--;
                    }
                    for (const o of [plan.slots, plan.vt]) for (const k of Object.keys(o)) if (!(o[k] > 0)) delete o[k];
                    if (!Object.keys(plan.slots).length && !Object.keys(plan.vt).length) { report('wait', { reason: 'wacht: wat nog mist is al onderweg' }); return; }
                }

                // The red box of an Interfacilitair Transport asks for "1 Ambulance" too: its
                // patient needs the MICU, so the ambulance slot becomes that vehicle.
                if (job.patientVt) {
                    for (const k of ['rtw', 'ktw_or_rtw', 'any_rtw']) {
                        if (!plan.slots[k]) continue;
                        plan.vt = { ...plan.vt, [job.patientVt]: Math.max((plan.vt || {})[job.patientVt] || 0, plan.slots[k]) };
                        plan.slots = { ...plan.slots };
                        delete plan.slots[k];
                        plan.vtCaptions = { ...(plan.vtCaptions || {}), [job.patientVt]: 'MICU' };
                    }
                }
                const attrs = { ...plan.slots };
                if (job.patients) {
                    const m = (document.getElementById('patient_button_text')?.textContent || '').match(/(\d+)\s+onbehandelde/i);
                    const untreated = m ? Number(m[1]) : 0;
                    // A new mission: one ambulance per untreated patient (the patient lines
                    // do not always say "ambulance"). With vehicles there, only what the
                    // lines ask for: "1x We benodigen: OvD-G, ambulance" with 7 untreated = 1.
                    const amb = Math.max(Number(attrs.rtw) || 0, pNeed.amb, mode === 'full' ? untreated : 0);
                    if (job.patientVt) {
                        // Its patient needs that vehicle (a MICU), not an ambulance.
                        if (amb) {
                            plan.vt = { ...plan.vt, [job.patientVt]: Math.max((plan.vt || {})[job.patientVt] || 0, amb) };
                            plan.vtCaptions = { ...(plan.vtCaptions || {}), [job.patientVt]: 'MICU' }; // else the game says "te weinig: 1 undefined"
                        }
                        delete attrs.rtw;
                    } else if (amb) attrs.rtw = amb;
                    // Only a real OvD-G (kdow_orgl) counts for patients: with kdow_orgl_any a
                    // DA OVDG-RR went and the patients kept asking. MMT-Auto and Lifeliner are "nef".
                    // Never more than one OvD-G per mission.
                    if (pNeed.ovdg) attrs.kdow_orgl = 1;
                    // "8x We benodigen: MMT-Arts" does not mean 8 helicopters: send one, and
                    // another in a later round while the patients still ask for it.
                    if (pNeed.mmt) attrs.nef = Math.max(Number(attrs.nef) || 0, 1);
                    if (earlyPatients) {
                        // Each ambulance, MMT or OvD-G on its way takes one of these off.
                        const CARE = ['rtw', 'nef', 'kdow_orgl'];
                        const fits = {};
                        document.querySelectorAll('input.vehicle_checkbox[vehicle_type_id]').forEach((c) => {
                            const t = c.getAttribute('vehicle_type_id');
                            if (!fits[t]) fits[t] = CARE.filter((k) => c.getAttribute(k) != null && c.getAttribute(k) !== '0');
                        });
                        for (const a of document.querySelectorAll('#mission_vehicle_driving a[vehicle_type_id]')) {
                            const k = (fits[a.getAttribute('vehicle_type_id')] || []).find((x) => attrs[x] > 0);
                            if (k) attrs[k]--;
                        }
                        for (const k of CARE) if (!(attrs[k] > 0)) delete attrs[k];
                        if (!Object.keys(attrs).length) { report('wait', { reason: 'wacht: patiëntenzorg al onderweg' }); return; }
                    }
                }
                // Many patients on a new mission: an OvD-G along if one is free and near
                // enough (ovdgFrom or more patients), asked for or not. Optional: without one the rest still goes.
                const patientCount = Number(((document.getElementById('patient_button_text')?.textContent || '').match(/(\d+)\s+Pati/i) || [])[1] || 0);
                const optOvdg = job.patients && mode === 'full' && job.ovdgFrom > 0 && patientCount >= job.ovdgFrom && !attrs.kdow_orgl;
                if (!Object.keys(attrs).length && !Object.keys(plan.vt).length) { report('skip', { reason: 'niets te sturen' }); return; }

                // Vehicles held for a bigger mission that is waiting (key: slot or vt:<id>).
                const AMOUNT_KEYS = ['wasser_amount', 'foam_amount', 'water_damage_pump_value'];
                const needKeys = [...Object.keys(attrs).filter((k) => !AMOUNT_KEYS.includes(k)), ...Object.keys(plan.vt).map((id) => `vt:${id}`)];
                const caption = (k) => (k.startsWith('vt:') ? plan.vtCaptions[k.slice(3)] || k
                    : untranslated(((W.aao_types || []).find((t) => t[0] === k) || [])[1] || k));
                // How many of each needed kind are free right now, and how many this
                // mission wants. A (big) mission that has to wait reports these so the
                // controller can hold the rare ones for it.
                const avail = {};
                const caps = Object.fromEntries(needKeys.map((k) => [k, caption(k)]));
                const want = Object.fromEntries(needKeys.map((k) => [k, Number(k.startsWith('vt:') ? plan.vt[k.slice(3)] : attrs[k]) || 0]));
                for (const k of needKeys) {
                    // Most fields are "1", some carry a number (police_horse_count = horses on board).
                    const sel = k.startsWith('vt:') ? `input.vehicle_checkbox[vehicle_type_id="${k.slice(3)}"]`
                        : `input.vehicle_checkbox[${CSS.escape(k)}]:not([${CSS.escape(k)}="0"])`;
                    const boxes = new Map([...document.querySelectorAll(sel)].map((c) => [c.value, c]));
                    // Horses: the sum over the trucks (one per rider), not the number of trucks.
                    avail[k] = k === 'police_horse_count' ? [...boxes.values()].reduce((s, c) => s + (Number(c.getAttribute(k)) || 0), 0) : boxes.size;
                }
                // Held for a bigger mission: only if taking ours would leave too few for it.
                // Big needs 1 OvD-P and 2 are free: a small mission may still take one.
                const held = needKeys.filter((k) => job.reserved && job.reserved[k] && avail[k] - want[k] < job.reserved[k].need);
                if (held.length) {
                    const heldIds = [...new Set(held.flatMap((k) => job.reserved[k].ids || []))];
                    report('skip', { held: true, heldIds, reason: `bewaard voor ${job.reserved[held[0]].by}: ${held.map(caption).join(', ')}` });
                    return;
                }

                // The game's own selection, in three passes. In one pass the game fills its
                // slots in a fixed order: water first, and the big fields ("fire",
                // "fustw") long before specialist ones, so a nearby DB-RI or KMAR gets
                // used up as a plain tankautospuit or noodhulp. So: specialist slots and
                // vehicle types first, then the big fields, then the water, foam and pump
                // capacity still short after the tanks of the vehicles already chosen
                // (the game's water slot ignores those and would add a full load).
                const GENERIC = ['fire', 'fustw', 'gwl2wasser', 'rw', 'rtw'];
                const AMOUNTS = ['wasser_amount', 'foam_amount', 'water_damage_pump_value'];
                const only = (keep) => Object.fromEntries(Object.entries(attrs).filter(([k]) => keep(k)));
                const chosen = () => [...new Map([...document.querySelectorAll('input.vehicle_checkbox:checked')].map((c) => [c.value, c])).values()];
                let shortage = '';
                let firstPass = true;
                function pass(slots, vt = {}) {
                    if (!Object.keys(slots).length && !Object.keys(vt).length) return;
                    const el = document.createElement('a');
                    el.id = 'aao_mks_auto';
                    el.className = 'aao_btn';
                    el.style.display = 'none';
                    el.setAttribute('aao_id', 'mks_auto');
                    el.setAttribute('reset', firstPass ? 'true' : 'false');
                    firstPass = false;
                    el.setAttribute('building_ids', '');
                    // aaoEquipmentModes = ["default", "auto_assign"]: 1 lets the game pick vehicles
                    // that carry the needed equipment (RC-Explosievenrobot on a VW-EOD) and ticks it.
                    el.setAttribute('equipment_mode', '1');
                    el.setAttribute('custom', '{}');
                    for (const [k, v] of Object.entries(slots)) el.setAttribute(k, String(v));
                    if (Object.keys(vt).length) {
                        el.setAttribute('vehicle_type_ids', JSON.stringify(vt));
                        el.setAttribute('vehicle_type_captions', JSON.stringify(plan.vtCaptions));
                    }
                    document.body.appendChild(el);
                    // On a shortage the game calls alert(): catch the text instead of a popup.
                    const realAlert = W.alert;
                    W.alert = (t) => { shortage += String(t); };
                    try {
                        W.aaoClickHandler(el);
                    } catch (e) {
                        // aao_update_after_click() does not know our fake preset; the selection is already made.
                        ctx.warn('aaoClickHandler', e);
                    } finally {
                        W.alert = realAlert;
                        el.remove();
                    }
                }
                // Vehicle types that only go for their own job (setting, e.g. TS-BO, TS-GO):
                // hide them from the big fields and water/foam by setting those attributes
                // to 0 on their unticked checkboxes for the pass, then put them back.
                const own = new Set((job.ownJobOnly || []).map(String));
                function hidingOwnJob(fn) {
                    const stash = [];
                    if (own.size) {
                        document.querySelectorAll('input.vehicle_checkbox:not(:checked)').forEach((c) => {
                            if (!own.has(c.getAttribute('vehicle_type_id'))) return;
                            for (const k of [...GENERIC, ...AMOUNTS]) {
                                if (c.hasAttribute(k)) { stash.push([c, k, c.getAttribute(k)]); c.setAttribute(k, '0'); }
                            }
                        });
                    }
                    try { fn(); } finally { stash.forEach(([c, k, v]) => c.setAttribute(k, v)); }
                }
                pass(only((k) => !GENERIC.includes(k) && !AMOUNTS.includes(k)), plan.vt);
                hidingOwnJob(() => pass(only((k) => GENERIC.includes(k))));
                const rest = {};
                for (const k of AMOUNTS) {
                    if (!attrs[k]) continue;
                    const have = chosen().reduce((sum, c) => sum + (Number(c.getAttribute(k)) || 0), 0);
                    if (Number(attrs[k]) > have) rest[k] = Number(attrs[k]) - have;
                }
                hidingOwnJob(() => pass(rest));
                // Its own pass, after the rest; its shortage does not stop the mission.
                if (optOvdg) { const before = shortage; pass({ kdow_orgl: 1 }); shortage = before; }
                await sleep(400);
                shortage = untranslated(shortage);

                // A vehicle can have two rows (helicopters: 22.95 and 36.94 km for one
                // Lifeliner). Count it once, at its shortest distance.
                const dist = (c) => Number(c.getAttribute('data-distance')) || 0;
                const selection = () => {
                    const byId = new Map();
                    document.querySelectorAll('input.vehicle_checkbox:checked').forEach((c) => {
                        const prev = byId.get(c.value);
                        if (!prev || dist(c) < dist(prev)) byId.set(c.value, c);
                    });
                    return [...byId.values()];
                };
                let picked = selection();
                const reset = () => { try { W.vehicleSelectionReset(); } catch (e) { picked.forEach((c) => c.checked && c.click()); } };
                // MICU missions: no MICU free, then the nearest one on its way elsewhere
                // ("Dooralarmeren" tab), never one that was redirected before (no ping-pong).
                if (!picked.length && job.patientVt && await redirectOccupied(job, report, doneKey)) return;
                if (!picked.length) {
                    // What the window saw, to tell "all busy" from a list that did not load:
                    // vehicles listed, per needed field how many fit, and a "load more" link still there.
                    const listed = new Set([...document.querySelectorAll('input.vehicle_checkbox')].map((c) => c.value)).size;
                    const fits = Object.entries(avail).map(([k, n]) => `${caption(k)} ${n}`).join(', ');
                    const more = document.querySelector('a[href*="/missing_vehicles"]:not([data-mks-clicked])') ? ', meer laden stond er nog' : '';
                    if (!listed && !shortage) {
                        // Not one vehicle listed (not even busy-free ones): the page is in another
                        // state. Seen on missions sent before that turned red again. Say what the
                        // page shows, and leave it for longer.
                        const page = [document.querySelector('h1')?.textContent, ...[...document.querySelectorAll('.alert')].map((x) => x.textContent)]
                            .map((t) => clean(t || '')).filter(Boolean).join(' | ').slice(0, 160);
                        const tables = [...document.querySelectorAll('table[id]')].slice(0, 6)
                            .map((t) => `${t.id} ${t.querySelectorAll('tbody tr').length}`).join(', ') || 'geen tabellen';
                        const body = clean(document.body ? document.body.innerText : '').slice(0, 140);
                        // The mission is already over ("De inzet is succesvol afgesloten."): its
                        // entry can stay in the list a while. Nothing to send, not again.
                        if (/succesvol afgesloten/i.test(body)) { report('skip', { emptyList: true, finished: true, reason: 'inzet is al afgesloten' }); return; }
                        report('skip', { emptyList: true, reason: `voertuiglijst leeg (${tables}; pagina: ${page || '?'}; ${location.pathname.replace(/\d+/g, '#')}; tekst: ${body || 'leeg'})` });
                        return;
                    }
                    report('skip', { reason: shortage ? `te weinig: ${fewer(shortage)}` : `geen voertuigen beschikbaar (lijst ${listed}${fits ? `; ${fits}` : ''}${more})`, shortText: shortage, avail, caps, want });
                    return;
                }
                // Shortages on the ignore list (setting) do not stop the rest from going. On a
                // big patient mission ("24 Patiënten - 5 onbehandelde") ambulances may come in
                // parts: the patient lines ask for the rest once these have arrived.
                const big = job.bigPatients > 0 && patientCount > job.bigPatients;
                const ignored = (job.ignoreShort || []).map((n) => n.toLowerCase());
                const blocking = [...String(shortage).matchAll(/beschikbaar:\s*\d+\s+([^.\n]+)/gi)]
                    .map((m) => m[1].trim()).filter((n) => !ignored.includes(n.toLowerCase()) && !((big || job.optionalAmb) && /ambulance/i.test(n)));
                if (shortage && job.needAll && (blocking.length || !/beschikbaar:/i.test(shortage))) {
                    reset();
                    report('skip', { reason: `te weinig: ${fewer(shortage)} (de rest is er wel)`, shortText: shortage, avail, caps, want });
                    return;
                }
                // Helicopters fly: they get their own, larger limit.
                const AIR = ['23', '28', '80', '85'];
                const tooFar = (c) => dist(c) > (AIR.includes(c.getAttribute('vehicle_type_id')) ? job.airKm : job.maxKm);
                if (big) {
                    // Big patient mission: leave the far ambulances home instead of skipping it all.
                    picked.filter((c) => tooFar(c) && c.getAttribute('rtw') === '1').forEach((c) => {
                        document.querySelectorAll(`input.vehicle_checkbox[value="${c.value}"]:checked`).forEach((cb) => cb.click());
                    });
                    picked = selection();
                    if (!picked.length) { report('skip', { reason: 'alle ambulances te ver', shortText: shortage }); return; }
                }
                const isOvdg = (c) => c.getAttribute('kdow_orgl') === '1';
                if (optOvdg) {
                    // The optional OvD-G from too far stays home; the rest still goes.
                    picked.filter((c) => tooFar(c) && isOvdg(c)).forEach((c) => {
                        document.querySelectorAll(`input.vehicle_checkbox[value="${c.value}"]:checked`).forEach((cb) => cb.click());
                    });
                    picked = selection();
                    if (!picked.length) { report('skip', { reason: 'niets te sturen' }); return; }
                }
                const ovdgNote = !optOvdg ? '' : picked.some(isOvdg) ? `met OvD-G (${patientCount} patiënten)` : `zonder OvD-G (geen vrij binnen ${job.maxKm} km)`;
                if (job.dropFar && picked.some(tooFar)) {
                    // Team event in focus: the far ones stay home, the rest goes (what is left
                    // missing is kept free and tried again next minute).
                    picked.filter(tooFar).forEach((c) => {
                        document.querySelectorAll(`input.vehicle_checkbox[value="${c.value}"]:checked`).forEach((cb) => cb.click());
                    });
                    picked = selection();
                    if (!picked.length) { report('skip', { reason: `alles te ver (meer dan ${job.maxKm} km)`, shortText: shortage, avail: want, caps, want }); return; }
                }
                const far = Math.max(...picked.map(dist));
                if (picked.some(tooFar)) {
                    // Which types had to come from too far: those are the ones to buy closer by.
                    const farTypes = {};
                    picked.filter(tooFar).forEach((c) => {
                        const t = c.closest('tr')?.getAttribute('vehicle_type') || `type ${c.getAttribute('vehicle_type_id')}`;
                        farTypes[t] = (farTypes[t] || 0) + 1;
                    });
                    reset();
                    report('skip', { reason: `voertuig op ${far.toFixed(1)} km`, farTypes, shortText: shortage, avail, caps, want });
                    return;
                }

                const btn = document.getElementById('alert_btn');
                if (!btn) { reset(); report('error', { reason: 'knop Alarmeren niet gevonden' }); return; }
                const taken = await claimCars(picked.map((c) => c.value));
                if (taken.length) {
                    // The team window sent one of these meanwhile: look again in a minute.
                    reset();
                    report('wait', { reason: `${taken.length} voertuig(en) net door het andere venster gestuurd, zo opnieuw` });
                    return;
                }
                try { sessionStorage.setItem(doneKey, '1'); } catch (e) { /* ignore */ }
                // Vehicles that drove far (type, km), for Automatisch uitbreiden: new posts
                // go where they would cut the longest drives.
                const longDrives = picked.filter((c) => dist(c) > 15).sort((a, b) => dist(b) - dist(a)).slice(0, 5)
                    .map((c) => [String(c.getAttribute('vehicle_type_id')), Math.round(dist(c) * 10) / 10]);
                // Per needed kind, what this send leaves missing because none was free (team
                // events keep that free). Missing only for being too far is not kept: the
                // event would never get those.
                const missing = {};
                for (const k of needKeys) {
                    const got = picked.filter((c) => (k.startsWith('vt:') ? c.getAttribute('vehicle_type_id') === k.slice(3)
                        : c.getAttribute(k) != null && c.getAttribute(k) !== '0')).length;
                    if (want[k] - got > 0 && (avail[k] || 0) <= got) missing[k] = want[k] - got;
                }
                report('sending', { seen: Object.fromEntries(Object.entries(avail).map(([k, n]) => [k, n - (want[k] || 0)])), mode, n: picked.length, km: far, short: shortage ? fewer(shortage) : '', shortText: shortage, note: ovdgNote, ids: picked.map((c) => c.value), longDrives, missing, caps });
                btn.click();
            } catch (e) {
                ctx.err(e);
                report('error', { reason: e.message || String(e) });
            }
        }

        /* ========================================================================
         * ARRESTANTEN in a mission window. Each police car on scene with
         * arrestants has a block under its row in "Voertuigen ter plaatse":
         *   <div id="prison-select-5848090" data-vehicle-id="5848090" class="prison-select">
         *     <a data-prison-id="1769528" class="btn btn-success"
         *        href="/vehicles/5848090/gefangener/1769528?...">Politie Amersfoort-Centrum
         *        (BT 31) (Vrije cellen: 2, afstand: 6,86 km)</a> ...
         * Red buttons are full; team cells add "Afdrachtpercentage: 0%". Same
         * choice as a spraakaanvraag. One car per job: the click loads another page.
         * ==================================================================== */
        // The window lists only the nearest vehicles; "Laad ontbrekende voertuigen" adds the rest.
        // Without it, free horse trucks 26.6 km away were never seen ("te weinig: 5 Police
        // Horses" with two full trucks free in Harderwijk).
        async function loadMissing() {
            const shownEl = (el) => el.style.display !== 'none' && getComputedStyle(el).display !== 'none' && !el.closest('[style*="display: none"]');
            for (let i = 0; i < 3; i++) {
                const more = document.querySelector('a[href*="/missing_vehicles"]');
                if (!more || !shownEl(more)) break;
                const before = document.querySelectorAll('input.vehicle_checkbox').length;
                more.click();
                for (let t = 0; t < 40 && document.querySelectorAll('input.vehicle_checkbox').length === before; t++) await sleep(200);
                await sleep(300);
            }
        }

        // Own missions and team missions run side by side, each in its own hidden window. A
        // car one of them sent seconds ago can still look free in the other's window: those
        // (job.avoid) are taken out of the list before anything is chosen.
        // Right before Alarmeren: ask the controller whether these cars are still ours to send.
        // It answers one frame at a time and marks them taken at once, so two windows can never
        // both send the same car, however long ago their vehicle lists were loaded.
        // "Dooralarmeren": take a vehicle of the patient's type that is driving to another
        // mission. The tab loads its list when clicked. Returns true when it sent one.
        async function redirectOccupied(job, report, doneKey) {
            const tab = document.querySelector('a[tabload="occupied"], a[href="#occupied"]');
            if (!tab) return false;
            tab.click();
            let boxes = [];
            for (let i = 0; i < 40; i++) {
                await sleep(250);
                boxes = [...document.querySelectorAll('#occupied input.vehicle_checkbox')];
                if (boxes.length || document.querySelector('#occupied table tbody')) break;
            }
            const never = new Set([...(job.noRedirect || []), ...(job.avoid || [])].map(String));
            const c = boxes.filter((b) => b.getAttribute('vehicle_type_id') === String(job.patientVt) && !never.has(b.value))
                .sort((a, b) => Number(a.getAttribute('data-distance')) - Number(b.getAttribute('data-distance')))[0];
            if (!c) return false;
            document.querySelectorAll('input.vehicle_checkbox:checked').forEach((x) => x.click());
            c.click();
            const btn = document.getElementById('alert_btn');
            if (!btn || !c.checked) { if (c.checked) c.click(); return false; }
            const taken = await claimCars([c.value]);
            if (taken.length) { c.click(); return false; }
            try { sessionStorage.setItem(doneKey, '1'); } catch (e) { /* ignore */ }
            const from = ((c.closest('tr')?.textContent || '').replace(/\s+/g, ' ').match(/\((.+)\)\s+[\d,.]+\s*km/) || [])[1];
            report('sending', { mode: 'redirect', n: 1, km: Number(c.getAttribute('data-distance')), ids: [c.value],
                note: `doorgealarmeerd${from ? ` (was onderweg naar ${from.slice(0, 60)})` : ''}` });
            btn.click();
            return true;
        }
        function claimCars(ids) {
            return new Promise((resolve) => {
                const key = Math.random().toString(36).slice(2);
                let t = null;
                const on = (ev) => {
                    if (ev.source !== window.parent || !ev.data || !ev.data[MSG] || ev.data.claimReply !== key) return;
                    window.removeEventListener('message', on);
                    clearTimeout(t);
                    resolve(ev.data.taken || []);
                };
                window.addEventListener('message', on);
                // No answer (an older controller): go ahead as before.
                t = setTimeout(() => { window.removeEventListener('message', on); resolve([]); }, 3000);
                window.parent.postMessage({ [MSG]: true, claim: ids.map(String), key }, location.origin);
            });
        }

        function dropAvoided(ids) {
            if (!ids || !ids.length) return;
            const avoid = new Set(ids.map(String));
            document.querySelectorAll('input.vehicle_checkbox').forEach((c) => { if (avoid.has(c.value)) (c.closest('tr') || c).remove(); });
        }

        // One of our own vehicles driving to or at the mission. The owner column links the
        // owner's profile: with our user id known, only that counts (a team admin may also
        // see "terug naar post" on other players' cars). A row without any profile link
        // falls back to the "terug naar post" (backalarm) button.
        function ownRowOn(doc, me) {
            return [...doc.querySelectorAll('#mission_vehicle_driving tbody tr, #mission_vehicle_at_mission tbody tr')].some((tr) => {
                const profile = tr.querySelector('a[href*="/profile/"]');
                if (me && profile) return /\/profile\/(\d+)/.exec(profile.getAttribute('href'))?.[1] === String(me);
                return !!tr.querySelector('a[href*="/backalarm"]');
            });
        }

        /* ========================================================================
         * TEAM MISSION — another player's mission shared with the team. Exactly one
         * noodhulp (the game's own "fustw" slot, nearest first, any distance), and only when none
         * of our own vehicles is driving there or on scene: those rows have a
         * "terug naar post" (backalarm) button, which only your own vehicles get.
         * ==================================================================== */
        async function teamWorker(job, report, doneKey) {
            if (ownRowOn(document, job.me)) {
                const row = [...document.querySelectorAll('#mission_vehicle_driving tbody tr, #mission_vehicle_at_mission tbody tr')].find((tr) => ownRowOn({ querySelectorAll: () => [tr] }, job.me));
                const cells = row ? [...row.cells].map((c) => c.textContent.trim()).filter(Boolean).join(' · ') : '';
                report('skip', { reason: `eigen voertuig: ${clean(cells).slice(0, 80)}`, joined: true });
                return;
            }
            // An event that has not started yet has no Alarmeren button: skip it quietly. An
            // empty vehicle list with the button there only means all our cars are busy: that
            // goes on to "geen noodhulp vrij", which ends the round.
            if (!document.getElementById('alert_btn')) {
                report('skip', { reason: 'kan (nog) geen voertuigen ontvangen', notYet: true });
                return;
            }
            const dist = (c) => Number(c.getAttribute('data-distance')) || 0;
            // Team mission: one noodhulp ("fustw"). Team event: one vehicle, a noodhulp or an
            // ambulance ("rtw"), whichever free one is nearest. Any distance.
            const want = job.event ? { fustw: 1, rtw: 1 } : { fustw: 1 };
            const reset = () => { try { W.vehicleSelectionReset(); } catch (e) { document.querySelectorAll('input.vehicle_checkbox:checked').forEach((c) => c.click()); } };
            async function select() {
                // Types chosen in the panel ("Voertuigtypes voor teaminzetten"): the nearest
                // free vehicle of any of those types, straight from the list.
                if (job.teamTypes && job.teamTypes.length) {
                    const allowed = new Set(job.teamTypes.map(String));
                    const c = [...document.querySelectorAll('input.vehicle_checkbox')]
                        .filter((x) => allowed.has(String(x.getAttribute('vehicle_type_id'))) && !x.disabled)
                        .sort((x, y) => dist(x) - dist(y))[0];
                    if (!c) return [];
                    if (!c.checked) c.click();
                    return [c];
                }
                const el = document.createElement('a');
                el.id = 'aao_mks_team';
                el.className = 'aao_btn';
                el.style.display = 'none';
                for (const [k, v] of Object.entries({ aao_id: 'mks_team', reset: 'true', building_ids: '', equipment_mode: '1', custom: '{}', ...want })) el.setAttribute(k, String(v));
                document.body.appendChild(el);
                const realAlert = W.alert;
                W.alert = () => {}; // "Niet beschikbaar: 1 noodhulp": no popup in the hidden window
                try { W.aaoClickHandler(el); } catch (e) { ctx.warn('aaoClickHandler', e); } finally { W.alert = realAlert; el.remove(); }
                await sleep(400);
                const checked = [...new Map([...document.querySelectorAll('input.vehicle_checkbox:checked')].map((c) => [c.value, c])).values()]
                    .sort((x, y) => dist(x) - dist(y));
                // Exactly one vehicle, the nearest of the wanted kinds, whatever the game picked;
                // the rest is unticked.
                const keep = checked.filter((x) => Object.keys(want).some((k) => x.getAttribute(k) === '1')).slice(0, 1);
                checked.filter((c) => !keep.includes(c)).forEach((c) => document.querySelectorAll(`input.vehicle_checkbox[value="${c.value}"]:checked`).forEach((cb) => cb.click()));
                return keep;
            }
            dropAvoided(job.avoid);
            let picked = await select();
            // None among the nearest listed: any distance counts, so load the rest and look again.
            if (!picked.length) {
                reset();
                await loadMissing();
                dropAvoided(job.avoid);
                picked = await select();
            }
            if (!picked.length) { report('skip', { reason: job.teamTypes && job.teamTypes.length ? 'geen gekozen voertuigtype vrij' : job.event ? 'geen noodhulp of ambulance vrij' : 'geen noodhulp vrij', noCar: true }); return; }
            const btn = document.getElementById('alert_btn');
            if (!btn) { reset(); report('error', { reason: 'knop Alarmeren niet gevonden' }); return; }
            // Taken by our own missions meanwhile: leave those out and choose again, once.
            for (let i = 0; i < 2; i++) {
                const taken = await claimCars(picked.map((c) => c.value));
                if (!taken.length) break;
                reset();
                dropAvoided(taken);
                picked = await select();
                if (!picked.length || i === 1) { reset(); report('wait', { reason: 'voertuig net door je eigen inzetten gestuurd, zo opnieuw' }); return; }
            }
            const km = Math.max(...picked.map(dist)); // no distance limit for team missions
            const car = picked.map((c) => c.closest('tr')?.getAttribute('vehicle_type') || (c.getAttribute('rtw') === '1' ? 'ambulance' : 'noodhulp')).join(' + ');
            try { sessionStorage.setItem(doneKey, '1'); } catch (e) { /* ignore */ }
            report('sending', { mode: 'team', n: picked.length, km, car, ids: picked.map((c) => c.value) });
            btn.click();
        }

        async function prisonerCell(job, block, report, doneKey) {
            // The car's own row is the one above the cell list ("MD 33.01 NH-OV").
            const vid = block.getAttribute('data-vehicle-id');
            const car = clean(block.closest('tr')?.previousElementSibling?.querySelector(`a[href^="/vehicles/${vid}"]`)?.textContent || '')
                || `voertuig ${vid}`;
            if (!job.transport) { report('skip', { reason: `arrestanten wachten op een cel (${car}), spraakaanvragen afhandelen staat uit` }); return; }
            const go = (a, detail) => {
                try { sessionStorage.setItem(doneKey, '1'); } catch (e) { /* ignore */ }
                report('sending', { mode: 'cell', car, ...detail });
                a.click();
            };
            const all = destinations(block);
            const { best, why } = bestDestination(all, job);
            if (best) { go(best.a, { dest: best.name, km: best.dist, cost: best.cost }); return; }
            const need = why.vol ? 'Cellen (alles vol)' : 'Cel binnen kosten/afstand';
            const reasons = Object.entries(why).map(([k, n]) => `${n} ${k}`).join(', ') || 'geen cellen';
            // A release button for this one car if there is one, else the mission-wide
            // "Arrestant vrijlaten" (data-method="post"; jquery-ujs posts it on click).
            // Every car sees the same cells, so nothing fits for any of them.
            const release = block.querySelector('a[href$="/gefangener/-1"], a[href*="/gefangener/-1?"]')
                || document.querySelector('a[href$="/gefangene/entlassen"][data-method="post"]');
            if (job.release && release) { go(release, { release: true, dest: 'gevangenen vrijgelaten', unknownNeeds: [need] }); return; }
            report('skip', { reason: `arrestanten (${car}): geen passende cel (${reasons})`, unknownNeeds: [need], prisoners: true });
        }

        function clean(t) { return String(t).replace(/\s+/g, ' ').trim().slice(0, 160); }

        // The game's "Niet beschikbaar: 1 SIV-P of DM-P." counts what is missing, not
        // what it found: "1 SIV-P of DM-P, 1 BA-DDG" reads less like "none at all".
        // The game has no Dutch name for some preset fields and writes
        // '[missing "nl_NL.intervention_order.vehicles.<field>" translation]' instead.
        // Function declarations: the workers run before these lines are reached.
        function untranslated(t) {
            const NAMES = { hazard_response_disinfection_large: 'DB-GO, TS-GO of GOH-DC', hazard_response_disinfection: 'DB-BO, TS-BO of BOH-DC' };
            return String(t).replace(/\[missing\s+"[^"]*?\.vehicles\.(\w+)"\s+translation\]/g, (m, k) => NAMES[k] || k);
        }
        function fewer(t) {
            return clean(String(t).replace(/Niet beschikbaar:\s*/gi, '').replace(/\.\s*(?=\S)/g, ', ').replace(/\.\s*$/, ''));
        }

        // Same as the "load missing vehicles" module: click until the list stops growing.
        async function loadAllVehicles() {
            const count = () => document.querySelectorAll('input.vehicle_checkbox').length;
            let last = -1, stable = 0;
            for (let i = 0; i < 40 && stable < 3; i++) {
                const more = document.querySelector('a[href*="/missing_vehicles"]');
                if (more && !more.dataset.mksClicked) { more.dataset.mksClicked = '1'; more.click(); stable = 0; }
                await sleep(250);
                const n = count();
                stable = n === last && !document.querySelector('a[href*="/missing_vehicles"]:not([data-mks-clicked])') ? stable + 1 : 0;
                last = n;
            }
        }

        /* ========================================================================
         * CONTROLLER — map page. Picks own unattended missions, turns their
         * requirements (/einsaetze.json) into AAO slots and hands one at a
         * time to a hidden iframe.
         * ==================================================================== */
        function controller() {
            const DATA_KEY = 'mks.autoDispatch.missions.v8'; // v8: guards, care flags, patient-only, Zorgambulance and possible-patient missions
            try { GM_deleteValue('mks.autoDispatch.missions.v1'); } catch (e) { /* ignore */ }
            const DATA_MS = 24 * 3600 * 1000;

            let running = false;
            let busy = false;
            let stopped = false;
            let timer = null;
            let heartbeat = null;
            let missions = null;
            const GUARD_KEY = 'mks.autoDispatch.guards.v1';
            const CARE_KEY = 'mks.autoDispatch.care.v1';
            let careTypes;
            try { careTypes = JSON.parse(GM_getValue(CARE_KEY, 'null')) || {}; } catch (e) { careTypes = {}; }
            let guards;
            try { guards = JSON.parse(GM_getValue(GUARD_KEY, 'null')); } catch (e) { guards = null; }
            let errorStreak = 0;

            /* --------------------------------------------------------------------
             * SESSION — kept in sessionStorage, so it survives a reload of this
             * tab (auto mode resumes by itself) while a new tab starts clean.
             * A lock with a heartbeat in localStorage keeps it to one tab.
             * ------------------------------------------------------------------ */
            const SESSION_KEY = 'mks-auto-dispatch.session';
            const LOCK_KEY = 'mks-auto-dispatch.lock';
            const INSTANCE = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            const loadedAt = Date.now();
            let saved = null;
            try { saved = JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { saved = null; }
            saved = saved || {};
            const tried = new Map(saved.tried || []); // mission id or v<vehicle id> -> time of last attempt
            // Missions skipped for a shortage: id -> { n: skips in a row, at, miss: { key: need } }.
            // Each skip waits twice as long, until another job sees the missing units free.
            const shortOf = new Map();
            const SHORT_MAX_MIN = 30;
            function noteShort(id, res) {
                const seen = res.avail || res.seen;
                if (seen) {
                    for (const [wid, w] of shortOf) {
                        const keys = Object.keys(w.miss);
                        if (wid === id || !keys.length || !keys.every((k) => seen[k] >= w.miss[k])) continue;
                        // Free again: back to the normal wait, counted from its last try.
                        tried.set(wid, Math.min(tried.get(wid) || 0, w.at));
                        shortOf.delete(wid);
                    }
                }
                if (res.result !== 'skip' || res.held || !res.avail || !res.want) {
                    if (res.result === 'sent' || res.result === 'unconfirmed' || res.emptyList) shortOf.delete(id);
                    return;
                }
                const miss = {};
                for (const [k, n] of Object.entries(res.want)) if ((res.avail[k] || 0) < n) miss[k] = n;
                if (!Object.keys(miss).length) return; // too far away, not too few
                const n = ((shortOf.get(id) || {}).n || 0) + 1;
                shortOf.set(id, { n, at: Date.now(), miss });
                if (shortOf.size > 1000) shortOf.delete(shortOf.keys().next().value);
                if (holds.has(id)) return; // a big mission holding units looks again every minute
                const wait = Math.max(ctx.cfg.retryMin, Math.min(SHORT_MAX_MIN, ctx.cfg.retryMin * 2 ** (n - 1)));
                tried.set(id, Date.now() + (wait - ctx.cfg.retryMin) * 60000);
            }
            // The quick lane's own "leave it for a while" (after a send, or while units drive
            // there). Kept apart from tried: when such a mission turns red (its patient needs an
            // ambulance), the main round must not be held back too.
            const quickHold = new Map();
            const onQuickHold = (e) => { const t = quickHold.get(e.getAttribute('mission_id')); return !!t && t > Date.now(); };
            // How often in a row the quick lane found nothing to send: each time it waits twice
            // as long (10, 20, 40, 60 min). A sent Besteld vervoer can stay open for hours.
            const quickEmpty = new Map();
            // Team missions we joined (sent our noodhulp, or found our own vehicle there): id -> when.
            // Kept over reloads: our car may have left for a cell while the mission goes on.
            const teamDone = new Map(saved.teamJoined || []); // (teamDone of older versions is not trusted)
            const sent = saved.sent || [];            // send times, for the hourly cap
            const log = (saved.log || []).map((l) => ({ ...l, at: new Date(l.at) }));
            const stats = { sent: 0, skipped: 0, errors: 0, transports: 0, ...(saved.stats || {}) };
            // Kept across reloads, or a reload (beta update, memory recycle) let an ended hold
            // start over: Rietkapbrand held an OvD-P from 15:11 to 15:49.
            const holds = new Map(saved.holds || []); // mission id -> { until, name, credits, keys: { key: { cap, need } } }
            const holdExpired = new Map(saved.holdExpired || []); // mission id -> when its hold ran out
            // Event focus: what each open team event still misses: id -> { at, name, credits, keys: { key: { need, cap } } }.
            const eventNeeds = new Map(saved.eventNeeds || []);

            function saveSession() {
                const now = Date.now();
                try {
                    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
                        running, stats, sent,
                        tried: [...tried].filter(([, t]) => now - t < 3 * 3600000),
                        holds: [...holds].filter(([, h]) => h.until > now),
                        holdExpired: [...holdExpired].filter(([, t]) => now - t < 3 * 3600000),
                        teamJoined: [...teamDone].filter(([, t]) => now - t < 12 * 3600000),
                        eventNeeds: [...eventNeeds].filter(([, e]) => now - e.at < 30 * 60000),
                        log: log.slice(0, 100),
                    }));
                } catch (e) { /* ignore */ }
            }

            // Another live auto mode (other tab), or null.
            function lockHolder() {
                try {
                    const l = JSON.parse(localStorage.getItem(LOCK_KEY));
                    return l && l.inst !== INSTANCE && Date.now() - l.at < 15000 ? l : null;
                } catch (e) { return null; }
            }
            const takeLock = () => { try { localStorage.setItem(LOCK_KEY, JSON.stringify({ inst: INSTANCE, at: Date.now() })); } catch (e) { /* ignore */ } };
            function releaseLock() {
                try {
                    const l = JSON.parse(localStorage.getItem(LOCK_KEY));
                    if (l && l.inst === INSTANCE) localStorage.removeItem(LOCK_KEY);
                } catch (e) { /* ignore */ }
            }
            const onPageHide = () => { saveSession(); releaseLock(); };
            window.addEventListener('pagehide', onPageHide);

            function addLog(name, text, tone) {
                log.unshift({ at: new Date(), name, text, tone });
                if (log.length > 200) log.pop();
                saveSession();
                ctx.refresh();
            }

            /* --------------------------------------------------------------------
             * TRANSPORT REQUESTS — vehicles in status 5, oldest first. Filled
             * from /api/vehicles, then kept current by the game's radio messages
             * (same hook as the Verbeterde spraakaanvragen module).
             * ------------------------------------------------------------------ */
            const talk = new Map(); // vehicle id -> { caption, since }
            let talkLoaded = 0;
            async function loadTalk() {
                const list = await fetch('/api/vehicles', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : []));
                const now = Date.now();
                const live = new Set();
                for (const v of list) {
                    if (v.fms_real !== 5) continue;
                    live.add(String(v.id));
                    if (!talk.has(String(v.id))) talk.set(String(v.id), { caption: v.caption, since: now });
                }
                for (const id of [...talk.keys()]) if (!live.has(id)) talk.delete(id);
                talkLoaded = now;
            }
            let radioTries = 0;
            (function hookRadio() {
                const orig = W.radioMessage;
                if (typeof orig !== 'function') {
                    if (++radioTries <= 30 && !stopped) setTimeout(hookRadio, 1000);
                    return;
                }
                W.radioMessage = function (msg) {
                    try {
                        if (!stopped && msg && msg.type === 'vehicle_fms' && (msg.user_id == null || msg.user_id === W.user_id)) {
                            const id = String(msg.id);
                            if (Number(msg.fms_real) === 5) { if (!talk.has(id)) talk.set(id, { caption: msg.caption || id, since: Date.now() }); } else talk.delete(id);
                        }
                    } catch (e) { ctx.warn('radio hook failed', e); }
                    return orig.apply(this, arguments);
                };
            })();

            /* --------------------------------------------------------------------
             * NEEDS — every reason a mission could not be (fully) sent, kept
             * across sessions, so the dashboard shows which vehicle types to buy.
             *   short: the game had none of that type available
             *   far:   only available beyond the maximum distance
             *   other: a requirement this script cannot send (training, equipment)
             * Each mission counts once per type, however often it is retried.
             * ------------------------------------------------------------------ */
            const NEEDS_KEY = 'mks.autoDispatch.needs.v1';
            const UNKNOWN_LABEL = {
                wildfire_equipment: 'Natuurbrandbestrijding uitrusting', railway_material: 'Spoormaterieel',
                search_and_rescue_engine: 'TS-USAR', search_and_rescue_equipment: 'USAR uitrusting', rescue_dog_units: 'Speurhonden',
            };
            let needs;
            try { needs = JSON.parse(GM_getValue(NEEDS_KEY, 'null')); } catch (e) { needs = null; }
            if (!needs || !needs.types) needs = { since: Date.now(), types: {}, other: {} };
            const saveNeeds = () => { try { GM_setValue(NEEDS_KEY, JSON.stringify(needs)); } catch (e) { ctx.warn('needs not saved', e); } };

            // Where the mission being handled is ([lat, lon]) and what it pays, set by the
            // loop. Stored per need as [lat, lon, time, credits], so the expansion module
            // knows where to buy and how many credits a shortage blocked.
            let curPos = null;
            let curCredits = 0;
            function addNeed(kind, name, units, id, missionName) {
                const bucket = kind === 'other' ? needs.other : needs.types;
                const t = bucket[name] || (bucket[name] = { missions: 0, short: 0, far: 0, units: 0, ids: [], last: 0, example: '' });
                if (t.ids.includes(id)) return;
                t.ids.push(id);
                if (t.ids.length > 100) t.ids.shift();
                t.missions++;
                if (kind === 'short') t.short++;
                if (kind === 'far') t.far++;
                t.units += units || 0;
                t.last = Date.now();
                t.example = missionName;
                t.credits = (t.credits || 0) + (curCredits || 0);
                if (curPos) {
                    t.pos = t.pos || [];
                    t.pos.push([...curPos, Date.now(), curCredits || 0]);
                    if (t.pos.length > 200) t.pos.shift();
                }
            }

            /* --------------------------------------------------------------------
             * EVENTS — one line per mission or transport handled, the last 3000,
             * kept across sessions. Read by the expansion module, and on the page
             * as window.mksAutoData so it can be inspected from outside.
             * ------------------------------------------------------------------ */
            const EVENTS_KEY = 'mks.autoDispatch.events.v1';
            let events;
            try { events = JSON.parse(GM_getValue(EVENTS_KEY, '[]')) || []; } catch (e) { events = []; }
            let eventsTimer = null;
            function recordEvent(e) {
                events.push({ t: Date.now(), ...e });
                if (events.length > 3000) events.splice(0, events.length - 3000);
                clearTimeout(eventsTimer);
                eventsTimer = setTimeout(() => { try { GM_setValue(EVENTS_KEY, JSON.stringify(events)); } catch (x) { ctx.warn('events not saved', x); } }, 2000);
            }
            // Team missions and team events (#mission_list_alliance_event): both get one noodhulp.
            // Also the team's planned missions (Geplande inzetten van het team): like an event,
            // one noodhulp or ambulance, whichever free one is nearest.
            const TEAM_LISTS = '#mission_list_alliance .missionSideBarEntry[mission_id], #mission_list_alliance_event .missionSideBarEntry[mission_id], #mission_list_sicherheitswache_alliance .missionSideBarEntry[mission_id]';
            const isEvent = (e) => !!e.closest('#mission_list_alliance_event, #mission_list_sicherheitswache_alliance');
            /* New missions per hour (spawn rate): ids seen for the first time in our own
             * lists. Kept over reloads; after a gap of more than 10 minutes the missions
             * already in the list count as old, not as new. */
            const SEEN_KEY = 'mks.autoDispatch.seen.v1';
            let seen = null;
            try { seen = JSON.parse(GM_getValue(SEEN_KEY, 'null')); } catch (e) { seen = null; }
            let seenBaseline = !seen || !seen.at || Date.now() - seen.at > 10 * 60000;
            if (seenBaseline) seen = { at: 0, since: Date.now(), ids: {} };
            function trackSpawns() {
                const now = Date.now();
                const listed = new Set([...document.querySelectorAll('#mission_list .missionSideBarEntry[mission_id], #mission_list_krankentransporte .missionSideBarEntry[mission_id]')]
                    .map((e) => e.getAttribute('mission_id')));
                for (const id of listed) if (!(id in seen.ids)) seen.ids[id] = seenBaseline ? 0 : now;
                seenBaseline = false;
                for (const [id, t] of Object.entries(seen.ids)) if ((t === 0 && !listed.has(id)) || (t && now - t > 3 * 3600000)) delete seen.ids[id];
                seen.at = now;
                try { GM_setValue(SEEN_KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
            }
            const spawned1h = () => { const c = Date.now() - 3600000; return Object.values(seen.ids).filter((t) => t > c).length; };
            const spawnSince = () => seen.since || Date.now();
            setInterval(trackSpawns, 15000);
            setTimeout(trackSpawns, 3000);

            W.mksAutoData = {
                get needs() { return needs; },
                get spawned1h() { return spawned1h(); },
                get events() { return events; },
                get stats() { return stats; },
                get holds() { return [...holds].map(([id, h]) => ({ id, ...h })); },
                get running() { return running; },
                get log() { return log; },
                get team() {
                    return { on: !!ctx.cfg.teamMissions, busy: teamBusy, pausedUntil: teamPauseUntil || null, joined: teamDone.size,
                        listed: document.querySelectorAll(TEAM_LISTS).length,
                        events: [...document.querySelectorAll(TEAM_LISTS)].filter(isEvent).length,
                        hidden: [...document.querySelectorAll(TEAM_LISTS)].filter((e) => getComputedStyle(e).display === 'none').length };
                },
            };

            // "Niet beschikbaar: 1 AT-Commandant. Niet beschikbaar: 2 TS 8/9. "
            function recordShortage(text, id, name) {
                if (!text) return;
                let hit = false;
                for (const m of String(text).matchAll(/beschikbaar:\s*(\d+)\s+([^.\n]+)/gi)) {
                    addNeed('short', m[2].trim(), Number(m[1]), id, name);
                    hit = true;
                }
                if (!hit) addNeed('short', clean(text), 0, id, name);
            }

            function recordResult(res, id, name) {
                recordShortage(res.shortText, id, name);
                (res.unknownNeeds || []).forEach((u) => addNeed('other', u, 0, id, name));
                for (const [type, n] of Object.entries(res.farTypes || {})) addNeed('far', type, n, id, name);
                saveNeeds();
            }

            // /einsaetze.json is ~2.7 MB: keep only the requirements, once a day.
            let dataRefreshedAt = 0;
            async function loadMissions() {
                if (missions) return missions;
                try {
                    const c = JSON.parse(GM_getValue(DATA_KEY, 'null'));
                    if (c && Date.now() - c.at < DATA_MS) return (missions = c.m);
                } catch (e) { /* refetch */ }
                ctx.status('Inzetgegevens ophalen…', { tone: 'busy', dock: true });
                const res = await fetch('/einsaetze.json', { credentials: 'same-origin' });
                if (!res.ok) throw new Error(`/einsaetze.json: ${res.status}`);
                const m = {};
                const g = {};
                const care = {};
                for (const e of await res.json()) {
                    // Planned missions (guard_mission): how long they keep the units.
                    if (e.additional && e.additional.guard_mission) g[e.id] = { hours: (e.additional.duration || 0) / 3600 };
                    // Missions whose responders need care: Verzorgers will be asked for.
                    if (e.additional && e.additional.care_includes_staff_members) care[e.id] = 1;
                    // Ambulance-only missions: no requirements, just patients (Hyperventilatie,
                    // Klaplong, …). How many ambulances at least.
                    if (e.additional && e.additional.possible_patient && !Object.keys(e.requirements || {}).length) care[`p:${e.id}`] = e.additional.possible_patient_min || 1;
                    if (e.additional && e.additional.allow_ktw_instead_of_rtw) care[`k:${e.id}`] = 1; // a Zorgambulance may go too
                    // Always a patient from the start next to other requirements (Acute buikpijn
                    // door stomp: 1 police car + 1 patient): an ambulance has to go along.
                    // Also when the patient only comes at the end (Liftopsluiting): sending the
                    // ambulance along is faster than waiting for it to be asked for.
                    if (e.additional && e.additional.possible_patient && Object.keys(e.requirements || {}).length) care[`m:${e.id}`] = e.additional.possible_patient_min || 1;
                    // Towing missions have no requirements: the cars to tow are in
                    // "additional" (cars = Berger-K, trucks = Berger-G).
                    const r = { ...(e.requirements || {}) };
                    const add = e.additional || {};
                    if (add.possible_crashed_car_max) r.car_carrier = Math.max(r.car_carrier || 0, add.possible_crashed_car_max);
                    if (add.possible_crashed_car_large_max) r.car_carrier_large = Math.max(r.car_carrier_large || 0, add.possible_crashed_car_large_max);
                    m[e.id] = r;
                }
                GM_setValue(DATA_KEY, JSON.stringify({ at: Date.now(), m }));
                GM_setValue(GUARD_KEY, JSON.stringify(g));
                GM_setValue(CARE_KEY, JSON.stringify(care));
                careTypes = care;
                guards = g;
                return (missions = m);
            }

            const attr = (el, n) => (el.getAttribute(n) || '').replace(/^null$/, '');
            function keyOf(entry) {
                const idx = attr(entry, 'data-overlay-index');
                const ov = attr(entry, 'data-additive-overlays');
                return `${entry.getAttribute('mission_type_id')}${idx !== '' ? `-${idx}` : ''}${ov ? `/${ov}` : ''}`;
            }

            // Training keys as the game's education filter names them.
            const EDUCATION = { wildfire: 'Handcrew', care_service: 'Verzorger', clean_service: 'Hygiënemedewerker',
                hazard_material_response: 'Gevaarlijke Stoffen Eenheid', hazard_suits_response: 'Ontsmettings Eenheid', wechsellader: 'Brandweerchauffeur-zwaar' };

            // Requirements -> { slots, vt } plus readable names of what cannot be sent.
            function plan(req) {
                const slots = {}, vt = {}, vtCaptions = {}, unknown = [];
                let trained = [];
                for (const [k, v] of Object.entries(req)) {
                    if (k === 'personnel_educations' && v && typeof v === 'object') { trained = Object.entries(v); continue; }
                    if (typeof v !== 'number') { unknown.push(UNKNOWN_LABEL[k] || k); continue; }
                    if (v <= 0) continue;
                    const to = MAP[k];
                    if (!to) unknown.push(UNKNOWN_LABEL[k] || k);
                    else if (to.startsWith('vt:')) {
                        const id = to.slice(3);
                        vt[id] = (vt[id] || 0) + v;
                        vtCaptions[id] = VT_CAPTION[id] || id;
                    } else slots[to] = (slots[to] || 0) + v;
                }
                const out = { slots, vt, vtCaptions, unknown };
                // Trained personnel last, so a vehicle already required counts toward it.
                addPersonnel(out, trained, (e, n) => `Opleiding ${EDUCATION[e] || e} (${n} pers.)`);
                return horsesToTrucks(out);
            }

            // The red "Missende voertuigen" box the game also shows in the mission list.
            const sidebarMissing = (e) => (document.getElementById(`mission_missing_${e.getAttribute('mission_id')}`)?.textContent || '').replace(/\s+/g, ' ').trim();

            // "We benodigen: ..." under the mission in the list: one red line per patient,
            // or with many patients one summary line ("8x We benodigen: OvD-G").
            const sidebarPatients = (e) => [...document.querySelectorAll(`#mission_patients_${e.getAttribute('mission_id')} .alert-danger`)]
                .filter((x) => x.style.display !== 'none').map((x) => x.textContent).join(' ').replace(/\s+/g, ' ').trim();

            // "Arrestanten moeten vervoerd worden." in the list: a police car is (or will
            // be) stuck there until it gets a cell.
            const prisonersWaiting = (e) => /arrestanten moeten/i.test(sidebarMissing(e));
            // A started mission that only waits for patient care (ambulance, MMT, OvD-G): the
            // patient window's work, so it does not queue behind the big new missions.
            const patientOnly = (e) => ctx.cfg.patients && e.getAttribute('data-mission-state-filter') !== 'unattended'
                && !sidebarMissing(e) && !!sidebarPatients(e) && !PATIENT_VT[e.getAttribute('mission_type_id')];

            function candidates() {
                const now = Date.now();
                return [...document.querySelectorAll('#mission_list .missionSideBarEntry[mission_type_id]')].filter((e) => {
                    const red = ctx.cfg.topUp && (sidebarMissing(e) || (ctx.cfg.patients && sidebarPatients(e)));
                    if (e.getAttribute('data-mission-state-filter') !== 'unattended' && !red) return false;
                    // Arrestants also on hidden missions: our own car is blocked there.
                    if (ctx.cfg.onlyVisible && getComputedStyle(e).display === 'none' && !(ctx.cfg.transport && prisonersWaiting(e))) return false;
                    const t = tried.get(e.getAttribute('mission_id'));
                    return !t || now - t > ctx.cfg.retryMin * 60000;
                }).filter((e) => !(ctx.cfg.quickLane && !ctx.cfg.singleCar && !onQuickHold(e) && (isQuick(e) || isTopUp(e))))
                    .filter((e) => !(ctx.cfg.patientLane && patientOnly(e)))
                    .sort((a, b) => (ctx.cfg.transport ? prisonersWaiting(b) - prisonersWaiting(a) : 0)
                    || creditsOf(b) - creditsOf(a)) // arrestants first (a cell takes seconds), then big missions
                    .concat(plannedCandidates(now));
            }
            // "Geplande inzetten": after the normal ones, shortly before their start, when
            // they pay enough per unit per hour and need none of the rare units.
            const startsIn = (e) => {
                const t = (e.textContent.match(/Begint in:\s*(?:(\d+):)?(\d+):(\d+)/) || []);
                return t[0] ? ((Number(t[1] || 0) * 60 + Number(t[2])) * 60 + Number(t[3])) * 1000 : 0;
            };
            const isPlanned = (e) => !!e.closest('#mission_list_sicherheitswache');
            function plannedCandidates(now) {
                if (!ctx.cfg.planned || !missions || !guards) return [];
                const skip = String(ctx.cfg.plannedSkip || '').split(',').map((x) => x.trim()).filter(Boolean);
                return [...document.querySelectorAll('#mission_list_sicherheitswache .missionSideBarEntry[mission_type_id]')].filter((e) => {
                    if (e.getAttribute('data-mission-state-filter') !== 'unattended' && !sidebarMissing(e)) return false;
                    const t = tried.get(e.getAttribute('mission_id'));
                    if (t && now - t < ctx.cfg.retryMin * 60000) return false;
                    if (startsIn(e) > ctx.cfg.plannedLead * 60000) return false;
                    const type = e.getAttribute('mission_type_id');
                    const r = missions[keyOf(e)] || missions[type];
                    const gd = guards[keyOf(e)] || guards[type];
                    if (!r || !gd || !gd.hours) return false;
                    if (Object.keys(r).some((k) => skip.includes(k) && r[k])) return false;
                    const units = Object.entries(r).filter(([k, v]) => typeof v === 'number' && !/_needed|_amount|pump/.test(k)).reduce((sum, [, v]) => sum + v, 0) || 1;
                    return creditsOf(e) / (units * gd.hours) >= ctx.cfg.plannedMin;
                }).sort((a, b) => startsIn(a) - startsIn(b));
            }

            const titleOf = (e) => {
                try { return JSON.parse(e.getAttribute('data-sortable-by')).caption; } catch (x) { return e.getAttribute('search_attribute') || e.getAttribute('mission_id'); }
            };
            // "TS-BO, TS-GO" (setting) -> vehicle type ids, via the full type names.
            const ownJobOnly = () => String(ctx.cfg.ownJobOnly || '').split(',').map((n) => VT_BY_NAME.get(normName(n))).filter((id) => id != null);
            const creditsOf = (e) => {
                try { return Number(JSON.parse(e.getAttribute('data-sortable-by')).average_credits) || 0; } catch (x) { return 0; }
            };

            /* --------------------------------------------------------------------
             * HOLDS — a big mission that has to wait (something short) holds its
             * rare vehicles (rareMax or fewer free, missing ones too), so smaller
             * missions do not take them in the meantime. A hold ends when the
             * mission is sent or gone, or after holdMin, so nothing stays stuck.
             * ------------------------------------------------------------------ */
            const HOLD_NEVER = ['rtw', 'fustw', 'fire', 'gwl2wasser', 'rw', 'wasser_amount', 'foam_amount', 'water_damage_pump_value'];
            // What bigger waiting missions hold: { key: { by, need } }, needs added up.
            function reservedFor(id, credits, own) {
                const now = Date.now();
                const out = {};
                if (own && ctx.cfg.eventFocus && ctx.cfg.teamMissions) {
                    for (const [eid, e] of eventNeeds) {
                        if (now - e.at > 30 * 60000 || !document.getElementById(`mission_${eid}`)) { eventNeeds.delete(eid); continue; }
                        for (const [k, v] of Object.entries(e.keys)) {
                            if (!out[k]) out[k] = { by: `teamevenement ${e.name}`, need: 0, ids: [] };
                            out[k].need += v.need;
                            out[k].ids.push(eid);
                        }
                    }
                }
                for (const [hid, h] of holds) {
                    if (h.until < now) { holdExpired.set(hid, now); holds.delete(hid); continue; }
                    if (!document.getElementById(`mission_${hid}`)) { holds.delete(hid); continue; }
                    // Only worth it for a clearly bigger mission: twice the credits or more. A
                    // 7,190 garage fire held units back from 6,000 missions for no gain.
                    if (hid === id || h.credits < credits * 2) continue;
                    for (const [k, v] of Object.entries(h.keys)) {
                        if (!out[k]) out[k] = { by: `${h.name} (${ctx.nl(h.credits)} cr)`, need: 0, ids: [] };
                        out[k].need += v.need;
                        out[k].ids.push(hid);
                    }
                }
                return out;
            }
            // A hold adds up the credits of the missions it keeps waiting. Once those together
            // are worth more than the big mission, the hold ends (and is not set again for a
            // while): one 57k Dieseltrein held back missions worth 157k that were never sent.
            function noteBlocked(res, id, credits) {
                for (const hid of res.heldIds || []) {
                    const h = holds.get(hid);
                    if (!h) continue;
                    h.blocked = h.blocked || {};
                    h.blocked[id] = Math.max(Number(credits) || 0, 1);
                    const total = Object.values(h.blocked).reduce((a, b) => a + b, 0);
                    if (total > h.credits) {
                        holds.delete(hid);
                        holdExpired.set(hid, Date.now());
                        addLog(h.name, `niet meer bewaard: wachtende inzetten samen ${ctx.nl(total)} cr, meer dan deze inzet (${ctx.nl(h.credits)} cr)`, 'idle');
                        // The mission it kept waiting goes again in a minute.
                        tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
                    }
                }
            }
            // A mission whose hold ran out is not held again for twice the hold time: before
            // this, it was held again on its next try and kept rare vehicles idle for an hour
            // (Brand in ziekenhuis held an OvD-P from 12:34 while 13 missions waited).
            // Event focus: remember what an event still misses after this round (nothing: done).
            function noteEventNeeds(id, name, credits, res) {
                let keys = null;
                if (res.missing) keys = res.missing;
                else if (res.want && res.avail) {
                    keys = {};
                    for (const [k, n] of Object.entries(res.want)) if (n - (res.avail[k] || 0) > 0) keys[k] = n - (res.avail[k] || 0);
                }
                if (res.covered || (keys && !Object.keys(keys).length)) { eventNeeds.delete(id); return; }
                if (!keys) return;
                const caps = res.caps || {};
                eventNeeds.set(id, { at: Date.now(), name, credits, keys: Object.fromEntries(Object.entries(keys).map(([k, n]) => [k, { need: n, cap: caps[k] || k }])) });
            }
            function updateHold(id, name, credits, res) {
                if (res.result === 'sent' || res.result === 'unconfirmed') { holds.delete(id); return; }
                const out = holdExpired.get(id);
                if (out && Date.now() - out < ctx.cfg.holdMin * 2 * 60000) return;
                if (res.result !== 'skip' || !res.avail || !(ctx.cfg.bigCredits > 0) || credits < ctx.cfg.bigCredits) return;
                const keys = {};
                for (const [k, n] of Object.entries(res.avail)) {
                    // Plain units (ambulances, fire engines, police cars) are only "rare" for a
                    // moment when many are out: holding them starved a dozen missions for one
                    // 10k Brand in kantoorgebouw. Only specialist units are held.
                    if (HOLD_NEVER.includes(k)) continue;
                    if (n <= ctx.cfg.rareMax) keys[k] = { cap: (res.caps && res.caps[k]) || k, need: (res.want && res.want[k]) || 1 };
                }
                if (!Object.keys(keys).length) return;
                // The end time is set once: retries do not keep a hold alive forever.
                const known = holds.get(id);
                holds.set(id, { until: known ? known.until : Date.now() + ctx.cfg.holdMin * 60000, name, credits, keys });
                // Look again in a minute, to catch a held vehicle as soon as it is back.
                tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
            }

            /* UNCREWED VEHICLES — the status 6 blocking is switched off (it also caught vehicles
             * that had crew). Whatever it put out of service is put back (status 2), once. */
            const BLOCK_KEY = 'mks.autoDispatch.uncrewed.v1';
            async function releaseUncrewed() {
                let m;
                try { m = JSON.parse(GM_getValue(BLOCK_KEY, '{}')) || {}; } catch (e) { m = {}; }
                for (const vid of Object.keys(m)) {
                    try {
                        const v = await fetch(`/api/vehicles/${vid}`, { credentials: 'same-origin' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
                        if (v && Number(v.fms_real) === 6) {
                            await fetch(`/vehicles/${vid}/set_fms/2`, { credentials: 'same-origin' });
                            addLog(v.caption || `voertuig ${vid}`, 'weer in dienst (status 6 van Auto-alarmeren opgeheven)', 'ok');
                        }
                    } catch (e) { ctx.warn('release uncrewed', e); }
                }
                try { GM_setValue(BLOCK_KEY, '{}'); } catch (e) { /* ignore */ }
            }
            setTimeout(() => releaseUncrewed(), 20000);

            // One mission in a hidden iframe. Resolves with the worker's report.
            // Mission jobs running right now in either loop, so maxPerHour holds for both together.
            let inFlight = 0;
            function runJob(job) {
                const counts = job.kind !== 'transport';
                if (counts) inFlight++;
                return runFrame(job).finally(() => { if (counts) inFlight--; });
            }
            // The mission heading without the scripts and links inside it (the pumpkin's click
            // handler sits in the h1 and ended up in log names).
            function missionTitle(doc) {
                const h = doc.getElementById('missionH1');
                if (!h) return '';
                const c = h.cloneNode(true);
                c.querySelectorAll('script, style, a').forEach((x) => x.remove());
                return c.textContent.replace(/\s+/g, ' ').trim();
            }
            // Found-object event (santa, candy, pumpkin, ...): the item next to the mission name is
            // always #easter-egg-link, whatever the season. Its click POSTs to claim_found_object
            // (the link's own href, ..._sync, only answers GET). Try once per mission.
            const foundObjectTried = new Set();
            function claimFoundObject(id, doc, name) {
                if (!doc || foundObjectTried.has(String(id))) return;
                if (!doc.getElementById('easter-egg-link')) return;
                foundObjectTried.add(String(id));
                name = name || missionTitle(doc);
                const token = document.querySelector('meta[name=csrf-token]')?.content || '';
                fetch(`/missions/${id}/claim_found_object`, { method: 'POST', credentials: 'same-origin',
                    headers: { 'X-CSRF-Token': token, 'X-Requested-With': 'XMLHttpRequest' } })
                    .then((r) => addLog(name || `inzet ${id}`, r.ok ? 'evenementvoorwerp gevonden' : `evenementvoorwerp ophalen niet gelukt (${r.status})`, r.ok ? 'ok' : 'warn'))
                    .catch(() => {});
            }
            function runFrame(job) {
                return new Promise((resolve) => {
                    const frame = document.createElement('iframe');
                    if (job.kind !== 'transport') {
                        frame.addEventListener('load', () => { try { claimFoundObject(job.id, frame.contentDocument); } catch (e) { /* ignore */ } });
                    }
                    frame.name = WORKER + JSON.stringify(job);
                    frame.setAttribute('aria-hidden', 'true');
                    frame.tabIndex = -1;
                    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;height:900px;border:0;visibility:hidden;pointer-events:none';
                    let result = null;
                    let finish, poll;
                    let done = false;
                    const cleanup = (r) => {
                        if (done) return;
                        done = true;
                        clearTimeout(finish);
                        clearInterval(poll);
                        window.removeEventListener('message', onMsg);
                        setTimeout(() => frame.remove(), 200);
                        resolve(r);
                    };
                    const transport = job.kind === 'transport';
                    function onMsg(ev) {
                        if (ev.origin !== location.origin || ev.source !== frame.contentWindow || !ev.data || !ev.data[MSG]) return;
                        if (ev.data.claim) {
                            // Check and mark in one go (one message at a time): see claimCars().
                            avoidCars();
                            const taken = ev.data.claim.filter((v) => recentCars.has(v));
                            if (!taken.length) ev.data.claim.forEach((v) => recentCars.set(v, Date.now()));
                            ev.source.postMessage({ [MSG]: true, claimReply: ev.data.key, taken }, location.origin);
                            return;
                        }
                        result = ev.data;
                        if (result.result !== 'sending') return cleanup(result);
                        (result.ids || []).forEach((v) => recentCars.set(String(v), Date.now()));
                        if (result.mode === 'redirect') noteRedirected(result.ids || []);
                        // Confirmed by our own list (mission no longer red, vehicle no longer
                        // status 5) or by the page the frame lands on afterwards. A top-up
                        // starts from a mission that is not red, so it waits for the page.
                        clearTimeout(finish);
                        finish = setTimeout(() => cleanup({ ...result, result: 'unconfirmed' }), 20000);
                        poll = setInterval(() => {
                            if (transport) { if (!talk.has(String(job.id))) cleanup({ ...result, result: 'sent' }); return; }
                            if (result.mode !== 'full' || job.team) return;
                            const entry = document.getElementById(`mission_${job.id}`);
                            if (!entry || entry.getAttribute('data-mission-state-filter') !== 'unattended') cleanup({ ...result, result: 'sent' });
                        }, 500);
                        frame.addEventListener('load', () => {
                            let ok = false;
                            try {
                                // A team mission always has other players' rows: only our own counts.
                                ok = result.mode === 'cell' || (transport
                                    ? /^\/vehicles\/\d+\/(patient|gefangener)\/-?\d+/.test(frame.contentWindow.location.pathname)
                                    : job.team || job.single ? ownRowOn(frame.contentDocument, job.me)
                                        : !!frame.contentDocument.querySelector('#mission_vehicle_driving tbody tr, #mission_vehicle_at_mission tbody tr'));
                            } catch (e) { /* ignore */ }
                            if (ok) cleanup({ ...result, result: 'sent' });
                        }, { once: true });
                    }
                    window.addEventListener('message', onMsg);
                    finish = setTimeout(() => cleanup({ result: 'error', reason: `${transport ? 'voertuigvenster' : 'alarmeervenster'} reageerde niet (60 s)` }), 60000);
                    frame.src = transport ? `/vehicles/${job.id}` : `/missions/${job.id}`;
                    document.body.appendChild(frame);
                });
            }

            // Answer transport requests first: they keep ambulances and police cars busy.
            async function transports() {
                if (!ctx.cfg.transport) return;
                if (Date.now() - talkLoaded > 5 * 60000) await loadTalk();
                const now = Date.now();
                const todo = [...talk].sort((a, b) => a[1].since - b[1].since)
                    .filter(([vid]) => { const t = tried.get(`v${vid}`); return !t || now - t > ctx.cfg.retryMin * 60000; });
                for (const [vid, v] of todo) {
                    if (!running || stopped) return;
                    tried.set(`v${vid}`, Date.now());
                    status(`Spraakaanvraag: ${v.caption}`, 'busy');
                    const res = await runJob({ kind: 'transport', id: vid, token: Date.now(), destCost: Number(ctx.cfg.destCost),
                        destKm: Number(ctx.cfg.destKm), ownKm: Number(ctx.cfg.ownKm), release: ctx.cfg.release, anyDept: ctx.cfg.anyDept });
                    curPos = null;
                    curCredits = 0;
                    recordResult(res, `v${vid}`, v.caption);
                    recordEvent({ kind: 'transport', vehicle: vid, name: v.caption, result: res.result, mode: res.mode, dest: res.dest, km: res.km, cost: res.cost, reason: res.reason, page: res.page, noDept: res.noDept });
                    if (res.result === 'sent' || res.result === 'unconfirmed') {
                        stats.transports++;
                        errorStreak = 0;
                        talk.delete(vid);
                        const where = res.mode === 'release' ? res.dest
                            : `naar ${res.dest}${isNaN(res.km) ? '' : `, ${Number(res.km).toFixed(1)} km`}${res.cost ? `, ${res.cost}%` : ''}${res.noDept ? ', zonder afdeling' : ''}`;
                        addLog(v.caption, `${res.result === 'sent' ? '' : '(niet bevestigd) '}${where}`, res.mode === 'release' ? 'warn' : 'ok');
                    } else if (res.result === 'skip' && res.gone) {
                        // Logged, not silent: a page we cannot read looked like this before.
                        talk.delete(vid);
                        addLog(v.caption, res.reason, 'idle');
                    } else if (res.result === 'skip') {
                        stats.skipped++;
                        errorStreak = 0;
                        addLog(v.caption, `spraakaanvraag blijft staan: ${res.reason}`, 'warn');
                    } else {
                        stats.errors++;
                        addLog(v.caption, `fout: ${res.reason}`, 'error');
                        if (++errorStreak >= 3) { threeErrors(res.reason); return; }
                    }
                    await sleep(ctx.cfg.pauseSec * 1000);
                }
            }

            // Mission done except for its patients (bar at 100%): our other units there or on
            // the way are only waiting, so send them back to their posts. Patient units
            // (ambulances, OvD-G, MMT, Lifeliner, rapid responders) stay. Missions with
            // arrestants are left alone: the police cars there carry them.
            const KEEP_ON_SCENE = new Set(Object.entries(VT_NAMES)
                .filter(([n]) => /ambulance|lifeliner|mmt|geneesk|rapid responder|\bnht\b|\bggb\b/i.test(n)).map(([, id]) => String(id)));
            const sentBack = new Map(); // mission id -> when we last looked
            // The bar shows the work still to do: 100% = not started, 0% = done. A mission
            // whose bar is at 0% and is still open only waits for its patients (Brand in
            // hotel: 0%, 6 ambulances on the way). An empty width (just created) is not 0%.
            const isDone = (bar) => !!bar && /^\s*0(\.0+)?%\s*$/.test(bar.style.width || '');
            async function sendBackDone() {
                if (!ctx.cfg.sendBack) return;
                const done = [...document.querySelectorAll('#mission_list .missionSideBarEntry[mission_id]')].filter((e) => {
                    const bar = document.getElementById(`mission_bar_${e.getAttribute('mission_id')}`);
                    return isDone(bar);
                });
                let looked = 0;
                for (const e of done) {
                    const id = e.getAttribute('mission_id');
                    if (Date.now() - (sentBack.get(id) || 0) < 3 * 60000) continue;
                    if (++looked > 5 || !running || stopped) break;
                    sentBack.set(id, Date.now());
                    try {
                        const r = await fetch(`/missions/${id}`, { credentials: 'same-origin' });
                        if (!r.ok) continue;
                        const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
                        claimFoundObject(id, doc);
                        const bar = doc.getElementById(`mission_bar_${id}`);
                        if (!isDone(bar)) continue;
                        // Anything still asked for in the red box: the mission is not done.
                        if ((doc.getElementById('missing_text')?.textContent || '').trim()) continue;
                        if (doc.querySelector('[id*="prisoner"], [id*="gefangene"], a[href*="/gefangener/"]') || /arrestant/i.test(doc.getElementById('missing_text')?.textContent || '')) continue;
                        const back = [...doc.querySelectorAll('#mission_vehicle_at_mission tbody tr, #mission_vehicle_driving tbody tr')]
                            .map((tr) => ({ vt: tr.querySelector('a[vehicle_type_id]')?.getAttribute('vehicle_type_id'), a: tr.querySelector('a.btn-backalarm-ajax[href*="/backalarm"]'),
                                name: (tr.querySelector('a[href^="/vehicles/"]')?.textContent || '').trim() }))
                            .filter((x) => x.a && x.vt && !KEEP_ON_SCENE.has(x.vt));
                        if (!back.length) continue;
                        for (const x of back) {
                            await fetch(x.a.getAttribute('href'), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } });
                            await sleep(300);
                        }
                        const name = missionTitle(doc) || titleOf(e).replace(/\s+/g, ' ').trim();
                        addLog(name, `klaar op patiënten na: ${back.length} voertuig(en) terug naar post`, 'ok');
                        recordEvent({ kind: 'sendback', id, name, n: back.length, vehicles: back.map((x) => x.name).slice(0, 10) });
                    } catch (err) { ctx.warn('send back', id, err); }
                }
            }

            // Three errors in a row. Windows that do not answer mean a slow or stuck game
            // page (14:46-14:48 three timeouts stopped auto mode for good): reload, and
            // auto mode resumes. More than three such reloads in an hour, or other
            // errors: stop.
            function threeErrors(reason) {
                const KEY = 'mks-auto-dispatch.timeoutReloads';
                let list = [];
                try { list = (JSON.parse(sessionStorage.getItem(KEY) || '[]') || []).filter((t) => Date.now() - t < 3600000); } catch (e) { /* ignore */ }
                if (/reageerde niet/.test(String(reason)) && list.length < 3) {
                    list.push(Date.now());
                    try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
                    addLog('—', '3 keer geen reactie van een venster: pagina ververst, gaat zo verder', 'warn');
                    reloadWhenIdle();
                    return;
                }
                pause('3 fouten op rij, zie logboek');
            }
            // Something went wrong: stop, and start again by itself after 10 minutes, then 20,
            // 40, 60. An hour without trouble starts the count over. Stop cancels it.
            let restartTimer = null, pauses = 0, pausedAt = 0;
            function pause(why) {
                if (!ctx.cfg.autoStart) { stop(`Gestopt: ${why}`); return; }
                if (Date.now() - pausedAt > 2 * 3600000) pauses = 0;
                pausedAt = Date.now();
                const min = Math.min(60, 10 * 2 ** pauses++);
                stop(`Pauze van ${min} minuten: ${why}. Gaat daarna vanzelf verder.`);
                clearTimeout(restartTimer);
                restartTimer = setTimeout(() => { if (ctx.cfg.autoStart) start(true); }, min * 60000);
            }
            // Stopped by the player: stays off, also after a reload, until they press Start.
            const OFF_KEY = 'mks.autoDispatch.stoppedByUser';
            function userStop() {
                clearTimeout(restartTimer);
                GM_setValue(OFF_KEY, true);
                if (running) stop(); else status('Gestopt.', 'idle');
            }
            function userStart() {
                GM_setValue(OFF_KEY, false);
                start();
            }

            // A game page that stays open for hours gets slow and heavy. Reload
            // between two rounds; the session makes auto mode resume afterwards.
            function maybeReload() {
                if (!running || stopped) return;
                const mem = W.performance && W.performance.memory;
                const heavy = !!(mem && mem.jsHeapSizeLimit && mem.usedJSHeapSize > 0.7 * mem.jsHeapSizeLimit);
                const old = ctx.cfg.reloadMin > 0 && Date.now() - loadedAt > ctx.cfg.reloadMin * 60000;
                if (!heavy && !old) return;
                addLog('—', heavy ? 'pagina ververst (geheugen bijna vol), gaat zo verder' : 'pagina ververst, gaat zo verder', 'idle');
                reloadWhenIdle();
            }
            // Never in the middle of a job: the other loop may just be pressing Alarmeren. Both
            // loops stop starting new jobs, and the last one to finish reloads.
            let reloadWanted = false;
            function reloadWhenIdle() {
                reloadWanted = true;
                if (busy || teamBusy || quickBusy || patientBusy) return;
                onPageHide();
                location.reload();
            }

            /* --------------------------------------------------------------------
             * TEAM MISSIONS — after our own missions: one noodhulp to each shared
             * team mission we are not in yet. Joined (sent, or found our own
             * vehicle there) = never looked at again while it is in the list.
             * ------------------------------------------------------------------ */
            // Why no team mission gets a car, in the log at most once per 10 minutes.
            const teamNoted = new Map();
            const teamNote = (text) => {
                if (Date.now() - (teamNoted.get(text) || 0) < 10 * 60000) return;
                teamNoted.set(text, Date.now());
                addLog('Teaminzetten', text, 'idle');
            };
            // Vehicles taken over via "Dooralarmeren": never redirected a second time (3 hours).
            const REDIRECT_KEY = 'mks.autoDispatch.redirected.v1';
            function redirectedIds() {
                let m;
                try { m = JSON.parse(GM_getValue(REDIRECT_KEY, '{}')) || {}; } catch (e) { m = {}; }
                const now = Date.now();
                for (const [v, t] of Object.entries(m)) if (now - t > 3 * 3600000) delete m[v];
                return m;
            }
            function noteRedirected(ids) {
                const m = redirectedIds();
                ids.forEach((v) => { m[String(v)] = Date.now(); });
                try { GM_setValue(REDIRECT_KEY, JSON.stringify(m)); } catch (e) { /* ignore */ }
            }
            // Cars either loop sent in the last 2 minutes: vehicle id -> when.
            const recentCars = new Map();
            function avoidCars() {
                const now = Date.now();
                for (const [v, t] of recentCars) if (now - t > 120000) recentCars.delete(v);
                return [...recentCars.keys()];
            }
            /* QUICK LANE — small own missions (under quickMax credits, quickUnits vehicles or
             * fewer, nothing red yet) in a third hidden window every few seconds, so they do
             * not wait for the main round through the whole list. Cars just sent by another
             * window are avoided (claimCars), so no car goes twice. */
            const quickUnitsOf = (p) => Object.entries(p.slots).filter(([k]) => !/_amount$|_value$/.test(k)).reduce((sum, [, v]) => sum + Number(v || 0), 0)
                + Object.values(p.vt).reduce((sum, v) => sum + Number(v || 0), 0);
            // Patients on a mission ("patients_count" in the list's sort data).
            const patientsOf = (e) => { try { return Number(JSON.parse(e.getAttribute('data-sortable-by') || '{}').patients_count) || 0; } catch (x) { return 0; } };
            function isQuick(e) {
                if (!missions || isPlanned(e)) return false;
                if (e.getAttribute('data-mission-state-filter') !== 'unattended' || sidebarMissing(e)) return false;
                if (creditsOf(e) >= ctx.cfg.quickMax) return false;
                // Patients that only need an ambulance are fine; an OvD-G or MMT stays with
                // the main round.
                const pt = ctx.cfg.patients ? sidebarPatients(e) : '';
                const pn = pt ? patientNeeds(pt) : null;
                if (pn && (pn.ovdg || pn.mmt || pn.unknown.length)) return false;
                const r = missions[keyOf(e)];
                if (!r) return false;
                const p = plan(r);
                if (p.unknown.length) return false;
                // A mission without vehicle requirements that only has a patient (shown as
                // 0 credits, needs one ambulance) counts its ambulances.
                const n = quickUnitsOf(p) || (ctx.cfg.patients ? Math.max(patientsOf(e), pn ? pn.amb : 0, careTypes[`p:${keyOf(e)}`] || 0) : 0);
                return n >= 1 && n <= ctx.cfg.quickUnits;
            }
            // A red mission that only misses one unit (one OvD-P, "2x Verzorger" = one DB-VZ):
            // the quick lane tops it up too. Not arrestants, water or patients: those stay
            // with the main round.
            function topUpPlan(e) {
                const t = sidebarMissing(e);
                if (!t || /arrestanten|we missen/i.test(t)) return null;
                if (ctx.cfg.patients && sidebarPatients(e)) return null;
                const [veh, pers] = t.split(/Missende personeel:/i);
                const p = /Missende voertuigen/i.test(veh) ? fromMissing(veh.trim()) : { slots: {}, vt: {}, vtCaptions: {}, unknown: [] };
                if (pers) addPersonnel(p, personnelItems(`Missende personeel:${pers}`));
                return p.unknown.length ? null : p;
            }
            function isTopUp(e) {
                if (!missions || isPlanned(e) || !ctx.cfg.topUp) return false;
                const p = topUpPlan(e);
                if (!p) return false;
                const n = quickUnitsOf(p);
                return n >= 1 && n <= ctx.cfg.quickUnits;
            }
            /* DIRECT SEND — a mission that needs exactly one unit: read the mission page as
             * text (about half a second, no window to render), take the nearest free unit
             * that fits, and post the game's own alarm form. Anything unusual (units already
             * driving or on scene, a hold, nothing near enough) returns null and the hidden
             * window handles it as before. */
            const AIR_TYPES = new Set(['23', '28', '80', '85']);
            async function directSend(id, p, entry) {
                // A mission that always has a patient besides its car: the window sends both.
                if (entry && careTypes[`m:${keyOf(entry)}`] && !(p.slots.rtw || p.slots.ktw_or_rtw)) return null;
                const keys = Object.entries(p.slots).filter(([k, v]) => v > 0 && !/_amount$|_value$/.test(k));
                const vts = Object.entries(p.vt).filter(([, v]) => v > 0);
                if (keys.length + vts.length !== 1) return null;
                const [key, n] = keys[0] || [];
                const [vtId, m] = vts[0] || [];
                if ((n || m) !== 1) return null;
                if (key && reservedFor(id, 0, true)[key]) return null;
                const r = await fetch(`/missions/${id}`, { credentials: 'same-origin' });
                if (!r.ok) return null;
                const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
                claimFoundObject(id, doc);
                if (doc.querySelector('#mission_vehicle_driving tbody tr, #mission_vehicle_at_mission tbody tr')) return { busy: true };
                // Patients on a mission that also needs a police car or fire engine: they need an
                // ambulance too, and the window adds one per untreated patient. Only a mission
                // that is nothing but its patient (one ambulance) goes direct.
                const patients = doc.querySelectorAll('.mission_patient').length;
                if (patients && !(key === 'rtw' || key === 'ktw_or_rtw' || vtId)) return null;
                if (patients > 1) return null;
                const form = [...doc.forms].find((f) => /\/missions\/\d+\/alarm$/.test(f.getAttribute('action') || ''));
                if (!form) return null;
                const avoid = new Set(avoidCars());
                const own = new Set(ownJobOnly().map(String));
                const fits = [...doc.querySelectorAll('input.vehicle_checkbox')].filter((c) => {
                    if (avoid.has(c.value)) return false;
                    const vt = c.getAttribute('vehicle_type_id');
                    if (vtId) return vt === String(vtId);
                    if (own.has(vt)) return false; // kept for their own job (TS-BO, TS-GO, …)
                    if (UNIT_TYPES[key] && UNIT_TYPES[key][0] === vt) return true;
                    return Number(c.getAttribute(key)) > 0;
                }).map((c) => ({ c, km: Number(c.getAttribute('data-distance')) || 0 }))
                    .filter((x) => x.km <= (AIR_TYPES.has(x.c.getAttribute('vehicle_type_id')) ? ctx.cfg.airKm : ctx.cfg.maxKm))
                    .sort((a, b) => a.km - b.km);
                const best = fits[0];
                if (!best) return { noFit: true };
                // Same check-and-mark as the windows (claimCars): never the same car twice.
                avoidCars();
                if (recentCars.has(best.c.value)) return null;
                recentCars.set(best.c.value, Date.now());
                const fd = new FormData(form);
                fd.delete('vehicle_ids[]');
                fd.append('vehicle_ids[]', best.c.value);
                const res = await fetch(form.getAttribute('action'), { method: 'POST', body: new URLSearchParams(fd), credentials: 'same-origin' });
                if (!res.ok) return null;
                return { result: 'sent', mode: 'direct', n: 1, km: best.km, ids: [best.c.value],
                    longDrives: best.km > 15 ? [[String(best.c.getAttribute('vehicle_type_id')), best.km]] : [] };
            }
            let quickBusy = false, quickTimer = null;
            async function quickCycle() {
                if (!running || stopped || quickBusy || reloadWanted || !ctx.cfg.quickLane || ctx.cfg.singleCar || !missions) return;
                quickBusy = true;
                try {
                    const now = Date.now();
                    // Also "Besteld vervoer" (its own list, often folded away: not held to
                    // "Alleen zichtbare inzetten").
                    const list = [...document.querySelectorAll('#mission_list .missionSideBarEntry[mission_type_id], #mission_list_krankentransporte .missionSideBarEntry[mission_type_id]')].filter((e) => {
                        if (ctx.cfg.onlyVisible && getComputedStyle(e).display === 'none' && !e.closest('#mission_list_krankentransporte')) return false;
                        const t = tried.get(e.getAttribute('mission_id'));
                        return (!t || now - t > ctx.cfg.retryMin * 60000) && !onQuickHold(e) && (isQuick(e) || isTopUp(e));
                    });
                    // Several hidden windows side by side, each taking the next mission from one
                    // queue (a few seconds apart so they do not load at the same moment).
                    const lanes = Math.max(1, Math.min(8, Number(ctx.cfg.quickLanes) || 1));
                    const queue = list.slice(0, 10 * lanes);
                    await Promise.all(Array.from({ length: lanes }, (_, k) => (async () => {
                        await sleep(k * 1500);
                        while (queue.length) {
                            const entry = queue.shift();
                            if (!running || stopped || reloadWanted || !ctx.cfg.quickLane) return;
                            while (sent.length && sent[0] < Date.now() - 3600000) sent.shift();
                            if (sent.length + inFlight >= ctx.cfg.maxPerHour) return;
                            if (!entry.isConnected) continue;
                            const id = entry.getAttribute('mission_id');
                            const name = titleOf(entry);
                            const top = isTopUp(entry);
                            const p = top ? { slots: {}, vt: {}, vtCaptions: {} } : plan(missions[keyOf(entry)]); // a top-up reads the red box itself
                            const ambQ = !top && ctx.cfg.patients ? careTypes[`m:${keyOf(entry)}`] : 0;
                            if (ambQ && !PATIENT_VT[entry.getAttribute('mission_type_id')]) p.slots.rtw = Math.max(Number(p.slots.rtw) || 0, ambQ);
                            tried.set(id, Date.now());
                            const quickJob = (fast) => runJob({ id, token: Date.now(), fast, slots: p.slots, vt: p.vt, vtCaptions: p.vtCaptions,
                                maxKm: ctx.cfg.maxKm, airKm: ctx.cfg.airKm, needAll: ctx.cfg.needAll, patients: ctx.cfg.patients, patientText: ctx.cfg.patients ? sidebarPatients(entry) : '', topUp: ctx.cfg.topUp,
                                ignoreShort: String(ctx.cfg.ignoreShort || '').split(',').map((x) => x.trim()).filter(Boolean),
                                bigPatients: Number(ctx.cfg.bigPatients) || 0, reserved: reservedFor(id, creditsOf(entry), true), ownJobOnly: ownJobOnly(),
                                ovdgFrom: 0, avoid: avoidCars(), transport: ctx.cfg.transport, destCost: Number(ctx.cfg.destCost), destKm: Number(ctx.cfg.destKm), ownKm: Number(ctx.cfg.ownKm), release: ctx.cfg.release, anyDept: ctx.cfg.anyDept, patientVt: PATIENT_VT[entry.getAttribute('mission_type_id')], noRedirect: Object.keys(redirectedIds()), optionalAmb: !!ambQ });
                            // One unit: straight through the alarm form, no window. Else, or when that
                            // does not fit, the hidden window as before.
                            let res = null;
                            // A patient-only mission (no vehicle requirements) needs its ambulance.
                            const pvt = PATIENT_VT[entry.getAttribute('mission_type_id')];
                            const tp = top ? topUpPlan(entry) || { slots: {}, vt: {} } : null;
                            // A MICU mission's red box also says "Ambulance": send the MICU.
                            if (tp && pvt) for (const k of ['rtw', 'ktw_or_rtw']) if (tp.slots[k]) { tp.vt = { ...tp.vt, [pvt]: tp.slots[k] }; delete tp.slots[k]; }
                            const dp = top ? tp
                                : quickUnitsOf(p) ? p
                                    : PATIENT_VT[entry.getAttribute('mission_type_id')] ? { slots: {}, vt: { [PATIENT_VT[entry.getAttribute('mission_type_id')]]: 1 } }
                                    : { slots: { [careTypes[`k:${keyOf(entry)}`] ? 'ktw_or_rtw' : 'rtw']: Math.max(1, patientsOf(entry), careTypes[`p:${keyOf(entry)}`] || 0) }, vt: {} };
                            try { res = await directSend(id, dp, entry); } catch (x) { res = null; }
                            // Nothing fitting among the nearest: one window with the full list, not
                            // a quick one first (521 "te weinig: 1 Ambulance" a night, two windows each).
                            const noFit = res && res.noFit;
                            if (noFit) res = null;
                            // Units already on the way or on scene (a Besteld vervoer being transported,
                            // a top-up still coming): no window for it now, look again later.
                            // (A top-up goes to its window anyway: Verzorgers go while others drive.)
                            if (res && res.busy && !top) {
                                quickHold.set(id, Date.now() + 15 * 60000);
                                continue;
                            }
                            if (res && res.busy) res = null;
                            if (!res) res = await quickJob(!noFit);
                            // Nothing near enough in the short list: try once more with all vehicles loaded.
                            if (res.result === 'skip' && !res.held && /te weinig|geen voertuigen|te ver|op \d/i.test(String(res.reason || ''))) res = await quickJob(false);
                            const lat = Number(entry.getAttribute('latitude')), lon = Number(entry.getAttribute('longitude'));
                            const pos = Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : null;
                            if (res.result === 'sent' || res.result === 'unconfirmed') recordLongDrives(pos, res.longDrives, creditsOf(entry));
                            recordEvent({ kind: 'mission', lane: top ? 'quick-topup' : 'quick', id, name, type: keyOf(entry), credits: creditsOf(entry), pos,
                                result: res.result, mode: res.mode, n: res.n, km: res.km, reason: res.reason, short: res.shortText ? fewer(res.shortText) : undefined });
                            // A mission it just sent stays "open" in the list until its patient is
                            // transported (Besteld vervoer, Interfacilitair): leave it alone for 20
                            // minutes instead of opening it again every minute.
                            if (res.result === 'sent' || res.result === 'unconfirmed') quickHold.set(id, Date.now() + 20 * 60000);
                            // Waiting for a free MICU (Interfacilitair Transport): look again in 10 minutes,
                            // then 20, 40 and 60 (every 10 minutes still made 215 skips in 8 hours).
                            else if (res.result === 'skip' && /MICU/.test(String(res.reason || ''))) {
                                const k = quickEmpty.get(id) || 0;
                                quickEmpty.set(id, k + 1);
                                quickHold.set(id, Date.now() + Math.min(60, 10 * 2 ** k) * 60000);
                            }
                            else if (res.result === 'wait' || /niets te sturen|al voertuigen ter plaatse/.test(String(res.reason || ''))) {
                                const k = quickEmpty.get(id) || 0;
                                quickEmpty.set(id, k + 1);
                                quickHold.set(id, Date.now() + (top ? 2 : Math.min(60, 10 * 2 ** k)) * 60000); // a top-up looks again soon
                            }
                            if (res.result === 'sent' || res.result === 'unconfirmed') quickEmpty.delete(id);
                            if (quickEmpty.size > 2000) quickEmpty.clear();
                            if (res.result === 'sent' || res.result === 'unconfirmed') {
                                stats.sent++;
                                sent.push(Date.now());
                                addLog(name, `snel ${top ? 'bijgestuurd' : 'gealarmeerd'}${res.result === 'sent' ? '' : ' (niet bevestigd)'}: ${res.n} voertuig(en), ${Number(res.km).toFixed(1)} km`, 'ok');
                            } else if (res.result === 'skip') {
                                stats.skipped++;
                                curPos = pos;
                                curCredits = creditsOf(entry);
                                recordResult(res, id, name);
                                if (res.held) noteBlocked(res, id, creditsOf(entry));
                                addLog(name, `snel overgeslagen: ${res.reason}`, 'warn');
                            } else if (res.result === 'wait') {
                                // backoff set above
                            } else {
                                stats.errors++;
                                addLog(name, `snel fout: ${res.reason}`, 'error');
                            }
                        }
                    })()));
                } catch (e) { ctx.err(e); addLog('Snelle baan', `fout: ${e.message}`, 'error'); } finally { quickBusy = false; saveSession(); }
                if (reloadWanted && !busy && !teamBusy) reloadWhenIdle();
            }

            // The patient loop: its own hidden window for started missions that only wait for
            // patient care (patientOnly). cycle() leaves those alone; the mission the other
            // loop is on right now (mainIds / patientId) is skipped by both.
            let patientBusy = false, patientTimer = null, patientKick = null, patientId = null;
            const mainIds = new Set(); // missions the main windows are on right now
            const patientTried = new Map(); // mission id -> look again after
            async function patientCycle() {
                if (!running || stopped || patientBusy || reloadWanted || !ctx.cfg.patients || !ctx.cfg.patientLane) return;
                patientBusy = true;
                try {
                    if (!missions) return;
                    const now = Date.now();
                    for (const [id, t] of patientTried) if (t < now - 3600000) patientTried.delete(id);
                    const todo = [...document.querySelectorAll('#mission_list .missionSideBarEntry[mission_type_id]')]
                        .filter((e) => patientOnly(e) && !mainIds.has(e.getAttribute('mission_id')) && !((patientTried.get(e.getAttribute('mission_id')) || 0) > now))
                        .filter((e) => !ctx.cfg.onlyVisible || getComputedStyle(e).display !== 'none')
                        .sort((a, b) => creditsOf(b) - creditsOf(a)).slice(0, 5);
                    for (const entry of todo) {
                        if (!running || stopped || reloadWanted || !ctx.cfg.patientLane) return;
                        const hourAgo = Date.now() - 3600000;
                        while (sent.length && sent[0] < hourAgo) sent.shift();
                        if (sent.length + inFlight >= ctx.cfg.maxPerHour) return;
                        const id = entry.getAttribute('mission_id');
                        if (mainIds.has(id)) continue;
                        const name = titleOf(entry);
                        const credits = creditsOf(entry);
                        const lat = Number(entry.getAttribute('latitude')), lon = Number(entry.getAttribute('longitude'));
                        const pos = Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : null;
                        patientId = id;
                        const res = await runJob({ id, token: Date.now(), slots: {}, vt: {}, vtCaptions: {}, patientOnly: true,
                            maxKm: ctx.cfg.maxKm, airKm: ctx.cfg.airKm, needAll: false, patients: true, patientText: sidebarPatients(entry), topUp: true,
                            ignoreShort: [], bigPatients: 0, reserved: reservedFor(id, credits, true), ownJobOnly: ownJobOnly(),
                            ovdgFrom: 0, avoid: avoidCars(), transport: false, release: false, noRedirect: Object.keys(redirectedIds()) }).finally(() => { patientId = null; });
                        recordEvent({ kind: 'mission', lane: 'patients', id, name, type: keyOf(entry), credits, pos, result: res.result, mode: res.mode, n: res.n, km: res.km, reason: res.reason });
                        if (res.result === 'sent' || res.result === 'unconfirmed') {
                            stats.sent++;
                            sent.push(Date.now());
                            patientTried.set(id, Date.now() + 60000); // the lines update once they arrive
                            addLog(name, `patiëntenzorg${res.result === 'sent' ? '' : ' (niet bevestigd)'}: ${res.n} voertuig(en), verste ${Number(res.km).toFixed(1)} km`, 'ok');
                        } else if (res.result === 'wait') {
                            patientTried.set(id, Date.now() + 60000);
                        } else if (res.result === 'skip') {
                            stats.skipped++;
                            patientTried.set(id, Date.now() + ctx.cfg.retryMin * 60000);
                            if (!/geen patiëntenzorg meer nodig/.test(String(res.reason || ''))) addLog(name, `patiënten overgeslagen: ${res.reason}`, 'idle');
                        } else {
                            stats.errors++;
                            patientTried.set(id, Date.now() + ctx.cfg.retryMin * 60000);
                            addLog(name, `patiënten fout: ${res.reason}`, 'error');
                        }
                        await sleep(ctx.cfg.pauseSec * 1000);
                    }
                } catch (e) { ctx.err(e); addLog('Patiëntenzorg', `fout: ${e.message}`, 'error'); } finally { patientBusy = false; saveSession(); }
                if (reloadWanted && !busy && !teamBusy && !quickBusy) reloadWhenIdle();
            }

            // The team loop runs next to cycle(), in its own hidden window, on its own timer.
            let teamBusy = false, teamTimer = null, teamKick = null, teamErrors = 0, teamPauseUntil = 0;
            // Nothing of the chosen types free for team missions or for events: that kind waits
            // 5 minutes (459 window loads in one evening said "geen gekozen voertuigtype vrij").
            const noCarUntil = { team: 0, event: 0 };
            // Event focus: events done for now (complete, not open yet, ended): id -> until.
            const eventSkip = new Map();
            let focusTarget = null;
            async function teamCycle() {
                if (!running || stopped || teamBusy || reloadWanted || !ctx.cfg.teamMissions || Date.now() < teamPauseUntil) return;
                teamBusy = true;
                try { await teamRound(); } catch (e) { ctx.err(e); addLog('Teaminzetten', `fout: ${e.message}`, 'error'); } finally { teamBusy = false; saveSession(); }
                if (reloadWanted && !busy) reloadWhenIdle();
            }
            async function teamRound() {
                const entries = [...document.querySelectorAll(TEAM_LISTS)];
                const live = new Set(entries.map((e) => e.getAttribute('mission_id')));
                for (const id of [...teamDone.keys()]) if (!live.has(id)) teamDone.delete(id);
                if (!entries.length) { teamNote('geen teaminzetten in de lijst'); return; }
                const now = Date.now();
                const focus = !!ctx.cfg.eventFocus;
                // Event focus: one event at a time, the best paying one that still needs
                // something. The others wait until it is complete (or ended, or not open yet).
                let target = null;
                if (focus) {
                    for (const [id, u] of eventSkip) if (u < now || !live.has(id)) eventSkip.delete(id);
                    const evs = entries.filter(isEvent).filter((e) => !(eventSkip.get(e.getAttribute('mission_id')) > now))
                        .sort((a, b) => creditsOf(b) - creditsOf(a));
                    target = evs.length ? evs[0].getAttribute('mission_id') : null;
                    if (target !== focusTarget) {
                        focusTarget = target;
                        if (target) teamNote(`focus op teamevenement ${titleOf(evs[0])} (${ctx.nl(creditsOf(evs[0]))} cr), de andere evenementen wachten`);
                    }
                }
                for (const id of [...eventNeeds.keys()]) if (!live.has(id) || (focus && id !== target)) eventNeeds.delete(id);
                // Hidden ones too (Teamfilter, mission filters): "Alleen zichtbare inzetten" is for
                // our own missions; team missions are often hidden just to keep the list short.
                let joined = 0;
                const todo = entries.filter((e) => {
                    const id = e.getAttribute('mission_id');
                    if (focus && isEvent(e)) {
                        // Only the focus event, also when we joined it before (it may miss more).
                        if (id !== target) return false;
                        const t = tried.get(id);
                        return !t || now - t > ctx.cfg.retryMin * 60000;
                    }
                    // "Joined" is checked again after 30 minutes: a car can be called back (by
                    // hand, or the recall of 10 Oct), and the window then sees it is gone.
                    const at = teamDone.get(id);
                    if (at && now - at < 30 * 60000) { joined++; return false; }
                    const t = tried.get(id);
                    return !t || now - t > ctx.cfg.retryMin * 60000;
                }).sort((a, b) => (focus ? Number(isEvent(b)) - Number(isEvent(a)) : 0) || creditsOf(b) - creditsOf(a));
                if (!todo.length) {
                    if (joined === entries.length) teamNote(`je doet al mee aan alle ${joined} teaminzetten`);
                    return;
                }
                for (const entry of todo) {
                    if (!running || stopped || !ctx.cfg.teamMissions || reloadWanted) return;
                    const hourAgo = Date.now() - 3600000;
                    while (sent.length && sent[0] < hourAgo) sent.shift();
                    if (sent.length + inFlight >= ctx.cfg.maxPerHour) { status(`Maximum van ${ctx.cfg.maxPerHour} per uur bereikt, wacht…`, 'warn'); return; }
                    const id = entry.getAttribute('mission_id');
                    // Ended while the round ran (other players' missions finish all the time).
                    if (!entry.isConnected || !document.getElementById(`mission_${id}`)) continue;
                    const name = `${isEvent(entry) ? 'Teamevent' : 'Team'}: ${titleOf(entry)}`;
                    const kind = isEvent(entry) ? 'event' : 'team';
                    // Event focus: every event gets what it still misses, whatever the lists say.
                    const evFocus = focus && kind === 'event';
                    if (noCarUntil[kind] > Date.now() && !evFocus) continue;
                    let kindTypes = loadTeamTypes(kind);
                    if (kindTypes && kindTypes.includes('none') && !evFocus) continue; // switched off for this kind
                    // "Eén voertuig per inzet" goes first, with its own list.
                    if (ctx.cfg.singleCar && !evFocus) kindTypes = loadTeamTypes('single');
                    if (evFocus) kindTypes = null;
                    tried.set(id, Date.now());
                    // "Alles sturen": team missions and events get what they need, like our own.
                    const full = evFocus || (!!ctx.cfg.teamFull && !ctx.cfg.singleCar);
                    let fullJob = {};
                    if (full) {
                        const r = (await loadMissions())[keyOf(entry)];
                        const p = r ? plan(r) : { slots: {}, vt: {}, vtCaptions: {}, unknown: [] };
                        fullJob = { full: true, slots: p.slots, vt: p.vt, vtCaptions: p.vtCaptions,
                            maxKm: evFocus ? ctx.cfg.eventKm : ctx.cfg.maxKm, airKm: ctx.cfg.airKm, needAll: evFocus ? !!ctx.cfg.eventComplete : ctx.cfg.needAll, dropFar: evFocus && !ctx.cfg.eventComplete,
                            patients: ctx.cfg.patients, patientText: ctx.cfg.patients ? sidebarPatients(entry) : '', topUp: true,
                            ignoreShort: String(ctx.cfg.ignoreShort || '').split(',').map((s) => s.trim()).filter(Boolean),
                            bigPatients: Number(ctx.cfg.bigPatients) || 0, reserved: reservedFor(id, creditsOf(entry)), ownJobOnly: ownJobOnly(),
                            ovdgFrom: Number(ctx.cfg.ovdgFrom) || 0, transport: false, patientVt: PATIENT_VT[entry.getAttribute('mission_type_id')] };
                    }
                    const res = await runJob({ id, token: Date.now(), team: true, event: isEvent(entry), avoid: avoidCars(), me: W.user_id != null ? String(W.user_id) : '', teamTypes: kindTypes, ...fullJob });
                    recordEvent({ kind: 'team', event: isEvent(entry) || undefined, id, name: titleOf(entry), credits: creditsOf(entry), hidden: getComputedStyle(entry).display === 'none' || undefined,
                        result: res.result, km: res.km, car: res.car || undefined, reason: res.reason, joined: res.joined || undefined, focus: evFocus || undefined });
                    if (evFocus) {
                        // Complete (nothing missing), not open yet or ended: on to the next best event.
                        if (res.result === 'skip' && (res.covered || res.notYet || res.finished)) {
                            eventSkip.set(id, Date.now() + (res.finished ? 6 * 3600000 : res.notYet ? 30 * 60000 : 5 * 60000));
                            if (res.covered) addLog(name, 'compleet: focus gaat naar het volgende teamevenement', 'ok');
                        }
                        const cannot = ctx.cfg.eventComplete && res.result === 'skip' && !res.covered && !res.notYet && !res.finished;
                        if (cannot) {
                            // Not completable now (something it misses is not free or too far):
                            // nothing goes, the focus moves on, and this one waits 15 minutes.
                            eventSkip.set(id, Date.now() + 15 * 60000);
                            eventNeeds.delete(id);
                            addLog(name, `kan nu niet compleet (${res.reason}): focus gaat naar het volgende teamevenement, over 15 min opnieuw`, 'idle');
                        } else if (res.result === 'skip' && (res.notYet || res.finished)) eventNeeds.delete(id);
                        else if (res.result !== 'wait' && res.result !== 'error') noteEventNeeds(id, titleOf(entry), creditsOf(entry), res);
                        // Looked at again every minute until nothing is missing.
                        if (!cannot && (res.result === 'sent' || res.result === 'unconfirmed' || (res.result === 'skip' && !res.covered && !res.notYet))) {
                            tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
                        }
                    }
                    if (full && (res.result === 'sent' || res.result === 'unconfirmed')) {
                        // Not marked joined: after retryMin it is looked at again, and anything
                        // still missing then (red box) goes too.
                        stats.sent++;
                        teamErrors = 0;
                        sent.push(Date.now());
                        addLog(name, `${res.mode === 'full' ? 'gealarmeerd' : 'bijgestuurd'}${res.result === 'sent' ? '' : ' (niet bevestigd)'}: ${res.n} voertuig(en), verste ${Number(res.km).toFixed(1)} km${res.short ? `, te weinig: ${res.short}` : ''}`, 'ok');
                    } else if (full && res.result === 'wait') {
                        // Vehicles still driving there: look again in a minute.
                        tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
                        continue;
                    } else if (full && res.result === 'skip' && res.covered) {
                        // Vehicles on scene, nothing missing: done for now.
                        teamDone.set(id, Date.now());
                        continue;
                    } else if (res.result === 'sent') {
                        teamDone.set(id, Date.now());
                        stats.sent++;
                        teamErrors = 0;
                        sent.push(Date.now());
                        addLog(name, `${res.car || 'noodhulp'}, ${Number(res.km).toFixed(1)} km`, 'ok');
                    } else if (res.result === 'unconfirmed') {
                        // Not seen on the mission, so not marked joined. The retry after retryMin
                        // looks for our own vehicle first, so it never sends a second one.
                        teamErrors = 0;
                        addLog(name, `niet bevestigd: ${res.car || 'noodhulp'}, ${Number(res.km).toFixed(1)} km`, 'warn');
                    } else if (res.result === 'skip' && res.joined) {
                        teamDone.set(id, Date.now());
                        addLog(name, `doet al mee (${res.reason})`, 'idle');
                        continue;
                    } else if (res.result === 'skip' && res.notYet) {
                        teamNote(`${titleOf(entry)}: kan nog geen voertuigen ontvangen, later opnieuw`);
                        // Not open yet: look again in 30 minutes, not every few (934 such
                        // checks in one evening, each loading a mission window).
                        tried.set(id, Date.now() + 30 * 60000 - ctx.cfg.retryMin * 60000);
                        continue;
                    } else if (res.result === 'skip' && res.noCar) {
                        // No noodhulp free anywhere: the same for every other team mission now.
                        teamErrors = 0;
                        noCarUntil[kind] = Date.now() + 5 * 60000;
                        teamNote(`${res.reason}: ${kind === 'event' ? 'teamevenementen' : 'teaminzetten'} wachten 5 minuten`);
                        continue;
                    } else if (res.result === 'skip') {
                        teamErrors = 0;
                        addLog(name, `overgeslagen: ${res.reason}`, 'idle');
                        // A big team mission or event short of rare units (handcrew, FBO-heli for a
                        // 70k Natuurbrand): held like our own big missions, so small ones leave
                        // those units for it and it is looked at again every minute.
                        // A focus event that cannot be completed holds nothing: it is left for now.
                        if (full && !(evFocus && ctx.cfg.eventComplete)) updateHold(id, name, creditsOf(entry), res);
                        // Otherwise (nothing to hold, or something we cannot send at all): look
                        // again in 20 minutes, not every round (861 tries in one afternoon).
                        if (!holds.has(id) && !evFocus && /te weinig|kan niet sturen/i.test(String(res.reason || ''))) tried.set(id, Date.now() + 20 * 60000 - ctx.cfg.retryMin * 60000);
                    } else {
                        // Errors here pause only the team loop; own missions go on.
                        stats.errors++;
                        addLog(name, `fout: ${res.reason}`, 'error');
                        if (++teamErrors >= 3) {
                            teamErrors = 0;
                            teamPauseUntil = Date.now() + 10 * 60000;
                            addLog('Teaminzetten', '3 fouten op rij: teaminzetten 10 minuten gepauzeerd', 'warn');
                            return;
                        }
                    }
                    await sleep(ctx.cfg.pauseSec * 1000);
                }
            }

            async function cycle() {
                if (!running || busy || stopped) return;
                if (await MKS.remoteStop()) { stop('Gestopt op afstand: STOP-bestand in je log-repository.'); return; }
                if (reloadWanted) { reloadWhenIdle(); return; }
                busy = true;
                try {
                    await transports();
                    await sendBackDone();
                    let req = await loadMissions();
                    const list = candidates();
                    const cellRuns = new Map();
                    // Several hidden windows side by side, each taking the next mission from the
                    // one list. claimCars() keeps two of them from sending the same vehicle.
                    const lane = async (k) => {
                    await sleep(k * 2000); // not all pages loading at the same moment
                    while (list.length) {
                        // A round over many missions takes minutes: answer new
                        // transport requests in between, not only at the start.
                        if (k === 0) await transports();
                        if (!running || stopped || reloadWanted) return;
                        const entry = list.shift();
                        if (!entry) return; // another window took the last one
                        const hourAgo = Date.now() - 3600000;
                        while (sent.length && sent[0] < hourAgo) sent.shift();
                        if (sent.length + inFlight >= ctx.cfg.maxPerHour) { status(`Maximum van ${ctx.cfg.maxPerHour} per uur bereikt, wacht…`, 'warn'); return; }

                        const id = entry.getAttribute('mission_id');
                        const name = titleOf(entry);
                        const credits = creditsOf(entry);
                        const lat = Number(entry.getAttribute('latitude')), lon = Number(entry.getAttribute('longitude'));
                        const pos = Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : null;
                        // For the shortage list: set again after every wait, the other windows use it too.
                        const here = () => { curPos = pos; curCredits = credits; };
                        if (id === patientId) continue; // the patient window is on it right now
                        // The list is made once per round, and a round can take minutes: a mission
                        // that ended meanwhile needs no window (76 in 8 hours).
                        if (!document.getElementById(`mission_${id}`)) { shortOf.delete(id); continue; }
                        tried.set(id, Date.now());
                        const patientText = ctx.cfg.patients ? sidebarPatients(entry) : '';
                        const red = ctx.cfg.topUp && (sidebarMissing(entry) || patientText);
                        let r = req[keyOf(entry)];
                        // A mission type the cached data does not know yet (new in the game): fetch
                        // the mission data again, at most every 15 minutes.
                        if (!r && Date.now() - dataRefreshedAt > 15 * 60000) {
                            dataRefreshedAt = Date.now();
                            missions = null;
                            try { GM_setValue(DATA_KEY, 'null'); } catch (e) { /* ignore */ }
                            try { req = await loadMissions(); r = req[keyOf(entry)]; } catch (e) { ctx.warn('mission data refresh', e); }
                            if (r) addLog(name, 'nieuw inzettype: inzetgegevens vernieuwd', 'idle');
                        }
                        if (ctx.cfg.singleCar) {
                            // One vehicle of the ticked types, nothing else.
                            status(`Bezig: ${name}`, 'busy');
                            const res = await runJob({ id, token: Date.now(), single: true, avoid: avoidCars(), me: W.user_id != null ? String(W.user_id) : '',
                                teamTypes: loadTeamTypes('single'), transport: ctx.cfg.transport, destCost: Number(ctx.cfg.destCost), destKm: Number(ctx.cfg.destKm), ownKm: Number(ctx.cfg.ownKm), release: ctx.cfg.release, anyDept: ctx.cfg.anyDept });
                            recordEvent({ kind: 'mission', single: true, id, name, type: keyOf(entry), credits, pos, result: res.result, mode: res.mode, km: res.km, car: res.car || undefined, reason: res.reason });
                            if (res.result === 'sent' || res.result === 'unconfirmed') {
                                if (res.mode === 'cell') { stats.transports++; tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000); } else { stats.sent++; sent.push(Date.now()); }
                                errorStreak = 0;
                                addLog(name, res.mode === 'cell' ? `arrestanten ${res.car}: naar ${res.dest}` : `${res.car || 'voertuig'}, ${Number(res.km).toFixed(1)} km${res.result === 'sent' ? '' : ' (niet bevestigd)'}`, 'ok');
                            } else if (res.result === 'skip' && res.joined) {
                                // Our vehicle is there: leave it alone for half an hour.
                                tried.set(id, Date.now() + 30 * 60000 - ctx.cfg.retryMin * 60000);
                            } else if (res.result === 'skip' || res.result === 'wait') {
                                stats.skipped++;
                                errorStreak = 0;
                                addLog(name, `overgeslagen: ${res.reason}`, 'idle');
                            } else {
                                stats.errors++;
                                addLog(name, `fout: ${res.reason}`, 'error');
                                if (++errorStreak >= 3) { threeErrors(res.reason); return; }
                            }
                            await sleep(ctx.cfg.pauseSec * 1000);
                            continue;
                        }
                        const p = r ? plan(r) : { slots: {}, vt: {}, vtCaptions: {}, unknown: [] };
                        // Care mission: one DB-VZ with the first wave, so the Verzorgers do not
                        // wait until the others have arrived and the red box asks for them.
                        if (r && careTypes[keyOf(entry)] && !p.slots.care_service) p.slots.care_service = 1;
                        // Missions that (can) have a patient: their ambulance(s) along right away.
                        const amb0 = r && ctx.cfg.patients ? careTypes[`m:${keyOf(entry)}`] : 0;
                        if (amb0 && !PATIENT_VT[entry.getAttribute('mission_type_id')]) p.slots.rtw = Math.max(Number(p.slots.rtw) || 0, amb0);
                        // With a red box the worker sends only what that box lists, so
                        // unknown full requirements do not matter.
                        here();
                        if (!r && !red) {
                            stats.skipped++;
                            addNeed('other', 'Onbekend inzettype (inzetgegevens vernieuwen)', 0, id, name);
                            saveNeeds();
                            addLog(name, `overgeslagen: onbekend inzettype ${keyOf(entry)}`, 'warn');
                            continue;
                        }
                        if (p.unknown.length && !red) {
                            stats.skipped++;
                            p.unknown.forEach((u) => addNeed('other', u, 0, id, name));
                            saveNeeds();
                            addLog(name, `overgeslagen: kan niet sturen: ${p.unknown.join(', ')}`, 'warn');
                            continue;
                        }

                        status(`Bezig: ${name}`, 'busy');
                        mainIds.add(id);
                        const res = await runJob({ id, token: Date.now(), slots: p.slots, vt: p.vt, vtCaptions: p.vtCaptions,
                            maxKm: ctx.cfg.maxKm, airKm: ctx.cfg.airKm, needAll: ctx.cfg.needAll, patients: ctx.cfg.patients, patientText, topUp: ctx.cfg.topUp,
                            ignoreShort: String(ctx.cfg.ignoreShort || '').split(',').map((s) => s.trim()).filter(Boolean),
                            bigPatients: Number(ctx.cfg.bigPatients) || 0, reserved: reservedFor(id, credits, true), ownJobOnly: ownJobOnly(),
                            ovdgFrom: Number(ctx.cfg.ovdgFrom) || 0, avoid: avoidCars(), transport: ctx.cfg.transport, destCost: Number(ctx.cfg.destCost), destKm: Number(ctx.cfg.destKm), ownKm: Number(ctx.cfg.ownKm), release: ctx.cfg.release, anyDept: ctx.cfg.anyDept, patientVt: PATIENT_VT[entry.getAttribute('mission_type_id')], noRedirect: Object.keys(redirectedIds()), optionalAmb: !!amb0 }).finally(() => { mainIds.delete(id); });
                        here();
                        // Sent short (needAll off) or skipped: both say what to buy.
                        if (!isPlanned(entry)) recordResult(res, id, name);
                        recordEvent({ kind: 'mission', id, name, type: keyOf(entry), credits, pos, result: res.result, mode: res.mode, n: res.n, km: res.km,
                            reason: res.reason, short: res.shortText ? fewer(res.shortText) : undefined, far: res.farTypes, held: res.held || undefined,
                            ...(res.result === 'skip' && res.want ? { avail: res.avail, want: res.want } : {}) });
                        if (res.mode !== 'cell' && !isPlanned(entry)) {
                            updateHold(id, name, credits, res);
                            noteShort(id, res);
                        }
                        if (res.emptyList) tried.set(id, Date.now() + (res.finished ? 6 * 3600000 : 20 * 60000)); // finished: never again; else in about 20 minutes
                        if (res.result === 'sent' || res.result === 'unconfirmed') recordLongDrives(pos, res.longDrives, credits);
                        if (res.mode === 'cell' && (res.result === 'sent' || res.result === 'unconfirmed')) {
                            // More cars with arrestants: the next one in a minute.
                            stats.transports++;
                            errorStreak = 0;
                            tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
                            // Next car with arrestants right away, not next round (a round
                            // can take many minutes). A release frees them all.
                            const runs = (cellRuns.get(id) || 0) + 1;
                            cellRuns.set(id, runs);
                            if (!res.release && runs < 6) list.unshift(entry);
                            const where = res.release ? res.dest
                                : `naar ${res.dest}${isNaN(res.km) ? '' : `, ${Number(res.km).toFixed(1)} km`}${res.cost ? `, ${res.cost}%` : ''}${res.noDept ? ', zonder afdeling' : ''}`;
                            addLog(name, `arrestanten ${res.car}: ${res.result === 'sent' ? '' : '(niet bevestigd) '}${where}`, res.release ? 'warn' : 'ok');
                        } else if (res.result === 'skip' && res.held) {
                            // Not a shortage: the vehicle is there, but kept for a bigger mission.
                            errorStreak = 0;
                            addLog(name, res.reason, 'idle');
                            noteBlocked(res, id, credits);
                        } else if (res.result === 'sent' || res.result === 'unconfirmed') {
                            stats.sent++;
                            errorStreak = 0;
                            sent.push(Date.now());
                            const verb = res.mode === 'full' ? 'gealarmeerd' : res.mode === 'redirect' ? 'MICU' : 'bijgestuurd';
                            addLog(name, `${res.result === 'sent' ? verb : `${verb} (niet bevestigd)`}: ${res.n} voertuig(en), verste ${Number(res.km).toFixed(1)} km${res.note ? `, ${res.note}` : ''}${res.short ? `, te weinig: ${res.short}` : ''}`, 'ok');
                        } else if (res.result === 'wait') {
                            // Vehicles still driving: look again in a minute, not after retryMin.
                            tried.set(id, Date.now() - ctx.cfg.retryMin * 60000 + 60000);
                            addLog(name, res.reason, 'idle');
                        } else if (res.result === 'skip') {
                            stats.skipped++;
                            errorStreak = 0;
                            addLog(name, `overgeslagen: ${res.reason}`, 'warn');
                        } else {
                            stats.errors++;
                            addLog(name, `fout: ${res.reason}`, 'error');
                            if (++errorStreak >= 3) { threeErrors(res.reason); return; }
                        }
                        await sleep(ctx.cfg.pauseSec * 1000);
                    }
                    };
                    const lanes = Math.max(1, Math.min(6, Number(ctx.cfg.mainLanes) || 1));
                    // Wait for all of them, also when one fails: a round is only over when no window is busy.
                    const ends = await Promise.allSettled(Array.from({ length: lanes }, (_, k) => lane(k)));
                    const failed = ends.find((x) => x.status === 'rejected');
                    if (failed) throw failed.reason;
                    if (running) status();
                } catch (e) {
                    ctx.err(e);
                    pause(e.message);
                } finally {
                    busy = false;
                    saveSession();
                }
                maybeReload();
                if (reloadWanted) reloadWhenIdle(); // e.g. after 3 timeouts in this round
            }

            function status(text, tone) {
                const done = `${stats.sent} gealarmeerd, ${stats.transports} vervoerd, ${stats.skipped} overgeslagen`;
                if (!running) ctx.status(text || `Uit. ${done} deze sessie.`, { tone: tone || 'idle' });
                else ctx.status(text || `Actief: ${done}`, { tone: tone || 'ok', dock: true });
                paint();
            }

            function start(resumed) {
                if (running || stopped) return;
                const other = lockHolder();
                if (other) {
                    status('Draait al in een ander tabblad. Stop het daar eerst.', 'warn');
                    if (!resumed) alert('Automatisch alarmeren draait al in een ander tabblad. Stop het daar eerst.');
                    return;
                }
                clearTimeout(restartTimer);
                running = true;
                errorStreak = 0;
                takeLock();
                heartbeat = setInterval(takeLock, 5000);
                addLog('—', resumed ? 'hervat na herladen' : 'gestart', 'ok');
                status();
                cycle();
                timer = setInterval(cycle, ctx.cfg.scanSec * 1000);
                // Team missions side by side with our own, a few seconds later so the two hidden
                // windows do not load at the same moment.
                teamKick = setTimeout(teamCycle, 5000);
                teamTimer = setInterval(teamCycle, ctx.cfg.scanSec * 1000);
                quickTimer = setInterval(quickCycle, 6000);
                patientKick = setTimeout(patientCycle, 2500);
                patientTimer = setInterval(patientCycle, 8000);
            }

            function stop(text) {
                if (!running) return;
                running = false;
                clearInterval(timer);
                clearInterval(teamTimer);
                clearTimeout(teamKick);
                clearInterval(quickTimer);
                clearInterval(patientTimer);
                clearTimeout(patientKick);
                clearInterval(heartbeat);
                releaseLock();
                addLog('—', text || 'gestopt', text ? 'error' : 'idle');
                status(text, text ? 'error' : 'idle');
            }

            // Resume after a reload. Right after a crash the old page's lock can
            // still look alive for up to 15 s, so try a few times.
            function resume(tries = 0) {
                if (stopped || running) return;
                if (lockHolder() && tries < 3) {
                    status('Wacht even om te hervatten…', 'busy');
                    setTimeout(() => resume(tries + 1), 6000);
                    return;
                }
                start(true);
            }

            // Start/stop button in the mission filter bar.
            const row = document.querySelector('.mission-filters-row');
            const btn = document.createElement('a');
            btn.href = '#';
            btn.className = 'btn btn-xs';
            btn.style.marginLeft = '4px';
            btn.onclick = (ev) => {
                ev.preventDefault();
                if (running) userStop();
                else if (confirm('Automatisch alarmeren starten?\n\nHet script alarmeert je nieuwe inzetten met echte voertuigen tot je op Stop klikt.')) userStart();
            };
            if (row) row.appendChild(btn);
            function paint() {
                btn.classList.toggle('btn-danger', running);
                btn.classList.toggle('btn-default', !running);
                btn.innerHTML = running ? `<span class="glyphicon glyphicon-stop"></span> Auto ${stats.sent}` : '<span class="glyphicon glyphicon-play"></span> Auto';
                btn.title = running ? 'Automatisch alarmeren staat aan. Klik om te stoppen.' : 'Automatisch alarmeren starten';
            }

            ctx.actions([
                { label: 'Start', kind: 'primary', run: userStart,
                    confirm: 'Automatisch alarmeren starten?\n\nHet script alarmeert je nieuwe inzetten met echte voertuigen tot je op Stop klikt.' },
                { label: 'Stop', kind: 'danger', run: userStop },
                { label: 'Inzetgegevens vernieuwen', run: async () => {
                    missions = null;
                    GM_deleteValue(DATA_KEY);
                    try { await loadMissions(); status(); } catch (e) { status(`Mislukt: ${e.message}`, 'error'); }
                } },
                { label: 'Tekortlijst kopiëren', run: async () => {
                    const rows = (b) => sorted(b).map(([n, t]) => `${n}\t${t.missions}\t${t.short}\t${t.far}\t${t.units}\t${t.example}`);
                    const text = ['Voertuig\tInzetten\tNiet beschikbaar\tTe ver\tEenheden\tLaatste inzet', ...rows(needs.types),
                        '', 'Kan script niet sturen\tInzetten', ...sorted(needs.other).map(([n, t]) => `${n}\t${t.missions}`)].join('\n');
                    try { await navigator.clipboard.writeText(text); } catch (e) { prompt('Kopieer:', text); }
                } },
                { label: 'Tekortlijst wissen', kind: 'danger', run: () => {
                    needs = { since: Date.now(), types: {}, other: {} };
                    saveNeeds();
                    ctx.refresh();
                }, confirm: 'De tekortlijst leegmaken en opnieuw beginnen met tellen?' },
            ]);
            ctx.menu({ icon: '🤖', label: 'Automatisch alarmeren', title: 'Start of stop', run: () => (running ? stop() : ctx.open()) });

            const sorted = (bucket) => Object.entries(bucket).sort((a, b) => b[1].missions - a[1].missions || b[1].last - a[1].last);
            const ago = (t) => {
                const m = Math.round((Date.now() - t) / 60000);
                return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} uur` : `${Math.round(m / 1440)} d`;
            };

            /* Vehicle types for team missions: a folding menu in the panel. Nothing ticked =
             * the default (one noodhulp; at an event a noodhulp or ambulance). */
            const TEAM_TYPES_KEY = 'mks.autoDispatch.teamTypes';
            const VT_LABEL = {};
            for (const [n, vt] of Object.entries(VT_NAMES)) if (!(vt in VT_LABEL)) VT_LABEL[vt] = n;
            let ownedTypes = null, ownedAt = 0, teamBox = null, singleBox = null;
            async function loadOwnedTypes() {
                ownedAt = Date.now();
                try {
                    const v = await (await fetch('/api/vehicles', { credentials: 'same-origin' })).json();
                    const m = {};
                    for (const x of v) m[x.vehicle_type] = (m[x.vehicle_type] || 0) + 1;
                    ownedTypes = m;
                } catch (e) { ctx.warn('team types', e); }
                if (teamBox && teamBox.isConnected) drawTeamTypes(teamBox);
                if (singleBox && singleBox.isConnected) drawSingleTypes(singleBox);
            }
            let typesTab = 'team';
            function drawTeamTypes(box) {
                teamBox = box;
                if ((!ownedTypes || Date.now() - ownedAt > 30 * 60000) && Date.now() - ownedAt > 10000) loadOwnedTypes();
                const kind = typesTab;
                const key = TYPES_KEY[kind];
                const list = loadTeamTypes(kind) || [];
                const off = list.includes('none');
                // "Alles sturen" or "Eén voertuig per inzet" on: this list is not used, only "Niet meedoen".
                const unused = !!ctx.cfg.teamFull || !!ctx.cfg.singleCar;
                const dim = off || unused;
                const chosen = new Set(list.filter((x) => x !== 'none'));
                const rows = ownedTypes ? Object.entries(ownedTypes)
                    .map(([vt, n]) => ({ vt, n, name: VT_LABEL[vt] || `type ${vt}` }))
                    .sort((x, y) => x.name.localeCompare(y.name, 'nl'))
                    .map((r) => `<label style="display:block;margin:2px 0;break-inside:avoid${dim ? ';opacity:.4' : ''}"><input type="checkbox" data-team-vt="${ctx.esc(r.vt)}" ${chosen.has(String(r.vt)) ? 'checked' : ''} ${dim ? 'disabled' : ''}> ${ctx.esc(r.name)} <span class="mks-dim">(${r.n})</span></label>`).join('')
                    : '<p class="mks-note">Voertuigen laden…</p>';
                const tab = (k, label) => `<a class="mks-btn ${k === kind ? 'primary' : ''}" data-types-tab="${k}" style="cursor:pointer">${label}</a>`;
                const deflt = kind === 'event' ? 'één noodhulp of ambulance' : 'één noodhulp';
                box.innerHTML = `${unused ? `<p class="mks-note"><b>${ctx.cfg.singleCar ? '"Eén voertuig per inzet"' : '"Alles sturen wat nodig is"'} staat aan:</b>
                        de voertuigtypes hieronder worden niet gebruikt. "Niet meedoen" geldt nog wel.</p>`
                    : `<p class="mks-note">Naar elke gedeelde teaminzet en elk teamevenement (ook geplande teaminzetten) van anderen gaat precies één voertuig:
                        het dichtstbijzijnde vrije van de aangevinkte types, hoe ver ook. Alleen als je er nog niet aan meedoet; geen bijsturen.</p>`}
                    <div style="display:flex;gap:6px;margin:6px 0 10px">${tab('team', 'Teaminzetten')}${tab('event', 'Teamevenementen')}</div>
                    <label style="display:block;margin:0 0 8px"><input type="checkbox" data-types-off ${off ? 'checked' : ''}> <b>Niet meedoen</b> aan ${kind === 'event' ? 'teamevenementen' : 'teaminzetten'}</label>
                    <p class="mks-note"${unused && !off ? ' style="opacity:.4"' : ''}><b>Voertuigtypes</b> (${off ? 'uit' : unused ? 'niet gebruikt' : chosen.size ? `${chosen.size} gekozen` : `niets gekozen: standaard, ${deflt}`})
                        ${chosen.size && !dim ? ' · <a class="mks-link" data-team-reset>Standaard herstellen</a>' : ''}</p>
                    <div style="columns:2;column-gap:16px">${rows}</div>`;
                const write = (arr) => { GM_setValue(key, JSON.stringify(arr)); drawTeamTypes(box); };
                box.querySelectorAll('[data-types-tab]').forEach((a) => a.addEventListener('click', () => { typesTab = a.dataset.typesTab; drawTeamTypes(box); }));
                box.querySelector('[data-types-off]').addEventListener('change', (ev) => write(ev.target.checked ? ['none', ...chosen] : [...chosen]));
                box.querySelectorAll('[data-team-vt]').forEach((cb) => cb.addEventListener('change', () => {
                    const set = new Set(chosen);
                    if (cb.checked) set.add(cb.dataset.teamVt); else set.delete(cb.dataset.teamVt);
                    write([...set]);
                }));
                box.querySelector('[data-team-reset]')?.addEventListener('click', () => write([]));
            }
            ctx.settingExtra('teamMissions', drawTeamTypes);

            // "Eén voertuig per inzet": its own list, apart from the team lists.
            function drawSingleTypes(box) {
                singleBox = box;
                if ((!ownedTypes || Date.now() - ownedAt > 30 * 60000) && Date.now() - ownedAt > 10000) loadOwnedTypes();
                const chosen = new Set(loadTeamTypes('single') || []);
                const rows = ownedTypes ? Object.entries(ownedTypes)
                    .map(([vt, n]) => ({ vt, n, name: VT_LABEL[vt] || `type ${vt}` }))
                    .sort((x, y) => x.name.localeCompare(y.name, 'nl'))
                    .map((r) => `<label style="display:block;margin:2px 0;break-inside:avoid"><input type="checkbox" data-single-vt="${ctx.esc(r.vt)}" ${chosen.has(String(r.vt)) ? 'checked' : ''}> ${ctx.esc(r.name)} <span class="mks-dim">(${r.n})</span></label>`).join('')
                    : '<p class="mks-note">Voertuigen laden…</p>';
                box.innerHTML = `<p class="mks-note">Elke inzet krijgt precies één voertuig: het dichtstbijzijnde vrije van de aangevinkte types, hoe ver ook.
                        Alleen als er nog geen voertuig van jou is; geen bijsturen. Arrestanten gaan nog wel naar een cel.</p>
                    <p class="mks-note"><b>Voertuigtypes</b> (${chosen.size ? `${chosen.size} gekozen` : 'niets gekozen: standaard, één noodhulp'})
                        ${chosen.size ? ' · <a class="mks-link" data-single-reset>Standaard herstellen</a>' : ''}</p>
                    <div style="columns:2;column-gap:16px">${rows}</div>`;
                const write = (arr) => { GM_setValue(TYPES_KEY.single, JSON.stringify(arr)); drawSingleTypes(box); };
                box.querySelectorAll('[data-single-vt]').forEach((cb) => cb.addEventListener('change', () => {
                    const set = new Set(chosen);
                    if (cb.checked) set.add(cb.dataset.singleVt); else set.delete(cb.dataset.singleVt);
                    write([...set]);
                }));
                box.querySelector('[data-single-reset]')?.addEventListener('click', () => write([]));
            }
            ctx.settingExtra('singleCar', drawSingleTypes);

            ctx.panel((el) => {
                const esc = ctx.esc;
                const tone = { ok: 't-ok', warn: 't-warn', error: 't-error', idle: '' };
                const types = sorted(needs.types);
                const other = sorted(needs.other);
                const now = Date.now();
                const live = [...holds].filter(([, h]) => h.until > now).sort((a, b) => b[1].credits - a[1].credits);
                const holdHtml = live.length ? ctx.fold('holds', 'Bewaard voor grote inzetten', `
                    <div class="mks-tblwrap"><table class="mks-tbl"><thead><tr><th>Inzet</th><th>Credits</th><th>Bewaard</th><th>Nog</th></tr></thead><tbody>
                    ${live.map(([, h]) => `<tr><td>${esc(h.name)}</td><td class="mono">${ctx.nl(h.credits)}</td><td>${esc(Object.values(h.keys).map((v) => `${v.need}× ${v.cap}`).join(', '))}</td>
                        <td class="mono mks-dim">${Math.ceil((h.until - now) / 60000)} min</td></tr>`).join('')}</tbody></table></div>`, { open: true, count: live.length }) : '';
                const evList = ctx.cfg.eventFocus ? [...eventNeeds].filter(([, e]) => now - e.at < 30 * 60000).sort((a, b) => b[1].credits - a[1].credits) : [];
                const eventHtml = evList.length ? ctx.fold('eventneeds', 'Focus: teamevenementen missen nog', `
                    <p class="mks-note">Dit wordt vrijgehouden: je eigen inzetten nemen deze voertuigen pas als de evenementen ze niet meer nodig hebben.</p>
                    <div class="mks-tblwrap"><table class="mks-tbl"><thead><tr><th>Evenement</th><th>Credits</th><th>Mist nog</th><th>Bekeken</th></tr></thead><tbody>
                    ${evList.map(([, e]) => `<tr><td>${esc(e.name)}</td><td class="mono">${ctx.nl(e.credits)}</td><td>${esc(Object.values(e.keys).map((v) => `${v.need}× ${v.cap}`).join(', '))}</td>
                        <td class="mono mks-dim">${ago(e.at)}</td></tr>`).join('')}</tbody></table></div>`, { open: true, count: evList.length }) : '';
                el.innerHTML = `<div class="mks-tiles">
                        <div class="mks-tile"><div class="v">${stats.sent}</div><div class="k">gealarmeerd</div></div>
                        <div class="mks-tile"><div class="v">${stats.transports}</div><div class="k">vervoerd</div></div>
                        <div class="mks-tile"><div class="v">${stats.skipped}</div><div class="k">overgeslagen</div></div>
                        <div class="mks-tile ${stats.errors ? 't-error' : ''}"><div class="v">${stats.errors}</div><div class="k">fouten</div></div>
                        <div class="mks-tile" title="Inzetten die in het afgelopen uur nieuw in je lijst kwamen (eigen inzetten en besteld vervoer)"><div class="v">${spawned1h()}</div>
                            <div class="k">${now - spawnSince() < 3600000 ? `nieuw sinds ${new Date(spawnSince()).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}` : 'nieuw afgelopen uur'}</div></div>
                    </div>
                    ${holdHtml}
                    ${eventHtml}
                    ${ctx.fold('needs', 'Tekort per voertuigtype', `
                    <p class="mks-note">Sinds ${new Date(needs.since).toLocaleDateString('nl-NL')}. Elke inzet telt één keer per type.
                        <b>Niet beschikbaar</b>: het spel had er niet genoeg vrij (de andere gingen wel). <b>Te ver</b>: alleen verder dan ${ctx.cfg.maxKm} km (helikopters ${ctx.cfg.airKm} km).
                        Bovenaan staat wat je het vaakst mist: daar heb je er meer van nodig (of dichterbij).</p>
                    ${types.length ? `<div class="mks-tblwrap"><table class="mks-tbl"><thead><tr><th>Voertuig</th><th>Inzetten</th>
                        <th>Niet beschikbaar</th><th>Te ver</th><th>Eenheden</th><th>Laatst</th></tr></thead><tbody>
                        ${types.map(([n, t]) => `<tr title="${esc(`Laatste inzet: ${t.example}`)}"><td>${esc(n)}</td><td class="mono"><b>${t.missions}</b></td>
                            <td class="mono">${t.short || ''}</td><td class="mono">${t.far || ''}</td><td class="mono">${t.units || ''}</td>
                            <td class="mono mks-dim">${ago(t.last)}</td></tr>`).join('')}</tbody></table></div>`
                        : '<p class="mks-note">Nog geen tekorten geteld.</p>'}`, { count: types.length })}
                    ${other.length ? ctx.fold('other', 'Kan het script niet sturen', `
                        <p class="mks-note">Eisen die dit script (nog) niet kan vervullen. Deze inzetten moet je zelf alarmeren.</p>
                        <div class="mks-tblwrap"><table class="mks-tbl"><thead><tr><th>Eis</th><th>Inzetten</th><th>Laatst</th></tr></thead><tbody>
                        ${other.map(([n, t]) => `<tr title="${esc(`Laatste inzet: ${t.example}`)}"><td>${esc(n)}</td><td class="mono"><b>${t.missions}</b></td>
                            <td class="mono mks-dim">${ago(t.last)}</td></tr>`).join('')}</tbody></table></div>`, { open: true, count: other.length }) : ''}
                    ${log.length ? ctx.fold('log', 'Logboek', `<div class="mks-tblwrap"><table class="mks-tbl"><tbody>
                        ${log.map((l) => `<tr><td class="mks-tone ${tone[l.tone] || ''}"></td><td class="mono mks-dim" style="white-space:nowrap">${l.at.toLocaleTimeString('nl-NL')}</td>
                        <td><b>${esc(l.name)}</b><div class="mks-dim" style="font-size:11.5px;margin-top:2px">${esc(l.text)}</div></td></tr>`).join('')}</tbody></table></div>`, { open: true, count: log.length })
                        : '<p class="mks-note">Nog niets gedaan. Klik op Start of op de knop <b>Auto</b> in de missiefilterbalk.</p>'}`;
            });

            ctx.onSettings((cfg, key) => {
                if ((key === 'teamFull' || key === 'singleCar' || key == null) && teamBox && teamBox.isConnected) drawTeamTypes(teamBox);
                // key null = settings reset to defaults.
                if ((key === 'scanSec' || key == null) && running) {
                    clearInterval(timer);
                    timer = setInterval(cycle, ctx.cfg.scanSec * 1000);
                    clearInterval(teamTimer);
                    teamTimer = setInterval(teamCycle, ctx.cfg.scanSec * 1000);
                }
            });
            status();
            if (saved.running || (ctx.cfg.autoStart && !GM_getValue(OFF_KEY, false))) resume();

            return {
                stop() {
                    // Turning the module off ends the session: no resume after a reload.
                    stopped = true;
                    running = false;
                    clearTimeout(restartTimer);
                    clearInterval(timer);
                    clearInterval(teamTimer);
                    clearTimeout(teamKick);
                    clearInterval(quickTimer);
                    clearInterval(patientTimer);
                    clearTimeout(patientKick);
                    clearInterval(heartbeat);
                    saveSession();
                    releaseLock();
                    window.removeEventListener('pagehide', onPageHide);
                    btn.remove();
                    document.querySelectorAll('iframe').forEach((f) => { if (f.name.startsWith(WORKER)) f.remove(); });
                },
            };
        }
    },
});
