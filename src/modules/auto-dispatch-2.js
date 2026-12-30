MKS.module({
    id: 'auto-dispatch-2',
    name: 'Automatisch alarmeren 2.0',
    short: 'Auto 2.0',
    icon: '🧠',
    category: 'auto',
    description: 'Nieuwe versie van Automatisch alarmeren, van de grond af opgebouwd. Kijkt in één keer naar je hele wagenpark en al je open inzetten, '
        + 'en verdeelt de voertuigen zo dat ze samen het meeste opleveren. Schaarse voertuigen gaan naar de inzet die er per voertuig het meest mee verdient. '
        + 'Werkt zonder verborgen vensters: het alarmeert rechtstreeks, tot vier inzetten tegelijk. '
        + 'Stuurt ook na wat een inzet nog mist, regelt ziekenhuizen en cellen, en haalt voertuigen terug van inzetten die klaar zijn. '
        + 'Draait nooit tegelijk met de oude versie: wie het eerst start, gaat voor.',
    tagline: 'Hele wagenpark in één plan',
    warning: '<b>Dit speelt het spel voor je.</b> Het verstuurt echte voertuigen naar echte inzetten en kiest ziekenhuizen en cellen, '
        + 'zonder dat jij kijkt. Automatisch spelen kan tegen de spelregels van Meldkamerspel zijn; je account is je eigen risico. '
        + 'Zet de oude "Automatisch alarmeren" uit als je deze gebruikt.',
    confirmOn: 'Let op: deze module alarmeert inzetten automatisch voor je, met echte voertuigen, en sneller dan de oude versie.\n\n'
        + 'Automatisch spelen kan tegen de spelregels zijn. Het begint meteen, en elke keer dat je het spel opent.\n\nAanzetten?',
    at: 'ready',
    frames: 'top',
    pages: /^\/$/,
    live: true,
    settings: [
        { key: 'autoStart', group: 'Tempo', label: 'Vanzelf starten', type: 'bool', default: true,
            help: 'Begint zodra het spel open is en gaat na een storing vanzelf verder. Na Stop blijft het uit tot je op Start klikt.' },
        { key: 'maxPerHour', group: 'Tempo', label: 'Maximaal alarmeringen per uur', type: 'number', default: 1000, min: 1, max: 2000, step: 10 },
        { key: 'lanes', group: 'Tempo', label: 'Tegelijk alarmeren', type: 'number', default: 3, min: 1, max: 4, step: 1, unit: 'inzetten' },
        { key: 'reloadMin', group: 'Tempo', label: 'Pagina verversen elke', type: 'number', default: 180, min: 0, max: 1440, step: 10, unit: 'min',
            help: 'Een lang open spelpagina wordt traag. 0 = nooit.' },
        { key: 'onlyVisible', group: 'Inzetten', label: 'Alleen zichtbare inzetten', type: 'bool', default: true,
            help: 'Eigen inzetten die je met de missiefilters verbergt, worden overgeslagen.' },
        { key: 'events', group: 'Inzetten', label: 'Teamevenementen meedoen', type: 'bool', default: true,
            help: 'Een teamevenement krijgt alles wat het nog mist, als het compleet kan en per voertuig genoeg oplevert.' },
        { key: 'teamMissions', group: 'Inzetten', label: 'Gedeelde teaminzetten helemaal afmaken', type: 'bool', default: false,
            help: 'Stuurt naar gedeelde inzetten van teamgenoten alles wat ze nog missen, stuurt na wat er later bij komt en brengt arrestanten weg. '
                + 'Begint alleen als alles beschikbaar is. Je eigen inzetten en teamevenementen kiezen eerst. '
                + 'Werkt ook als je teaminzetten verbergt. Geplande teaminzetten doen niet mee.' },
        { key: 'planned', group: 'Inzetten', label: 'Geplande inzetten meedoen', type: 'bool', default: true,
            help: 'Vanaf 25 minuten voor de start, alleen zonder schaarse voertuigen en als ze genoeg opleveren per voertuig per uur.' },
        { key: 'plannedMin', parent: 'planned', label: 'Minimaal per voertuig per uur', type: 'number', default: 400, min: 0, max: 5000, step: 50, unit: 'credits' },
        { key: 'bigAmb', group: 'Inzetten', label: 'Ambulances bij grote inzetten', type: 'number', default: 50, min: 0, max: 300, step: 5,
            help: 'Bij 20 of meer patiënten gaan er hooguit zoveel ambulances tegelijk heen, met een OvD-G. Ze gaan alvast als er iets anders ontbreekt (bijv. NHT of GGB); de rest volgt zodra het vrij is. 0 = uit: pas gaan als alles er is.' },
        { key: 'chanceMax', group: 'Schaarse voertuigen', label: 'Weglaten bij kans tot', type: 'number', default: 60, min: 0, max: 100, step: 5, unit: '%',
            help: 'Sommige voertuigen zijn maar soms nodig (bijv. 10% kans op een Verkenningseenheid). Is zo\'n voertuig schaars, dan gaat de rest alvast. '
                + 'Vraagt de inzet er toch om, dan wordt het nagestuurd.' },
        { key: 'gatherMin', group: 'Schaarse voertuigen', label: 'Sparen als het lukt binnen', type: 'number', default: 0, min: 0, max: 60, step: 1, unit: 'min',
            help: 'Komt een goed betalende inzet iets schaars tekort, dan worden de vrije exemplaren bewaard als de rest naar verwachting zo snel terug is. 0 = nooit bewaren.' },
        { key: 'baseKm', group: 'Afstand', label: 'Maximale afstand kleine inzet', type: 'number', default: 40, min: 5, max: 300, step: 5, unit: 'km',
            help: 'Per 200 credits mag het 1 km verder.' },
        { key: 'farKm', group: 'Afstand', label: 'Nooit verder dan', type: 'number', default: 160, min: 10, max: 500, step: 10, unit: 'km', help: 'Helikopters mogen twee keer zo ver.' },
        { key: 'transport', group: 'Spraakaanvragen', label: 'Spraakaanvragen en arrestanten afhandelen', type: 'bool', default: true },
        { key: 'destCost', parent: 'transport', label: 'Maximale kosten bestemming (team)', type: 'select', default: '20',
            options: [['0', '0 %'], ['10', '10 %'], ['20', '20 %'], ['30', '30 %'], ['40', '40 %'], ['50', '50 % (alles)']] },
        { key: 'anyDept', parent: 'transport', label: 'Desnoods zonder juiste afdeling', type: 'bool', default: true,
            help: 'Een ziekenhuis met de juiste afdeling gaat altijd voor. Is dat er niet, dan is de ambulance zo toch snel weer vrij, met minder bonus.' },
        { key: 'sendBack', group: 'Inzetten', label: 'Klaar op patiënten na: rest terug', type: 'bool', default: true },
    ],

    /* ============================================================================
     * ENGINE: the part without a page. Everything here is plain data in, plain
     * data out, so tools/dispatch-2.test.js runs it in Node.
     * ========================================================================== */
    engine: (() => {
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

        const PRISONERS = /,?\s*arrestanten moeten (?:worden )?vervoerd(?: worden)?\.?/i;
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

        /* What each vehicle type counts for, read from the checkboxes in the mission window
         * (26 Dec 2026). name = 1, name:n = n. Types without an entry only count as
         * themselves (key "vt:<id>"). learn() adds types the table does not know. */
        const W = 'wasser_amount', F = 'foam_amount', P = 'water_damage_pump_value';
        const AMOUNT = new Set([W, F, P]);
        const ABIL_TEXT = `
0 fire W:500 P:250 F:150|1 fire W:2000 P:2000 F:150|2 dlk|3 elw|4 rw|5 gwa|6 fire W:3000 brush_truck P:2500 F:150|7 fire W:2000 brush_truck P:1000 F:150
8 fire W:2000 brush_truck P:1000 F:150|9 fire W:1500 P:800 F:150|10 gwl2wasser P:1000|11 gwmesstechnik|12 fire W:4000 brush_truck P:3500 F:150
14 fire W:3000 brush_truck P:1500 F:150|15 fire W:4000 brush_truck P:1500 F:150|16 rtw ktw_or_rtw|17 fire W:2000 P:1500 F:150|18 dlk|19 elw2|22 fustw|23 nef
24 gwgefahrgut|25 fustw|27 gwa|28 polizeihubschrauber|30 ktw_or_rtw|31 elw3|32 elw3|33 gw_taucher|34 gwl2wasser W:15000 P:1000|35 ovd_p|36 boot|37 nef
38 kdow_orgl|39 lebefkw|40 grukw|41 arff W:13300 P:8000|44 elw_airport|46 police_motorcycle traffic_patrol|47 hondengeleider|48 hondengeleider|49 gw_wasserrettung
50 fire W:2000 P:1500 F:150|53 at_c|54 at_o|55 at_m|56 spokesman|58 gefkw|59 fustw|60 fustw bike_police|62 fire rw W:2000 P:1500|64 detention_unit
65 gw_wasserrettung|66 gw_wasserrettung|67 boot|68 gwl2wasser foam W:10000 P:1000 F:1000|69 gwl2wasser foam W:8000 P:1000 F:1000|76 gw_wasserrettung
78 coastal_boat|79 coastal_boat|81 any_traffic_unit|82 any_traffic_unit|83 any_traffic_unit|88 wildfire_equipment|90 W:2000 P:2000|92 search_and_rescue
93 W:2000 P:2000|98 traffic_patrol fustw|104 car_carrier:2|105 car_carrier_large|106 car_carrier:2|107 car_carrier_large|108 car_carrier:2|109 car_carrier_large
110 military_police fustw|111 military_police fustw|113 bomb_disposal|114 bomb_disposal|120 care_service|128 drone_police|130 industrial_response_engine gwl2wasser W:3000
131 industrial_response_engine W:20000|132 industrial_response_engine gwl2wasser foam P:5000 F:1000|133 industrial_response_fire_engine gwl2wasser foam fire W:2000 P:1000 F:200
134 hazard_response_material|135 hazard_response_material|136 hazard_response_suits|137 hazard_response_suits|139 hazard_response_disinfection fire W:2000 P:1500
140 hazard_response_disinfection|142 hazard_response_disinfection_large fire W:2000|143 hazard_response_disinfection_large|144 railway_fire_engine
149 railway_fire_equipment_container|150 railway_fire_equipment_container|151 railway_electric_response|152 railway_fire_engine|153 thatched_firefighting
154 thatched_firefighting|155 livestock_hoist|156 livestock_hoist|157 fire_extinguisher_robot|158 fire_boat|159 fire_extinguisher_robot`;
        const ABIL = {};
        for (const row of ABIL_TEXT.trim().split(/[|\n]/)) {
            const [id, ...caps] = row.trim().split(/\s+/);
            ABIL[id] = Object.fromEntries(caps.map((c) => {
                const [k, n] = c.split(':');
                return [{ W, F, P }[k] || k, Number(n || 1)];
            }));
        }
        const KNOWN_CAPS = new Set([...Object.values(ABIL).flatMap((a) => Object.keys(a)), ...Object.values(MAP).filter((k) => !k.startsWith('vt:'))]);
        // Horses are planned per truck (type 73).
        KNOWN_CAPS.delete('police_horse_count');
        const learned = {};
        function learn(type, attrs) {
            if (ABIL[type] || learned[type]) return false;
            const caps = {};
            for (const [k, v] of Object.entries(attrs)) if (KNOWN_CAPS.has(k) && Number(v) > 0) caps[k] = Number(v);
            learned[type] = caps;
            return true;
        }
        const capsOf = (type) => ABIL[type] || learned[type] || {};
        const can = (type, key) => (key.startsWith('vt:') ? (String(type) === key.slice(3) ? 1 : 0) : capsOf(type)[key] || 0);

        const AIR = new Set(['23', '28', '80', '85']);
        // Trailers and containers only go with a free truck of one of these types in the same building.
        const HAAKARM = ['26'];
        const TOW = { 27: HAAKARM, 29: HAAKARM, 32: HAAKARM, 45: HAAKARM, 51: HAAKARM, 61: HAAKARM, 69: HAAKARM, 91: HAAKARM, 134: HAAKARM, 136: HAAKARM,
            138: HAAKARM, 141: HAAKARM, 147: HAAKARM, 149: HAAKARM, 159: HAAKARM, 67: ['65', '66'],
            36: ['1', '33', '6', '7', '8', '9', '12', '14', '15', '17', '10', '11', '4', '21', '49', '50'] };
        // Trailers whose truck types were never seen: only with a fixed truck.
        const TRAILER = new Set([...Object.keys(TOW), '74', '89', '118', '121', '123', '127', '154', '156']);
        // They stay when a mission only waits for its patients.
        const CARE_TYPES = new Set(['16', '23', '30', '37', '38', '52', '57', '63', '100', '101', '102', '103']);

        // The game's own distance: 1.6 x the straight line, for every vehicle checked.
        const rad = Math.PI / 180;
        function km(a, b) {
            const dy = (a[0] - b[0]) * 111.2, dx = (a[1] - b[1]) * 111.2 * Math.cos(((a[0] + b[0]) / 2) * rad);
            return Math.sqrt(dx * dx + dy * dy) * 1.6;
        }

        const CAPTION = { fire: 'Tankautospuit', rtw: 'Ambulance Voertuigen', ktw_or_rtw: 'Ambulance Voertuigen', elw: 'Officier van Dienst - Brandweer', elw2: 'Hoofdofficier van Dienst - Brandweer',
            gwmesstechnik: 'Dienstbus Verkenningseenheid Brandweer', ovd_p: 'Officier van Dienst - Politie', gwgefahrgut: 'Adviseur Gevaarlijke Stoffen',
            railway_fire_engine: 'Incidentenbestrijder', grukw: 'ME Flexbus', care_service: 'Verzorger', spokesman: 'Voorlichters', dlk: 'Redvoertuig', rw: 'Hulpverleningsvoertuig',
            gwa: 'Adembeschermingsvoertuig', gwl2wasser: 'Slangenwagen', hondengeleider: 'Hondengeleider', coastal_boat: 'RB-K of RB-G', gw_taucher: 'Waterongevallenvoertuig',
            bomb_disposal_robot: 'RC-Explosievenrobot', search_and_rescue: 'Dienstvoertuig USAR', elw3: 'Commandovoertuig of haakarmbak',
            any_traffic_unit: 'Signalisatie Voertuig (DA-RWS, DA-SIG of DM-RWS)', traffic_patrol: 'SIV-P of DM-P', industrial_response_fire_engine: 'Industriële Tankautospuit',
            car_carrier: 'Een Berger-K', car_carrier_large: 'Een Berger-G', fire_extinguisher_robot: 'DB-BRB, RC-BU-BRB of BMH-BRB', railway_fire_equipment_container: 'Herspoorunit',
            railway_electric_response: 'Veiligheidstester Hoogspanning', bike_police: 'DB-Bike', lebefkw: 'ME Commandovoertuig', fustw: 'Politie Noodhulp',
            industrial_response_engine: 'SB-BA, SB-IB of AS', thatched_firefighting: 'DB-RI of RIA', livestock_hoist: 'DB-VI of VIA', foam: 'Schuimblusvoertuigen (SB, SBH of SBA)',
            nef: 'MMT-Auto of Lifeliner', kdow_orgl: 'Officier van Dienst - Geneeskunde', military_police: 'KMAR Eenheden', gefkw: 'DB-AV', at_c: 'AT-Commandant', at_o: 'AT-Operator', at_m: 'AT-Materiaalwagen',
            police_motorcycle: 'Dienstmotor Politie', polizeihubschrauber: 'Politiehelikopter', drone_police: 'DB-DRONE', fire_boat: 'Blusboot',
            brush_truck: 'Tankautospuit (terreinvaardig)', wildfire_equipment: 'Natuurbrandbestrijding uitrusting',
            wasser_amount: 'Water', foam_amount: 'SVM', water_damage_pump_value: 'Pompcapaciteit' };
        const NAME_OF_TYPE = {};
        for (const [n, id] of Object.entries(VT_NAMES)) if (!NAME_OF_TYPE[id]) NAME_OF_TYPE[id] = n;
        const caption = (key) => (key.startsWith('vt:') ? VT_CAPTION[key.slice(3)] || NAME_OF_TYPE[key.slice(3)] || key
            : CAPTION[key] || NAME_OF_TYPE[Object.keys(ABIL).find((id) => ABIL[id][key])] || key);

        /* ------------------------------------------------------------------------
         * NEEDS: a mission (requirements or red text) -> { need: { key: n }, ... }
         * ---------------------------------------------------------------------- */
        const flat = (p) => {
            const need = {};
            for (const [k, n] of Object.entries(p.slots)) if (n > 0) need[k] = (need[k] || 0) + n;
            for (const [k, n] of Object.entries(p.vt)) if (n > 0) need[`vt:${k}`] = (need[`vt:${k}`] || 0) + n;
            return need;
        };
        const emptyPlan = () => ({ slots: {}, vt: {}, vtCaptions: {}, unknown: [] });
        const keyFor = (k) => MAP[k] || null;

        // One record of /einsaetze.json -> what the planner needs, small enough to cache.
        function compactMission(e) {
            const a = e.additional || {};
            const req = { ...(e.requirements || {}) };
            if (a.possible_crashed_car_max) req.car_carrier = Math.max(req.car_carrier || 0, a.possible_crashed_car_max);
            if (a.possible_crashed_car_large_max) req.car_carrier_large = Math.max(req.car_carrier_large || 0, a.possible_crashed_car_large_max);
            const p = emptyPlan(), chance = {};
            let trained = [];
            for (const [k, v] of Object.entries(req)) {
                if (k === 'personnel_educations' && v && typeof v === 'object') { trained = Object.entries(v); continue; }
                const to = keyFor(k);
                if (typeof v !== 'number' || (v > 0 && !to)) { p.unknown.push(k); continue; }
                if (v <= 0) continue;
                if (to.startsWith('vt:')) p.vt[to.slice(3)] = (p.vt[to.slice(3)] || 0) + v;
                else p.slots[to] = (p.slots[to] || 0) + v;
                const c = e.chances && e.chances[k];
                if (c > 0 && c < 100) chance[to] = c;
            }
            addPersonnel(p, trained);
            horsesToTrucks(p);
            const m = { n: flat(p) };
            if (Object.keys(chance).length) m.c = chance;
            if (p.unknown.length) m.u = p.unknown;
            if (a.possible_patient) m.p = a.possible_patient_min || 1;
            if (a.allow_ktw_instead_of_rtw) m.k = 1;
            if (a.guard_mission) m.g = (a.duration || 0) / 3600;
            return m;
        }

        // Everything a new mission needs. ovdgFrom patients or more: an OvD-G goes along if there is one.
        function fullNeed(mission, info) {
            const need = { ...info.n };
            const optional = { ...(info.c || {}) };
            const asked = patientNeeds(mission.patientText || '');
            const special = PATIENT_VT[mission.type];
            const patients = Math.max(info.p || 0, mission.patients || 0, asked.amb);
            if (special) need[`vt:${special}`] = Math.max(1, patients);
            else if (patients) {
                const key = info.k ? 'ktw_or_rtw' : 'rtw';
                need[key] = Math.max(need[key] || 0, patients);
            }
            if (asked.mmt) need.nef = Math.max(need.nef || 0, asked.mmt);
            if (asked.ovdg) need.kdow_orgl = Math.max(need.kdow_orgl || 0, 1);
            else if ((mission.patients || 0) >= 5) { need.kdow_orgl = Math.max(need.kdow_orgl || 0, 1); optional.kdow_orgl = 1; }
            return { need, optional, unknown: [...(info.u || [])] };
        }

        // The red text: "Missende voertuigen: 1 X, 2 Y  We missen: 11200 L. water  Missende personeel: 2x Verzorger".
        function missingNeed(mission) {
            const p = emptyPlan();
            const text = String(mission.missing || '').replace(/\s+/g, ' ').trim();
            const prisoners = PRISONERS.test(text);
            const parts = text.replace(PRISONERS, ' ').split(/(?=Missende voertuigen:|Missende personeel:|Missend personeel:|We missen:)/i).map((x) => x.trim()).filter(Boolean);
            const number = (s) => Number(String(s).replace(/[.\s]/g, ''));
            for (const part of parts) {
                const body = part.replace(/^[^:]*:\s*/, '').replace(/^[\s,]+|[\s,.]+$/g, '');
                if (!body) continue;
                if (/^Missende?\s+personeel/i.test(part)) { addPersonnel(p, personnelItems(part)); continue; }
                for (const raw of body.split(/,\s*(?=[\d.]+\s)/)) {
                    const m = raw.trim().replace(/^elk voertuig/i, '1 $&').match(/^([\d.]+)\s+(.+?)\.?$/);
                    if (!m) { p.unknown.push(raw.trim()); continue; }
                    const n = number(m[1]), name = m[2].trim();
                    const amount = /^(L\.?\s*)?water$/i.test(name) ? W : /^(L\.?\s*)?(schuim\w*|svm)$/i.test(name) ? F
                        : /^L\.?\s*\/\s*min|pomp\s*cap/i.test(name) ? P : null;
                    if (amount) { p.slots[amount] = (p.slots[amount] || 0) + n; continue; }
                    const key = keyForName(name);
                    const to = key && (key.startsWith('vt:') ? key : keyFor(key));
                    if (!to) p.unknown.push(name);
                    else if (to.startsWith('vt:')) p.vt[to.slice(3)] = (p.vt[to.slice(3)] || 0) + n;
                    else p.slots[to] = (p.slots[to] || 0) + n;
                }
            }
            horsesToTrucks(p);
            const need = flat(p);
            // Asked for by a patient: on top of the red box.
            const asked = patientNeeds(mission.patientText || '');
            const special = PATIENT_VT[mission.type];
            if (special && mission.patientText) need[`vt:${special}`] = Math.max(1, asked.amb, asked.micu);
            else {
                if (asked.amb) need.rtw = Math.max(need.rtw || 0, asked.amb);
                if (asked.micu) need['vt:103'] = asked.micu;
            }
            if (asked.mmt) need.nef = Math.max(need.nef || 0, asked.mmt);
            if (asked.ovdg) need.kdow_orgl = Math.max(need.kdow_orgl || 0, 1);
            return { need, optional: {}, unknown: [...p.unknown, ...asked.unknown], prisoners };
        }

        /* Many patients (20 or more): ambulances take turns, so `most` at once will do, counting
         * the ones already there. Returns whether this is such a mission. */
        const AMB = ['rtw', 'ktw_or_rtw'];
        function bigMission(want, patients, most, there = []) {
            if (!(most > 0) || patients < 20) return false;
            const key = AMB.find((k) => want.need[k] > 0);
            if (!key) return false;
            const n = Math.min(want.need[key], most - there.filter((t) => can(t, key)).length);
            if (n > 0) want.need[key] = n; else delete want.need[key];
            return true;
        }

        // Takes off what is already driving there. One vehicle fills one place; water, foam and
        // pump capacity add up over all of them.
        function subtractDriving(need, types) {
            const left = { ...need };
            const keys = Object.keys(left).filter((k) => !AMOUNT.has(k));
            // Vehicles that fit one place first, so a bike team does not fill a plain police place.
            const fits = (t) => keys.filter((x) => can(t, x)).length;
            for (const t of [...types].sort((a, b) => fits(a) - fits(b))) {
                const k = keys.find((x) => left[x] > 0 && can(t, x));
                if (k) left[k] -= can(t, k);
                for (const x of AMOUNT) if (left[x] > 0) left[x] -= can(t, x);
            }
            for (const k of Object.keys(left)) if (left[k] <= 0) delete left[k];
            return left;
        }

        /* ------------------------------------------------------------------------
         * PLAN: all open missions against the whole fleet at once.
         *
         * missions: [{ id, name, pos, credits, need, optional, topUp, event, planned, hours }]
         * vehicles: [{ id, type, pos, building, tow, free, out, noAao }]
         * holds:    Map id -> when the hold began (kept between calls)
         *
         * 1. How scarce is each kind: what all open missions ask for, against what is free.
         * 2. Order: credits per scarce vehicle. Red missions first within that, they block
         *    vehicles that are already on scene.
         * 3. Give each mission its nearest vehicles, or nothing at all.
         *    Except a big one with many patients (m.big): its ambulances and OvD-G go ahead.
         * 4. A well-paying mission that is short of something that will be back soon keeps
         *    the free ones; everything after it plans around that.
         * ---------------------------------------------------------------------- */
        function plan({ missions, vehicles, holds = new Map(), now = Date.now(), cfg = {} }) {
            const opt = { baseKm: 40, farKm: 160, chanceMax: 60, gatherMin: 0, plannedMin: 400, cycleMin: 45, max: 40, ...cfg };
            const used = new Set();
            const usable = vehicles.filter((v) => v.pos && !v.noAao);
            const byBuilding = new Map();
            for (const v of usable) {
                if (!v.free) continue;
                if (!byBuilding.has(v.building)) byBuilding.set(v.building, []);
                byBuilding.get(v.building).push(v);
            }
            const byId = new Map(usable.map((v) => [String(v.id), v]));
            // The truck for a trailer: undefined = not a trailer, null = no truck free.
            const truckFor = (v, taken) => {
                if (v.tow) { const t = byId.get(String(v.tow)); return t && t.free && !used.has(t.id) && !taken.has(t.id) ? t : null; }
                if (!TRAILER.has(String(v.type))) return undefined;
                const ok = TOW[v.type] || [];
                return (byBuilding.get(v.building) || []).find((t) => ok.includes(String(t.type)) && !used.has(t.id) && !taken.has(t.id)) || null;
            };

            const keys = new Set(missions.flatMap((m) => Object.keys(m.need)));
            const freeOf = {}, ownedOf = {}, outOf = {}, demand = {}, scarcity = {};
            for (const k of keys) {
                freeOf[k] = [];
                ownedOf[k] = 0;
                outOf[k] = 0;
                for (const v of usable) {
                    const n = can(v.type, k);
                    if (!n) continue;
                    ownedOf[k] += n;
                    if (v.free) freeOf[k].push(v); else if (v.out) outOf[k]++;
                }
                demand[k] = 0;
            }
            for (const m of missions) for (const [k, n] of Object.entries(m.need)) demand[k] += m.planned || m.team ? 0 : n;
            for (const k of keys) scarcity[k] = AMOUNT.has(k) ? 0 : Math.min(20, demand[k] / Math.max(1, freeOf[k].length));
            // Vehicles that also do a scarcer job are the last choice for a plain one.
            const jobScarcity = {};
            const typeCost = (type, key) => {
                const id = `${type}|${key}`;
                if (!(id in jobScarcity)) {
                    const other = Math.max(0, ...Object.keys(capsOf(type)).filter((k) => k !== key && !AMOUNT.has(k)).map((k) => scarcity[k] || 0),
                        key === `vt:${type}` ? 0 : scarcity[`vt:${type}`] || 0);
                    jobScarcity[id] = other > (scarcity[key] || 0) ? Math.min(60, other * 30) : 0;
                }
                return jobScarcity[id];
            };

            const reserved = {}; // key -> kept for a hold
            const left = {}; // key -> how much is still free
            for (const k of keys) left[k] = freeOf[k].reduce((n, v) => n + can(v.type, k), 0);
            const use = (id) => {
                if (used.has(id)) return;
                used.add(id);
                for (const k of keys) left[k] -= can(byId.get(String(id)).type, k);
            };

            // What this mission really gets: scarce units it may never ask for stay home.
            const trim = (m) => {
                const need = { ...m.need }, dropped = [];
                for (const [k, chance] of Object.entries(m.optional || {})) {
                    if (!need[k] || chance > opt.chanceMax) continue;
                    if (scarcity[k] > 1 || freeOf[k].length < need[k]) { delete need[k]; dropped.push(k); }
                }
                return { need, dropped };
            };
            // Own missions and team events choose first, then teammates' missions, then planned ones.
            const turn = (m) => (m.planned ? 2 : m.team ? 1 : 0);
            const list = missions.map((m) => {
                const t = trim(m);
                const units = Object.entries(t.need).filter(([k]) => !AMOUNT.has(k));
                const cost = 1 + units.reduce((sum, [k, n]) => sum + n * (scarcity[k] > 0.7 ? scarcity[k] : 0.03), 0);
                const count = units.reduce((sum, [, n]) => sum + n, 0);
                return { m, ...t, count, scarce: units.some(([k]) => scarcity[k] > 0.7), score: (Math.max(m.credits, 300) * (m.topUp ? 3 : 1)) / cost };
            }).filter((x) => x.count || Object.keys(x.need).length)
                .sort((a, b) => turn(a.m) - turn(b.m) || b.score - a.score);

            const sends = [], blocked = [], kept = [];
            for (const x of list) {
                const { m, need } = x;
                if (m.planned && (x.scarce || (m.hours > 0 && m.credits / (x.count * m.hours) < opt.plannedMin))) continue;
                const limit = Math.min(opt.farKm, opt.baseKm + m.credits / 200);
                const taken = new Set(), short = {}, far = {};
                let picks = [];
                // Plainly not enough free: no need to measure distances.
                if (!m.topUp) for (const [k, n] of Object.entries(need)) if (left[k] - (reserved[k] || 0) < n) short[k] = n - Math.max(0, left[k] - (reserved[k] || 0));
                const hopeless = Object.keys(short).length > 0;
                // Fewest candidates first, so a rare unit is not spent on a plain place.
                const order = Object.entries(need).sort(([a], [b]) => Number(AMOUNT.has(a)) - Number(AMOUNT.has(b)) || freeOf[a].length - freeOf[b].length);
                const pick = (wanted) => { for (const [k, n] of wanted) {
                    const amount = AMOUNT.has(k);
                    let todo = n;
                    if (amount) for (const p of picks) todo -= can(p.v.type, k);
                    if (todo <= 0) continue;
                    const all = freeOf[k].filter((v) => !used.has(v.id) && !taken.has(v.id));
                    const room = amount ? Infinity : all.length - (reserved[k] || 0);
                    const near = [];
                    let tooFar = 0;
                    for (const v of all) {
                        const d = km(v.pos, m.pos);
                        if (d > (AIR.has(String(v.type)) ? opt.farKm * 2 : limit)) { tooFar++; continue; }
                        const c = d + typeCost(v.type, k);
                        near.push({ v, d, c: amount ? (c + 10) / can(v.type, k) : c });
                    }
                    near.sort((a, b) => a.c - b.c);
                    let got = 0;
                    for (const p of near) {
                        if (todo <= 0 || got >= room) break;
                        if (taken.has(p.v.id)) continue; // became the truck of a trailer
                        const truck = truckFor(p.v, taken);
                        if (truck === null) continue;
                        taken.add(p.v.id);
                        if (truck) { taken.add(truck.id); p.truck = truck; }
                        picks.push({ ...p, key: k });
                        got++;
                        todo -= can(p.v.type, k);
                    }
                    if (todo > 0) { short[k] = todo; if (tooFar >= (amount ? 1 : todo)) far[k] = todo; }
                } };
                if (!hopeless) pick(order);
                const missing = Object.keys(short);
                // Something is missing for a big mission: the ambulances and the OvD-G go now.
                let ahead = false;
                if (missing.length && m.big && !m.topUp) {
                    const lacks = { ...short }, away = { ...far };
                    const asked = AMB.reduce((n, k) => n + (need[k] || 0), 0);
                    taken.clear();
                    picks = [];
                    pick(order.filter(([k]) => AMB.includes(k) || k === 'kdow_orgl'));
                    for (const o of [short, far]) for (const k of Object.keys(o)) delete o[k];
                    Object.assign(short, lacks);
                    Object.assign(far, away);
                    ahead = asked > 0 && picks.filter((p) => AMB.includes(p.key)).length >= Math.min(10, asked);
                }
                // A red mission takes what there is: its other vehicles are already waiting.
                const partial = ahead || (m.topUp && picks.length > 0);
                if (!missing.length || partial) {
                    if (sends.length >= opt.max) break;
                    for (const id of taken) use(id);
                    holds.delete(m.id);
                    sends.push({ m, picks, ids: picks.map((p) => p.v.id), trucks: picks.filter((p) => p.truck).map((p) => p.truck.id), dropped: ahead ? [...x.dropped, ...Object.keys(need).filter((k) => !picks.some((p) => p.key === k))] : x.dropped, ahead,
                        short, km: Math.max(0, ...picks.map((p) => p.d)), score: x.score });
                    if (!missing.length) continue;
                }
                blocked.push({ m, short, far, need });
                if (partial || m.planned || m.team || !(opt.gatherMin > 0)) continue;
                // Keep what is free? Only when the rest is really on its way back.
                const wait = Math.max(...missing.map((k) => (AMOUNT.has(k) || far[k] || ownedOf[k] < need[k] || !outOf[k] ? Infinity : short[k] / (outOf[k] / opt.cycleMin))));
                const since = holds.get(m.id);
                const spent = since && now - since > 20 * 60000;
                if (spent && now - since > 60 * 60000) holds.delete(m.id);
                if (wait > opt.gatherMin || spent) continue;
                const keep = {};
                for (const [k, n] of Object.entries(need)) {
                    if (AMOUNT.has(k) || !(scarcity[k] > 0.7)) continue;
                    const n2 = Math.min(n, Math.max(0, left[k] - (reserved[k] || 0)));
                    if (n2 > 0) { keep[k] = n2; reserved[k] = (reserved[k] || 0) + n2; }
                }
                if (!Object.keys(keep).length) continue;
                if (!since) holds.set(m.id, now);
                kept.push({ m, keep, short, wait });
            }
            const open = new Set(missions.map((m) => m.id));
            for (const id of holds.keys()) if (!open.has(id)) holds.delete(id);
            return { sends, blocked, kept, scarcity, owned: ownedOf };
        }

        /* Cells are not in the page as buttons: a script in it holds the list and the game's
           own code draws them. The same two lists, read from that script's text. */
        function cellData(js) {
            const cells = [], cars = [];
            for (const m of js.matchAll(/erb_(?:alliance_)?prisons\.push\((\{[^\n]*?\})\)/g)) {
                try { cells.push(JSON.parse(m[1])); } catch (e) { /* not a cell */ }
            }
            for (const m of js.matchAll(/vd_erb\s*=\s*(\{[^\n]*?\});\s*vd_erb\.href_perfix\s*=\s*"([^"]+)"/g)) {
                try { const c = JSON.parse(m[1]); cars.push({ id: String(c.id), max: Number(c.prisoners_max) || 1, href: m[2] }); } catch (e) { /* not a car */ }
            }
            // Arrestants still waiting at the mission: often fewer than the police cars there.
            const waiting = cells.length && cells[0].mission_prisoners_count != null ? Number(cells[0].mission_prisoners_count) : Infinity;
            return { cells, cars, waiting };
        }

        /* One mission counts once per shortage. The list used to remember 100 missions; with
           more than that waiting, every pass counted them all again. */
        const NEED_IDS = 1500;
        function countNeed(needs, kind, name, units, m, now) {
            const bucket = kind === 'other' ? needs.other : needs.types;
            const t = bucket[name] || (bucket[name] = { missions: 0, short: 0, far: 0, units: 0, ids: [], last: 0, example: '' });
            if (t.ids.includes(m.id)) return false;
            t.ids.push(m.id);
            if (t.ids.length > NEED_IDS) t.ids.splice(0, t.ids.length - NEED_IDS);
            t.missions++;
            if (kind !== 'other') t[kind]++;
            t.units += units || 0;
            t.last = now;
            t.example = m.name;
            t.credits = (t.credits || 0) + (m.credits || 0);
            if (m.pos) t.pos = [...(t.pos || []), [...m.pos, now, m.credits || 0]].slice(-200);
            return true;
        }
        // Once: takes the double counts out of a list saved before that was fixed.
        function repairNeeds(needs) {
            if (needs.once) return false;
            needs.once = 1;
            // Only team events asked for these, from before events were left out of the list.
            for (const k of ['brush_truck', 'wildfire_equipment', 'FBO-Heli']) delete needs.types[k];
            for (const t of [...Object.values(needs.types), ...Object.values(needs.other)]) {
                const places = new Map();
                for (const p of t.pos || []) places.set(`${p[0]}|${p[1]}|${p[3]}`, p); // the newest stays
                if (t.pos) t.pos = [...places.values()].sort((a, b) => a[2] - b[2]);
                if (t.missions <= 1000 || (t.ids || []).length < 100) continue;
                const r = 100 / t.missions;
                for (const k of ['short', 'far', 'units']) t[k] = Math.round((t[k] || 0) * r);
                t.missions = 100;
                t.credits = (t.pos || []).reduce((n, p) => n + (p[3] || 0), 0);
            }
            return true;
        }

        return { cellData, countNeed, repairNeeds, MAP, VT_NAMES, AIR, CARE_TYPES, AMOUNT, KNOWN_CAPS, capsOf, can, learn, km, caption, compactMission, fullNeed, bigMission, missingNeed, subtractDriving, plan, patientNeeds, keyForName, TOW };
    })(),

    run(ctx) {
        const W = ctx.W;
        const E = this.engine;
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const store = {
            get(k, d) { try { const v = JSON.parse(GM_getValue(k, 'null')); return v == null ? d : v; } catch (e) { return d; } },
            set(k, v) { try { GM_setValue(k, JSON.stringify(v)); } catch (e) { ctx.warn('not saved', k, e); } },
        };
        const OFF_KEY = 'mks.autoDispatch2.stoppedByUser';
        const DATA_KEY = 'mks.autoDispatch2.missions.v1';
        const SESSION_KEY = 'mks-auto-dispatch-2.session';
        // The old version's lock: it does not start while this one holds it, and the other way round.
        const LOCK_KEY = 'mks-auto-dispatch.lock';
        const INSTANCE = `v2-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const loadedAt = Date.now();

        let running = false, stopped = false, busy = false, again = false;
        const timers = [];
        let restartTimer = null, waitTimer = null, pauses = 0, pausedAt = 0, errors = 0;
        let session = {};
        try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY)) || {}; } catch (e) { session = {}; }
        const stats = { sent: 0, vehicles: 0, topUps: 0, transports: 0, back: 0, failed: 0, credits: 0, ...(session.stats || {}) };
        const sentTimes = session.sentTimes || [];
        const log = (session.log || []).map((l) => ({ ...l, at: new Date(l.at) }));
        const holds = new Map(session.holds || []);
        let last = null; // the last plan, for the panel

        function saveSession() {
            try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ stats, sentTimes, holds: [...holds], log: log.slice(0, 100) })); } catch (e) { /* full */ }
        }
        function addLog(name, text, tone) {
            log.unshift({ at: new Date(), name, text, tone });
            if (log.length > 200) log.pop();
            ctx.refresh();
        }

        /* --------------------------------------------------------------------
         * REQUESTS. Three failures in a row, or the game saying "too many", is
         * a pause: 1, 2, 4 ... 30 minutes, then on again by itself.
         * ------------------------------------------------------------------ */
        async function request(url, opt = {}) {
            const ctl = new AbortController();
            const t = setTimeout(() => ctl.abort(), 45000);
            try {
                const res = await fetch(url, { credentials: 'same-origin', signal: ctl.signal, ...opt });
                if (res.status === 429 || res.status === 403) { pause(`het spel weigert verzoeken (${res.status})`); throw new Error(`${url}: ${res.status}`); }
                if (res.status >= 400) throw Object.assign(new Error(`${url}: ${res.status}`), { status: res.status });
                errors = 0;
                return res;
            } catch (e) {
                // 404: that one mission or vehicle is gone, the connection is fine.
                if (running && e.status !== 404 && ++errors >= 3) pause(`3 fouten op rij (${e.message})`);
                throw e;
            } finally { clearTimeout(t); }
        }
        const page = async (url) => new DOMParser().parseFromString(await (await request(url)).text(), 'text/html');
        // The answer is a redirect to a page of 1.5 MB: not followed, only the action counts.
        const act = (url, opt = {}) => request(url, { redirect: 'manual', ...opt });
        const csrf = () => document.querySelector('meta[name=csrf-token]')?.content || '';

        /* --------------------------------------------------------------------
         * FLEET: /api/vehicles has every vehicle with its status and mission.
         * Between two reads the game's radio messages keep it current.
         * ------------------------------------------------------------------ */
        const fleet = new Map(); // id -> { id, type, building, fms, target, since, sentAt, tow, noAao, name }
        let buildings = new Map(), buildingsAt = 0, fleetAt = 0;
        // Vehicle id -> { until, n }: did not leave when sent, mostly because the station has no
        // crew left. Kept over a reload, or every reload tries them all again.
        const BENCH_KEY = 'mks.autoDispatch2.benched.v1';
        const benched = new Map(store.get(BENCH_KEY, []).filter(([, b]) => b.until > Date.now() - 6 * 3600000));
        const saveBench = () => store.set(BENCH_KEY, [...benched].filter(([, b]) => b.until > Date.now() - 6 * 3600000));
        async function loadFleet() {
            if (Date.now() - buildingsAt > 30 * 60000) {
                const list = await (await request('/api/buildings')).json();
                buildings = new Map(list.map((b) => [b.id, [Number(b.latitude), Number(b.longitude)]]));
                buildingsAt = Date.now();
            }
            const asked = Date.now();
            const list = await (await request('/api/vehicles', { cache: 'no-store' })).json();
            const seen = new Set();
            for (const v of list) {
                const id = String(v.id);
                seen.add(id);
                const old = fleet.get(id);
                const x = old || { id, since: 0 };
                Object.assign(x, { type: String(v.vehicle_type), building: v.building_id, tow: v.tractive_vehicle_id || null, noAao: !!v.ignore_aao,
                    name: v.caption, from: v.working_hour_start || 0, to: v.working_hour_end || 0 });
                // Newer than this answer: a radio message, or our own order.
                const newer = old && (old.since > asked || (old.sentAt && asked - old.sentAt < 20000));
                if (!newer) {
                    if (old && old.fms !== v.fms_real) x.since = asked;
                    x.fms = v.fms_real;
                    x.target = v.target_type === 'mission' ? String(v.target_id) : null;
                }
                if (!old) fleet.set(id, x);
            }
            for (const id of [...fleet.keys()]) if (!seen.has(id)) fleet.delete(id);
            fleetAt = Date.now();
            checkOrders(asked);
        }
        const atWork = (v) => {
            if (v.from === v.to) return true;
            const h = new Date().getHours();
            return v.from < v.to ? h >= v.from && h < v.to : h >= v.from || h < v.to;
        };
        function fleetForPlan() {
            const now = Date.now();
            return [...fleet.values()].map((v) => ({ id: v.id, type: v.type, building: v.building, pos: buildings.get(v.building), tow: v.tow, noAao: v.noAao,
                free: (v.fms === 1 || v.fms === 2) && !v.sentAt && atWork(v) && !((benched.get(v.id) || {}).until > now),
                out: v.fms !== 1 && v.fms !== 2 && v.fms !== 6 }));
        }

        let radioTries = 0, radioHooked = false;
        function onRadio(msg) {
            if (stopped || !msg || msg.type !== 'vehicle_fms' || (msg.user_id != null && msg.user_id !== W.user_id)) return;
            const v = fleet.get(String(msg.id));
            const fms = Number(msg.fms_real);
            if (!v || v.fms === fms) return;
            v.fms = fms;
            v.moved = true;
            v.since = Date.now();
            if (fms === 1 || fms === 2) { v.target = null; v.sentAt = 0; }
            // Timers of a background tab run once a minute; these messages keep coming.
            if (running && Date.now() - tickAt > 5000) tick();
        }
        (function hookRadio() {
            const orig = W.radioMessage;
            if (typeof orig !== 'function') { if (++radioTries <= 30 && !stopped) setTimeout(hookRadio, 1000); return; }
            radioHooked = true;
            W.radioMessage = function (msg) {
                try { onRadio(msg); } catch (e) { ctx.warn('radio', e); }
                return orig.apply(this, arguments);
            };
        })();

        /* --------------------------------------------------------------------
         * MISSIONS: the game's data once a day, the open ones from the list.
         * ------------------------------------------------------------------ */
        let data = null;
        async function loadData(force) {
            if (data && !force) return;
            const c = force ? null : store.get(DATA_KEY, null);
            if (c && Date.now() - c.at < 24 * 3600000) { data = c.m; return; }
            const m = {};
            for (const e of await (await request('/einsaetze.json')).json()) m[e.id] = E.compactMission(e);
            data = m;
            store.set(DATA_KEY, { at: Date.now(), m });
        }
        const attr = (el, n) => (el.getAttribute(n) || '').replace(/^null$/, '');
        const text = (el) => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
        const LISTS = [['#mission_list', 'own'], ['#mission_list_krankentransporte', 'transport'], ['#mission_list_sicherheitswache', 'planned'], ['#mission_list_alliance_event', 'event'],
            ['#mission_list_alliance', 'team'], ['#mission_list_krankentransporte_alliance', 'team']];
        const startsIn = (e) => {
            const t = e.textContent.match(/Begint in:\s*(?:(\d+):)?(\d+):(\d+)/);
            return t ? ((Number(t[1] || 0) * 60 + Number(t[2])) * 60 + Number(t[3])) * 1000 : 0;
        };
        function openMissions() {
            const out = [];
            for (const [sel, kind] of LISTS) {
                if (kind === 'planned' && !ctx.cfg.planned) continue;
                if (kind === 'event' && !ctx.cfg.events) continue;
                if (kind === 'team' && !ctx.cfg.teamMissions) continue;
                for (const e of document.querySelectorAll(`${sel} .missionSideBarEntry[mission_id][mission_type_id]`)) {
                    const id = e.getAttribute('mission_id');
                    const missing = text(document.getElementById(`mission_missing_${id}`));
                    if (kind === 'own' && ctx.cfg.onlyVisible && !/arrestanten moeten/i.test(missing) && getComputedStyle(e).display === 'none') continue;
                    if (kind === 'planned' && startsIn(e) > 25 * 60000) continue;
                    let sort = {};
                    try { sort = JSON.parse(e.getAttribute('data-sortable-by')) || {}; } catch (x) { /* none */ }
                    const type = e.getAttribute('mission_type_id');
                    const idx = attr(e, 'data-overlay-index'), add = attr(e, 'data-additive-overlays');
                    out.push({ id, kind, type, key: `${type}${idx !== '' ? `-${idx}` : ''}${add ? `/${add}` : ''}`,
                        name: (sort.caption || e.getAttribute('search_attribute') || id).replace(/\s+/g, ' ').trim(),
                        credits: Number(sort.average_credits) || 0, patients: Number(sort.patients_count) || 0,
                        pos: [Number(e.getAttribute('latitude')), Number(e.getAttribute('longitude'))],
                        fresh: e.getAttribute('data-mission-state-filter') === 'unattended', missing,
                        patientText: [...document.querySelectorAll(`#mission_patients_${id} .alert-danger`)].filter((x) => x.style.display !== 'none').map(text).join(' '),
                        done: /^\s*0(\.0+)?%\s*$/.test(document.getElementById(`mission_bar_${id}`)?.style.width || '') });
                }
            }
            return out;
        }

        const rounds = new Map();   // mission id -> { text, n, until }: the same red text after every top-up
        const gone = new Set();     // mission ids that ended while the list still shows them
        const failed = new Map();   // mission id -> { n, until }: an order that did not arrive
        const needCar = new Map();  // mission id -> until: arrestants and no police car there
        const firstShort = new Map(); // mission id -> since when it cannot be sent
        function toPlan(list) {
            const now = Date.now();
            const there = new Map(); // mission id -> our vehicles on the way or there
            for (const v of fleet.values()) if (v.target) { if (!there.has(v.target)) there.set(v.target, []); there.get(v.target).push(v); }
            const out = [];
            for (const m of list) {
                if (gone.has(m.id) || (failed.get(m.id) || {}).until > now || (rounds.get(m.id) || {}).until > now) continue;
                const mine = there.get(m.id) || [];
                const red = !!(m.missing || m.patientText);
                let want;
                if (!mine.length && m.fresh && !((m.kind === 'event' || m.kind === 'team') && m.missing)) {
                    const info = data[m.key] || data[m.type];
                    if (!info) { addNeed('other', 'Onbekend inzettype (inzetgegevens vernieuwen)', 0, m); continue; }
                    want = E.fullNeed(m, info);
                    m.big = m.kind === 'own' && E.bigMission(want, Math.max(info.p || 0, m.patients || 0), ctx.cfg.bigAmb);
                    if (m.big && !want.need.kdow_orgl) { want.need.kdow_orgl = 1; want.optional.kdow_orgl = 1; } // along if there is one free
                    if (m.kind === 'planned' && !(info.g > 0)) continue;
                    m.hours = info.g || 0;
                    if (want.unknown.length) { want.unknown.forEach((u) => addNeed('other', u, 0, m)); continue; }
                } else if (red) {
                    want = E.missingNeed(m);
                    want.unknown.forEach((u) => addNeed('other', u, 0, m));
                    if (needCar.get(m.id) > now) want.need.fustw = Math.max(want.need.fustw || 0, 1);
                    // Just arrived counts as driving: the red text is a few seconds behind.
                    want.need = E.subtractDriving(want.need, mine.filter((v) => v.fms !== 4 || now - v.since < 20000).map((v) => v.type));
                    m.big = m.kind === 'own' && E.bigMission(want, Math.max((data[m.key] || data[m.type] || {}).p || 0, m.patients || 0), ctx.cfg.bigAmb, mine.map((v) => v.type));
                } else continue;
                if (!Object.keys(want.need).length) continue;
                out.push({ ...m, need: want.need, optional: want.optional, topUp: mine.length > 0, planned: m.kind === 'planned', team: m.kind === 'team' });
            }
            return out;
        }

        /* --------------------------------------------------------------------
         * ORDERS: the alarm form, posted without opening the mission. Checked
         * against the next fleet read; vehicles that stayed home are left out
         * for a while. If a whole order did nothing, the mission's own form is
         * read and used from then on.
         * ------------------------------------------------------------------ */
        const orders = new Map(); // mission id -> { at, ids, m, form }
        let useForm = false;
        async function send(s) {
            const { m, ids } = s;
            const form = useForm;
            let body = new URLSearchParams({ utf8: '✓', authenticity_token: csrf(), sonderrechte: '1', next_mission: '0', next_mission_id: '0', alliance_mission_publish: '0' });
            const all = [...ids, ...s.trucks];
            const at = Date.now();
            // Marked before the request, so nothing else plans with them meanwhile.
            for (const id of all) { const v = fleet.get(id); Object.assign(v, { was: v.fms, moved: false, fms: 3, target: m.id, since: at, sentAt: at }); }
            try {
                if (form) {
                    const doc = await page(`/missions/${m.id}`);
                    learnFrom(doc);
                    const f = [...doc.forms].find((x) => /\/missions\/\d+\/alarm$/.test(x.getAttribute('action') || ''));
                    // Ended, while the list still shows it: same as a 404 on the order.
                    if (!f && /succesvol afgesloten/i.test(doc.body.textContent)) throw Object.assign(new Error('inzet afgelopen'), { status: 404 });
                    if (!f) throw new Error('geen alarmformulier');
                    const fd = new FormData(f);
                    fd.delete('vehicle_ids[]');
                    body = new URLSearchParams(fd);
                }
                for (const id of ids) body.append('vehicle_ids[]', id);
                await act(`/missions/${m.id}/alarm`, { method: 'POST', body, headers: { 'X-CSRF-Token': csrf() } });
            } catch (e) {
                // Maybe it did arrive: the next fleet read tells. Until then the mission waits.
                if (e.status === 404) {
                    gone.add(m.id);
                    addLog(m.name, 'inzet bestaat niet meer, overgeslagen', 'idle');
                } else {
                    failed.set(m.id, { n: 1, until: Date.now() + 60000 });
                    stats.failed++;
                    addLog(m.name, `alarmeren mislukt: ${e.message}`, 'error');
                }
                for (const id of all) { const v = fleet.get(id); if (v) Object.assign(v, { sentAt: 0, since: 0 }); }
                fleetAt = 0;
                return;
            }
            const sentAt = Date.now();
            for (const id of all) { const v = fleet.get(id); if (v && v.sentAt) v.sentAt = sentAt; }
            orders.set(m.id, { at: sentAt, ids, trucks: s.trucks, m, form });
            sentTimes.push(sentAt);
            firstShort.delete(m.id);
            stats.vehicles += ids.length;
            if (m.topUp) {
                stats.topUps++;
                const r = rounds.get(m.id);
                const sig = `${m.missing}|${m.patientText}`;
                rounds.set(m.id, r && r.text === sig ? { ...r, n: r.n + 1, until: r.n >= 3 ? sentAt + 30 * 60000 : 0 } : { text: sig, n: 1, until: 0 });
            } else { stats.sent++; stats.credits += m.credits; }
            const kinds = {};
            for (const p of s.picks) kinds[p.key] = (kinds[p.key] || 0) + 1;
            const what = Object.entries(kinds).map(([k, n]) => `${n}× ${E.caption(k)}`).join(', ');
            const without = s.dropped.length ? `; eerst zonder ${s.dropped.map(E.caption).join(', ')}` : '';
            addLog(m.name, `${m.topUp ? 'nagestuurd' : 'gealarmeerd'}: ${what} (tot ${Math.round(s.km)} km, ${ctx.nl(m.credits)} cr)${without}`, 'ok');
            recordEvent({ kind: m.kind === 'event' || m.kind === 'team' ? 'team' : 'mission', v: 2, result: 'sent', mode: m.topUp ? 'topup' : s.ahead ? 'ahead' : 'full', id: m.id, name: m.name, type: m.key, credits: m.credits,
                n: ids.length, km: Math.round(s.km * 10) / 10, dropped: s.dropped.length ? s.dropped : undefined });
            recordLongDrives(m, s.picks);
        }
        function checkOrders(asked) {
            for (const [id, o] of orders) {
                if (asked - o.at < 20000) continue;
                orders.delete(id);
                // Same status as before the order and never heard from: it did not go.
                const stayed = o.ids.filter((v) => { const x = fleet.get(v); return x && x.fms === x.was && !x.moved && x.target !== id; });
                for (const v of [...o.ids, ...o.trucks]) { const x = fleet.get(v); if (x) x.sentAt = 0; }
                const none = stayed.length === o.ids.length;
                if (!none) for (const v of o.ids) if (!stayed.includes(v)) benched.delete(v);
                if (!stayed.length) { failed.delete(id); saveBench(); continue; }
                for (const v of stayed) {
                    const n = ((benched.get(v) || {}).n || 0) + 1;
                    benched.set(v, { n, until: Date.now() + Math.min(240, 10 * 2 ** (n - 1)) * 60000 });
                }
                // Others left, so the order itself was fine and this station is out of crew: the
                // same vehicles still at home there would not leave either.
                if (!none) {
                    const same = new Set(stayed.map((v) => `${fleet.get(v).building}|${fleet.get(v).type}`));
                    for (const x of fleet.values()) {
                        if ((x.fms === 1 || x.fms === 2) && !x.sentAt && !((benched.get(x.id) || {}).until > Date.now()) && same.has(`${x.building}|${x.type}`)) {
                            benched.set(x.id, { n: (benched.get(x.id) || {}).n || 0, until: Date.now() + 10 * 60000 });
                        }
                    }
                }
                stats.failed++;
                if (none && o.ids.length > 1 && !o.form) {
                    useForm = true;
                    stayed.forEach((v) => benched.delete(v));
                }
                saveBench();
                if (none) { const n = ((failed.get(id) || {}).n || 0) + 1; failed.set(id, { n, until: n > 1 ? Date.now() + Math.min(60, 5 * n) * 60000 : 0 }); }
                addLog(o.m.name, `${stayed.length} van ${o.ids.length} voertuig(en) niet vertrokken, waarschijnlijk geen personeel vrij op de post`, 'warn');
                recordEvent({ kind: 'mission', v: 2, result: 'stayed', id, name: o.m.name, type: o.m.key, credits: o.m.credits, form: o.form || undefined,
                    vehicles: stayed.slice(0, 10).map((v) => `${v}/${fleet.get(v).type}`) });
            }
        }
        // A vehicle type the table does not know: its abilities are on its checkbox.
        function learnFrom(doc) {
            for (const c of doc.querySelectorAll('input.vehicle_checkbox')) {
                E.learn(c.getAttribute('vehicle_type_id'), Object.fromEntries([...c.attributes].map((a) => [a.name, a.value])));
            }
        }

        /* --------------------------------------------------------------------
         * TRANSPORTS: patients and prisoners (status 5) to the best place, and
         * the arrestants in a mission window to the best cell.
         * ------------------------------------------------------------------ */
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
        const later = new Map(); // job -> { until, n }
        const waitFor = (key, min) => { const n = ((later.get(key) || {}).n || 0) + 1; later.set(key, { n, until: Date.now() + Math.min(30, min * 2 ** (n - 1)) * 60000 }); };
        const ready = (key) => !((later.get(key) || {}).until > Date.now());
        const taken = new Map(); // destination path -> times chosen in the last minutes, so one free bed is not given out twice
        function choose(root) {
            for (const [k, t] of taken) if (Date.now() - t[t.length - 1] > 3 * 60000) taken.delete(k);
            const place = (a) => (a.getAttribute('href').match(/(patient|gefangener)\/(\d+)/) || []).slice(1).join('/');
            const all = destinations(root);
            for (const d of all) d.free -= (taken.get(place(d.a)) || []).length;
            const r = bestDestination(all, { destCost: Number(ctx.cfg.destCost), destKm: 0, ownKm: 5, anyDept: ctx.cfg.anyDept });
            if (r.best) { const k = place(r.best.a); taken.set(k, [...(taken.get(k) || []), Date.now()]); }
            return { ...r, all };
        }
        // Draws the cell buttons the game's own script would have drawn.
        function drawCells(doc) {
            const d = E.cellData([...doc.querySelectorAll('script')].map((s) => s.textContent).join('\n'));
            for (const car of d.cars) {
                const block = doc.querySelector(`.prison-select[data-vehicle-id="${car.id}"]`);
                if (!block || block.querySelector('a')) continue;
                for (const c of d.cells) {
                    const a = doc.createElement('a');
                    const free = Number(c.free_cells);
                    a.className = `btn ${c.sea_mission ? 'btn-success' : free <= 0 ? 'btn-danger' : free < Math.min(car.max, d.waiting) ? 'btn-warning' : 'btn-success'}`;
                    a.setAttribute('href', `${car.href.replace(/-1$/, c.id)}?load_all_prisons=false&show_only_available=false`);
                    a.textContent = c.caption;
                    block.append(a);
                }
            }
            return d;
        }
        async function transport(v) {
            const key = `v${v.id}`;
            const doc = await page(`/vehicles/${v.id}`);
            drawCells(doc);
            const { best, why, all } = choose(doc);
            if (!best) {
                waitFor(key, 1);
                if (!all.length) { // already answered, or a page this script cannot read
                    if (doc.querySelector('.prison-select')) addLog(v.name, 'spraakaanvraag: geen cellen op de voertuigpagina gevonden', 'warn');
                    return;
                }
                const cell = all[0].kind === 'cell';
                const need = cell ? 'Cellen (alles vol)' : why.vol ? 'Ziekenhuisbedden (alles vol)' : why['geen afdeling'] ? 'Ziekenhuis met de juiste afdeling' : 'Ziekenhuis binnen kosten/afstand';
                addNeed('other', need, 0, { id: key, name: v.name, credits: 0 });
                addLog(v.name, `geen passende ${cell ? 'cel' : 'ziekenhuis'}: ${Object.entries(why).map(([k, n]) => `${n} ${k}`).join(', ')}`, 'warn');
                return;
            }
            later.set(key, { n: 0, until: Date.now() + 60000 });
            await act(best.a.getAttribute('href'));
            stats.transports++;
            addLog(v.name, `naar ${best.name} (${isNaN(best.dist) ? '?' : ctx.nl(best.dist)} km${best.cost ? `, ${best.cost}%` : ''})`, 'ok');
            recordEvent({ kind: 'transport', v: 2, result: 'sent', id: v.id, name: v.name, mode: best.kind, dest: best.name, km: best.dist, cost: best.cost, noDept: best.kind === 'hospital' && !best.dep ? true : undefined });
        }
        async function cells(m) {
            const doc = await page(`/missions/${m.id}`);
            learnFrom(doc);
            claimItem(m, doc);
            const drawn = drawCells(doc);
            const blocks = [...doc.querySelectorAll('.prison-select')];
            const cars = blocks.filter((b) => b.querySelector('a[href*="/gefangener/"]'));
            if (!cars.length && blocks.length) { // cars are there: one more does not help
                waitFor(`c${m.id}`, 2);
                addLog(m.name, 'arrestanten: geen cellen in het inzetvenster gevonden', 'warn');
                return;
            }
            if (!cars.length) { needCar.set(m.id, Date.now() + 5 * 60000); waitFor(`c${m.id}`, 1); return; }
            let ok = 0, waiting = drawn.waiting;
            for (const block of cars) {
                if (waiting <= 0 || !running) break;
                const id = block.getAttribute('data-vehicle-id');
                if (!ready(`v${id}`)) continue; // its own spraakaanvraag was just answered
                const { best } = choose(block);
                if (!best) { addNeed('other', 'Cellen (alles vol)', 0, m); continue; }
                later.set(`v${id}`, { n: 0, until: Date.now() + 60000 });
                await act(best.a.getAttribute('href'));
                ok++;
                stats.transports++;
                waiting -= (drawn.cars.find((c) => c.id === id) || { max: 1 }).max;
                recordEvent({ kind: 'transport', v: 2, result: 'sent', id, name: (fleet.get(id) || {}).name || id, mode: 'cell', dest: best.name, km: best.dist, cost: best.cost, mission: m.id });
                await sleep(250);
            }
            if (ok) { later.set(`c${m.id}`, { n: 0, until: Date.now() + 30000 }); addLog(m.name, `${ok} politieauto('s) met arrestanten naar een cel`, 'ok'); } else waitFor(`c${m.id}`, 2);
        }
        // Work done, only patients left: everything that is not ambulance or medic goes home.
        async function sendBack(m) {
            waitFor(`b${m.id}`, 3);
            const doc = await page(`/missions/${m.id}`);
            learnFrom(doc);
            claimItem(m, doc);
            const bar = doc.getElementById(`mission_bar_${m.id}`);
            if (!bar || !/^\s*0(\.0+)?%\s*$/.test(bar.style.width || '') || text(doc.getElementById('missing_text'))) return;
            if (doc.querySelector('[id*="prisoner"], [id*="gefangene"], a[href*="/gefangener/"]')) return;
            let n = 0;
            for (const tr of doc.querySelectorAll('#mission_vehicle_at_mission tbody tr, #mission_vehicle_driving tbody tr')) {
                const type = tr.querySelector('a[vehicle_type_id]')?.getAttribute('vehicle_type_id');
                const a = tr.querySelector('a.btn-backalarm-ajax[href*="/backalarm"]');
                if (!a || !type || E.CARE_TYPES.has(type) || !running) continue;
                await act(a.getAttribute('href'), { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
                n++;
                await sleep(200);
            }
            if (!n) return;
            stats.back += n;
            addLog(m.name, `klaar op patiënten na: ${n} voertuig(en) terug`, 'ok');
            recordEvent({ kind: 'sendback', v: 2, id: m.id, name: m.name, n });
        }
        const claimed = new Set();
        function claimItem(m, doc) {
            if (claimed.has(m.id) || !doc.getElementById('easter-egg-link')) return;
            claimed.add(m.id);
            act(`/missions/${m.id}/claim_found_object`, { method: 'POST', headers: { 'X-CSRF-Token': csrf(), 'X-Requested-With': 'XMLHttpRequest' } })
                .then(() => addLog(m.name, 'evenementvoorwerp gevonden', 'ok')).catch(() => {});
        }

        /* --------------------------------------------------------------------
         * SHARED DATA, in the old version's format: Automatisch uitbreiden buys
         * from it, the coverage map and the log upload read it.
         * ------------------------------------------------------------------ */
        const NEEDS_KEY = 'mks.autoDispatch.needs.v1', EVENTS_KEY = 'mks.autoDispatch.events.v1', FAR_KEY = 'mks.autoDispatch.longDrives.v1', SEEN_KEY = 'mks.autoDispatch.seen.v1';
        const readNeeds = () => { const n = store.get(NEEDS_KEY, null) || {}; return { since: n.since || Date.now(), types: n.types || {}, other: n.other || {}, once: n.once }; };
        let needs = readNeeds(), needsDirty = false;
        let events = store.get(EVENTS_KEY, []), eventsDirty = false;
        function recordEvent(e) {
            events.push({ t: Date.now(), ...e });
            if (events.length > 3000) events.splice(0, events.length - 3000);
            eventsDirty = true;
        }
        function addNeed(kind, name, units, m) {
            if (m.kind === 'team') return; // a teammate's shortage is not a reason to buy
            if (E.countNeed(needs, kind, name, units, m, Date.now())) needsDirty = true;
        }
        function recordLongDrives(m, picks) {
            const far = picks.filter((p) => p.d > 15);
            if (!far.length) return;
            const since = Date.now() - 7 * 86400000;
            const r = (x) => Math.round(x * 1e4) / 1e4;
            const list = store.get(FAR_KEY, []).filter((x) => x[2] >= since);
            for (const p of far) list.push([r(m.pos[0]), r(m.pos[1]), Date.now(), p.v.type, Math.round(p.d * 10) / 10, m.credits]);
            store.set(FAR_KEY, list.slice(-5000));
        }
        function flush() {
            if (needsDirty) store.set(NEEDS_KEY, needs);
            if (eventsDirty) store.set(EVENTS_KEY, events);
            needsDirty = eventsDirty = false;
            saveSession();
        }
        let seen = store.get(SEEN_KEY, null);
        let baseline = !seen || !seen.at || Date.now() - seen.at > 10 * 60000;
        if (baseline) seen = { at: 0, since: Date.now(), ids: {} };
        function trackSpawns(list) {
            const now = Date.now();
            const ids = new Set(list.filter((m) => m.kind === 'own' || m.kind === 'transport').map((m) => m.id));
            for (const id of ids) if (!(id in seen.ids)) seen.ids[id] = baseline ? 0 : now;
            baseline = false;
            for (const [id, t] of Object.entries(seen.ids)) if ((t === 0 && !ids.has(id)) || (t && now - t > 3 * 3600000)) delete seen.ids[id];
            if (now - seen.at > 15000) { seen.at = now; store.set(SEEN_KEY, seen); }
        }
        const spawned1h = () => Object.values(seen.ids).filter((t) => t > Date.now() - 3600000).length;
        function publish() {
            W.mksAutoData = {
                version: 2,
                get needs() { return needs; }, get events() { return events; }, get stats() { return stats; }, get running() { return running; }, get log() { return log; },
                get spawned1h() { return spawned1h(); },
                get holds() { return ((last && last.kept) || []).map((k) => ({ id: k.m.id, name: k.m.name, credits: k.m.credits, keys: k.keep })); },
                get team() { return { on: !!(ctx.cfg.events || ctx.cfg.teamMissions), listed: document.querySelectorAll('#mission_list_alliance_event .missionSideBarEntry, #mission_list_alliance .missionSideBarEntry').length }; },
            };
        }

        /* --------------------------------------------------------------------
         * THE LOOP: read, plan, send. One pass every few seconds.
         * ------------------------------------------------------------------ */
        let tickAt = 0, stopChecked = 0;
        async function pool(jobs, size) {
            const queue = [...jobs];
            await Promise.all(Array.from({ length: size }, async () => {
                while (queue.length && running) {
                    try { await queue.shift()(); } catch (e) { ctx.warn('job', e); }
                    await sleep(250);
                }
            }));
        }
        async function tick() {
            tickAt = Date.now();
            if (!running || stopped) return;
            if (busy) { again = true; return; }
            busy = true;
            try {
                if (Date.now() - stopChecked > 60000) {
                    stopChecked = Date.now();
                    if (await MKS.remoteStop()) { stop('Gestopt op afstand: STOP-bestand in je log-repository.'); return; }
                }
                await loadData();
                const due = [...orders.values()].some((o) => Date.now() - o.at > 20000);
                if (due || Date.now() - fleetAt > (radioHooked ? 30000 : 10000)) await loadFleet();
                const list = openMissions();
                trackSpawns(list);
                const missions = toPlan(list);
                const hour = Date.now() - 3600000;
                while (sentTimes.length && sentTimes[0] < hour) sentTimes.shift();
                const room = ctx.cfg.maxPerHour - sentTimes.length;
                // Small batches, so a mission that just came in is never far behind.
                last = E.plan({ missions, vehicles: fleetForPlan(), holds,
                    cfg: { baseKm: ctx.cfg.baseKm, farKm: ctx.cfg.farKm, chanceMax: ctx.cfg.chanceMax, gatherMin: ctx.cfg.gatherMin, plannedMin: ctx.cfg.plannedMin, max: Math.max(0, Math.min(12, room)) } });
                last.open = list.length;
                noteShortages(last.blocked);
                const jobs = last.sends.map((s) => () => send(s));
                const side = [];
                if (ctx.cfg.transport) {
                    for (const v of fleet.values()) if (v.fms === 5 && ready(`v${v.id}`)) side.push(() => transport(v));
                    for (const m of list) if (/arrestanten moeten/i.test(m.missing) && m.kind !== 'event' && ready(`c${m.id}`)) side.push(() => cells(m));
                }
                if (ctx.cfg.sendBack) for (const m of list.filter((x) => x.kind === 'own' && x.done && !x.missing && ready(`b${x.id}`)).slice(0, 2)) side.push(() => sendBack(m));
                await Promise.all([pool(jobs, Math.max(1, Math.min(4, Number(ctx.cfg.lanes) || 1))), pool(side.slice(0, 12), 2)]);
                if (last.sends.length >= 12 && room > 12) again = true;
                flush();
                if (running) status();
                maybeReload();
            } catch (e) {
                ctx.err(e);
                if (running) status(`Even geen verbinding: ${e.message}`, 'warn');
            } finally {
                busy = false;
                if (again && running) { again = false; setTimeout(tick, 1000); }
            }
        }
        // Short for two minutes or more: a real shortage, not a vehicle that is nearly back.
        function noteShortages(blocked) {
            const now = Date.now(), ids = new Set(blocked.map((b) => b.m.id));
            for (const id of firstShort.keys()) if (!ids.has(id)) firstShort.delete(id);
            for (const b of blocked) {
                // Team events ask for hundreds of vehicles, and teammates' missions are extra: not a reason to buy.
                if (b.m.planned || b.m.kind === 'event' || b.m.kind === 'team') continue;
                if (!firstShort.has(b.m.id)) firstShort.set(b.m.id, now);
                if (now - firstShort.get(b.m.id) < 120000) continue;
                for (const [k, n] of Object.entries(b.short)) if (!E.AMOUNT.has(k)) addNeed(b.far[k] ? 'far' : 'short', E.caption(k), n, b.m);
            }
        }
        function maybeReload() {
            if (!running || !(ctx.cfg.reloadMin > 0) || Date.now() - loadedAt < ctx.cfg.reloadMin * 60000 || orders.size) return;
            flush();
            releaseLock();
            location.reload();
        }

        /* --------------------------------------------------------------------
         * START / STOP
         * ------------------------------------------------------------------ */
        function lockHolder() {
            try {
                const l = JSON.parse(localStorage.getItem(LOCK_KEY));
                return l && l.inst !== INSTANCE && Date.now() - l.at < 15000 ? l : null;
            } catch (e) { return null; }
        }
        const takeLock = () => { try { localStorage.setItem(LOCK_KEY, JSON.stringify({ inst: INSTANCE, at: Date.now() })); } catch (e) { /* ignore */ } };
        function releaseLock() {
            try { if ((JSON.parse(localStorage.getItem(LOCK_KEY)) || {}).inst === INSTANCE) localStorage.removeItem(LOCK_KEY); } catch (e) { /* ignore */ }
        }
        function status(t, tone) {
            const done = `${stats.sent} gealarmeerd, ${stats.topUps} nagestuurd, ${stats.transports} vervoerd`;
            ctx.status(t || (running ? `Actief: ${done}` : `Uit. ${done} deze sessie.`), { tone: tone || (running ? 'ok' : 'idle'), dock: running });
            paint();
            ctx.refresh();
        }
        function start() {
            clearTimeout(restartTimer);
            clearTimeout(waitTimer);
            if (running || stopped) return;
            if (lockHolder()) {
                status('Wacht: de oude versie of een ander tabblad alarmeert nu. Stop die, dan begint 2.0 vanzelf.', 'warn');
                waitTimer = setTimeout(start, 8000);
                return;
            }
            running = true;
            errors = 0;
            fleetAt = 0;
            needs = readNeeds();
            if (E.repairNeeds(needs)) needsDirty = true;
            events = store.get(EVENTS_KEY, []);
            publish();
            takeLock();
            timers.push(setInterval(takeLock, 5000), setInterval(tick, 5000));
            addLog('Auto 2.0', 'gestart', 'ok');
            status('Wagenpark laden…', 'busy');
            tick();
        }
        function stop(why, tone) {
            clearTimeout(waitTimer);
            clearTimeout(restartTimer);
            if (running) {
                running = false;
                timers.splice(0).forEach(clearInterval);
                releaseLock();
                addLog('Auto 2.0', why || 'gestopt', why ? 'warn' : 'idle');
                flush();
            }
            status(why || null, why ? tone || 'warn' : 'idle');
        }
        function pause(why) {
            if (!running) return;
            if (Date.now() - pausedAt > 2 * 3600000) pauses = 0;
            pausedAt = Date.now();
            const min = Math.min(30, 2 ** pauses++);
            stop(`Pauze van ${min} min: ${why}. Gaat daarna vanzelf verder.`);
            restartTimer = setTimeout(start, min * 60000);
        }
        const userStart = () => { GM_setValue(OFF_KEY, false); start(); };
        const userStop = () => { GM_setValue(OFF_KEY, true); stop(); };
        const onPageHide = () => { if (running) flush(); releaseLock(); };
        window.addEventListener('pagehide', onPageHide);

        const btn = document.createElement('a');
        btn.href = '#';
        btn.style.marginLeft = '4px';
        btn.onclick = (ev) => { ev.preventDefault(); if (running) userStop(); else userStart(); };
        document.querySelector('.mission-filters-row')?.appendChild(btn);
        function paint() {
            btn.className = `btn btn-xs ${running ? 'btn-danger' : 'btn-default'}`;
            btn.innerHTML = running ? `<span class="glyphicon glyphicon-stop"></span> 2.0 ${stats.sent}` : '<span class="glyphicon glyphicon-play"></span> 2.0';
            btn.title = running ? 'Automatisch alarmeren 2.0 staat aan. Klik om te stoppen.' : 'Automatisch alarmeren 2.0 starten';
        }

        ctx.actions([
            { label: 'Start', kind: 'primary', run: userStart, confirm: 'Automatisch alarmeren 2.0 starten?\n\nHet script alarmeert je inzetten met echte voertuigen tot je op Stop klikt.' },
            { label: 'Stop', kind: 'danger', run: userStop },
            { label: 'Inzetgegevens vernieuwen', run: async () => { try { await loadData(true); status(); } catch (e) { status(`Mislukt: ${e.message}`, 'error'); } } },
        ]);
        ctx.menu({ icon: '🧠', label: 'Automatisch alarmeren 2.0', title: 'Start of stop', run: () => (running ? userStop() : ctx.open()) });

        ctx.panel((el) => {
            const esc = ctx.esc;
            const tone = { ok: 't-ok', warn: 't-warn', error: 't-error', idle: '' };
            const table = (head, rows) => `<div class="mks-tblwrap"><table class="mks-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
            const units = (o) => esc(Object.entries(o).map(([k, n]) => `${ctx.nl(n)}× ${E.caption(k)}`).join(', '));
            const kept = (last && last.kept) || [];
            // What the waiting missions are short of, by the credits that are waiting for it.
            const lack = {}, lackTeam = {};
            for (const b of (last && last.blocked) || []) {
                const into = b.m.kind === 'event' || b.m.kind === 'team' ? lackTeam : lack;
                for (const [k, n] of Object.entries(b.short)) {
                    const x = into[k] || (into[k] = { missions: 0, units: 0, credits: 0 });
                    x.missions++; x.units += n; x.credits += b.m.credits;
                }
            }
            const lackTable = (o) => table(['Voertuig', 'Inzetten', 'Tekort', 'Credits'], Object.entries(o).sort((a, b) => b[1].credits - a[1].credits)
                .map(([k, x]) => `<tr><td>${esc(E.caption(k))}</td><td class="mono">${x.missions}</td><td class="mono">${ctx.nl(x.units)}${k === 'wasser_amount' || k === 'foam_amount' ? ' L' : ''}</td><td class="mono"><b>${ctx.nl(x.credits)}</b></td></tr>`));
            const lacks = Object.keys(lack), lacksTeam = Object.keys(lackTeam);
            el.innerHTML = `<div class="mks-tiles">
                    <div class="mks-tile"><div class="v">${stats.sent}</div><div class="k">gealarmeerd</div></div>
                    <div class="mks-tile"><div class="v">${stats.topUps}</div><div class="k">nagestuurd</div></div>
                    <div class="mks-tile"><div class="v">${stats.transports}</div><div class="k">vervoerd</div></div>
                    <div class="mks-tile"><div class="v">${ctx.nl(stats.credits)}</div><div class="k">credits gealarmeerd</div></div>
                    <div class="mks-tile"><div class="v">${last ? last.blocked.length : 0}</div><div class="k">wacht op voertuigen</div></div>
                    <div class="mks-tile"><div class="v">${spawned1h()}</div><div class="k">nieuw afgelopen uur</div></div>
                </div>
                ${lacks.length ? ctx.fold('lack', 'Hier wachten credits op', `<p class="mks-note">Je eigen inzetten. Bovenaan staat het voertuig waar nu de meeste credits op wachten.</p>
                    ${lackTable(lack)}`, { open: true, count: lacks.length }) : ''}
                ${lacksTeam.length ? ctx.fold('lackTeam', 'Tekort voor teaminzetten en -evenementen', `<p class="mks-note">Telt niet mee voor Automatisch uitbreiden.</p>
                    ${lackTable(lackTeam)}`, { count: lacksTeam.length }) : ''}
                ${kept.length ? ctx.fold('kept', 'Bewaard voor een betere inzet', table(['Inzet', 'Credits', 'Bewaard', 'Wacht op'],
                    kept.map((k) => `<tr><td>${esc(k.m.name)}</td><td class="mono">${ctx.nl(k.m.credits)}</td><td>${units(k.keep)}</td><td>${units(k.short)}</td></tr>`)), { open: true, count: kept.length }) : ''}
                ${log.length ? ctx.fold('log', 'Logboek', `<div class="mks-tblwrap"><table class="mks-tbl"><tbody>${log.map((l) => `<tr><td class="mks-tone ${tone[l.tone] || ''}"></td>
                    <td class="mono mks-dim" style="white-space:nowrap">${l.at.toLocaleTimeString('nl-NL')}</td><td><b>${esc(l.name)}</b><div class="mks-dim" style="font-size:11.5px;margin-top:2px">${esc(l.text)}</div></td></tr>`).join('')}</tbody></table></div>`, { open: true, count: log.length })
                    : '<p class="mks-note">Nog niets gedaan.</p>'}`;
        });
        ctx.onSettings(() => { if (running) tick(); });

        status();
        if (ctx.cfg.autoStart && !GM_getValue(OFF_KEY, false)) start();

        return {
            stop() {
                stop();
                stopped = true;
                window.removeEventListener('pagehide', onPageHide);
                btn.remove();
            },
        };
    },
});
