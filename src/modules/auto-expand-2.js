(() => {
    /* ============================================================================
     * ENGINE — everything that reads, plans and buys. One self-contained function:
     * its source text also starts the worker, so it may not use anything from outside.
     * tools/expand-2.test.js runs it in Node against a small imitation of the game.
     * ========================================================================== */
    const make = function () {
        const VT = {
            0: ["SI-2", 5000, 1, [0,17], null, null, 2], 1: ["TS 8/9", 5000, 1, [0,17], null, null, 9],
            2: ["Autoladder", 10000, 1, [0,17], null, null, 3], 3: ["DA - Officier van Dienst", 10000, 1, [0,17], null, null, 1],
            4: ["Hulpverleningsvoertuig", 12180, 1, [0,17], null, null, 3],
            5: ["Adembeschermingsvoertuig", 11680, 1, [0,17], null, null, 3], 6: ["TST 8/9", 5000, 1, [0,17], null, null, 9],
            7: ["TST 6/7", 5000, 1, [0,17], null, null, 7], 8: ["TST 4/5", 5000, 1, [0,17], null, null, 5],
            9: ["TS 4/5", 5000, 1, [0,17], null, null, 5], 10: ["Slangenwagen", 17300, 1, [0,17], null, null, 9],
            11: ["Verkenningseenheid Brandweer", 18300, 1, [0,17], "Verkenningseenheid Brandweer", "all", 4],
            12: ["TST-NB 8/9", 5000, 1, [0,17], null, null, 9], 14: ["TST-NB 6/7", 5000, 1, [0,17], null, null, 7],
            15: ["TST-NB 4/5", 5000, 1, [0,17], null, null, 5], 16: ["Ambulance", 5000, 1, [0,3,13,17], null, null, 2],
            17: ["TS 6/7", 5000, 1, [0,17], null, null, 7], 18: ["Hoogwerker", 10000, 1, [0,17], null, null, 3],
            19: ["DA - Hoofdofficier van Dienst", 25500, 1, [0,17], "Hoofd Officier van Dienst - Brandweer", "all", 1],
            20: ["DA", 2000, 1, [0,17], null, null, 4], 21: ["DB Klein", 2500, 1, [0,17], null, null, 9],
            22: ["DA Noodhulp", 5000, 1, [5,18], null, null, 2], 23: ["Lifeliner", 500000, 1, [6], "MMT-Bemanningslid", "all", 4],
            24: ["DA - Adviseur Gevaarlijke stoffen", 19200, 1, [0,17], "Adviseur Gevaarlijke Stoffen", "all", 2],
            25: ["DB Noodhulp", 6000, 1, [5,18], null, null, 2],
            26: ["Haakarmvoertuig", 5000, 1, [0,17], "Brandweerchauffeur-zwaar", "all", 3],
            27: ["Adembeschermingshaakarmbak", 6000, 0, [0,17], null, null, 0],
            28: ["Politiehelikopter", 300000, 1, [9], "Politiehelikopter", "all", 3],
            29: ["Watertankhaakarmbak", 6000, 0, [0,17], null, null, 0], 30: ["Zorgambulance", 5000, 1, [0,3,13,17], null, null, 2],
            31: ["Commandovoertuig", 27500, 1, [0,17], "Brandweerchauffeur-zwaar", "all", 3],
            32: ["Commandohaakarmbak", 6000, 0, [0,17], null, null, 0],
            33: ["Waterongevallenvoertuig", 10000, 4, [0,17], "Duiker/Duikploegleider", "all", 6],
            34: ["Watertankwagen", 17000, 1, [0,17], null, null, 3],
            35: ["Officier van Dienst - Politie", 10000, 1, [11], "Officier van Dienst - Politie", "all", 1],
            36: ["Waterongevallenaanhanger", 9000, 0, [0,17], null, null, 0],
            37: ["MMT-Auto", 30000, 1, [6], "MMT-Bemanningslid", "all", 4],
            38: ["Officier van Dienst - Geneeskunde", 25000, 1, [3,6,13], "Officier van Dienst Geneeskunde", "all", 1],
            39: ["ME Commandovoertuig", 10000, 2, [11], "Mobiele Eenheid", "all", 4],
            40: ["ME Flexbus", 10000, 4, [11], "Mobiele Eenheid", "all", 8],
            41: ["Crashtender (8x8)", 60000, 2, [0,17], "Vliegtuigbrandbestrijding", "all", 3],
            42: ["Crashtender (6x6)", 40000, 2, [0,17], "Vliegtuigbrandbestrijding", "all", 3],
            43: ["Crashtender (4x4)", 15000, 2, [0,17], "Vliegtuigbrandbestrijding", "all", 3],
            44: ["Airport Fire Officer / On Scene Commander", 12000, 1, [0,17], "Airport Fire Officer / On Scene Commander", "all", 2],
            45: ["Dompelpomphaakarmbak", 6000, 0, [0,17], null, null, 0], 46: ["DM-Politie", 15000, 1, [5,18], "Motoragent", "all", 1],
            47: ["DA Hondengeleider", 8000, 1, [11], "Hondengeleider", "all", 2],
            48: ["DB Hondengeleider", 10000, 1, [11], "Hondengeleider", "all", 2],
            49: ["PM-OR", 10000, 4, [0,17], "Oppervlakteredder", "all", 9],
            50: ["TS-OR", 10000, 4, [0,17], "Oppervlakteredder", "all", 9],
            51: ["HulpverleningsHaakarmbak", 6000, 0, [0,17], null, null, 0],
            52: ["Rapid Responder", 2500, 1, [0,3,13,17], null, null, 1],
            53: ["AT-Commandant", 10000, 1, [11], "Operator AT", "all", 2],
            54: ["AT-Operator", 10000, 2, [11], "Operator AT", "all", 4],
            55: ["AT-Materiaalwagen", 15000, 1, [11], "Operator AT", "all", 2],
            56: ["DA Voorlichter", 15000, 1, [0,17], "Voorlichter", "all", 1],
            57: ["DA Officier van Dienst - Geneeskundig / Rapid Responder", 25000, 1, [3,6,13], "Officier van Dienst Geneeskunde", "all", 1],
            58: ["DB Arrestantenvervoer", 20000, 1, [11], null, null, 2],
            59: ["Noodhulp - Onopvallend", 6000, 1, [5,18], null, null, 2], 60: ["DB Biketeam", 8000, 1, [5,18], "Biketeam", "all", 2],
            61: ["Slangenhaakarmbak", 6000, 0, [0,17], null, null, 0], 62: ["TS-HV", 20000, 3, [0,17], null, null, 7],
            63: ["DM - Rapid Responder", 2500, 1, [0,3,13,17], null, null, 1],
            64: ["ME Aanhoudingseenheid", 20000, 6, [11], "ME - Aanhoudingseenheid", "all", 8],
            65: ["DA Terreinwaardig - Reddingsbrigade", 7500, 2, [16], "Waterredding", "all", 4],
            66: ["Kusthulpverleningsvoertuig", 8000, 2, [16], "Waterredding", "all", 6],
            67: ["Bootaanhanger Reddingsbrigade", 5000, 0, [16], null, null, 0],
            68: ["SB", 35000, 2, [0,17], "Brandweerchauffeur-zwaar", "all", 3], 69: ["SBH", 10000, 0, [0,17], null, null, 0],
            70: ["SBA", 15000, 0, [0,17], null, null, 0], 71: ["MSA", 10000, 0, [0,17], null, null, 0],
            72: ["DPA", 15000, 0, [0,17], null, null, 0],
            73: ["Vrachtwagen - Bereden Brigade", 35000, 1, [11], "Bereden Brigade", "all", 4],
            74: ["Bereden Brigade Aanhanger", 15000, 0, [11], "Bereden Brigade", "all", 0],
            75: ["Dienstauto terreinvaardig - Noodhulp", 10000, 1, [11], null, null, 2],
            76: ["Quad", 5000, 1, [16], "Waterredding", "all", 1], 77: ["KW-boot", 50000, 2, [19], "Groot vaarbewijs", 1, 6],
            78: ["RB-K", 35000, 2, [16,19], "Groot vaarbewijs", "all", 4],
            79: ["RB-G", 45000, 2, [16,19], "Groot vaarbewijs", "all", 6],
            80: ["SAR-heli", 300000, 2, [21], "SAR Helicopter", "all", 3], 81: ["DA-RWS", 25000, 1, [22], "Weginspecteur", "all", 2],
            82: ["DM-RWS", 15000, 1, [22], "Weginspecteur", "all", 1], 83: ["DA-SIG", 25000, 1, [0,17], "Weginspecteur", "all", 2],
            84: ["Waterwerper", 50000, 4, [11], "ME - Waterwerper", "all", 4],
            85: ["FBO-Heli", 300000, 2, [23], "Fire Bucket Operator", "all", 3],
            86: ["DB-Handcrew", 30000, 7, [0,17], "Handcrew", "all", 9],
            87: ["DA-LA-NB", 30000, 1, [0,17], "Landelijk Adviseur Natuurbranden", "all", 1],
            88: ["VW-NB", 12000, 1, [0,17], "Brandweerchauffeur-zwaar", "all", 2], 89: ["NBH", 12000, 0, [0,17], null, null, 0],
            90: ["TS-STH", 25000, 7, [0,17], "Teamleider STH", 2, 7], 91: ["HVH-STH", 6000, 0, [0,17], null, null, 0],
            92: ["DB-USAR", 8000, 5, [0,17], "Teamlid USAR", "all", 9], 93: ["TS-USAR", 10000, 4, [0,17], "Teamlid USAR", "all", 9],
            94: ["VW-USAR", 35000, 2, [0,17], "Brandweerchauffeur-zwaar", "all", 2],
            95: ["DM-USAR", 5000, 1, [0,17], "Teamlid USAR", "all", 1], 96: ["Quad-USAR", 5000, 1, [0,17], "Teamlid USAR", "all", 2],
            97: ["DB–Speurhonden", 10000, 2, [0,17], "Hondengeleider USAR", "all", 4],
            98: ["SIV-P", 35000, 1, [5,18], "Chauffeur Dienst Infra", "all", 2],
            99: ["DB-VOA", 50000, 1, [5,18], "Verkeersongevallen Analist", "all", 2],
            100: ["GGB", 45000, 6, [0,3,13], "Geneeskundige bijstandsverlener", "all", 6],
            101: ["NHT", 15000, 4, [0,3,13], "Noodhulpteam", "all", 8], 102: ["MC-Ambulance", 5000, 2, [3,13], null, null, 2],
            103: ["MICU", 30000, 3, [3,13], "Intensive Care Team", "all", 3],
            104: ["Berger-K", 25000, 1, [24], "Berger Training", "all", 2],
            105: ["Berger-G", 50000, 1, [24], "Berger Training", "all", 2],
            106: ["Berger-K (RWS)", 25000, 1, [22], "Berger Training", "all", 2],
            107: ["Berger-G (RWS)", 50000, 1, [22], "Berger Training", "all", 2],
            108: ["Berger-K (Politie)", 25000, 1, [5,18], "Berger Training", "all", 2],
            109: ["Berger-G (Politie)", 50000, 1, [5], "Berger Training", "all", 2],
            110: ["DAT-KMAR", 10000, 1, [25], "Marechaussee", "all", 2], 111: ["DB-KMAR", 10000, 1, [25], "Marechaussee", "all", 2],
            112: ["DM-KMAR", 10000, 1, [25], "Marechaussee", "all", 1], 113: ["DAT-EOD", 40000, 1, [25], "Bomontmanteling", "all", 2],
            114: ["DB-EOD", 45000, 2, [25], "Bomontmanteling", "all", 2], 115: ["VW-EOD", 45000, 2, [25], "Bomontmanteling", "all", 2],
            116: ["DB-Explosievenhonden", 40000, 2, [25], "Hondengeleider EOD", "all", 2],
            117: ["DB-Explosievenduikers", 30000, 2, [25], "Duiker Defensie", "all", 2], 118: ["BA-DDG", 15000, 0, [25], null, null, 0],
            119: ["DB-TEV", 25000, 1, [5,18], "Bomverkenner", "all", 1], 120: ["DB-VZ", 12000, 2, [0,17], "Verzorger", "all", 4],
            121: ["VZH", 12000, 0, [0,17], null, null, 0], 122: ["DB-AH", 12000, 2, [0,17], "Hygiënemedewerker", "all", 4],
            123: ["VZH-AH", 12000, 0, [0,17], null, null, 0],
            124: ["DB-PC-LOG", 40000, 1, [0,17], "Pelotonscommandant Logistiek", "all", 1],
            125: ["DB-LOG", 10000, 1, [0,17], null, null, 3], 126: ["VW-LOG", 15000, 1, [0,17], null, null, 3],
            127: ["BMH-LOG", 6000, 0, [0,17], null, null, 0], 128: ["DB-DRONE", 60000, 3, [11], "Drone Flightcrew", "all", 3],
            129: ["DB-TDV", 60000, 3, [0,17], "TDV Drone Flightcrew", "all", 3],
            130: ["SB-BA", 45000, 2, [0,17], "Brandweerchauffeur-zwaar", "all", 3],
            131: ["SB-IB", 35000, 2, [0,17], "Brandweerchauffeur-zwaar", "all", 3],
            132: ["AS", 35000, 2, [0,17], "Brandweerchauffeur-zwaar", "all", 3],
            133: ["TS-IB", 35000, 1, [0,17], "Brandweerchauffeur-zwaar", "all", 7], 134: ["GSH", 12000, 0, [0,17], null, null, 0],
            135: ["DB-GS", 35000, 4, [0,17], "Gevaarlijke Stoffen Eenheid", "all", 6], 136: ["GPH", 12000, 0, [0,17], null, null, 0],
            137: ["DB-GP", 35000, 4, [0,17], "Gevaarlijke Stoffen Eenheid", "all", 6], 138: ["BOH-DC", 35000, 0, [0,17], null, null, 0],
            139: ["TS-BO", 35000, 6, [0,17], "Ontsmettings Eenheid", "all", 7],
            140: ["DB-BO", 35000, 6, [0,17], "Ontsmettings Eenheid", "all", 8], 141: ["GOH-DC", 35000, 0, [0,17], null, null, 0],
            142: ["TS-GO", 35000, 6, [0,17], "Ontsmettings Eenheid", "all", 7],
            143: ["DB-GO", 35000, 6, [0,17], "Ontsmettings Eenheid", "all", 8],
            144: ["DB-ICB", 12000, 1, [0,17,27], "Incidentenbestrijder spoor", "all", 2],
            145: ["OvD-ICB", 25000, 1, [0,17,27], "Officier van Dienst Incidentenbestrijding spoor", "all", 1],
            146: ["VW-VZ-ICB", 15000, 1, [0,17,27], "Brandweerchauffeur-zwaar", "all", 2],
            147: ["HA-ICB", 6000, 1, [0,17,27], "Brandweerchauffeur-zwaar", "all", 2],
            148: ["GM-ICB", 6000, 1, [0,17,27], "Brandweerchauffeur-zwaar", "all", 2],
            149: ["HSH-ICB", 10000, 1, [0,17,27], null, null, 2],
            150: ["VW-HS", 15000, 1, [0,17,27], "Incidentenbestrijder spoor", "all", 2],
            151: ["BM-VTHS", 40000, 2, [0,17], null, null, 8],
            152: ["TS-Spoor", 25000, 1, [0,17,27], "Incidentenbestrijder spoor", "all", 2],
            153: ["DB-RI", 25000, 2, [0,17], "Specialist Rietdakbrandbestrijder", "all", 6], 154: ["RIA", 6000, 0, [0,17], null, null, 0],
            155: ["DB-VI", 25000, 4, [0,17], "Veeredder", "all", 6], 156: ["VIA", 6000, 0, [0,17], null, null, 0],
            157: ["DB-BRB", 45000, 3, [0,17], "Manschap Blusrobot", "all", 3],
        };

        const PLAIN = new Set([0, 1, 6, 7, 8, 9, 12, 14, 15, 17, 16, 22, 25, 59, 75, 20, 21]);

        const norm = (s) => String(s).toLowerCase().replace(/\s+[-–]\s+/g, ' ').replace(/\s+/g, ' ').replace(/^(een|elke)\s+/, '').trim();

        const NEVER_BUY = new Set([103]); // MICU: more of them only bring more unpaid transports
        const ALIAS = {
            'incidentenbestrijder': 144, 'industriële tankautospuit': 133, 'dienstvoertuig usar': 92, 'rc-explosievenrobot': 115,
            'herspoorunit': 149, 'veiligheidstester hoogspanning': 151, 'waterpomp': 1, 'schuimblusvoertuigen (sb, sbh of sba)': 68, 'woa': 36, 'sar-helicopter': 80, 'da-la-nb': 87,
            'noodhulp onopvallend': 59, 'dienstmotor politie': 46, 'mmt-auto': 37, 'lifeliner': 23,
            'tankautospuit': 1, 'tankautospuiten': 1, 'ts': 1, 'officier van dienst brandweer': 3, 'da-ovd': 3, 'ovd-b': 3,
            'hoofdofficier van dienst brandweer': 19, 'hoofd officier van dienst': 19, 'da-hod': 19, 'hovd': 19,
            'commandovoertuig of haakarmbak': 31, 'commandowagen': 31, 'co': 31, 'redvoertuig': 18, 'hw': 18, 'al': 2,
            'hv of ts-hv': 4, 'hv': 4, 'hulpverleningsvoertuig': 4, 'slangenwagen': 10, 'sl': 10, 'wt': 34,
            'adembeschermingsvoertuig of haakarmbak': 5, 'ab': 5, 'dienstbus verkenningseenheid brandweer': 11, 'verkenningseenheid': 11, 'db-veb': 11,
            'adviseur gevaarlijke stoffen': 24, 'da-ags': 24, 'voorlichters': 56, 'voorlichter': 56, 'da-vl': 56,
            'ambulance voertuigen': 16, 'ambulance': 16, 'amb': 16, 'noodhulpeenheden': 22, 'noodhulpeenheid': 22, 'nh': 22, 'da noodhulp': 22,
            'officier van dienst politie': 35, 'ovd-p': 35, 'politiehelikopter': 28, 'kmar eenheden': 110, 'kmar eenheid': 110,
            'db-bike': 60, 'biketeam': 60, 'dm-p': 46, 'police horses': 73, 'vw-bb of bb-a': 73, 'hondengeleider': 47, 'me flexbus': 40,
            'me commandovoertuig': 39, 'aanhoudingseenheid': 64, 'dienstbus arrestantenvervoer': 58, 'db-av': 58, 'db arrestantenvervoer': 58,
            'ovd-g': 38, 'officier van dienst geneeskunde': 38, 'mmt-auto of lifeliner': 37, 'ggb': 100, 'nht': 101,
            'verzorgingseenheid': 120, 'verzorger': 120, 'signalisatie voertuig (da-rws, da-sig of dm-rws)': 83,
            'signalisatie voertuigen': 83, 'signalisatievoertuig': 83, 'tankautospuiten (terreinvaardig)': 6, 'schuimblusvoertuig': 130,
            'me flexbussen': 40, 'natuurbrandbestrijding uitrusting': 88, 'natuurbrandbestrijding vrachtwagen of haakarmbak': 88, 'bootaanhanger (woa of ba-rb)': 67, 'at materiaalwagens': 55,
            'strandvoertuigen (quad, dat-rb of khv)': 65, 'bereden brigade (paarden)': 73, 'politie helikopters': 28, 'politie helikopter': 28,
            'fire_extinguisher_robot': 157, 'blusrobot': 157, 'blusrobots': 157,
            'dienstvoertuigen usar': 92, 'politie noodhulp': 22, 'me-ae': 64, 'vw-bb': 73, 'bb-a': 74,
        };

        const BY_NAME = {};
        for (const [id, v] of Object.entries(VT)) BY_NAME[norm(v[0])] = Number(id);
        // Shortage name -> every vehicle type it can mean, in order. "DB-RI of RIA" and
        // "DB-GO, TS-GO of GOH-DC" name alternatives; "Een Berger-K" also matches the
        // variants "Berger-K (RWS)" and "Berger-K (Politie)". planVehicle picks the one
        // the player has a building for.
        const STOP = new Set(['politie', 'brandweer', 'voertuig', 'eenheid', 'of', 'en', 'een', 'de', 'het', 'van']);
        const singular = (w) => w.replace(/heden$/, 'heid').replace(/'s$/, '').replace(/(?<=[a-z]{3})(en|s)$/, '');
        function vehiclesFor(name) {
            const out = [];
            const add = (id) => { if (id != null && !out.includes(id)) out.push(id); };
            const n = norm(name).replace(/\(s\)/g, '');
            const parts = [n, ...n.split(/,\s*|\s+of\s+|\s*\/\s*/).map((x) => x.trim())];
            for (const p of parts) {
                // Plurals as the red box writes them: "Redvoertuigen", "Officiers van
                // dienst politie", "Aanhoudingseenheden": each word singular in turn, then all.
                const ws = p.split(' ');
                const forms = [p, ...ws.map((w, i) => ws.map((x, k) => (k === i ? singular(x) : x)).join(' ')), ws.map(singular).join(' ')];
                for (const a of forms) {
                    add(ALIAS[a]);
                    add(BY_NAME[a]);
                    for (const [cap, id] of Object.entries(BY_NAME)) if (cap.startsWith(`${a} (`)) add(id);
                }
            }
            if (!out.length) {
                // Names the game makes up for a requirement ("Politie Noodhulp"): every
                // vehicle whose name has all the meaningful words, cheapest kind first.
                const words = n.split(/[\s,/()]+/).map(singular).filter((w) => w.length >= 2 && !STOP.has(w));
                if (words.length) {
                    for (const [cap, id] of Object.entries(BY_NAME)) {
                        const capWords = cap.split(/[\s,/()-]+/).map(singular);
                        if (words.every((w) => capWords.includes(w))) add(id);
                    }
                    out.sort((a, b) => a - b);
                }
            }
            return out;
        }

        // Per building type (a small station is its own type): spots at the start, price, price per level and
        // the extensions (their number is our own: the game numbers them differently, so match by name): [number, name, price, spots, vehicles it unlocks, types its spots are kept for, needs first].
        const BUILDING = {
            0: { lots: 1, cost: 100000, lv: [10000,50000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000], ext: [
                [0,'Ambulance standplaats',100000,0,[16,30,52,63]],
                [1,'Team Digitale Verkenning',100000,1,[129],[[129]]],
                [2,'Industriële Brandbestrijding',150000,1,[130,131,132,133],[[130,131,132,133]]],
                [3,'Incidentbestrijding Gevaarlijke Stoffen',200000,4,[134,135,136,137,138,139,140,141,142,143],[[135,137,139,140,142,143],[135,137,139,140,142,143],[135,137,139,140,142,143],[135,137,139,140,142,143]]],
                [4,'Incidentbestrijding spoor',250000,5,[144,145,146,147,148,149,150,151,152],[[144,145,146,147,148,150,151,152],[144,145,146,147,148,150,151,152],[144,145,146,147,148,150,151,152],[144,145,146,147,148,150,151,152],[144,145,146,147,148,150,151,152]]],
                [5,'Rietkapbrandbestrijding',150000,1,[153,154],[[153,154]]],
                [6,'Veetakels',150000,1,[155,156],[[155,156]]],
                [7,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [8,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [9,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [10,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [11,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [12,'Waterongevallenbestrijding',400000,0,[33,36,49,50]],
                [13,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [14,'Vliegtuigbrandbestrijding',400000,0,[41,42,43,44]],
                [15,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [16,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [17,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [18,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [19,'Schuimblussing',150000,0,[68,69,70]],
                [20,'Signalisatie',150000,1,[83],[[83]]],
                [21,'Natuurbrandbestrijding',100000,0,[86,87,88,89]],
                [22,'Urban Search and Rescue',150000,0,[92,93,94,95,96,97]],
                [23,'Specialisme Technische Hulpverlening',150000,0,[90,91]],
                [24,'Grote brandweerkazerne',1000000,10,[]],
                [25,'Grootschalige Geneeskundige Bijstand',200000,2,[100,101],[[100],[101]],[0]],
                [26,'Verzorgingseenheid',150000,1,[120,121],[[120]]],
                [27,'Arbeidshygiëne',150000,1,[122,123],[[122]]],
                [-1,'Blusrobot',100000,1,[157],[[157]]],
            ] },
            2: { lots: 0, cost: 200000, lv: [], ext: [
                [0,'Interne Geneeskunde',10000,0,[]],
                [1,'Algemene Heelkunde',10000,0,[]],
                [2,'Gynaecologie',70000,0,[],0,[1]],
                [3,'Urologie',70000,0,[],0,[1]],
                [4,'Traumatologie',70000,0,[],0,[1]],
                [5,'Neurologie',70000,0,[],0,[0]],
                [6,'Neurochirurgie',70000,0,[],0,[1]],
                [7,'Cardiologie',70000,0,[],0,[0]],
                [8,'Cardiochirurgie',70000,0,[],0,[1]],
                [9,'Groot ziekenhuis',200000,0,[]],
            ] },
            3: { lots: 1, cost: 200000, lv: [10000,50000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000], ext: [
                [0,'Grote ambulancepost',1000000,10,[]],
                [1,'Grootschalige Geneeskundige Bijstand',200000,2,[100,101],[[100],[101]]],
            ] },
            4: { lots: 0, cost: 500000, lv: [], ext: [
                [0,'Extra klaslokaal',400000,0,[]],
                [1,'Extra klaslokaal',400000,0,[]],
                [2,'Extra klaslokaal',400000,0,[]],
            ] },
            5: { lots: 1, cost: 100000, lv: [10000,50000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000], ext: [
                [0,'Gevangeniscel',25000,0,[]],
                [1,'Extra cel',25000,0,[]],
                [2,'Extra cel',25000,0,[]],
                [3,'Extra cel',25000,0,[]],
                [4,'Extra cel',25000,0,[]],
                [5,'Extra cel',25000,0,[]],
                [6,'Extra cel',25000,0,[]],
                [7,'Extra cel',25000,0,[]],
                [8,'Extra cel',25000,0,[]],
                [9,'Extra cel',25000,0,[]],
                [10,'Groot politiebureau',1000000,10,[]],
                [11,'Grote gevangenis',200000,0,[]],
                [12,'LE - Dienst Infrastructuur',100000,0,[98,99]],
                [13,'Berger-K',150000,1,[108],[[108]]],
                [14,'Berger-G',150000,1,[109],[[109]],[13]],
                [15,'Team Explosieven Veiligheid',150000,1,[119],[[119]]],
            ] },
            6: { lots: 1, cost: 800000, lv: [10000,50000,100000], ext: [] },
            7: { lots: 0, cost: 500000, lv: [], ext: [
                [0,'Extra klaslokaal',400000,0,[]],
                [1,'Extra klaslokaal',400000,0,[]],
                [2,'Extra klaslokaal',400000,0,[]],
            ] },
            8: { lots: 0, cost: 500000, lv: [], ext: [
                [0,'Extra klaslokaal',400000,0,[]],
                [1,'Extra klaslokaal',400000,0,[]],
                [2,'Extra klaslokaal',400000,0,[]],
            ] },
            9: { lots: 1, cost: 1000000, lv: [], ext: [] },
            11: { lots: 1, res: [[35]], cost: 400000, lv: [], ext: [
                [0,'2e OvD-P',40000,1,[35],[[35]]],
                [1,'Drone Team Politie',100000,1,[128],[[128]]],
                [2,'Mobiele Eenheid, Sectie',100000,4,[39,40],[[39],[40],[40],[40]]],
                [3,'Hondenbrigade',100000,4,[47,48],[[47],[47],[48],[48]]],
                [4,'Arrestatieteam',200000,6,[53,54,55],[[53],[54],[54],[54],[54],[55]]],
                [5,'Arrestantenvervoer',100000,2,[58],[[58],[58]]],
                [6,'Mobiele Eenheid, Aanhoudingseenheid',100000,1,[64],[[64]]],
                [7,'Mobiele Eenheid, 2e Sectie',100000,3,[40],[[40],[40],[40]]],
                [8,'Bereden Brigade',100000,6,[73,74,75],[[75],[75],[75],[73,74],[73,74],[73,74]]],
                [9,'Waterwerper Uitbreiding',100000,2,[84],[[84],[84]]],
            ] },
            12: { lots: 0, cost: 100000, lv: [], ext: [
                [0,'Gevangeniscel',25000,0,[]],
                [1,'Extra cel',25000,0,[]],
                [2,'Extra cel',25000,0,[]],
                [3,'Extra cel',25000,0,[]],
                [4,'Extra cel',25000,0,[]],
                [5,'Extra cel',25000,0,[]],
                [6,'Extra cel',25000,0,[]],
                [7,'Extra cel',25000,0,[]],
                [8,'Extra cel',25000,0,[]],
                [9,'Extra cel',25000,0,[]],
                [10,'Grote gevangenis',200000,0,[]],
            ] },
            13: { lots: 1, cost: 100000, lv: [10000], ext: [
                [0,'Grootschalige Geneeskundige Bijstand',200000,2,[100,101]],
            ] },
            16: { lots: 1, cost: 500000, lv: [10000,25000,50000,75000,100000,100000,100000,100000,100000,150000,150000,150000,150000,150000,200000,200000,200000,200000,200000,200000], ext: [
                [0,'Boten',100000,0,[78,79]],
            ] },
            17: { lots: 1, cost: 50000, lv: [10000,50000,100000,100000,100000], ext: [
                [0,'Ambulance standplaats',100000,0,[16,30,52,63]],
                [1,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [2,'Haakarmbak parkeerplaats',100000,1,[26,27,29,32,45,51,61],[[27,29,32,45,51,61]]],
                [6,'Waterongevallenbestrijding',400000,0,[33,36,49,50]],
                [8,'Vliegtuigbrandbestrijding',400000,0,[41,42,43,44]],
                [13,'Schuimblussing',150000,0,[68,69,70]],
                [14,'Signalisatie',150000,1,[83],[[83]]],
                [15,'Natuurbrandbestrijding',100000,0,[86,87,88,89]],
                [16,'Urban Search and Rescue',150000,0,[92,93,94,95,96,97]],
                [17,'Specialisme Technische Hulpverlening',150000,0,[90,91]],
                [-1,'Blusrobot',100000,1,[157],[[157]]],
            ] },
            18: { lots: 1, cost: 50000, lv: [10000,50000,100000,100000], ext: [
                [0,'Gevangeniscel',25000,0,[]],
                [1,'Extra cel',25000,0,[]],
                [2,'LE - Dienst Infrastructuur',100000,0,[98,99]],
                [3,'Berger-K',150000,1,[108],[[108]]],
            ] },
            19: { lots: 1, cost: 500000, lv: [10000,25000,50000,75000,100000,100000,100000,100000,100000,150000,150000,150000,150000,150000,200000,200000,200000,200000,200000,200000], ext: [] },
            20: { lots: 0, cost: 500000, lv: [], ext: [
                [0,'Extra klaslokaal',400000,0,[]],
                [1,'Extra klaslokaal',400000,0,[]],
                [2,'Extra klaslokaal',400000,0,[]],
            ] },
            21: { lots: 0, cost: 1000000, lv: [], ext: [
                [0,'SAR Helicopter Hangar',10000,1,[80],[[80]]],
                [1,'Extra SAR Helikopter Hangar',200000,1,[80],[[80]],[0]],
                [2,'Extra SAR Helikopter Hangar',200000,1,[80],[[80]],[1]],
            ] },
            22: { lots: 1, cost: 100000, lv: [25000], ext: [
                [0,'Berger-K',150000,1,[106]],
                [1,'Berger-G',150000,1,[107],0,[0]],
            ] },
            23: { lots: 1, cost: 1000000, lv: [250000], ext: [] },
            24: { lots: 1, cost: 200000, lv: [10000,25000,50000,75000,100000], ext: [
                [0,'Berger-G',150000,0,[105]],
                [1,'Parkeerplaats voor voertuigen',25000,1,[]],
                [2,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [3,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [4,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [5,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [6,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [7,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [8,'Extra parkeerplaats voor voertuigen',25000,1,[]],
                [9,'Extra parkeerplaats voor voertuigen',25000,1,[]],
            ] },
            25: { lots: 1, cost: 500000, lv: [10000,25000,50000,75000,100000,100000,100000,100000,100000,150000,150000,150000,150000,150000], ext: [
                [0,'Mobiele Eenheid, Sectie',200000,4,[39,40],[[39],[40],[40],[40]]],
                [1,'Explosieven Opruimingsdienst Defensie',100000,0,[113,114,115,116]],
                [2,'Defensie Duikgroep',200000,3,[117,118],[[117],[117],[118]]],
            ] },
            26: { lots: 0, cost: 500000, lv: [], ext: [
                [0,'Extra klaslokaal',400000,0,[]],
                [1,'Extra klaslokaal',400000,0,[]],
                [2,'Extra klaslokaal',400000,0,[]],
            ] },
            27: { lots: 1, cost: 500000, lv: [10000,50000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000,100000], ext: [
                [0,'Haakarmbak parkeerplaats',25000,1,[149],[[149]]],
                [1,'Haakarmbak parkeerplaats',25000,1,[149],[[149]]],
                [2,'Haakarmbak parkeerplaats',25000,1,[149],[[149]]],
                [3,'Haakarmbak parkeerplaats',25000,1,[149],[[149]]],
                [4,'Haakarmbak parkeerplaats',25000,1,[149],[[149]]],
            ] },
        };

        const PREREQ = {
            fire_stations: { label: 'Brandweerkazerne', types: [0, 17] }, rescue_stations: { label: 'Ambulancestandplaats', types: [3, 13] },
            police_stations: { label: 'Politiebureau', types: [5, 18] }, bereitschaftspolizei: { label: 'Politie hoofdbureau', types: [11] },
            police_helicopter_stations: { label: 'Politiehelikopter standplaats', types: [9] }, water_rescue_2: { label: 'Waterreddingspost', types: [16] },
            coastal_rescue_count: { label: 'Kustwacht haven', types: [19] }, coastal_helicopter_count: { label: 'SAR Helikopter platform', types: [21] },
            tow_trucks: { label: 'Berger standplaats / Berger-K', types: [24], ext: /^Berger-K/i }, railway: { label: 'Standplaats Incidentenbestrijding spoor', types: [27] },
            military_police: { label: 'Kazerne defensie', types: [25] }, fire_aviation_count: { label: 'Militaire hangar', types: [23] },
            technical_aid: { label: 'RWS-steunpunt / Signalisatie', types: [22], ext: /^Signalisatie/i }, tow_trucks_large: { label: 'Berger-G', ext: /^Berger-G/i },
            fire_support_count: { label: 'Schuimblussing', ext: /^Schuimblus/i }, brush_extension: { label: 'Natuurbrandbestrijding', ext: /^Natuurbrandbestrijding/i },
            thatched_fire: { label: 'Rietkapbrandbestrijding', ext: /^Rietkap/i }, livestock_fire: { label: 'Veetakels', ext: /^Veetakel/i },
            industrial_response_fire: { label: 'Industriële Brandbestrijding', ext: /^Industri.le Brandbestrijding/i },
            hazard_response_fire: { label: 'Incidentbestrijding Gevaarlijke Stoffen', ext: /^Incidentbestrijding Gevaarlijke Stoffen/i },
            wasserrettung: { label: 'Waterongevallenbestrijding', ext: /^Waterongevallenbestrijding/i }, airport: { label: 'Vliegtuigbrandbestrijding', ext: /^Vliegtuigbrandbestrijding/i },
            railway_fire: { label: 'Incidentenbestrijding spoor (uitbreiding)', ext: /^Incidentenbestrijding spoor/i },
            mass_casualty_count: { label: 'Grootschalige Geneeskundige Bijstand', ext: /^Grootschalige Geneeskundige Bijstand/i },
            disaster_response_count: { label: 'Specialisme Technische Hulpverlening', ext: /^Specialisme Technische Hulpverlening/i },
            search_and_rescue: { label: 'Urban Search and Rescue', ext: /^Urban Search and Rescue/i }, care_service: { label: 'Verzorgingseenheid', ext: /^Verzorgingseenheid/i },
            clean_service: { label: 'Arbeidshygiëne', ext: /^Arbeidshygi/i }, drone_fire: { label: 'Team Digitale Verkenning', ext: /^Team Digitale Verkenning/i },
            drone_police: { label: 'Drone Team Politie', ext: /^Drone Team Politie/i }, traffic_police: { label: 'LE - Dienst Infrastructuur', ext: /^LE - Dienst Infrastructuur/i },
            hondengeleider: { label: 'Hondenbrigade', ext: /^Hondenbrigade/i }, police_horse: { label: 'Bereden Brigade', ext: /^Bereden Brigade/i },
            riot_unit_count: { label: 'Mobiele Eenheid, Sectie', ext: /^Mobiele Eenheid, (2e )?Sectie/i },
            detention_unit_count: { label: 'Mobiele Eenheid, Aanhoudingseenheid', ext: /Aanhoudingseenheid/i },
            prisoner_transport_count: { label: 'Arrestantenvervoer', ext: /^Arrestantenvervoer/i }, water_cannon: { label: 'Waterwerper', ext: /^Waterwerper/i },
            at: { label: 'Arrestatieteam', ext: /^Arrestatieteam/i }, bomb_disposal_count: { label: 'Explosieven Opruimingsdienst', ext: /^Explosieven Opruimingsdienst/i },
            bomb_disposal_diver: { label: 'Defensie Duikgroep', ext: /^Defensie Duikgroep/i }, bomb_disposal_patrol: { label: 'TEV', ext: /\bTEV\b|Technische Explosieven/i },
            coastal_rescue_small_count: { label: 'Boten', ext: /^Boten|\bboot/i },
        };
        const MAIN_BUILDING = { 0: 'fire_stations', 3: 'rescue_stations', 5: 'police_stations', 11: 'bereitschaftspolizei',
            16: 'water_rescue_2', 19: 'coastal_rescue_count', 24: 'tow_trucks', 25: 'military_police', 27: 'railway' };
        // Training name -> the game's key for it (the school pages confirm and extend this).
        const EDU = {
            "adviseur gevaarlijke stoffen": 'gw_gefahrgut', "airport fire officer / on scene commander": 'elw_airport', "berger training": 'tow_trucks',
            "brandweerchauffeur-zwaar": 'wechsellader', "duiker/duikploegleider": 'gw_taucher', "fire bucket operator": 'airborne_firefighting',
            "geneeskundige bijstandsverlener": 'mass_casualty_and_emergency_doctor', "gevaarlijke stoffen eenheid": 'hazard_material_response', "handcrew": 'wildfire',
            "hondengeleider usar": 'rescue_dogs', "hoofd officier van dienst brandweer": 'elw2', "hygiënemedewerker": 'clean_service',
            "incidentenbestrijder spoor": 'railway_fire', "landelijk adviseur natuurbranden": 'wildfire_command', "noodhulpteam": 'mass_casualty',
            "officier van dienst incidentenbestrijding spoor": 'railway_elw', "ontsmettings eenheid": 'hazard_suits_response', "oppervlakteredder": 'oppervlakteredder',
            "pelotonscommandant logistiek": 'care_service_command', "specialist rietdakbrandbestrijder": 'thatched_roof_firefighting',
            "tdv drone flightcrew": 'drone_fire', "teamleider sth": 'disaster_response_command', "teamlid sth": 'disaster_response', "teamlid usar": 'search_and_rescue',
            "veeredder": 'livestock_hoist', "verkenningseenheid brandweer": 'gw_messtechnik', "verzorger": 'care_service', "vliegtuigbrandbestrijding": 'arff',
            "voorlichter": 'spokesman', "weginspecteur": 'technical_aid', "bereden brigade": 'police_horse', "biketeam": 'bike_police',
            "bomverkenner": 'bomb_disposal_patrol', "chauffeur dienst infra": 'traffic_police', "drone flightcrew": 'drone_police', "hondengeleider": 'hondengeleider',
            "me aanhoudingseenheid": 'detention_unit', "me waterwerper": 'police_wasserwerfer', "mobiele eenheid": 'police_mobiele_eenheid',
            "motoragent": 'police_motorcycle', "officier van dienst politie": 'ovd_p', "operator at": 'operator_at', "politiehelikopter": 'polizeihubschrauber',
            "verkeersongevallen analist": 'traffic_inspector', "bomontmanteling": 'bomb_disposal', "duiker defensie": 'bomb_disposal_diver',
            "hondengeleider eod": 'bomb_disposal_dogs', "marechaussee": 'military_police', "groot vaarbewijs": 'ocean_navigation',
            "sar helicopter": 'coastal_rescue_pilot', "water handhaving": 'law_enforcement_marine', "waterredding": 'gw_wasserrettung',
            "intensive care team": 'intensive_care', "mmt-bemanningslid": 'notarzt', "officier van dienst geneeskunde": 'orgl',
            "kapitein blusboot": 'firefighting_marine_captain', "manschap blusboot": 'firefighting_marine', "manschap blusrobot": 'fire_extinguisher_robot',
        };

        /* ------------------------------------------------------------------------
         * READING PAGES — plain text scanning. A worker has no DOMParser, and building
         * a whole document for one number is what froze the old version.
         * ---------------------------------------------------------------------- */
        const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', eacute: 'é', euml: 'ë', iuml: 'ï', ouml: 'ö', uuml: 'ü' };
        const decode = (s) => (s.includes('&') ? s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, d, h, n) => (d ? String.fromCodePoint(Number(d))
            : h ? String.fromCodePoint(parseInt(h, 16)) : ENT[n] ?? all)) : s);
        const text = (html) => decode(String(html || '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
        // The inside of a tag; a ">" in a quoted value does not end it.
        const INSIDE = '((?:"[^"]*"|\'[^\']*\'|[^\'">])*)';
        function attrs(inside) {
            const out = {};
            for (const m of String(inside).matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
            return out;
        }
        const tags = (html, tag) => [...String(html).matchAll(new RegExp(`<${tag}\\b${INSIDE}>`, 'gi'))].map((m) => ({ ...attrs(m[1]), $at: m.index }));
        const elements = (html, tag) => [...String(html).matchAll(new RegExp(`<${tag}\\b${INSIDE}>([\\s\\S]*?)</${tag}>`, 'gi'))]
            .map((m) => ({ a: attrs(m[1]), inner: m[2], at: m.index }));
        const hasClass = (a, c) => ` ${a.class || ''} `.includes(` ${c} `);
        // "Gebouw upgraden (630.736 credits)" -> 630736; without the word the first number.
        const amount = (s) => {
            const t = String(s);
            const m = t.match(/(\d[\d.]*)\s*credits/i) || t.match(/(\d[\d.]*)/);
            return m ? Number(m[1].replace(/\./g, '')) : 0;
        };
        function rowAt(html, at) {
            const from = html.lastIndexOf('<tr', at), to = html.indexOf('</tr>', at);
            return from < 0 || to < 0 ? '' : html.slice(from, to);
        }
        function scanBuilding(html) {
            const cap = text(html).match(/Voertuigen:?\s*(\d+)\s*van maximaal\s*(\d+)/i);
            const exts = [], cars = [];
            let small = null;
            for (const l of elements(html, 'a')) {
                const href = (l.a.href || '').split('?')[0];
                const e = href.match(/\/extension\/credits\/(\d+)$/);
                if (e) exts.push({ id: Number(e[1]), href, cost: amount(text(l.inner)), text: text(rowAt(html, l.at)) });
                else if (/\/small_expand$/.test(href)) small = { href: l.a.href, cost: amount(text(l.inner)) };
            }
            const t = html.search(/id=["']vehicle_table["']/);
            if (t >= 0) {
                const table = html.slice(t, (html.indexOf('</table>', t) + 1 || html.length + 1) - 1);
                for (const m of table.matchAll(/href=["']\/vehicles\/(\d+)["']/g)) if (!cars.includes(m[1])) cars.push(m[1]);
            }
            return { used: cap ? Number(cap[1]) : null, max: cap ? Number(cap[2]) : null, exts, cars, small };
        }
        // The next level on the "Uitbouwen" page: the cheapest credits link.
        const scanLevel = (html) => elements(html, 'a').filter((l) => /\/expand_do\/credits/.test(l.a.href || ''))
            .map((l) => ({ href: l.a.href, cost: amount(text(l.inner)), level: Number((l.a.href.match(/level=(\d+)/) || [])[1]) }))
            .filter((l) => l.cost > 0).sort((x, y) => x.cost - y.cost)[0] || null;
        const scanMarket = (html) => elements(html, 'a').filter((l) => hasClass(l.a, 'buy-vehicle-btn'))
            .map((l) => ({ href: l.a.href || '', vt: Number(((l.a.href || '').match(/\/vehicle\/\d+\/(\d+)\/credits/) || [])[1]), off: hasClass(l.a, 'disabled') || 'disabled' in l.a }))
            .filter((x) => x.vt >= 0);
        const scanAlerts = (html) => elements(html, 'div').filter((d) => /\balert-(danger|warning)\b/.test(d.a.class || '')).map((d) => text(d.inner)).filter(Boolean).join(' | ').slice(0, 200);
        // One form as the browser would send it, without its buttons (listed apart).
        function scanForm(html, action) {
            for (const f of elements(html, 'form')) {
                if (!action.test(f.a.action || '')) continue;
                const fields = [], buttons = [], selects = {};
                for (const i of tags(f.inner, 'input')) {
                    const type = (i.type || 'text').toLowerCase();
                    if (type === 'submit') buttons.push({ id: i.id || '', name: i.name || '', value: i.value || '' });
                    else if (i.name && !('disabled' in i) && !['file', 'button', 'image', 'reset'].includes(type) && (!['checkbox', 'radio'].includes(type) || 'checked' in i)) fields.push([i.name, i.value ?? (type === 'checkbox' ? 'on' : '')]);
                }
                for (const t of elements(f.inner, 'textarea')) if (t.a.name) fields.push([t.a.name, decode(t.inner).replace(/^\n/, '')]);
                for (const s of elements(f.inner, 'select')) {
                    if (!s.a.name) continue;
                    const opts = elements(s.inner, 'option').map((o) => ({ value: o.a.value ?? text(o.inner), text: text(o.inner), on: 'selected' in o.a }));
                    selects[s.a.name] = opts;
                    const on = opts.filter((o) => o.on);
                    const pick = 'multiple' in s.a ? on : on.length ? on.slice(-1) : opts.slice(0, 1);
                    pick.forEach((o) => fields.push([s.a.name, o.value]));
                }
                return { action: f.a.action, fields, buttons, selects };
            }
            return null;
        }
        function formBody(form, set, add = []) {
            const p = new URLSearchParams();
            for (const [k, v] of form.fields) if (!(k in set) && !add.some((x) => x[0] === k)) p.append(k, v);
            for (const [k, v] of Object.entries(set)) p.set(k, String(v));
            for (const [k, v] of add) p.append(k, v);
            return p.toString();
        }
        // People of a building as the school form lists them.
        function scanPeople(html, key) {
            return tags(html, 'input').filter((i) => hasClass(i, 'schooling_checkbox')).map((i) => {
                const row = rowAt(html, i.$at);
                const cells = row.split(/<td\b/i);
                const bound = cells.length > 1 ? text(`<td${cells[cells.length - 1]}`) : '';
                return { pid: String(i.value), has: i[key] === 'true', idle: !bound && !('disabled' in i) };
            });
        }
        const scanCrew = (html) => elements(html, 'a').filter((l) => l.a.personal_id).map((l) => ({ pid: l.a.personal_id, on: hasClass(l.a, 'btn-assigned') }));

        /* ------------------------------------------------------------------------
         * THE GAME'S RULES — what fits where, from the building tables.
         * ---------------------------------------------------------------------- */
        const km = (a, b) => {
            const x = (a[1] - b[1]) * Math.cos(((a[0] + b[0]) * Math.PI) / 360), y = a[0] - b[0];
            return Math.sqrt(x * x + y * y) * 111.2;
        };
        // Horse trucks go out with all four riders: missions count horses, not trucks.
        const crewOf = (vt) => { const v = VT[vt]; return !v ? 2 : vt === 73 ? 4 : v[2] === 0 ? 0 : v[6] >= 2 ? Math.max(v[2], 2) : 1; };
        // A trailer or container is only of use next to something that can pull it.
        const TOW = { 27: [26], 29: [26], 32: [26], 45: [26], 51: [26], 61: [26], 67: [65, 66], 91: [90], 118: [117], 121: [120], 123: [122], 89: [88], 127: [126],
            134: [135], 136: [137], 138: [140, 139], 141: [143, 142], 154: [153], 156: [155], 69: [68, 130], 74: [75] };
        const NO_NEW = new Set([6, 21, 23, 24]); // helicopters, hangar, tow trucks: no reliable real posts
        // A small station can build the special extensions too (not GGB, more containers or its own upgrade).
        for (const d of BUILDING[0].ext) {
            if (/^(Haakarm|Grote|Grootschalige)/.test(d[1]) || BUILDING[17].ext.some((x) => x[1] === d[1])) continue;
            BUILDING[17].ext.push([100 + d[0], ...d.slice(1)]);
        }
        const canon = (s) => norm(s).replace(/incidentenbestr/g, 'incidentbestr').replace(/[^a-z0-9à-ÿ]/g, '');
        const sameExt = (def, name) => { const a = canon(def[1]), b = canon(name); return a === b || (b.length > a.length && b.startsWith(a)); };
        // The extension by its name: first the exact one, then one with a longer text behind it.
        const findExt = (list, name, nameOf) => list.find((x) => canon(nameOf(x)) === canon(name));
        const offerOf = (exts, name) => findExt(exts, name, (e) => e.text) || exts.find((e) => canon(e.text).startsWith(canon(name)));
        const specOf = (b) => { const t = b.building_type; return b.small_building ? (t === 0 ? 17 : t === 5 ? 18 : t) : t; };
        const lotsOf = (def) => (def[5] ? { res: def[5], open: 0 } : { res: [], open: def[3] });

        // One building with everything the planner asks of it.
        function site(b, cars, adj = 0) {
            const type = specOf(b), spec = BUILDING[type];
            const s = { id: b.id, name: b.caption || `gebouw ${b.id}`, type, kind: b.building_type, small: type === 17 || type === 18, spec, raw: b,
                pos: [Number(b.latitude), Number(b.longitude)], level: Number(b.level) || 0, staff: Number(b.personal_count) || 0, cars: [...cars], adj, extra: 0, own: new Map(), busyBuilding: false };
            for (const e of b.extensions || []) {
                if (e.available === false) s.busyBuilding = true;
                if (!spec) continue;
                const free = spec.ext.filter((d) => !s.own.has(d));
                const def = findExt(free, e.caption || '', (d) => d[1]) || free.find((d) => sameExt(d, e.caption || ''));
                if (def) s.own.set(def, e.available === false ? 'building' : e.enabled === false ? 'off' : 'on');
            }
            return park(s);
        }
        // Trailers the game parks for free.
        const NO_SPOT = new Set([69, 89, 91, 121, 123, 134, 136, 138, 141, 149]);
        // Containers stand on a container spot, which the building's total leaves out.
        const CONTAINERS = new Set([27, 29, 32, 45, 51, 61]);
        // Never sold for an ordinary spot, only for the ones kept for them.
        const KEPT_ONLY = new Set([...CONTAINERS, 100, 101]);
        const inTotal = (vt) => !NO_SPOT.has(vt) && !CONTAINERS.has(vt);
        // Parking: spots kept for certain types are used by those first, the rest is open.
        function park(s) {
            if (!s.spec) { s.open = 0; s.kept = []; s.max = 0; return s; }
            let open = (s.spec.res ? 0 : s.spec.lots) + (s.spec.lv.length ? s.level : 0);
            const kept = [...(s.spec.res || [])], idle = [];
            for (const [def, how] of s.own) {
                if (how === 'building') continue;
                // Switched off by the player: its spots still count and hold cars, but nothing is bought for them.
                const l = lotsOf(def);
                open += l.open;
                if (how === 'off') idle.push(...l.res);
                kept.push(...l.res);
            }
            s.max = open + kept.filter((r) => !CONTAINERS.has(r[0])).length; // by the tables; adj is what the page said on top
            open += s.adj - s.extra;
            for (const vt of s.cars) {
                if (NO_SPOT.has(vt)) continue;
                const i = kept.findIndex((r) => r.includes(vt));
                if (i >= 0) kept.splice(i, 1); else if (!CONTAINERS.has(vt)) open--;
            }
            s.open = open;
            s.kept = kept.filter((r) => !idle.includes(r));
            return s;
        }
        const fits = (s, vt) => NO_SPOT.has(vt) || (s.open > 0 && !KEPT_ONLY.has(vt)) || s.kept.some((r) => r.includes(vt));
        const staffLeft = (s) => s.staff - s.cars.reduce((n, vt) => n + crewOf(vt), 0);
        const needsFull = (s, vt) => s.small && !s.spec.ext.some((d) => d[4].includes(vt)) && BUILDING[s.type === 17 ? 0 : 5].ext.some((d) => d[4].includes(vt));
        // What a building needs before this vehicle can stand there: the next step only.
        function route(s, vt, refused = () => false) {
            const v = VT[vt];
            if (!s.spec || !v || !v[3].includes(s.type)) return { act: 'no' };
            // This extension only exists at a full station: enlarge the small one first.
            if (needsFull(s, vt)) return refused('upgrade') ? { act: 'full' } : { act: 'upgrade', cost: 700000 + 150000 + v[1] };
            const defs = s.spec.ext.filter((d) => d[4].includes(vt));
            const open = !defs.length || defs.some((d) => s.own.get(d) === 'on');
            if (open && fits(s, vt)) return { act: 'buy', cost: v[1] };
            if (defs.some((d) => s.own.get(d) === 'building')) return { act: 'wait', cost: v[1] };
            const missing = defs.filter((d) => !s.own.has(d) && !refused(d) && (!open || lotsOf(d).res.some((r) => r.includes(vt)) || lotsOf(d).open > 0));
            const level = s.spec.lv[s.level];
            for (const d of missing) {
                const before = (d[6] || []).map((i) => s.spec.ext.find((x) => x[0] === i)).filter((x) => x && s.own.get(x) !== 'on');
                if (before.some((x) => s.own.get(x) === 'building')) return { act: 'wait', cost: d[2] + v[1] };
                if (before.some((x) => refused(x) || s.own.has(x))) continue; // or switched off
                const room = (s.open > 0 && !KEPT_ONLY.has(vt)) || lotsOf(d).open > 0 || lotsOf(d).res.some((r) => r.includes(vt));
                if (!room && level == null) continue;
                return { act: 'ext', def: before[0] || d, cost: d[2] + before.reduce((n, x) => n + x[2], 0) + (room ? 0 : level) + v[1] };
            }
            if (open && level != null && !KEPT_ONLY.has(vt) && !refused('level')) return { act: 'level', cost: level + v[1] };
            return { act: 'full' };
        }

        /* ------------------------------------------------------------------------
         * PLANNING — every shortage against every building at once. Plain data in,
         * plain data out.
         * ---------------------------------------------------------------------- */
        const DAY = 86400000, WEEK = 7 * DAY;
        // What a shortage costs per week. The list keeps the last 200 places only, so a
        // big one is scaled up from the time those 200 took.
        function weekly(t, now) {
            const pos = (t.pos || []).filter((p) => p[2] > now - WEEK);
            if (!pos.length) return { credits: 0, perDay: 0, pos };
            const span = (t.pos || []).length >= 200 ? Math.max(3600000, now - pos[0][2]) : WEEK;
            const sum = pos.reduce((n, p) => n + (p[3] || 1000), 0);
            const day = (t.pos || []).length >= 200 ? pos.length / (span / DAY) : pos.filter((p) => p[2] > now - DAY).length;
            return { credits: sum * (WEEK / span), perDay: day, pos };
        }
        // Shortages of the dispatcher (and its long drives) as wishes: which types would solve it.
        function readWishes({ needs, drives, cfg, now }) {
            const out = [], unknown = [];
            const add = (name, t, weight) => {
                const vts = vehiclesFor(name).filter((vt) => !NEVER_BUY.has(vt));
                const w = weekly(t, now);
                if (!w.credits || (t.missions || 0) < cfg.minMissions) return;
                if (!vts.length) { if (!/MICU/i.test(name)) unknown.push(name); return; }
                vts.sort((a, b) => (crewOf(a) ? 0 : 1) - (crewOf(b) ? 0 : 1)); // a trailer only when nothing else will do
                out.push({ name, vts, credits: w.credits * weight * (PLAIN.has(vts[0]) ? 1 : cfg.specialWeight), perDay: w.perDay, pos: w.pos });
            };
            for (const [name, t] of Object.entries((needs && needs.types) || {})) add(name, t, 1);
            // The dispatcher files names it has no own key for under "other"; the ones that are vehicles count too.
            for (const [name, t] of Object.entries((needs && needs.other) || {})) {
                if (/^(Ziekenhuis|Cel|Opleiding|Personeel|Onbekend)/i.test(name)) continue;
                add(name.replace(/^We missen:\s*\d*\s*/i, ''), t, 1);
            }
            // Drives of more than 15 km: the vehicle was there, but late. A tenth of the credits.
            const far = {};
            for (const d of drives || []) if (d[2] > now - WEEK && VT[d[3]] && !NEVER_BUY.has(Number(d[3]))) (far[d[3]] ||= []).push([d[0], d[1], d[2], d[5]]);
            for (const [vt, pos] of Object.entries(far)) {
                if (pos.length < 10 || out.some((w) => w.vts.includes(Number(vt)))) continue;
                out.push({ name: `Lange ritten: ${VT[vt][0]}`, vts: [Number(vt)], credits: pos.reduce((n, p) => n + (p[3] || 1000), 0) * 0.1, perDay: pos.length / 7, pos });
            }
            return { wishes: out, unknown };
        }

        // Other types that do the same work: not bought for it, but they do cover their area.
        const ALSO = { 1: [6, 7, 8, 9, 12, 14, 15, 17], 18: [2], 22: [25, 59, 60], 31: [32], 5: [27], 10: [34, 61], 47: [48], 110: [111], 149: [150], 144: [152], 4: [62, 51], 81: [82], 83: [81, 82] };

        // Shortages that only a new building solves, once the ones there are full: an OvD-P needs a
        // headquarters, a police helicopter a station. Money is set aside for these.
        const needsPost = (vts) => vts.includes(35) || vts.includes(28);
        // One new building per shortage a week. Headquarters: as many as missions wait for an
        // OvD-P, up to 25 a week (each brings one along).
        const postEvery = (x) => (x.vts.includes(35) ? WEEK / Math.min(25, Math.max(1, Math.ceil((x.perDay || 0) / 8))) : WEEK);

        /* Picks the next purchases for all wishes together. Each pick changes the picture
         * for the ones after it: the building is taken, the area is covered, the wish
         * weighs less. A building is chosen for how far it is from the same kind of vehicle
         * (even spread), then for how many shortages it brings closer, then for its price. */
        function planNeeds({ sites, wishes, open = [], bought = {}, refused = () => false, noClass = () => false, postCost = () => 0, max = 40, money = Infinity, cfg = {}, now = Date.now() }) {
            const picks = [], posts = [], skipped = [], rank = [];
            const busy = new Set(open.map((p) => p.b));
            const rich = money > 5e6;
            const list = wishes.map((w) => {
                const running = open.filter((p) => p.need === w.name).length;
                const done = (bought[w.name] || []).filter((t) => t > now - WEEK).length;
                const supply = [], also = new Set(w.vts.flatMap((vt) => [vt, ...(ALSO[vt] || [])]));
                for (const s of sites) if (s.cars.some((vt) => also.has(vt))) supply.push(s.pos);
                for (const p of open) { const s = w.vts.includes(p.vt) && sites.find((x) => x.id === p.b); if (s) supply.push(s.pos); }
                return { w, running, k: running + done, room: Math.min(25, Math.max(1, Math.ceil(w.perDay / 8))) - running, supply, near: null };
            });
            const worth = (x) => x.w.credits / (1 + x.k);
            for (const x of list) rank.push({ name: x.w.name, value: worth(x), perDay: x.w.perDay, running: x.running, bought: x.k - x.running });
            const gapTo = (pos, supply) => { let d = 200; for (const p of supply) { const k = km(pos, p); if (k < d) d = k; } return d; };
            function best(x) {
                if (!x.near) {
                    x.near = new Map();
                    x.pos = x.w.pos.slice(-40).map((p) => ({ p, d: gapTo(p, x.supply) }));
                    for (const s of sites) if (x.w.vts.some((vt) => VT[vt][3].includes(s.type))) x.near.set(s, gapTo(s.pos, x.supply));
                }
                let top = null, why = 'geen geschikt gebouw';
                x.w.vts.forEach((vt, order) => {
                    if (top && order && crewOf(vt) === 0) return;
                    if (noClass(vt)) { why = 'al genoeg opleidingen wachten op een klaslokaal'; return; }
                    for (const [s, gap] of x.near) {
                        if (busy.has(s.id) || refused(s, vt)) continue;
                        const tow = TOW[vt];
                        if (tow && s.cars.filter((c) => tow.includes(c)).length <= s.cars.filter((c) => c === vt).length) continue;
                        const r = route(s, vt, (d) => refused(s, d));
                        if (r.act === 'no' || r.act === 'full') { if (r.act === 'full') why = 'geschikte gebouwen zijn vol'; continue; }
                        if ((r.act === 'ext' && !cfg.doExtensions) || (['level', 'upgrade'].includes(r.act) && !cfg.doLevels)) continue;
                        if (staffLeft(s) < crewOf(vt)) { why = 'te weinig personeel in geschikte gebouwen'; continue; }
                        if (r.cost > money) { why = 'nog te duur'; continue; }
                        let closer = 0;
                        for (const q of x.pos) if (km(s.pos, q.p) < q.d) closer++;
                        const score = Math.min(gap, 60) + 25 * (closer / (x.pos.length || 1)) - r.cost / (rich ? 40000 : 10000) - order * 3;
                        if (!top || score > top.score) top = { s, vt, gap, score, act: r.act, cost: r.cost };
                    }
                });
                return top || { why };
            }
            const live = list.filter((x) => x.room > 0);
            while (live.length && picks.length < max) {
                live.sort((a, b) => worth(b) - worth(a));
                const x = live[0], top = best(x);
                if (!top.s) {
                    skipped.push(`${x.w.name}: ${top.why}`);
                    // A new headquarters whose OvD-P is still in training does not hold up the next.
                    if (x.w.vts.includes(35) ? !/te duur$/.test(top.why) : !x.running && /vol$|geschikt gebouw$/.test(top.why)) {
                        const post = { need: x.w.name, vts: x.w.vts, value: worth(x), perDay: x.w.perDay, at: spot(x) };
                        posts.push(post);
                        money -= postCost(post); // not for the shortages that weigh less
                    }
                    live.shift();
                    continue;
                }
                picks.push({ need: x.w.name, b: top.s.id, name: top.s.name, vt: top.vt, act: top.act, cost: top.cost, value: worth(x), gap: Math.round(Math.min(200, top.gap)) });
                money -= top.cost;
                busy.add(top.s.id);
                x.k++;
                x.supply.push(top.s.pos);
                for (const [s, d] of x.near) { const k = km(s.pos, top.s.pos); if (k < d) x.near.set(s, k); }
                for (const q of x.pos) q.d = Math.min(q.d, km(q.p, top.s.pos));
                if (--x.room <= 0) live.shift();
            }
            // Where a new building helps most: the shortage farthest from one of its kind.
            function spot(x) {
                let far = null;
                for (const q of x.pos || []) if (!far || q.d > far.d) far = q;
                return far ? [far.p[0], far.p[1]] : null;
            }
            return { picks, posts, skipped, rank: rank.sort((a, b) => b.value - a.value) };
        }

        // Empty spots with people to spare: a plain vehicle of the building's own kind.
        const FILL = { 0: 8, 17: 8, 3: 16, 13: 16, 5: 22, 18: 22 };
        const planFill = ({ sites, busy, refused, kinds, max }) => sites
            .filter((s) => FILL[s.type] != null && kinds.has(FILL[s.type]) && !busy.has(s.id) && s.open > 0 && staffLeft(s) >= crewOf(FILL[s.type]) && !refused(s, FILL[s.type]))
            .sort((a, b) => a.cars.length - b.cars.length).slice(0, max)
            .map((s) => ({ need: 'Lege plek', b: s.id, name: s.name, vt: FILL[s.type], act: 'buy', cost: VT[FILL[s.type]][1], value: 0 }));

        // The price of the next building of a kind: from the 25th fire or police station it rises.
        function buildPrice(type, sites) {
            const base = (BUILDING[type] || {}).cost || 0;
            const same = [0, 17].includes(type) ? [0, 17] : [5, 18].includes(type) ? [5, 18] : null;
            if (!same) return base;
            const n = sites.filter((s) => same.includes(s.type)).length;
            const small = type === 17 || type === 18;
            const p = n < 24 ? base : base + (small ? 100000 : 200000) * Math.log2(n - 22);
            return Math.round(small ? Math.min(p, 1000000) : p);
        }
        // A police helicopter has no posts of its own in the data: it goes to a real police post.
        const CAT_OF = { 0: 'F', 17: 'F', 3: 'A', 13: 'A', 2: 'H', 5: 'P', 9: 'P', 11: 'P', 18: 'P', 16: 'W', 19: 'W', 22: 'R', 25: 'M' };
        // worth: what the missions a post of this kind spawns pay, against the average mission.
        const GROW = [
            { types: [17, 0], same: [0, 17], cat: 'F', on: 'growFire', worth: 1.95 },
            { types: [18, 5], same: [5, 11, 18], cat: 'P', on: 'growPol', worth: 0.65 },
            { types: [13, 3], same: [3, 13], cat: 'A', on: 'growAmb', worth: 0.13 },
            { types: [2], same: [2], cat: 'H', on: 'growHosp', worth: 0.13 },
        ];
        // Free real posts: not within 300 m of a building of ours, nor with the name of one.
        function freePosts({ posts, cat, sites, taken = [], same = null, minKm = 0.3 }) {
            const cell = (a, b) => `${Math.floor(a * 10)}_${Math.floor(b * 10)}`;
            const grid = new Map();
            const put = (pos, own) => { const k = cell(pos[0], pos[1]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([pos, own]); };
            for (const s of sites) put(s.pos, !same || same.includes(s.type));
            for (const t of taken) put(t, true);
            const names = new Set(sites.map((s) => norm(s.name)));
            const out = [];
            for (const p of posts) {
                if (p[2] !== cat || (p[3] && names.has(norm(p[3])))) continue;
                let any = 99, own = 99;
                for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
                    for (const [q, mine] of grid.get(cell(p[0] + i / 10, p[1] + j / 10)) || []) {
                        const d = km(q, p);
                        if (d < any) any = d;
                        if (mine && d < own) own = d;
                    }
                }
                if (any >= 0.3 && own >= minKm) out.push({ p, any, own });
            }
            return out;
        }

        // Missions that need one building or extension more than there is (prerequisites).
        function compactTypes(list) {
            return list.map((m) => {
                const a = m.additional || {}, pre = m.prerequisites || {}, need = {};
                for (const [k, v] of Object.entries(pre)) if (typeof v === 'number' && PREREQ[k]) need[k] = v;
                const main = MAIN_BUILDING[pre.main_building];
                if (main) need[main] = Math.max(need[main] || 0, 1);
                return { n: m.name, c: m.average_credits || 0, need, from: Date.parse(a.date_start) || 0, to: Date.parse(a.date_end) || 0, maxPol: pre.max_police_stations ?? null };
            }).filter((m) => Object.keys(m.need).length);
        }
        function planUnlocks({ types, sites, now }) {
            const have = {};
            for (const [key, d] of Object.entries(PREREQ)) {
                have[key] = sites.reduce((n, s) => n + (d.types && d.types.includes(s.type) ? 1 : 0) + (d.ext ? (s.raw.extensions || []).filter((e) => d.ext.test(e.caption || '')).length : 0), 0);
            }
            const gain = {};
            for (const m of types) {
                if (m.from > now || (m.to && m.to < now) || (m.maxPol != null && have.police_stations > m.maxPol)) continue;
                const gaps = Object.entries(m.need).filter(([k, v]) => have[k] < v);
                if (gaps.length !== 1 || gaps[0][1] - have[gaps[0][0]] !== 1) continue;
                const g = (gain[gaps[0][0]] ||= { credits: 0, names: new Set() });
                if (!g.names.has(m.n)) { g.names.add(m.n); g.credits += m.c; }
            }
            return Object.entries(gain).map(([key, g]) => ({ key, label: PREREQ[key].label, types: PREREQ[key].types || null, ext: PREREQ[key].ext || null, value: g.credits, count: g.names.size }))
                .sort((a, b) => b.value - a.value);
        }

        /* ------------------------------------------------------------------------
         * THE RUNNER — reads, plans and buys. It only talks through io, so it runs in
         * a worker, on the page when the browser refuses workers, and in the tests.
         *   io.fetch(url, options)   io.emit(type, data)   io.wait(ms)
         *   io.store.get/set(key)    big, slow-changing things (not the settings)
         * ---------------------------------------------------------------------- */
        function createRunner(io, start) {
            const { base, token, dataBase } = start;
            let cfg = start.cfg, needs = {}, drives = [], running = true, wake = null, errors = 0;
            const st = { projects: [], bought: {}, refused: {}, spots: [], upgrading: {}, eduKeys: {}, newPost: {}, waitClass: {}, lsTries: {}, hireDone: {}, unlockDone: {}, extNo: {}, log: [],
                total: { spent: 0, vehicles: 0, exts: 0, levels: 0, posts: 0, classes: 0 }, ...(start.state || {}) };
            let adj = {}, land = {}, types = null, typesAt = 0;
            let sites = [], byId = new Map(), money = 0, credits = 0, saving = null;
            let fresh = []; // vehicles bought that the vehicle list does not show yet
            let skipped = [], rank = [], picksLeft = 0, lastRound = null, home = [52.1, 5.3];
            const tiles = {};
            let bare = new Map(); // vehicles nobody is assigned to: id -> { b, vt }
            let held = 0, asked = false; // held: set aside for a building; asked: the schools were read since the start
            let newest = new Map(), roomsAt = 0, teamAt = 0; // newest: the last vehicle of a type per building
            const now = () => Date.now();
            class Halt extends Error {}

            /* --- talking to the game --- */
            async function request(path, opt = {}) {
                if (!running) throw new Halt('gestopt');
                if (/coins/i.test(path)) throw new Error(`weigert coins-link: ${path}`);
                const get = !opt.method;
                for (let turn = 0; ; turn++) {
                    let res;
                    try {
                        res = await io.fetch(new URL(path, base).href, { credentials: 'same-origin', ...opt });
                        if (res.status === 429 || res.status === 403) {
                            halt(`het spel weigert verzoeken (${res.status})`);
                            throw new Halt(`${res.status}`);
                        }
                        if (res.status >= 500) throw new Error(`${path.replace(/\d{5,}/g, '#')}: ${res.status}`);
                    } catch (e) {
                        if (e instanceof Halt) throw e;
                        // Reading again is safe; a purchase is never sent twice.
                        if (get && !opt.buys && turn < 1) { await io.wait(1500); if (running) continue; }
                        if (++errors >= 4) halt(`${errors} fouten op rij (${e.message})`);
                        throw e;
                    }
                    errors = 0;
                    if (res.status >= 400) throw new Error(`${path.replace(/\d{5,}/g, '#')}: ${res.status}`);
                    return res;
                }
            }
            const page = async (path) => (await request(path)).text();
            const json = async (path) => (await request(path, { cache: 'no-store' })).json();
            const post = (path, body) => request(path, { method: 'POST', buys: true,
                headers: { 'X-CSRF-Token': token, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }, body: body ?? new URLSearchParams({ authenticity_token: token }).toString() });
            const buy = (path) => request(path, { buys: true });
            function halt(why) { if (running) { running = false; save(); io.emit('halt', why); if (wake) wake(); } }

            /* --- memory, log, money --- */
            let saveAt = 0;
            function save(soon) {
                if (soon && now() - saveAt < 5000) return;
                saveAt = now();
                io.emit('state', JSON.stringify(st));
            }
            function log(text, tone = 'ok', cost = 0) {
                st.log.unshift({ at: now(), text, tone, cost });
                if (st.log.length > 250) st.log.length = 250;
                view();
            }
            const pay = (cost) => {
                if (cost > money) return false;
                // Saving for something better: only small things in between.
                if (saving && cost > Math.max(20000, money * 0.1)) return false;
                money -= cost;
                return true;
            };
            const spent = (kind, cost) => { st.total.spent += cost; st.total[kind]++; save(); };
            const refuse = (id, what, hours) => { st.refused[`${id}:${what}`] = now() + hours * 3600000; };
            const whatOf = (x) => (Array.isArray(x) ? `e${canon(x[1])}` : x);
            const isRefused = (s, x) => (st.refused[`${s.id}:${whatOf(x)}`] || 0) > now()
                || (Array.isArray(x) && (st.extNo[`${s.type}:${canon(x[1])}`] || {}).until > now())
                || (x === 'upgrade' && now() - (st.upgrading[s.id] || 0) < 25 * 3600000);

            /* --- the whole company, from three lists --- */
            async function load() {
                const [b, v, c] = await Promise.all([json('/api/buildings'), json('/api/vehicles'), json('/api/credits')]);
                if (!Array.isArray(b) || !Array.isArray(v)) throw new Error('geen gebouwenlijst van het spel');
                const listed = new Set(v.map((x) => String(x.id)));
                fresh = fresh.filter((x) => !listed.has(x.id) && now() - x.at < 30 * 60000);
                const cars = new Map();
                const put = (id, vt) => { if (!cars.has(id)) cars.set(id, []); cars.get(id).push(vt); };
                for (const x of v) put(x.building_id, x.vehicle_type);
                for (const x of fresh) put(x.b, x.vt);
                bare = new Map(v.filter((x) => !x.assigned_personnel_count).map((x) => [String(x.id), { b: x.building_id, vt: x.vehicle_type }]));
                newest = new Map();
                for (const x of [...v.map((x) => ({ id: String(x.id), b: x.building_id, vt: x.vehicle_type })), ...fresh]) {
                    const k = `${x.b}:${x.vt}`;
                    if (Number(x.id) > Number(newest.get(k) || 0)) newest.set(k, x.id);
                }
                sites = b.map((x) => site(x, cars.get(x.id) || [], adj[x.id] || 0));
                byId = new Map(sites.map((s) => [s.id, s]));
                credits = Number(c.credits_user_current) || 0;
                money = credits - cfg.buffer;
                const ls = sites.filter((s) => s.kind === 1).sort((p, q) => p.id - q.id)[0] || sites[0];
                if (ls) home = ls.pos;
                // Off or not enabled buildings get nothing.
                for (const s of sites) if (s.raw.enabled === false) s.off = true;
            }
            // The page of a building is right, the tables only say what to expect.
            async function look(s) {
                const p = scanBuilding(await page(`/buildings/${s.id}`));
                if (p.max != null) {
                    s.extra = Math.max(0, p.used - s.cars.filter(inTotal).length);
                    const d = p.max - s.max;
                    if (d !== s.adj) { s.adj = d; if (d) adj[s.id] = d; else delete adj[s.id]; adjDirty = true; }
                    park(s);
                }
                return p;
            }
            let adjDirty = false;

            /* --- purchases: one building, one thing, checked on the building's own page --- */
            async function buyExt(s, def, why) {
                const p = await look(s);
                const offer = offerOf(p.exts, def[1]);
                if (!offer || !offer.cost) { refuse(s.id, whatOf(def), 72); return false; }
                if (!pay(offer.cost)) return null;
                const r = await post(offer.href);
                const said = scanAlerts(await r.text());
                const after = scanBuilding(await page(`/buildings/${s.id}`));
                if (after.exts.some((e) => e.id === offer.id)) {
                    money += offer.cost;
                    refuse(s.id, whatOf(def), /vereiste voorwaarden/i.test(said) ? 14 * 24 : 24);
                    // Refused at three buildings in a row: not something this account can buy now.
                    const k = `${s.type}:${canon(def[1])}`, no = (st.extNo[k] ||= { n: 0 });
                    if (++no.n >= 3) { no.until = now() + 3 * DAY; no.n = 0; }
                    log(`niet gelukt: uitbreiding "${def[1]}" in ${s.name}${said ? ` (spel: "${said}")` : ''}`, 'warn');
                    return false;
                }
                delete st.extNo[`${s.type}:${canon(def[1])}`];
                s.own.set(def, 'building');
                s.busyBuilding = true;
                spent('exts', offer.cost);
                log(`uitbreiding "${def[1]}" in ${s.name} (${why})`, 'ok', offer.cost);
                return true;
            }
            async function buyLevel(s, why) {
                const next = scanLevel(await page(`/buildings/${s.id}/expand`));
                if (!next) { refuse(s.id, 'level', 14 * 24); return false; }
                if (!pay(next.cost)) return null;
                await buy(next.href);
                const again = scanLevel(await page(`/buildings/${s.id}/expand`));
                if (again && again.level === next.level && again.cost === next.cost) { money += next.cost; refuse(s.id, 'level', 24); log(`niet gelukt: level voor ${s.name}`, 'warn'); return false; }
                s.level++;
                park(s);
                spent('levels', next.cost);
                log(`level ${next.level || s.level} voor ${s.name} (${why})`, 'ok', next.cost);
                return true;
            }
            async function buyUpgrade(s, why) {
                const p = await look(s);
                if (!p.small || !p.small.cost) { refuse(s.id, 'upgrade', 72); return false; }
                if (!pay(p.small.cost)) return null;
                await post(p.small.href);
                if ((await look(s)).small) { money += p.small.cost; refuse(s.id, 'upgrade', 72); log(`niet gelukt: ${s.name} uitbouwen tot groot station`, 'warn'); return false; }
                st.upgrading[s.id] = now();
                spent('levels', p.small.cost);
                log(`${s.name} uitbouwen tot groot station (24 uur, ${why})`, 'ok', p.small.cost);
                return true;
            }
            // Returns the new vehicle's id, false when it cannot be had here, null when it has to wait.
            async function buyCar(s, vt, why) {
                const [p, market] = await Promise.all([look(s), page(`/buildings/${s.id}/vehicles/new`)]);
                if (p.max != null && p.used >= p.max && inTotal(vt)) return 'again'; // full after all: the plan now knows
                const btn = scanMarket(market).find((x) => x.vt === vt);
                const cost = VT[vt][1];
                if (!btn || btn.off) {
                    if (credits < cost) return null;
                    refuse(s.id, vt, 48);
                    log(`${VT[vt][0]} is niet te koop in ${s.name}, een ander gebouw krijgt hem`, 'idle');
                    return false;
                }
                if (!pay(cost)) return null;
                let after = scanBuilding(await (await buy(btn.href)).text());
                if (!after.cars.some((id) => !p.cars.includes(id))) after = scanBuilding(await page(`/buildings/${s.id}`));
                const id = after.cars.find((x) => !p.cars.includes(x));
                if (!id) { money += cost; refuse(s.id, vt, 24); log(`niet gelukt: ${VT[vt][0]} voor ${s.name}`, 'warn'); return false; }
                fresh.push({ id, b: s.id, vt, at: now() });
                s.cars.push(vt);
                s.extra = 0;
                park(s);
                spent('vehicles', cost);
                log(`${VT[vt][0]} voor ${s.name} (${why})`, 'ok', cost);
                return id;
            }
            async function link(car, people) {
                const before = scanCrew(await page(`/vehicles/${car}/zuweisung`));
                // The button is a switch: only for people who are not on it yet.
                for (const pid of people) if (before.some((x) => x.pid === pid && !x.on)) await post(`/vehicles/${car}/zuweisungDo/${pid}`);
                const after = scanCrew(await page(`/vehicles/${car}/zuweisung`));
                return people.every((pid) => after.some((x) => x.pid === pid && x.on));
            }

            /* --- projects: one vehicle at one building, from plan to crew on board --- */
            const reserved = () => new Set(st.projects.flatMap((p) => p.people || []));
            const peopleAt = async (id, key) => scanPeople(await page(`/buildings/${id}/schooling_personal_select`), key);
            const keyOf = (name) => st.eduKeys[norm(name)] || EDU[norm(name)] || null;
            function drop(p, why) {
                st.projects = st.projects.filter((x) => x !== p);
                if (why) skipped.push(`${p.name}: ${VT[p.vt][0]} vervallen, ${why}`);
                save(true);
            }
            async function advance(p) {
                const s = byId.get(p.b), v = VT[p.vt];
                if (!s || !v || s.off) return drop(p, 'gebouw niet gevonden');
                // Queued on a small station that is being made a full one: 24 hours, then on from there.
                if (p.hold) {
                    if (now() < p.hold || s.small) {
                        if (now() > p.hold + 2 * DAY) return drop(p, 'station vergroten duurt te lang');
                        p.wait = 'station wordt vergroot';
                        return;
                    }
                    delete p.hold;
                    for (const x of ['level', p.vt]) delete st.refused[`${s.id}:${x}`]; // was about the small one
                }
                const need = crewOf(p.vt), key = v[4] && need ? keyOf(v[4]) : null;
                const why = p.need === 'Lege plek' ? 'lege plek' : `voor ${p.need}`;
                const wanted = p.wants;
                delete p.wants;
                // The vehicle is there, only its crew has to be trained.
                if (p.own && !p.car) {
                    if (!bare.has(p.own)) return drop(p);
                    if (!(await crew(p, s, key, need, wanted))) return;
                    p.car = p.own;
                }
                // The order went out but the answer never came (reload, lost line): it is there after all.
                const had = s.cars.filter((vt) => vt === p.vt).length;
                if (!p.car && p.had != null && had > p.had) {
                    p.car = newest.get(`${s.id}:${p.vt}`);
                    if (p.car) log(`${v[0]} in ${s.name} was al gekocht`, 'idle');
                }
                for (let step = 0; step < 8 && running; step++) {
                    if (p.car) {
                        if (p.people && !(await link(p.car, p.people))) {
                            if ((p.tries = (p.tries || 0) + 1) < 5) { p.wait = 'personeel koppelen lukt nog niet'; return; }
                            log(`personeel koppelen lukte niet: ${v[0]} in ${s.name}`, 'warn');
                        } else if (p.people) log(`${p.people.length} pers. met ${v[4]} gekoppeld aan ${v[0]} in ${s.name}`, 'idle');
                        return drop(p);
                    }
                    const r = route(s, p.vt, (d) => isRefused(s, d));
                    if (r.act === 'no' || r.act === 'full') { refuse(s.id, p.vt, 24); return drop(p, 'geen plek in dit gebouw'); }
                    if (r.act === 'ext' && !s.busyBuilding) {
                        const ok = cfg.doExtensions ? await buyExt(s, r.def, why) : false;
                        if (ok === null) { p.wait = `sparen voor uitbreiding "${r.def[1]}"`; return; }
                        continue; // built, or refused: the route then finds another way or none
                    }
                    if (r.act === 'upgrade') {
                        const ok = cfg.doLevels ? await buyUpgrade(s, why) : false;
                        if (ok === null) p.wait = 'sparen om het station te vergroten';
                        else if (ok) p.wait = 'station wordt vergroot';
                        else return drop(p, 'station vergroten kan niet');
                        if (ok) { refuse(s.id, p.vt, 25); return drop(p); }
                        return;
                    }
                    if (v[4] && need) {
                        const ready = await crew(p, s, key, need, wanted);
                        if (!ready) return;
                    } else if (need && staffLeft(s) < need) {
                        p.wait = `personeel ${Math.max(0, staffLeft(s))}/${need}`;
                        if (now() - p.at > 4 * DAY) drop(p, 'te lang geen personeel');
                        return;
                    }
                    if (r.act === 'wait' || r.act === 'ext') { p.wait = 'uitbreiding wordt gebouwd'; return; }
                    // Only now, with the crew ready: never a level without a vehicle on it.
                    if (r.act === 'level') {
                        const ok = cfg.doLevels ? await buyLevel(s, `plek voor ${v[0]}`) : false;
                        if (ok === null) { p.wait = 'sparen voor een level'; return; }
                        continue;
                    }
                    p.had = s.cars.filter((vt) => vt === p.vt).length;
                    save();
                    const car = await buyCar(s, p.vt, why);
                    if (car === 'again') continue;
                    if (car === null) { p.wait = `sparen voor ${v[0]}`; return; }
                    if (car === false) return drop(p);
                    p.car = car;
                    if (p.need !== 'Lege plek') st.bought[p.need] = [...(st.bought[p.need] || []).filter((t) => t > now() - WEEK), now()];
                    save();
                }
            }
            // Trained people for a project: there, in class, or still to be sent.
            async function crew(p, s, key, need, wanted) {
                if (p.ready) return true;
                if ((p.next || 0) > now()) {
                    if (p.people) p.wait = 'in opleiding'; else if (wanted) { p.wants = true; p.wait = 'wacht op een klaslokaal'; } else p.wait = 'te weinig vrij personeel';
                    return false;
                }
                if (!key) { p.wants = true; p.wait = `opleiding ${VT[p.vt][4]} zoeken`; return false; }
                const all = await peopleAt(s.id, key);
                if (p.people) {
                    const mine = all.filter((x) => p.people.includes(x.pid));
                    if (mine.length === p.people.length && mine.every((x) => x.has && x.idle)) { p.ready = true; return true; }
                    // Back without the training, or gone: start over.
                    if (mine.length < p.people.length || (now() - (p.classAt || 0) > 3600000 && mine.every((x) => x.idle && !x.has))) delete p.people;
                    else { p.next = now() + 10 * 60000; p.wait = 'in opleiding'; return false; }
                }
                const taken = reserved();
                const free = all.filter((x) => x.idle && !taken.has(x.pid));
                const trained = free.filter((x) => x.has);
                if (trained.length >= need) { p.people = trained.slice(0, need).map((x) => x.pid); p.ready = true; return true; }
                p.next = now() + 5 * 60000; // no need to read this list again every round
                if (free.length < need) {
                    p.wait = `vrij personeel ${free.length}/${need}`;
                    if (now() - p.at > 4 * DAY) { refuse(s.id, p.vt, 72); drop(p, 'te weinig vrij personeel'); }
                    return false;
                }
                p.wants = true;
                p.wait = 'wacht op een klaslokaal';
                return false;
            }

            /* --- schools: everyone who waits for the same training shares classes of ten --- */
            const schoolOf = (vt) => { const t = VT[vt][3]; return t.some((x) => [5, 9, 11, 18].includes(x)) ? 8 : t.some((x) => [0, 17, 22, 23, 24, 27].includes(x)) ? 4
                : t.some((x) => [3, 6, 13].includes(x)) ? 7 : t.some((x) => [16, 19, 21].includes(x)) ? 20 : t.includes(25) ? 26 : null; };
            const SCHOOL_NAME = { 4: 'brandweeracademie', 7: 'faculteit geneeskunde', 8: 'politieacademie', 20: 'SAR academie', 26: 'militaire academie' };
            const CLASS_QUEUE = 40; // projects waiting for one kind of school before no more are added
            const EDU_FORM = /\/education$/;
            function offers(form) {
                const list = (form && form.selects.education_select) || [];
                return list.filter((o) => o.value).map((o) => {
                    const name = norm(o.text.replace(/\(\d+\s*dag(en)?\)/i, '')), key = o.value.split(':')[0];
                    st.eduKeys[name] = key;
                    return { name, key, value: o.value };
                });
            }
            async function classes() {
                const waiting = st.projects.filter((p) => p.wants);
                if (!waiting.length) { st.waitClass = {}; return 0; }
                // The school pages again every 3 minutes, or when someone new is waiting.
                if (now() - roomsAt < 3 * 60000 && waiting.every((p) => p.asked)) return 0;
                roomsAt = now();
                waiting.forEach((p) => { p.asked = true; });
                const kinds = [...new Set(waiting.map((p) => schoolOf(p.vt)).filter((t) => t != null))];
                const rooms = (await pool(sites.filter((s) => kinds.includes(s.kind) && !s.off).map((s) => async () => {
                    const form = scanForm(await page(`/buildings/${s.id}`), EDU_FORM);
                    return form && { school: s.id, form, offers: offers(form) };
                }), 4)).filter(Boolean);
                let team = null, started = 0;
                const groups = {};
                for (const p of waiting) (groups[VT[p.vt][4]] ||= []).push(p);
                const order = Object.entries(groups).sort((a, b) => b[1].reduce((n, p) => n + p.value, 0) - a[1].reduce((n, p) => n + p.value, 0));
                const stuck = new Set();
                for (const [name, list] of order) {
                    while (list.length && running) {
                        const match = (r) => r.offers.find((o) => o.key === keyOf(name) || o.name === norm(name));
                        let room = rooms.find(match);
                        if (!room && cfg.teamSchools && (team || now() - teamAt >= 3 * 60000)) {
                            if (!team) { teamAt = now(); team = await teamRooms(); }
                            room = team.find(match);
                        }
                        if (!room) { stuck.add(schoolOf(list[0].vt)); break; }
                        const offer = match(room), seats = Math.min(10, room.free || 10);
                        const batch = [];
                        for (let n = 0; list.length && n + crewOf(list[0].vt) <= seats;) { n += crewOf(list[0].vt); batch.push(list.shift()); }
                        if (!batch.length) { list.shift(); continue; }
                        try { if (await startClass(room, offer, seats, batch, name)) started++; } catch (e) {
                            if (e instanceof Halt) throw e;
                            log(`opleiding ${name} niet gestart: ${e.message}`, 'warn');
                            rooms.splice(rooms.indexOf(room) >>> 0, 1);
                            if (team) team = team.filter((r) => r !== room);
                        }
                    }
                }
                for (const t of Object.keys(st.waitClass)) if (!stuck.has(Number(t))) delete st.waitClass[t];
                for (const t of stuck) if (t != null) st.waitClass[t] ||= now();
                asked = true;
                save();
                return started;
            }
            async function startClass(room, offer, seats, batch, name) {
                const taken = reserved(), pids = [], sets = [];
                const lists = await Promise.all(batch.map((p) => peopleAt(p.b, offer.key)));
                batch.forEach((p, i) => {
                    const free = lists[i].filter((x) => x.idle && !x.has && !taken.has(x.pid)).slice(0, crewOf(p.vt)).map((x) => x.pid);
                    if (free.length < crewOf(p.vt)) return;
                    free.forEach((x) => taken.add(x));
                    pids.push(...free);
                    sets.push([p, free]);
                });
                if (!sets.length) return false;
                // A class only starts full: the seats left go to people of the same buildings, then
                // of others that can hold this vehicle, nearest first. They are trained for later.
                const own = sets.length;
                const extra = (list, most) => { const f = list.filter((x) => x.idle && !x.has && !taken.has(x.pid)).slice(0, Math.min(most, seats - pids.length)); f.forEach((x) => { taken.add(x.pid); pids.push(x.pid); }); };
                lists.forEach((l) => extra(l, 10));
                if (pids.length < seats) {
                    const vt = batch[0].vt, from = byId.get(batch[0].b).pos;
                    const near = sites.filter((s) => VT[vt][3].includes(s.type) && !batch.some((p) => p.b === s.id) && staffLeft(s) > 0).sort((a, b) => km(a.pos, from) - km(b.pos, from)).slice(0, 24);
                    for (let i = 0; i < near.length && pids.length < seats; i += 4) (await Promise.all(near.slice(i, i + 4).map((s) => peopleAt(s.id, offer.key)))).forEach((l) => extra(l, crewOf(vt)));
                }
                let form = room.form, set = { education_select: offer.value, 'alliance[duration]': '0', 'alliance[cost]': '0' };
                if (room.join) set = {};
                else if (room.team) {
                    // A new class in a team school: open it first, free, then sign up on its own page.
                    const r = await post(form.action, formBody(form, { education_select: offer.value, 'alliance[duration]': cfg.teamDuration || '3600', 'alliance[cost]': '0', ...commit(form) }));
                    const at = (String(r.url).match(/\/schoolings\/\d+/) || [])[0];
                    form = at && scanForm(await page(at), /\/schoolings\/\d+\/education$/);
                    if (!form) throw new Error('teamopleiding heeft geen inschrijfformulier');
                    set = {};
                }
                await post(form.action, formBody(form, { ...set, ...commit(form) }, pids.map((x) => ['personal_ids[]', x])));
                // Checked at the first building: its people are no longer free.
                const check = await peopleAt(sets[0][0].b, offer.key);
                if (check.some((x) => sets[0][1].includes(x.pid) && x.idle)) throw new Error('het spel nam de klas niet aan');
                for (const [p, people] of sets) { Object.assign(p, { people, classAt: now(), next: now() + 30 * 60000, wait: 'in opleiding' }); delete p.wants; }
                st.total.classes++;
                log(`opleiding ${name} voor ${pids.length} pers. (${own}× ${VT[batch[0].vt][0]}${room.team ? ', teamschool' : ''})`, 'ok');
                save();
                // Is there another classroom in this school?
                if (room.school && !room.join) { const f = scanForm(await page(`/buildings/${room.school}`), EDU_FORM); room.offers = f ? offers(f) : []; if (f) room.form = f; } else room.offers = [];
                return true;
            }
            const commit = (form) => { const b = form.buttons.find((x) => x.name === 'commit'); return b ? { commit: b.value } : {}; };
            async function teamRooms() {
                const out = [];
                try {
                    const list = elements(await page('/schoolings'), 'a').filter((l) => /^\/schoolings\/\d+$/.test(l.a.href || ''));
                    for (const r of await pool(list.slice(0, 30).map((l) => async () => {
                        const html = await page(l.a.href), form = scanForm(html, /\/schoolings\/\d+\/education$/), all = text(html);
                        const free = Number((all.match(/nog (\d+) plaatsen vrij/i) || [])[1]) || 0, cost = (all.match(/kosten bedragen ([\d.]+) Credits/i) || [])[1];
                        const name = norm(text(l.inner).replace(/^[^-]+-\s*/, '')), key = keyOf(name);
                        return form && free && key && cost != null && amount(cost) === 0 ? { join: true, team: true, form, free, offers: [{ name, key, value: '' }] } : null;
                    }), 3)) if (r) out.push(r);
                    const schools = (await json('/api/alliance_buildings')).filter((b) => SCHOOL_NAME[b.building_type]);
                    for (const r of await pool(schools.map((s) => async () => {
                        const form = scanForm(await page(`/buildings/${s.id}`), EDU_FORM);
                        return form && { team: true, school: s.id, form, offers: offers(form) };
                    }), 3)) if (r) out.push(r);
                } catch (e) { if (e instanceof Halt) throw e; io.emit('warn', `teamscholen lezen: ${e.message}`); }
                return out;
            }
            // Where a new school goes: 35 m from one there is (the same kind first), clear of the
            // other buildings. An order of the past day nearby may still be on its way: null then.
            function besideSchool(type) {
                const schools = sites.filter((s) => SCHOOL_NAME[s.kind]).sort((a, b) => (b.kind === type) - (a.kind === type));
                const taken = takenSpots();
                for (const s of schools) {
                    if (taken.some((t) => km(t, s.pos) < 0.06)) return null;
                    for (let i = 0; i < 8; i++) {
                        const a = (i * Math.PI) / 4;
                        const p = [s.pos[0] + (0.035 / 111.2) * Math.cos(a), s.pos[1] + (0.035 / (111.2 * Math.cos((s.pos[0] * Math.PI) / 180))) * Math.sin(a)].map((x) => Number(x.toFixed(6)));
                        if (!sites.some((x) => km(x.pos, p) < 0.015)) return [p[0], p[1], '', ''];
                    }
                }
                return schools.length ? null : undefined; // undefined: no school yet, so on a real post
            }
            // Trainings that wait two hours for a classroom: one more, or a new school.
            async function moreRooms() {
                if (!cfg.doSchools || !asked) return;
                for (const [t, since] of Object.entries(st.waitClass)) {
                    const type = Number(t);
                    if (now() - since < 2 * 3600000 || (st.newPost[`school${t}`] || 0) > now() - DAY || (st.refused[`post:school${t}`] || 0) > now()) continue;
                    const own = sites.filter((s) => s.kind === type);
                    const def = (s) => s.spec.ext.find((d) => /klaslokaal/i.test(d[1]) && !s.own.has(d) && !isRefused(s, d));
                    // One school building a classroom does not hold up the others. With no other to
                    // extend, wait for that room; only a long fire queue gets a new academy
                    // meanwhile, at most one a week.
                    const s = own.find((x) => !x.busyBuilding && def(x));
                    const extra = !s && own.some((x) => x.busyBuilding);
                    if (extra && (type !== 4 || st.projects.filter((p) => p.wants && schoolOf(p.vt) === 4).length < 20 || (st.newPost.extraSchool4 || 0) > now() - WEEK)) continue;
                    const why = 'opleidingen wachten op een klaslokaal';
                    const spot = s ? null : besideSchool(type);
                    const ok = s ? await buyExt(s, def(s), why) : cfg.doBuild && spot !== null ? await build({ type, post: spot, beside: !!spot, cat: { 4: 'F', 7: 'H', 8: 'P', 20: 'W', 26: 'M' }[type], at: home, maxKm: 60, prefix: SCHOOL_NAME[type], why }) : false;
                    if (ok) { st.newPost[`school${t}`] = now(); if (extra) st.newPost.extraSchool4 = now(); }
                    else if (ok === null) held += s ? def(s)[2] : buildPrice(type, sites);
                    else if (!s) refuse('post', `school${t}`, 6);
                }
            }

            /* --- new buildings, always on a real post --- */
            async function tile(key) {
                if (!(key in tiles)) {
                    tiles[key] = (async () => { try { const r = await io.fetch(`${dataBase}${key}.json`, { credentials: 'omit' }); return r.ok ? (await r.json()).posts || [] : []; } catch (e) { return []; } })();
                }
                return tiles[key];
            }
            const postsAt = async (keys) => (await Promise.all([...keys].map(tile))).flat();
            const around = (at) => { const k = new Set(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) k.add(`${Math.floor(at[0]) + i}_${Math.floor(at[1]) + j}`); return k; };
            function takenSpots() {
                st.spots = st.spots.filter((x) => x[2] > now());
                return st.spots.map((x) => [x[0], x[1]]);
            }
            async function build({ type, cat = CAT_OF[type], at, maxKm = 30, prefix = '', why, post: given, beside = false }) {
                if (!cfg.doBuild || NO_NEW.has(type) || !cat) return false;
                let p = given;
                if (!p) {
                    const free = freePosts({ posts: await postsAt(around(at)), cat, sites, taken: takenSpots() }).map((x) => ({ p: x.p, d: km(x.p, at) })).filter((x) => x.d <= maxKm).sort((a, b) => a.d - b.d);
                    if (!free.length) { skipped.push(`${why}: geen vrije echte post binnen ${maxKm} km`); return false; }
                    p = free[0].p;
                }
                const big = (x) => x.replace(/^./, (c) => c.toUpperCase());
                const name = (prefix ? `${big(prefix)} ${p[3] || sites.length + 1}` : p[3]) || `Post ${sites.length + 1}`;
                const form = scanForm(await page('/buildings/new'), /\/buildings$/);
                const btn = form && form.buttons.find((b) => b.id === `build_credits_${type}`);
                const cost = btn ? amount(btn.value) : 0;
                if (!cost) { skipped.push(`${name}: dit gebouw is nu niet te bouwen`); return false; }
                if (!pay(cost)) return null;
                // The list fresh from the game: another computer may have built here meanwhile.
                const list = await json('/api/buildings');
                const there = (l) => l.some((b) => (!beside && km([Number(b.latitude), Number(b.longitude)], p) < 0.3) || norm(b.caption || '') === norm(name));
                if (there(list)) { money += cost; st.spots.push([p[0], p[1], now() + DAY]); return false; }
                // Kept before the order goes out, so a reload can never build here twice.
                st.spots.push([p[0], p[1], now() + DAY]);
                save();
                const ls = (form.selects['building[leitstelle_building_id]'] || []).find((o) => o.value);
                await post(form.action, formBody(form, { 'building[building_type]': type, 'building[name]': name, 'building[latitude]': p[0], 'building[longitude]': p[1],
                    build_with_coins: '', ...(ls ? { 'building[leitstelle_building_id]': ls.value } : {}), commit: btn.value }));
                for (let i = 0; i < 6; i++) {
                    const l = await json('/api/buildings');
                    if (there(l)) {
                        const b = l.find((x) => norm(x.caption || '') === norm(name)) || l.find((x) => km([Number(x.latitude), Number(x.longitude)], p) < 0.3);
                        if (!byId.has(b.id)) { const s = site(b, []); sites.push(s); byId.set(s.id, s); }
                        spent('posts', cost);
                        log(`nieuw gebouw "${name}" (${why})`, 'ok', cost);
                        return true;
                    }
                    await io.wait(3000);
                }
                log(`"${name}" staat nog niet in de gebouwenlijst (${why}); deze plek wordt een dag overgeslagen`, 'warn', cost);
                return true; // it may well be there: count it, so no second one is ordered
            }

            /* --- overall growth --- */
            async function grow() {
                if (!cfg.doGrow || !cfg.doBuild || saving || held) return;
                const rich = money > cfg.richAt;
                const kinds = GROW.filter((g) => cfg[g.on]);
                if (!kinds.length) return;
                const keys = new Set(sites.map((s) => `${Math.floor(s.pos[0])}_${Math.floor(s.pos[1])}`));
                const posts = await postsAt(keys);
                for (let n = rich ? 3 : 1; n > 0 && running; n--) {
                    const opts = kinds.map((g) => {
                        const type = g.types.slice().sort((a, b) => buildPrice(a, sites) - buildPrice(b, sites))[0];
                        return { g, type, cost: buildPrice(type, sites) };
                    }).sort((a, b) => b.g.worth / b.cost - a.g.worth / a.cost);
                    let done = false;
                    for (const o of opts) {
                        // Without plenty of money: only when it leaves as much again for vehicles.
                        if (o.cost * (rich ? 1 : 2) > money) continue;
                        const free = freePosts({ posts, cat: o.g.cat, sites, taken: takenSpots(), same: o.g.same, minKm: 3 }).sort((a, b) => a.any - b.any);
                        if (!free.length) continue;
                        done = await build({ type: o.type, cat: o.g.cat, post: free[0].p, why: 'groei: nieuw gebied, meer inzetten' });
                        break;
                    }
                    if (!done) break;
                }
            }
            async function unlocks() {
                if (!cfg.doUnlock || saving || held) return;
                if (!types || now() - typesAt > DAY) { types = compactTypes(await json('/einsaetze.json')); typesAt = now(); }
                const list = planUnlocks({ types, sites, now: now() });
                view.unlocks = list.slice(0, 12).map((u) => ({ name: u.label, count: u.count, value: u.value }));
                for (const u of list) {
                    if ((st.unlockDone[u.key] || 0) > now() - DAY) continue;
                    const why = `${u.count} nieuwe soorten inzetten: ${u.label}`;
                    let ok = false;
                    const type = (u.types || []).find((t) => CAT_OF[t] && !NO_NEW.has(t) && t !== 9);
                    if (u.ext) {
                        const s = sites.find((x) => x.spec && !x.off && !x.busyBuilding && !st.projects.some((p) => p.b === x.id)
                            && x.spec.ext.some((d) => u.ext.test(d[1]) && !x.own.has(d) && !d[6] && d[2] < money / 2 && !isRefused(x, d) && d[4].some((vt) => VT[vt] && staffLeft(x) >= crewOf(vt))));
                        if (s && cfg.doExtensions) ok = await buyExt(s, s.spec.ext.find((d) => u.ext.test(d[1]) && !s.own.has(d)), why);
                    } else if (type != null && buildPrice(type, sites) < money / 2) ok = await build({ type, at: home, maxKm: 60, why });
                    if (ok === null) return;
                    st.unlockDone[u.key] = now();
                    if (ok) return; // one a round: the next one looks at the new situation
                }
            }
            // Hospital departments, beds and cells: when the dispatcher ran out, or all of them with the focus on.
            async function care() {
                const other = Object.entries((needs && needs.other) || {}).filter(([, t]) => (t.last || 0) > now() - 2 * DAY && t.missions >= cfg.minMissions);
                const beds = other.some(([n]) => /^Ziekenhuis/i.test(n)), cells = other.some(([n]) => /^Cel/i.test(n));
                const pos = other.flatMap(([, t]) => t.pos || []).slice(-1)[0] || home;
                const jobs = [];
                const count = (re) => sites.reduce((n, s) => n + (s.raw.extensions || []).filter((e) => re.test(e.caption || '')).length, 0);
                const left = { 'Groot ziekenhuis': Math.floor(sites.filter((s) => s.kind === 2).length / 5) - count(/groot ziekenhuis/i), 'Grote gevangenis': Math.floor(sites.filter((s) => s.kind === 5).length / 10) - count(/grote gevangenis/i) };
                for (const [on, kinds, re, what] of [[beds, [2], /./, 'ziekenhuizen'], [cells, [5, 18, 12], /\bcel$|gevangenis/i, 'cellen']]) {
                    if (!(on || cfg.hcFocus) || !((st.newPost[what] || 0) < now() - (cfg.hcFocus ? 0 : 20 * 60000))) continue;
                    const list = sites.filter((s) => kinds.includes(s.kind) && !s.off && !s.busyBuilding && s.spec).sort((a, b) => km(a.pos, pos) - km(b.pos, pos));
                    let n = cfg.hcFocus ? 6 : 2;
                    for (const s of list) {
                        if (!n) break;
                        const d = s.spec.ext.find((x) => re.test(x[1]) && !s.own.has(x) && !isRefused(s, x) && !(left[x[1]] <= 0) && (x[6] || []).every((i) => s.own.get(s.spec.ext.find((y) => y[0] === i)) === 'on'));
                        if (d && cfg.doExtensions) { if (d[1] in left) left[d[1]]--; jobs.push(() => buyExt(s, d, `meer ${what}`)); n--; } else if (s.kind === 2 && cfg.doLevels && !isRefused(s, 'level')) { jobs.push(() => buyLevel(s, 'meer bedden')); n--; }
                    }
                    if (jobs.length) st.newPost[what] = now();
                }
                await pool(jobs, lanes());
            }

            /* --- free things: hiring, and the right dispatch centre --- */
            const NO_STAFF = new Set([1, 2, 4, 7, 8, 10, 12, 20, 26]);
            async function hire() {
                if (!cfg.doHire) return;
                const list = sites.filter((s) => !NO_STAFF.has(s.kind) && 'personal_count' in s.raw && (st.hireDone[s.id] || 0) < now() - DAY && (cfg.hireMode === 'nopremium'
                    ? !(Number(s.raw.hiring_phase) > 0) && s.staff < cfg.hireTarget
                    : 'personal_count_target' in s.raw && (s.raw.personal_count_target !== cfg.hireTarget || !s.raw.hiring_automatic))).slice(0, 20);
                let n = 0;
                await pool(list.map((s) => async () => {
                    st.hireDone[s.id] = now();
                    if (cfg.hireMode === 'nopremium') {
                        const o = elements(await page(`/buildings/${s.id}/hire`), 'a').map((l) => ({ href: l.a.href || '', days: Number(((l.a.href || '').match(/\/hire_do\/(\d+)$/) || [])[1]) })).filter((x) => x.days > 0).sort((a, b) => b.days - a.days)[0];
                        if (!o) return;
                        await buy(o.href);
                    } else {
                        if (s.raw.personal_count_target !== cfg.hireTarget) {
                            const f = scanForm(await page(`/buildings/${s.id}/personalCountTarget`), /./);
                            if (f) await post(f.action, formBody(f, { 'building[personal_count_target]': cfg.hireTarget }));
                        }
                        if (!s.raw.hiring_automatic) await buy(`/buildings/${s.id}/hire_do/automatic`);
                    }
                    n++;
                }), 2);
                if (n) log(`werving aangezet in ${n} gebouw(en)`, 'idle');
            }
            const MELDKAMER = { nl: 'Meldkamer Amerongen', de: 'Feuerwehr Zentralwerkstatt', be: 'PASI Cité - VOPO Cité' };
            async function centres() {
                const lsId = {};
                for (const [c, name] of Object.entries(MELDKAMER)) { const ls = sites.find((s) => s.kind === 1 && norm(s.name).includes(norm(name))); if (ls) lsId[c] = ls.id; }
                if (!Object.keys(lsId).length) return;
                const ask = sites.filter((s) => !land[s.id]).slice(0, 25);
                if (ask.length) io.emit('where', ask.map((s) => [s.id, s.pos[0], s.pos[1]]));
                const list = sites.filter((s) => s.kind !== 1 && lsId[land[s.id]] && s.raw.leitstelle_building_id !== lsId[land[s.id]] && (st.lsTries[s.id] || 0) < 2).slice(0, 5);
                await pool(list.map((s) => async () => {
                    st.lsTries[s.id] = (st.lsTries[s.id] || 0) + 1;
                    const f = scanForm(await page(`/buildings/${s.id}/edit`), new RegExp(`/buildings/${s.id}$`));
                    if (!f || !f.selects['building[leitstelle_building_id]']) return;
                    await post(f.action, formBody(f, { 'building[leitstelle_building_id]': lsId[land[s.id]] }));
                    log(`meldkamer van ${s.name} goed gezet`, 'idle');
                }), 2);
            }

            /* --- the loop --- */
            const lanes = () => Math.max(1, Math.min(6, Number(cfg.lanes) || 3));
            async function pool(jobs, size) {
                const out = [], queue = jobs.map((j, i) => [j, i]);
                await Promise.all(Array.from({ length: Math.min(size, queue.length) }, async () => {
                    while (queue.length && running) {
                        const [job, i] = queue.shift();
                        try { out[i] = await job(); } catch (e) {
                            if (e instanceof Halt) return;
                            io.emit('warn', e.message);
                        }
                        if (queue.length) await io.wait(cfg.gapMs ?? 200);
                    }
                }));
                return out;
            }
            const guarded = async (name, fn) => { try { if (running) await fn(); } catch (e) { if (!(e instanceof Halt)) io.emit('warn', `${name}: ${e.message}`); } };
            async function round() {
                const t0 = now(), before = st.total.spent, classesBefore = st.total.classes;
                skipped = [];
                view.now = 'gebouwen en voertuigen lezen';
                view();
                await load();
                for (const [k, t] of Object.entries(st.refused)) if (t < now()) delete st.refused[k];
                for (const [k, l] of Object.entries(st.bought)) if (!l.some((t) => t > now() - WEEK)) delete st.bought[k];
                const usable = sites.filter((s) => s.spec && !s.off);
                // Classrooms first: they hold up the most, and further on the money is gone.
                saving = null;
                held = 0;
                view.now = 'klaslokalen';
                await guarded('klaslokalen', moreRooms);
                view.now = 'plannen';
                const { wishes, unknown } = readWishes({ needs, drives, cfg, now: now() });
                for (const n of unknown) skipped.push(`${n}: voertuig onbekend`);
                // Waiting for a classroom costs nothing and can take days: those projects leave
                // the places of maxOpen to others. No more are added for a school that already
                // has a long queue, or the queue would take every building.
                const queued = {};
                for (const p of st.projects) if (p.wants) { const t = schoolOf(p.vt); queued[t] = (queued[t] || 0) + 1; }
                const active = st.projects.filter((p) => !p.wants).length;
                const noClass = (vt) => !!VT[vt][4] && schoolOf(vt) != null && crewOf(vt) > 0 && (queued[schoolOf(vt)] || 0) >= CLASS_QUEUE;
                const postType = (x) => [...new Set(x.vts.flatMap((vt) => VT[vt][3]))].find((t) => CAT_OF[t] && !NO_NEW.has(t) && t !== 17 && t !== 18);
                const postDue = (x) => cfg.doBuild && (st.newPost[x.need] || 0) <= now() - postEvery(x) && (st.refused[`post:${x.need}`] || 0) <= now();
                const postCost = (x) => (needsPost(x.vts) && postDue(x) ? buildPrice(postType(x), sites) : 0);
                const plan = planNeeds({ sites: usable, wishes, open: st.projects, bought: st.bought, refused: isRefused, noClass, postCost, now: now(), cfg,
                    money: Math.max(0, money - held), max: cfg.doVehicles ? Math.max(0, Math.min(40, cfg.maxOpen - active)) : 0 });
                // The buildings only a shortage of their own can wait for, before the vehicles.
                for (const x of plan.posts.filter((y) => postCost(y) > 0)) {
                    await guarded('nieuw gebouw', async () => {
                        const ok = await build({ type: postType(x), at: x.at || home, maxKm: 40, prefix: x.vts.includes(28) ? 'politiehelikopter' : '', why: `voor ${x.need}` });
                        if (ok) st.newPost[x.need] = now();
                        else if (ok === null) held += postCost(x);
                        else refuse('post', x.need, 6);
                    });
                }
                rank = plan.rank;
                skipped.push(...plan.skipped);
                const add = (x) => st.projects.push({ b: x.b, name: x.name, vt: x.vt, need: x.need, value: x.value, cost: x.cost, at: now() });
                plan.picks.forEach(add);
                // A new building brings a vehicle of its own (headquarters: an OvD-P), and nobody
                // there can drive it. For what missions wait for: train and assign a crew.
                if (cfg.doVehicles) {
                    let left = 10 - st.projects.filter((p) => p.own).length;
                    for (const [id, x] of bare) {
                        if (left <= 0) break;
                        const s = byId.get(x.b), t = VT[x.vt], w = t && t[4] && t[5] === 'all' && t[2] > 0 && !NEVER_BUY.has(x.vt) && wishes.find((y) => y.vts.includes(x.vt));
                        if (!w || !s || !s.spec || s.off || s.staff < crewOf(x.vt) || (st.refused[`${x.b}:${x.vt}`] || 0) > now() || st.projects.some((p) => p.b === x.b)) continue;
                        st.projects.push({ b: x.b, name: s.name, vt: x.vt, need: w.name, value: w.credits, cost: 0, at: now(), own: id });
                        left--;
                    }
                }
                if (cfg.fillSpots && cfg.doVehicles && !held) {
                    const kinds = new Set([cfg.fillFire && 8, cfg.fillAmb && 16, cfg.fillPol && 22].filter(Boolean));
                    planFill({ sites: usable, busy: new Set(st.projects.map((p) => p.b)), refused: isRefused, kinds, max: 25 }).forEach(add);
                }
                save();
                // Best return first; when the first cannot be paid yet, only small things go before it.
                view.now = 'kopen';
                saving = null;
                const todo = [...st.projects].sort((a, b) => b.value / Math.max(b.cost || 1, 5000) - a.value / Math.max(a.cost || 1, 5000));
                await pool(todo.map((p) => async () => {
                    delete p.wait;
                    await advance(p);
                    if (/^sparen/.test(p.wait || '') && !saving) saving = p;
                    view();
                }), lanes());
                view.now = 'opleidingen';
                await guarded('opleidingen', classes);
                view.now = 'uitbreiden';
                await guarded('zorg', care);
                for (const x of plan.posts.slice(0, 6)) {
                    if (needsPost(x.vts) || !postDue(x) || saving || held) continue;
                    // One new post per shortage a week: it also needs time to get people.
                    const type = postType(x);
                    if (type == null || (GROW.some((g) => g.same.includes(type)) && type !== 11 && usable.some((s) => s.type === type))) continue;
                    if (buildPrice(type, sites) > money) continue;
                    await guarded('nieuw gebouw', async () => { if (await build({ type, at: x.at || home, maxKm: 40, why: `voor ${x.need}` })) st.newPost[x.need] = now(); });
                }
                await guarded('nieuwe inzetten', unlocks);
                await guarded('groei', grow);
                await guarded('werving', hire);
                await guarded('meldkamers', centres);
                if (adjDirty) { adjDirty = false; io.store.set('adj2', adj); }
                const did = st.total.spent !== before || st.total.classes !== classesBefore;
                lastRound = { at: now(), ms: now() - t0, spent: st.total.spent - before };
                view.now = '';
                save();
                return did;
            }
            // What the panel shows: small, and at most once a second.
            let viewAt = 0, viewLater = false;
            function view(force) {
                if (!force && now() - viewAt < 1000) {
                    if (!viewLater) { viewLater = true; io.wait(1000).then(() => { viewLater = false; view(true); }); }
                    return;
                }
                viewAt = now();
                io.emit('view', { credits, money, saving: saving ? saving.wait : null, doing: view.now || '', total: st.total, lastRound, buildings: sites.length,
                    projects: st.projects.map((p) => ({ name: p.name, what: VT[p.vt][0], need: p.need, wait: p.wait || 'aan de beurt', at: p.at })),
                    rank: rank.slice(0, 40), skipped: [...new Set(skipped)].slice(0, 80), unlocks: view.unlocks || [], log: st.log.slice(0, 120) });
            }
            // Projects another module started (a place being built, the crew already there).
            // One project per building; the page is told which ones are in, and forgets those.
            function take(list) {
                const got = [];
                for (const x of list) {
                    if (!VT[x.vt] || st.projects.some((p) => p.q === x.q)) { got.push(x.q); continue; }
                    if (st.projects.some((p) => p.b === x.b)) continue; // after the one that is there
                    st.projects.push({ q: x.q, b: x.b, name: x.name, vt: x.vt, need: x.need, value: x.value, cost: VT[x.vt][1], people: x.people, at: now(), ...(x.hold ? { hold: x.hold } : {}) });
                    if (x.hold) st.upgrading[x.b] = now();
                    got.push(x.q);
                }
                if (!got.length) return;
                save();
                io.emit('queued', got);
            }
            return {
                async run() {
                    try { adj = (await io.store.get('adj2')) || {}; land = (await io.store.get('land')) || {}; } catch (e) { /* rebuilt by itself */ }
                    while (running) {
                        let did = false;
                        try { did = await round(); } catch (e) { if (!(e instanceof Halt)) io.emit('warn', e.message); }
                        view(true);
                        if (!running) break;
                        await Promise.race([io.wait(did ? 10000 : Math.max(0.25, cfg.intervalMin) * 60000), new Promise((go) => { wake = go; })]);
                        wake = null;
                    }
                },
                once: round,
                feed(d) {
                    const parse = (x, old) => { try { return x ? JSON.parse(x) || old : old; } catch (e) { return old; } };
                    if (d.cfg) cfg = d.cfg;
                    needs = parse(d.needs, needs);
                    drives = parse(d.drives, drives);
                    const inbox = parse(d.inbox, []);
                    if (inbox.length) take(inbox);
                },
                where(list) { for (const [id, c] of list) land[id] = c; io.store.set('land', land); },
                wake() { if (wake) wake(); },
                stop() { running = false; save(); if (wake) wake(); },
                state: st,
            };
        }

        // The other side of the page's messages, inside the worker.
        function workerMain(self) {
            const idb = () => new Promise((ok, no) => {
                const r = self.indexedDB.open('mks-auto-expand-2', 1);
                r.onupgradeneeded = () => r.result.createObjectStore('kv');
                r.onsuccess = () => ok(r.result);
                r.onerror = () => no(r.error);
            });
            const kv = async (mode, fn) => { const db = await idb(); try { return await new Promise((ok, no) => { const q = fn(db.transaction('kv', mode).objectStore('kv')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); } finally { db.close(); } };
            const store = { get: (k) => kv('readonly', (s) => s.get(k)), set: (k, v) => kv('readwrite', (s) => s.put(v, k)).catch(() => null) };
            let runner = null;
            self.onmessage = ({ data: [type, d] }) => {
                if (type === 'start') {
                    runner = createRunner(ioFor(self, store, (t, x) => self.postMessage([t, x])), d);
                    runner.feed(d);
                    runner.run();
                } else if (runner) runner[type](d);
            };
            self.postMessage(['ready']);
        }
        // fetch with a time limit, for the worker and for the page.
        function ioFor(scope, store, emit) {
            return { store, emit, wait: (ms) => new Promise((go) => { scope.setTimeout(go, ms); }),
                fetch(url, opt) {
                    const ctl = new AbortController(), t = scope.setTimeout(() => ctl.abort(), 60000);
                    return scope.fetch(url, { signal: ctl.signal, ...opt }).finally(() => scope.clearTimeout(t));
                } };
        }

        return { VT, BUILDING, EDU, vehiclesFor, scanBuilding, scanLevel, scanMarket, scanForm, scanPeople, scanCrew, scanAlerts, formBody, text, amount,
            km, canon, offerOf, site, park, route, fits, staffLeft, crewOf, weekly, readWishes, planNeeds, planFill, buildPrice, freePosts, compactTypes, planUnlocks, createRunner, workerMain, ioFor };
    };

    MKS.module({
        id: 'auto-expand-2',
        name: 'Automatisch uitbreiden 2.0',
        short: 'Bouwer 2.0',
        icon: '🏙️',
        category: 'auto',
        description: 'Nieuwe versie van Automatisch uitbreiden, van de grond af opgebouwd. Al het zware werk gebeurt buiten de pagina, zodat het spel niet hapert. '
            + 'Het legt alle tekorten van Automatisch alarmeren in één keer naast al je gebouwen, spreidt de voertuigen over je gebied en koopt op meerdere plekken tegelijk. '
            + 'Uitbreidingen, levels, opleidingen en personeel regelt het er zelf bij. Daarnaast groeit het door: nieuwe posten, nieuwe soorten inzetten, ziekenhuizen, cellen en klaslokalen. '
            + 'Koopt nooit een voertuig zonder personeel ervoor, betaalt nooit met coins en houdt altijd je buffer over. '
            + 'Draait nooit tegelijk met de oude versie: wie het eerst start, gaat voor.',
        tagline: 'Lost tekorten op en groeit door, zonder haperen',
        warning: '<b>Dit geeft je credits uit, zonder dat jij elke aankoop ziet.</b> Gebouwen, uitbreidingen, levels en voertuigen '
            + 'kosten veel en zijn niet terug te draaien. Het koopt veel sneller dan de oude versie, tot aan je buffer. '
            + 'Elke aankoop staat in het logboek. Automatisch spelen kan tegen de spelregels zijn; je account is je eigen risico. '
            + 'Zet de oude "Automatisch uitbreiden" uit als je deze gebruikt.',
        confirmOn: 'Let op: deze module koopt automatisch gebouwen, uitbreidingen, levels en voertuigen met je credits, veel sneller dan de oude versie.\n\n'
            + 'Dat kan niet ongedaan worden gemaakt. Het begint meteen, houdt je buffer over en gebruikt nooit coins.\n\nAanzetten?',
        at: 'ready',
        frames: 'top',
        pages: /^\/$/,
        pageNote: 'Op de kaartpagina',
        live: true,
        settings: [
            { key: 'autoStart', group: 'Tempo', label: 'Vanzelf starten', type: 'bool', default: true,
                help: 'Begint zodra het spel open is en gaat na een storing vanzelf verder. Na Stop blijft het uit tot je op Start klikt.' },
            { key: 'buffer', group: 'Geld', label: 'Buffer (nooit uitgeven)', type: 'number', default: 100000, min: 0, max: 100000000, step: 10000, unit: 'credits' },
            { key: 'richAt', group: 'Geld', label: 'Extra hard groeien vanaf', type: 'number', default: 5000000, min: 0, max: 1000000000, step: 500000, unit: 'credits boven de buffer',
                help: 'Daarboven bouwt het tot drie nieuwe posten per ronde.' },
            { key: 'lanes', group: 'Tempo', label: 'Tegelijk bezig', type: 'number', default: 3, min: 1, max: 6, step: 1, unit: 'gebouwen' },
            { key: 'intervalMin', group: 'Tempo', label: 'Als er niets te doen is, opnieuw kijken na', type: 'number', default: 2, min: 0.25, max: 60, step: 0.25, unit: 'min' },
            { key: 'maxOpen', group: 'Tempo', label: 'Projecten tegelijk', type: 'number', default: 120, min: 1, max: 400, step: 10,
                help: 'Een project is één voertuig: van uitbreiding en opleiding tot personeel aan boord. Wachten op een klaslokaal telt niet mee.' },
            { key: 'doVehicles', group: 'Tekorten oplossen', label: 'Voertuigen', type: 'bool', default: true },
            { key: 'doExtensions', group: 'Tekorten oplossen', label: 'Uitbreidingen', type: 'bool', default: true },
            { key: 'doLevels', group: 'Tekorten oplossen', label: 'Levels en kleine posten vergroten', type: 'bool', default: true },
            { key: 'doBuild', group: 'Tekorten oplossen', label: 'Nieuwe gebouwen', type: 'bool', default: true },
            { key: 'doGrow', group: 'Doorgroeien', label: 'Nieuwe posten in lege gebieden', type: 'bool', default: true, help: 'Altijd op een echte post, minstens 3 km van je eigen posten van die soort.' },
            { key: 'growFire', parent: 'doGrow', label: 'Brandweerkazernes', type: 'bool', default: true },
            { key: 'growPol', parent: 'doGrow', label: 'Politiebureaus', type: 'bool', default: true },
            { key: 'growAmb', parent: 'doGrow', label: 'Ambulanceposten', type: 'bool', default: false, help: 'Leveren vooral ritten op die weinig of niets betalen.' },
            { key: 'growHosp', parent: 'doGrow', label: 'Ziekenhuizen', type: 'bool', default: false },
            { key: 'doUnlock', group: 'Doorgroeien', label: 'Nieuwe soorten inzetten vrijspelen', type: 'bool', default: true,
                help: 'Koopt de ene uitbreiding of het ene gebouw dat je nog mist voor nieuwe inzetten.' },
            { key: 'doSchools', group: 'Doorgroeien', label: 'Extra klaslokalen', type: 'bool', default: true, help: 'Als opleidingen twee uur op een lokaal wachten.' },
            { key: 'hcFocus', group: 'Doorgroeien', label: 'Alle ziekenhuizen en cellen uitbouwen', type: 'bool', default: false, help: 'Uit: alleen als je bedden of cellen tekortkomt.' },
            { key: 'fillSpots', group: 'Doorgroeien', label: 'Lege parkeerplaatsen opvullen', type: 'bool', default: true, help: 'Alleen waar personeel over is.' },
            { key: 'fillFire', parent: 'fillSpots', label: 'Brandweer: TST 4/5', type: 'bool', default: true },
            { key: 'fillAmb', parent: 'fillSpots', label: 'Ambulance: ambulance', type: 'bool', default: true },
            { key: 'fillPol', parent: 'fillSpots', label: 'Politie: noodhulp', type: 'bool', default: true },
            { key: 'doHire', group: 'Personeel', label: 'Werving aanzetten', type: 'bool', default: true },
            { key: 'hireMode', parent: 'doHire', label: 'Account', type: 'select', default: 'premium', options: [['premium', 'Premium: automatisch werven'], ['nopremium', 'Geen premium: 3 dagen werven']] },
            { key: 'hireTarget', parent: 'doHire', label: 'Doel per gebouw', type: 'number', default: 300, min: 0, max: 1000, step: 10, unit: 'mensen' },
            { key: 'teamSchools', group: 'Personeel', label: 'Teamscholen gebruiken', type: 'bool', default: true, help: 'Alleen gratis opleidingen, en pas als je eigen lokalen vol zijn.' },
            { key: 'teamDuration', parent: 'teamSchools', label: 'Inschrijftijd teamopleiding', type: 'select', default: '3600', options: [['3600', '1 uur'], ['7200', '2 uur'], ['10800', '3 uur']] },
            { advanced: true, key: 'minMissions', label: 'Pas kopen na zoveel gemiste inzetten', type: 'number', default: 2, min: 1, max: 50, step: 1 },
            { advanced: true, key: 'specialWeight', label: 'Voorrang speciale voertuigen', type: 'number', default: 3, min: 1, max: 10, step: 1 },
        ],
        engine: make(),

        run(ctx) {
            const E = make();
            const W = ctx.W;
            const STATE_KEY = 'mks.autoExpand2.state.v1', OFF_KEY = 'mks.autoExpand2.stoppedByUser';
            const NEEDS_KEY = 'mks.autoDispatch.needs.v1', FAR_KEY = 'mks.autoDispatch.longDrives.v1';
            // Projects from Specialisten zonder voertuig: [{ q, b, name, vt, need, value, people, hold }]
            const INBOX_KEY = 'mks.autoExpand2.inbox.v1';
            // The old version's lock: it does not start while this one holds it, and the other way round.
            const LOCK_KEY = 'mks-auto-expand.lock', LOCK_STALE = 30000;
            const INSTANCE = `v2-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            let running = false, stopped = false, link = null, view = null, where = '', pauses = 0, pausedAt = 0;
            let timers = [], restartTimer = null, waitTimer = null, statusAt = 0;

            // Only the running projects and what the old version learned are taken over, once.
            function firstState() {
                const raw = GM_getValue(STATE_KEY, '');
                if (raw) { try { return JSON.parse(raw); } catch (e) { /* start clean */ } }
                try {
                    const o = JSON.parse(GM_getValue('mks.autoExpand.state.v1', '{}')) || {}, seen = new Set();
                    const projects = (o.projects || []).filter((p) => !p.fill && E.VT[p.vt] && !seen.has(p.building) && seen.add(p.building)).map((p) => ({ b: p.building, name: p.caption, vt: p.vt, need: p.need,
                        value: 100000, at: Date.now(), ...(p.people && p.people.length ? { people: p.people.map(String), classAt: p.started } : {}), ...(p.vehicle ? { car: String(p.vehicle) } : {}) }));
                    return { projects, bought: o.bought || {}, eduKeys: o.eduKeys || {}, upgrading: o.upgrading || {}, lsTries: o.lsTries || {},
                        spots: (o.recentSpots || []).map((s) => [s[0], s[1], Date.now() + 86400000]) };
                } catch (e) { return {}; }
            }

            /* The engine in a worker; when the browser or the site refuses that, the same
             * code on the page (it only scans text, so that stays light too). */
            function connect(start) {
                const onMsg = ([type, d]) => { if (type === 'state' || (link && !stopped)) (HANDLE[type] || (() => {}))(d); };
                const onPage = () => {
                    where = 'pagina';
                    const kv = { get: async (k) => JSON.parse(GM_getValue(`mks.autoExpand2.${k}.v1`, 'null')), set: async (k, v) => GM_setValue(`mks.autoExpand2.${k}.v1`, JSON.stringify(v)) };
                    const r = E.createRunner(E.ioFor(window, kv, (t, d) => onMsg([t, d])), start);
                    r.feed(start);
                    r.run();
                    return { send: (t, d) => r[t](d), close: () => r.stop() };
                };
                let worker = null, ready = false, closed = false, inner = null, giveUp = null;
                const fallback = (why) => {
                    if (ready || closed || inner) return;
                    clearTimeout(giveUp);
                    if (worker) worker.terminate();
                    ctx.warn('geen worker, werkt op de pagina:', why);
                    inner = onPage();
                };
                try {
                    const url = URL.createObjectURL(new Blob([`(${make})().workerMain(self);`], { type: 'text/javascript' }));
                    worker = new Worker(url);
                    worker.onerror = (e) => { if (ready) { ctx.err('worker', e.message); pause('de rekenhulp stopte'); } else fallback(e.message); };
                    worker.onmessage = ({ data }) => {
                        if (data[0] !== 'ready') return onMsg(data);
                        if (closed || inner) return;
                        ready = true;
                        where = 'worker';
                        clearTimeout(giveUp);
                        URL.revokeObjectURL(url);
                        worker.postMessage(['start', start]);
                    };
                    giveUp = setTimeout(() => fallback('geen antwoord'), 8000);
                } catch (e) { setTimeout(() => fallback(e.message), 0); }
                return {
                    send(t, d) { if (inner) inner.send(t, d); else if (ready) worker.postMessage([t, d]); },
                    close() {
                        closed = true;
                        clearTimeout(giveUp);
                        if (inner) inner.close();
                        else if (worker) { if (ready) worker.postMessage(['stop']); const w = worker; setTimeout(() => w.terminate(), 3000); }
                    },
                };
            }
            const HANDLE = {
                state: (json) => GM_setValue(STATE_KEY, json),
                view(v) { view = v; publish(); status(); },
                warn: (t) => ctx.warn(t),
                queued(ids) { try { GM_setValue(INBOX_KEY, JSON.stringify(JSON.parse(GM_getValue(INBOX_KEY, '[]')).filter((x) => !ids.includes(x.q)))); } catch (e) { /* offered again */ } },
                halt: (why) => pause(why),
                where: (list) => { if (link) link.send('where', list.map(([id, lat, lon]) => [id, ctx.countryAt(lat, lon)])); },
            };
            const feed = () => ({ cfg: { ...ctx.cfg }, needs: GM_getValue(NEEDS_KEY, ''), drives: GM_getValue(FAR_KEY, ''), inbox: GM_getValue(INBOX_KEY, '') });
            function publish() {
                W.mksAutoExpand = { version: 2, where, running, next: view && view.saving, skipped: view && view.skipped, ranking: view && view.rank, unlocks: view && view.unlocks, lastRound: view && view.lastRound, credits: view && view.credits };
            }

            function lockHolder() {
                try { const l = JSON.parse(localStorage.getItem(LOCK_KEY)); return l && l.inst !== INSTANCE && Date.now() - l.at < LOCK_STALE ? l : null; } catch (e) { return null; }
            }
            const nl = (n) => ctx.nl(Math.round(n || 0));
            function status(t, tone) {
                // The dashboard is only repainted every two seconds, whatever the engine does.
                if (!t && running && Date.now() - statusAt < 2000) return;
                statusAt = Date.now();
                const T = (view && view.total) || {};
                const text = view ? `${T.vehicles || 0} voertuigen, ${(T.exts || 0) + (T.levels || 0)} uitbreidingen en levels, ${T.posts || 0} gebouwen` : 'nog niets gekocht';
                ctx.status(t || (running ? `Actief: ${text}${view && view.doing ? ` · ${view.doing}` : ''}` : `Uit. ${text}.`), { tone: tone || (running ? 'ok' : 'idle'), dock: running });
                ctx.refresh();
            }
            const takeLock = () => { try { localStorage.setItem(LOCK_KEY, JSON.stringify({ inst: INSTANCE, at: Date.now(), version: '{{VERSION}}' })); } catch (e) { /* ignore */ } };
            const releaseLock = () => { try { if ((JSON.parse(localStorage.getItem(LOCK_KEY)) || {}).inst === INSTANCE) localStorage.removeItem(LOCK_KEY); } catch (e) { /* ignore */ } };
            async function start() {
                clearTimeout(restartTimer);
                clearTimeout(waitTimer);
                if (running || stopped) return;
                if (lockHolder()) {
                    status('Wacht: de oude Automatisch uitbreiden staat nog aan, of een ander tabblad bouwt al. Zet de oude uit, dan begint 2.0 vanzelf.', 'warn');
                    waitTimer = setTimeout(start, 10000);
                    return;
                }
                running = true;
                takeLock();
                if (await MKS.remoteStop()) { stop('Gestopt op afstand: STOP-bestand in je log-repository.'); return; }
                if (!running) return;
                status('Gebouwen en voertuigen laden…', 'busy');
                link = connect({ ...feed(), base: location.origin, token: document.querySelector('meta[name=csrf-token]')?.content || '', dataBase: '{{DATA_BASE}}', state: firstState() });
                timers = [setInterval(takeLock, 10000), setInterval(() => link && link.send('feed', feed()), 60000),
                    setInterval(async () => { if (await MKS.remoteStop()) stop('Gestopt op afstand: STOP-bestand in je log-repository.'); }, 60000)];
            }
            function stop(why, tone) {
                clearTimeout(restartTimer);
                clearTimeout(waitTimer);
                if (running) {
                    running = false;
                    timers.splice(0).forEach(clearInterval);
                    // Its last state still has to come in: keep listening for a moment.
                    if (link) { const l = link; l.close(); setTimeout(() => { if (link === l) link = null; }, 2500); }
                    releaseLock();
                }
                publish();
                status(why || null, why ? tone || 'warn' : 'idle');
            }
            // The game or the line had enough: 1, 2, 4 ... 30 minutes, then on again by itself.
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
            window.addEventListener('pagehide', releaseLock);

            ctx.actions([
                { label: 'Start', kind: 'primary', run: userStart, confirm: 'Automatisch uitbreiden 2.0 starten?\n\nHet geeft je credits uit tot aan de buffer, tot je op Stop klikt.' },
                { label: 'Stop', kind: 'danger', run: userStop },
                { label: 'Nu kijken', run: () => { if (link) { link.send('feed', feed()); link.send('wake'); } } },
            ]);
            ctx.menu({ icon: '🏙️', label: 'Automatisch uitbreiden 2.0', title: 'Start of stop', run: () => (running ? userStop() : ctx.open()) });
            ctx.onSettings(() => { if (link) { link.send('feed', feed()); link.send('wake'); } });

            ctx.panel((el) => {
                const esc = ctx.esc, v = view;
                if (!v) { el.innerHTML = '<p class="mks-note">Nog niets gedaan.</p>'; return; }
                const tone = { ok: 't-ok', warn: 't-warn', idle: '' };
                const table = (head, rows) => `<div class="mks-tblwrap"><table class="mks-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
                const tile = (n, k) => `<div class="mks-tile"><div class="v">${n}</div><div class="k">${k}</div></div>`;
                const T = v.total;
                el.innerHTML = `<div class="mks-tiles">${tile(nl(T.spent), 'credits uitgegeven')}${tile(T.vehicles, 'voertuigen')}${tile(T.exts + T.levels, 'uitbreidingen en levels')}
                        ${tile(T.posts, 'nieuwe gebouwen')}${tile(T.classes, 'opleidingen')}${tile(v.projects.length, 'lopende projecten')}</div>
                    ${v.lastRound ? `<p class="mks-note">Laatste ronde: ${Math.round(v.lastRound.ms / 100) / 10} s, ${nl(v.lastRound.spent)} credits. ${v.money > 0 ? `Nog te besteden: ${nl(v.money)}.` : 'Alles boven de buffer is besteed.'}${where === 'pagina' ? ' Draait op de pagina zelf, omdat je browser geen aparte rekenhulp toestaat.' : ''}</p>` : ''}
                    ${v.rank.length ? ctx.fold('rank', 'Tekorten op volgorde', table(['Voertuig', 'Credits per week', 'Gemist per dag', 'Onderweg', 'Gekocht (7 d)'],
                        v.rank.map((r) => `<tr><td>${esc(r.name)}</td><td class="mono"><b>${nl(r.value)}</b></td><td class="mono">${nl(r.perDay)}</td><td class="mono">${r.running}</td><td class="mono">${r.bought}</td></tr>`)), { open: true, count: v.rank.length }) : ''}
                    ${v.projects.length ? ctx.fold('proj', 'Projecten', table(['Gebouw', 'Voertuig', 'Stand'], v.projects.slice(0, 150).map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.what)}</td><td>${esc(p.wait)}</td></tr>`)), { count: v.projects.length }) : ''}
                    ${v.unlocks.length ? ctx.fold('unl', 'Nieuwe soorten inzetten', table(['Nog nodig', 'Inzetten', 'Credits samen'], v.unlocks.map((u) => `<tr><td>${esc(u.name)}</td><td class="mono">${u.count}</td><td class="mono">${nl(u.value)}</td></tr>`)), { count: v.unlocks.length }) : ''}
                    ${v.skipped.length ? ctx.fold('skip', 'Overgeslagen', `<p class="mks-note">${v.skipped.map(esc).join('<br>')}</p>`, { count: v.skipped.length }) : ''}
                    ${v.log.length ? ctx.fold('log', 'Logboek', `<div class="mks-tblwrap"><table class="mks-tbl"><tbody>${v.log.map((l) => `<tr><td class="mks-tone ${tone[l.tone] || ''}"></td>
                        <td class="mono mks-dim" style="white-space:nowrap">${new Date(l.at).toLocaleString('nl-NL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(l.text)}</td><td class="mono">${l.cost ? nl(l.cost) : ''}</td></tr>`).join('')}</tbody></table></div>`, { open: true, count: v.log.length }) : ''}`;
            });

            status();
            if (ctx.cfg.autoStart && !GM_getValue(OFF_KEY, false)) start();
            return { stop() { stop(); stopped = true; window.removeEventListener('pagehide', releaseLock); } };
        },
    });
})();
