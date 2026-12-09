/* Guida integrata: schede brevi su luoghi e piatti, disponibili offline.
   Ogni scheda viene abbinata a una tappa cercando le "keys" nel nome giapponese,
   poi nel nome e infine nelle note cibo. Aggiungi pure nuove voci qui. */

export const GUIDE = [
  /* ======================= TOKYO ======================= */
  {
    id: 'sensoji', type: 'luogo', title: 'Senso-ji', ja: '浅草寺',
    keys: ['浅草寺', '雷門', 'senso-ji', 'sensoji', 'senso ji', 'kaminarimon'],
    brief: 'Il tempio più antico di Tokyo, dedicato a Kannon, la dea buddhista della misericordia. Secondo la leggenda nacque nel 628, quando due pescatori trovarono una piccola statua d\'oro della dea nel fiume Sumida.',
    facts: [['Fondazione', '628 d.C. (leggenda)'], ['Dedicato a', 'Kannon'], ['Ricostruito', 'dopo i bombardamenti del 1945'], ['Lanterna Kaminarimon', 'circa 700 kg']],
    know: [
      'Si entra dalla Kaminarimon, la "Porta del Tuono", con la grande lanterna rossa e le statue degli dèi del vento (Fujin) e del tuono (Raijin).',
      'La Nakamise-dori, 250 m di bancarelle tra le due porte, è una delle vie commerciali più antiche del Giappone.',
      'La statua originale di Kannon non viene mai mostrata: è custodita nascosta nel padiglione principale.'
    ],
    curiosity: 'Davanti al padiglione c\'è un grande braciere d\'incenso: i giapponesi si spingono il fumo addosso perché si dice che porti salute dove lo si "applica".',
    tip: 'Prova l\'omikuji (oracolo, 100 ¥): se esce una cattiva sorte, lega il foglietto agli appositi sostegni e lasciala al tempio.'
  },
  {
    id: 'meiji', type: 'luogo', title: 'Meiji Jingu', ja: '明治神宮',
    keys: ['明治神宮', 'meiji jingu', 'meiji shrine', 'meiji-jingu'],
    brief: 'Santuario shintoista dedicato all\'Imperatore Meiji e all\'Imperatrice Shoken, i sovrani che a fine Ottocento aprirono il Giappone al mondo e lo modernizzarono. È immerso in una foresta piantata dall\'uomo nel cuore di Tokyo.',
    facts: [['Completato', '1920'], ['Ricostruito', '1958, dopo la guerra'], ['Foresta', 'circa 70 ettari, ~100.000 alberi'], ['Grande torii', 'legno di cipresso millenario']],
    know: [
      'Gli alberi della foresta furono donati da persone di tutto il Giappone e piantati da volontari.',
      'Lungo il viale trovi un muro di botti di sakè offerte al santuario e, di fronte, botti di vino di Borgogna: Meiji amava la cultura occidentale.',
      'Nel weekend capita spesso di vedere matrimoni shintoisti tradizionali in processione.'
    ],
    curiosity: 'Il silenzio è sorprendente: a dieci minuti dal caos di Harajuku si sentono solo la ghiaia e gli uccelli.',
    tip: 'Galateo: inchino prima del torii, cammina ai lati (il centro è per gli dèi), lavati mani e bocca al chozuya. Preghiera: 2 inchini, 2 battiti di mani, 1 inchino.'
  },
  {
    id: 'shibuya', type: 'luogo', title: 'Shibuya Crossing e Hachiko', ja: '渋谷スクランブル交差点・ハチ公',
    keys: ['ハチ公', '渋谷スクランブル', 'SHIBUYA SKY', '渋谷スカイ', 'hachiko', 'hachikō', 'shibuya crossing', 'shibuya sky', 'scramble'],
    brief: 'L\'incrocio pedonale più famoso del mondo: a ogni verde migliaia di persone attraversano in tutte le direzioni contemporaneamente. Accanto c\'è la statua di Hachiko, il cane simbolo di fedeltà.',
    facts: [['Statua di Hachiko', '1934, rifatta nel 1948'], ['Attesa del cane', 'circa 10 anni'], ['Morte di Hachiko', '1935']],
    know: [
      'Hachiko, un cane Akita, aspettava ogni sera il suo padrone, il professor Ueno, alla stazione di Shibuya.',
      'Il professore morì nel 1925 al lavoro, ma Hachiko continuò ad andare alla stazione ogni giorno fino alla sua morte.',
      'La statua originale fu fusa durante la guerra per recuperare il metallo; quella attuale è del 1948.'
    ],
    curiosity: 'La statua è il punto d\'incontro più usato di Tokyo: "ci vediamo all\'Hachiko" lo dicono tutti.',
    tip: 'Per vederlo dall\'alto: Shibuya Sky (prenota al tramonto) o il corridoio vetrato tra la stazione e Mark City.'
  },
  {
    id: 'ueno', type: 'luogo', title: 'Parco di Ueno', ja: '上野恩賜公園',
    keys: ['上野恩賜公園', '上野公園', '上野', 'ueno park', 'ueno'],
    brief: 'Uno dei primi parchi pubblici del Giappone, aperto nel 1873 dove sorgeva un grande tempio della famiglia Tokugawa. Oggi è il polo culturale di Tokyo, con musei, uno zoo, santuari e uno stagno di loti.',
    facts: [['Parco pubblico dal', '1873'], ['Museo Nazionale', 'il più antico del Giappone'], ['Zoo', 'il più antico del Giappone (1882)'], ['Ciliegi', 'circa 800']],
    know: [
      'Nel 1868 qui si combatté la battaglia di Ueno, tra gli ultimi fedeli allo shogun e le truppe dell\'Imperatore.',
      'La statua di Saigo Takamori col suo cane ricorda il samurai che ispirò il film "L\'ultimo samurai".',
      'Il santuario Toshogu, dedicato allo shogun Tokugawa Ieyasu, ha decorazioni dorate del 1651.'
    ],
    curiosity: 'Lo stagno Shinobazu d\'estate è coperto da fiori di loto alti più di una persona.',
    tip: 'Appena fuori dal parco, sotto i binari, inizia Ameyoko: ottima per uno spuntino di pesce o granchio.'
  },
  {
    id: 'ameyoko', type: 'luogo', title: 'Ameyoko', ja: 'アメ横',
    keys: ['アメ横', 'アメヤ横丁', 'ameyoko', 'ameya yokocho'],
    brief: 'Mercato vivace lungo i binari tra Ueno e Okachimachi. Nacque come mercato nero nel dopoguerra.',
    facts: [['Origine', 'dopoguerra, anni \'40'], ['Lunghezza', 'circa 500 m'], ['Negozi', 'oltre 400']],
    know: [
      'Il nome viene da "ame" (caramelle) e "yokocho" (vicolo): qui si vendevano dolci, rari dopo la guerra.',
      'Un\'altra spiegazione popolare lo lega ai prodotti americani venduti dai soldati: "America-yokocho".',
      'Oggi si trova di tutto: pesce, frutta secca, spezie, vestiti, scarpe.'
    ],
    curiosity: 'A fine anno è presa d\'assalto da chi compra pesce e granchi per il Capodanno.',
    tip: 'Banchi di pesce e ostriche crude sono il punto forte; molti accettano solo contanti.'
  },
  {
    id: 'kappabashi', type: 'luogo', title: 'Kappabashi Dougu-gai', ja: 'かっぱ橋道具街',
    keys: ['かっぱ橋', '合羽橋', 'kappabashi'],
    brief: 'La "Kitchen Town" di Tokyo: un chilometro di negozi per ristoratori dove trovi coltelli, ceramiche, lanterne e i famosi piatti finti in cera esposti fuori dai ristoranti.',
    facts: [['Negozi', 'circa 170'], ['Lunghezza', 'circa 800 m'], ['Nata', 'inizio 1900']],
    know: [
      'Il nome si lega a un "kappa", lo spiritello d\'acqua che secondo la leggenda aiutò a scavare un canale nella zona.',
      'Un\'altra versione dice che sul ponte si stendevano ad asciugare gli impermeabili ("kappa") dei samurai poveri.',
      'I negozi di coltelli incidono spesso il tuo nome sulla lama, gratis o con piccolo sovrapprezzo.'
    ],
    curiosity: 'I piatti finti ("sampuru") sono un\'arte: ci sono laboratori dove puoi crearne uno tu.',
    tip: 'Molti negozi chiudono la domenica e alle 17. Il passaporto serve per l\'acquisto tax-free.'
  },
  {
    id: 'harajuku', type: 'luogo', title: 'Harajuku, Takeshita e Cat Street', ja: '原宿・竹下通り',
    keys: ['竹下通り', '原宿', 'キャットストリート', 'takeshita', 'harajuku', 'cat street'],
    brief: 'Il quartiere della moda giovane e della cultura "kawaii". Takeshita-dori è caotica e colorata; Cat Street, a pochi passi, è tranquilla e piena di boutique e negozi vintage.',
    facts: [['Takeshita-dori', 'circa 350 m'], ['Cat Street', 'costruita sopra un fiume interrato']],
    know: [
      'Dagli anni \'80 i ragazzi si ritrovavano qui la domenica con abiti stravaganti: da lì nacque lo stile Harajuku.',
      'Cat Street segue il corso del fiume Onden, coperto e trasformato in strada pedonale.',
      'Omotesando, il viale alberato vicino, è chiamato la "Champs-Élysées di Tokyo" per i negozi di lusso e l\'architettura moderna.'
    ],
    curiosity: 'Omotesando significa "viale d\'ingresso": era il viale che portava al santuario Meiji.',
    tip: 'Takeshita è affollatissima nel weekend: meglio la mattina di un giorno feriale.'
  },
  {
    id: 'skytree', type: 'luogo', title: 'Tokyo Skytree', ja: '東京スカイツリー',
    keys: ['スカイツリー', 'skytree', 'sky tree'],
    brief: 'La torre più alta del mondo, alta 634 metri, inaugurata nel 2012. Serve per le trasmissioni TV e ha due osservatori panoramici.',
    facts: [['Altezza', '634 m'], ['Apertura', '2012'], ['Osservatori', '350 m e 450 m']],
    know: [
      'L\'altezza non è casuale: 6-3-4 si legge "mu-sa-shi", l\'antico nome della regione di Tokyo.',
      'La struttura si ispira alla colonna centrale delle pagode, che le aiuta a resistere ai terremoti.',
      'Nelle giornate limpide si vede il Monte Fuji.'
    ],
    curiosity: 'Di sera si illumina con colori diversi a seconda dei giorni.',
    tip: 'Prenota online per saltare la coda; la mattina presto c\'è più visibilità.'
  },
  {
    id: 'tokyotower', type: 'luogo', title: 'Tokyo Tower', ja: '東京タワー',
    keys: ['東京タワー', 'tokyo tower'],
    brief: 'Torre rossa e bianca ispirata alla Torre Eiffel, simbolo della rinascita di Tokyo dopo la guerra.',
    facts: [['Altezza', '333 m'], ['Apertura', '1958']],
    know: [
      'All\'apertura era più alta della Torre Eiffel.',
      'Per l\'acciaio fu usato anche quello di carri armati americani della guerra di Corea.',
      'I colori bianco e arancione sono imposti dalle norme di sicurezza aerea.'
    ],
    curiosity: 'Ogni cinque anni viene ridipinta a mano, interamente.',
    tip: 'Bella da fotografare di sera dal parco Shiba o dal tempio Zojo-ji ai suoi piedi.'
  },
  {
    id: 'imperial', type: 'luogo', title: 'Palazzo Imperiale', ja: '皇居',
    keys: ['皇居', 'imperial palace', 'kokyo', 'nijubashi', '二重橋'],
    brief: 'Residenza dell\'Imperatore, costruita sul sito dell\'antico Castello di Edo, il castello degli shogun Tokugawa.',
    facts: [['Residenza imperiale dal', '1868'], ['Castello di Edo', 'dal 1457']],
    know: [
      'Nel 1868 l\'Imperatore si trasferì da Kyoto e Edo fu ribattezzata Tokyo, "capitale dell\'est".',
      'Il palazzo vero non si visita liberamente, ma i Giardini Est sono aperti e gratuiti.',
      'Il ponte Nijubashi, davanti all\'ingresso principale, è la foto classica.'
    ],
    curiosity: 'Si dice che negli anni \'80 il terreno del palazzo valesse più di tutta la California.',
    tip: 'Giardini Est chiusi il lunedì e il venerdì.'
  },
  {
    id: 'tsukiji', type: 'luogo', title: 'Mercato esterno di Tsukiji', ja: '築地場外市場',
    keys: ['築地', '豊洲', 'tsukiji', 'toyosu'],
    brief: 'Il grande mercato all\'ingrosso del pesce si è trasferito a Toyosu nel 2018, ma qui è rimasto il mercato esterno: centinaia di banchi di pesce, sushi e cibo di strada.',
    facts: [['Banchi', 'circa 460'], ['Asta del tonno', 'ora a Toyosu']],
    know: [
      'Il vecchio mercato era il più grande mercato del pesce al mondo.',
      'Oggi è perfetto per assaggiare tonno, ricci di mare, capesante e tamagoyaki.',
      'Si mangia davanti al banco: è vietato camminare mangiando.'
    ],
    curiosity: 'Molti chef di Tokyo vengono ancora qui per coltelli e attrezzi.',
    tip: 'Arriva presto (7-9): molti banchi chiudono a inizio pomeriggio e la domenica.'
  },
  {
    id: 'shinjukugyoen', type: 'luogo', title: 'Shinjuku Gyoen', ja: '新宿御苑',
    keys: ['新宿御苑', 'shinjuku gyoen'],
    brief: 'Grande giardino nato come proprietà imperiale e aperto al pubblico nel 1949. Unisce giardino giapponese, inglese e francese.',
    facts: [['Aperto al pubblico', '1949'], ['Superficie', 'circa 58 ettari']],
    know: [
      'Era la residenza di un signore feudale nel periodo Edo.',
      'Ha una delle fioriture di ciliegi più belle di Tokyo, anche tardive.',
      'Ingresso a pagamento ma molto tranquillo.'
    ],
    curiosity: 'Gli alcolici sono vietati: per questo è più calmo degli altri parchi.',
    tip: 'Chiuso il lunedì.'
  },

  /* ======================= KYOTO ======================= */
  {
    id: 'fushimi', type: 'luogo', title: 'Fushimi Inari Taisha', ja: '伏見稲荷大社',
    keys: ['伏見稲荷', 'fushimi inari', 'fushimi'],
    brief: 'Il santuario principale di Inari, dio del riso e della prosperità, famoso per i sentieri coperti da migliaia di torii rossi che salgono sul monte Inari.',
    facts: [['Fondazione', '711 d.C.'], ['Torii', 'circa 10.000'], ['Monte Inari', '233 m'], ['Giro completo', '2–3 ore']],
    know: [
      'Ogni torii è stato donato da un\'azienda o da una persona: il nome e la data sono scritti sul retro.',
      'In tutto il Giappone esistono decine di migliaia di santuari Inari: questo è la "casa madre".',
      'Le statue di volpi sono i messaggeri di Inari; spesso tengono in bocca la chiave del granaio del riso.'
    ],
    curiosity: 'Un torii grande donato oggi può costare più di un milione di yen.',
    tip: 'Vai all\'alba o dopo le 17: è aperto sempre e senza folla è magico. Dopo il primo tratto la gente diminuisce molto.'
  },
  {
    id: 'kinkakuji', type: 'luogo', title: 'Kinkaku-ji (Padiglione d\'Oro)', ja: '金閣寺',
    keys: ['金閣寺', '鹿苑寺', 'kinkaku', 'golden pavilion'],
    brief: 'Padiglione rivestito di foglia d\'oro che si specchia in uno stagno. Era la villa dello shogun Ashikaga Yoshimitsu e dopo la sua morte divenne un tempio Zen.',
    facts: [['Villa dello shogun', 'fine 1300'], ['Tempio Zen dal', '1408'], ['Ricostruito', '1955'], ['UNESCO', '1994']],
    know: [
      'Nel 1950 un giovane monaco lo incendiò: l\'edificio attuale è una ricostruzione fedele.',
      'Lo scrittore Yukio Mishima ne trasse il romanzo "Il padiglione d\'oro" (1956).',
      'Ogni piano ha uno stile diverso: residenza nobiliare, casa samurai e tempio Zen; solo i due superiori sono dorati.'
    ],
    curiosity: 'Con la neve d\'inverno è una delle immagini più fotografate del Giappone.',
    tip: 'Il percorso è a senso unico e dura 30-40 minuti. Si arriva in bus, non c\'è metro vicina.'
  },
  {
    id: 'kiyomizu', type: 'luogo', title: 'Kiyomizu-dera', ja: '清水寺',
    keys: ['清水寺', '三年坂', '二年坂', '八坂の塔', 'kiyomizu', 'sannenzaka'],
    brief: 'Tempio sulla collina orientale di Kyoto, famoso per la grande terrazza di legno sospesa sul bosco, con vista sulla città.',
    facts: [['Fondazione', '778'], ['Padiglione attuale', '1633'], ['Terrazza', 'circa 13 m di altezza'], ['UNESCO', '1994']],
    know: [
      'La terrazza è costruita senza un solo chiodo, solo con incastri di legno.',
      '"Saltare dalla terrazza di Kiyomizu" è un modo di dire giapponese: prendere una decisione coraggiosa.',
      'Sotto, la cascata Otowa si divide in tre getti: longevità, amore, successo. Se ne beve uno solo, scegliere tutti porta male.'
    ],
    curiosity: 'Il nome significa "acqua pura", proprio dalla sorgente Otowa.',
    tip: 'Le stradine Sannenzaka e Ninenzaka, in discesa verso Gion, sono la passeggiata perfetta dopo la visita.'
  },
  {
    id: 'arashiyama', type: 'luogo', title: 'Arashiyama e il bosco di bambù', ja: '嵐山・竹林の小径',
    keys: ['嵐山', '竹林', '大河内山荘', 'arashiyama', 'bamboo', 'bambù', 'okochi'],
    brief: 'Zona a ovest di Kyoto amata dai nobili fin dall\'antichità, famosa per il sentiero tra altissime canne di bambù, il ponte Togetsukyo e il tempio Tenryu-ji.',
    facts: [['Tenryu-ji', 'fondato nel 1339'], ['Bambù', 'fino a 20 m di altezza']],
    know: [
      'Il rumore del vento tra i bambù è considerato uno dei "paesaggi sonori" del Giappone da preservare.',
      'Il Tenryu-ji è uno dei cinque grandi templi Zen di Kyoto, con un giardino del 1300.',
      'Il nome del ponte, Togetsukyo, significa "ponte che attraversa la luna".'
    ],
    curiosity: 'Sulla collina di fronte c\'è un parco con scimmie libere e vista su Kyoto.',
    tip: 'Il bosco è piccolo e si affolla presto: vai prima delle 8.'
  },
  {
    id: 'tenryuji', type: 'luogo', title: 'Tenryu-ji', ja: '天龍寺',
    keys: ['天龍寺', 'tenryu'],
    brief: 'Grande tempio Zen di Arashiyama fondato nel 1339 dallo shogun Ashikaga Takauji in memoria dell\'Imperatore Go-Daigo.',
    facts: [['Fondazione', '1339'], ['UNESCO', '1994']],
    know: [
      'Il giardino con lo stagno, disegnato dal monaco Muso Soseki, è uno dei più antichi del Giappone ancora com\'era.',
      'Gli edifici sono stati ricostruiti più volte dopo incendi; il giardino invece è originale.',
      'L\'uscita nord porta direttamente al bosco di bambù.'
    ],
    curiosity: 'Il nome significa "Tempio del Drago Celeste": un monaco sognò un drago che usciva dal fiume.',
    tip: 'Il giardino si visita anche senza entrare negli edifici.'
  },
  {
    id: 'gion', type: 'luogo', title: 'Gion', ja: '祇園',
    keys: ['祇園', '花見小路', '八坂神社', 'gion', 'hanamikoji', 'yasaka jinja'],
    brief: 'Il quartiere delle geiko (le geisha di Kyoto) e delle maiko, le apprendiste. Case di legno, sale da tè e stradine lastricate.',
    facts: [['Origine', 'periodo Edo, attorno al santuario Yasaka'], ['Strada principale', 'Hanamikoji']],
    know: [
      'Le geiko sono artiste: musica, danza e conversazione. Le maiko si riconoscono da kimono più colorati e acconciature elaborate.',
      'Le case da tè (ochaya) accettano solo ospiti presentati da clienti abituali.',
      'Il santuario Yasaka, in fondo a Shijo-dori, organizza il Gion Matsuri a luglio, una delle feste più famose del Giappone.'
    ],
    curiosity: 'Diventare geiko richiede circa cinque anni di formazione come maiko.',
    tip: 'Non fermare né fotografare le maiko: in alcune stradine private le foto sono vietate con multa.'
  },
  {
    id: 'ginkakuji', type: 'luogo', title: 'Ginkaku-ji (Padiglione d\'Argento)', ja: '銀閣寺',
    keys: ['銀閣寺', '慈照寺', 'ginkaku', 'silver pavilion'],
    brief: 'Villa dello shogun Ashikaga Yoshimasa, poi tempio Zen. Nonostante il nome non fu mai ricoperta d\'argento.',
    facts: [['Costruzione', 'dal 1482'], ['UNESCO', '1994']],
    know: [
      'Fu il centro della "cultura Higashiyama", che ha dato forma alla cerimonia del tè e all\'ikebana.',
      'Il giardino di sabbia ha un cono chiamato Kogetsudai, che si dice serva a guardare la luna.',
      'È più sobrio del Padiglione d\'Oro: rappresenta l\'estetica della semplicità.'
    ],
    curiosity: 'Si dice che l\'argento mancasse per i costi della guerra di Onin.',
    tip: 'Da qui parte il Sentiero del Filosofo, 2 km lungo un canale fino al Nanzen-ji.'
  },
  {
    id: 'ryoanji', type: 'luogo', title: 'Ryoan-ji', ja: '龍安寺',
    keys: ['龍安寺', 'ryoan'],
    brief: 'Tempio Zen famoso per il giardino di pietre più celebre del Giappone: 15 rocce su ghiaia bianca rastrellata.',
    facts: [['Giardino', 'fine 1400'], ['Pietre', '15'], ['UNESCO', '1994']],
    know: [
      'Da qualsiasi punto della veranda si vedono al massimo 14 pietre: la quindicesima resta sempre nascosta.',
      'Il significato del giardino non è spiegato: si guarda in silenzio e ognuno ci vede qualcosa.',
      'Vicino all\'uscita c\'è una vasca di pietra con l\'iscrizione "Io so solo di essere contento".'
    ],
    curiosity: 'L\'autore del giardino è sconosciuto.',
    tip: 'Siediti sulla veranda per qualche minuto: va vissuto più che fotografato.'
  },
  {
    id: 'nijo', type: 'luogo', title: 'Castello di Nijo', ja: '二条城',
    keys: ['二条城', 'nijo'],
    brief: 'Residenza di Kyoto degli shogun Tokugawa, costruita per mostrare il loro potere vicino all\'Imperatore.',
    facts: [['Costruzione', '1603'], ['Fine dello shogunato', '1867, proprio qui'], ['UNESCO', '1994']],
    know: [
      'I "pavimenti usignolo" cinguettano quando ci cammini sopra: si dice servissero a scoprire gli intrusi.',
      'Nel palazzo Ninomaru, nel 1867, l\'ultimo shogun restituì il potere all\'Imperatore.',
      'Le stanze sono decorate con pitture su pannelli dorati della scuola Kano.'
    ],
    curiosity: 'Più si entra nel palazzo, più le stanze erano riservate agli ospiti importanti.',
    tip: 'Dentro il palazzo si cammina scalzi e non si fanno foto.'
  },
  {
    id: 'nishiki', type: 'luogo', title: 'Mercato di Nishiki', ja: '錦市場',
    keys: ['錦市場', 'nishiki'],
    brief: 'La "cucina di Kyoto": una via coperta di circa 400 metri con più di 100 banchi di pesce, sottaceti, tè e specialità locali.',
    facts: [['Lunghezza', 'circa 400 m'], ['Banchi', 'oltre 100'], ['Storia', 'oltre 400 anni']],
    know: [
      'Nacque come mercato del pesce grazie all\'acqua fredda di falda, utile per conservarlo.',
      'Molti banchi riforniscono ristoranti e templi della città da generazioni.',
      'Vietato mangiare camminando: si consuma davanti al banco.'
    ],
    curiosity: 'Aritsugu, a Nishiki, fa coltelli dal 1560.',
    tip: 'Spiedini di polpo, sashimi e tamagoyaki. Molti banchi chiudono verso le 17.'
  },
  {
    id: 'philosopher', type: 'luogo', title: 'Sentiero del Filosofo', ja: '哲学の道',
    keys: ['哲学の道', 'philosopher', 'filosofo'],
    brief: 'Passeggiata di circa 2 km lungo un canale tra il Ginkaku-ji e il Nanzen-ji, fiancheggiata da ciliegi e piccoli templi.',
    facts: [['Lunghezza', 'circa 2 km']],
    know: [
      'Prende il nome dal filosofo Nishida Kitaro, che lo percorreva meditando ogni giorno.',
      'Lungo la strada ci sono templi poco affollati come Honen-in.',
      'Il canale fa parte di un acquedotto dell\'Ottocento che porta acqua dal lago Biwa.'
    ],
    curiosity: 'Spesso ci sono gatti che dormono sulle panchine lungo il percorso.',
    tip: 'Fallo in discesa da nord (Ginkaku-ji) verso sud (Nanzen-ji).'
  },

  /* ======================= NARA ======================= */
  {
    id: 'todaiji', type: 'luogo', title: 'Todai-ji e il Grande Buddha', ja: '東大寺',
    keys: ['東大寺', '大仏', 'todai', 'daibutsu'],
    brief: 'Tempio con il Grande Buddha di bronzo, una delle statue più grandi del mondo, voluto dall\'Imperatore Shomu quando Nara era la capitale.',
    facts: [['Buddha fuso nel', '752'], ['Altezza statua', 'circa 15 m'], ['Sala attuale', '1709'], ['UNESCO', '1998']],
    know: [
      'La sala del Buddha è tra gli edifici in legno più grandi del mondo, eppure è un terzo più piccola dell\'originale.',
      'Per fondere la statua servirono centinaia di tonnellate di bronzo e gran parte della produzione del Paese.',
      'La statua è stata danneggiata e restaurata più volte: la testa attuale è del 1600.'
    ],
    curiosity: 'In un pilastro c\'è un buco grande come una narice del Buddha: chi ci passa si dice ottenga l\'illuminazione.',
    tip: 'Combina la visita col Parco di Nara e il santuario Kasuga Taisha.'
  },
  {
    id: 'narapark', type: 'luogo', title: 'Parco di Nara e i cervi', ja: '奈良公園',
    keys: ['奈良公園', '鹿', 'nara park', 'nara deer', 'cervi'],
    brief: 'Grande parco con oltre mille cervi liberi, considerati messaggeri degli dèi dal santuario Kasuga.',
    facts: [['Cervi', 'circa 1.200'], ['Status', 'monumento naturale nazionale']],
    know: [
      'Secondo la leggenda un dio arrivò a Nara a dorso di un cervo bianco: da allora i cervi sono sacri.',
      'Si comprano i biscotti per cervi (shika senbei): molti cervi fanno un inchino per riceverli.',
      'Sono animali selvatici: possono mordere o spingere quando hanno fame.'
    ],
    curiosity: 'Ucciderne uno era un tempo punito con la morte.',
    tip: 'Mostra le mani vuote quando hai finito i biscotti: capiscono e si allontanano.'
  },

  /* ======================= OSAKA ======================= */
  {
    id: 'osakacastle', type: 'luogo', title: 'Castello di Osaka', ja: '大阪城',
    keys: ['大阪城', 'osaka castle', 'osaka-jo'],
    brief: 'Castello voluto da Toyotomi Hideyoshi, il condottiero che riunificò il Giappone nel 1500. La torre attuale è una ricostruzione con un museo all\'interno.',
    facts: [['Iniziato', '1583'], ['Distrutto', '1615, assedio dei Tokugawa'], ['Torre attuale', '1931, in cemento']],
    know: [
      'La caduta del castello nel 1615 segnò la fine della famiglia Toyotomi e l\'inizio della pace Tokugawa durata 250 anni.',
      'Le mura sono originali del 1600 e includono pietre enormi, alcune di oltre 100 tonnellate.',
      'Dentro la torre c\'è un museo sulla vita di Hideyoshi e un osservatorio all\'ultimo piano.'
    ],
    curiosity: 'La torre fu ricostruita nel 1931 con donazioni dei cittadini di Osaka.',
    tip: 'Il parco è bello anche senza entrare; la torre ha l\'ascensore.'
  },
  {
    id: 'dotonbori', type: 'luogo', title: 'Dotonbori', ja: '道頓堀',
    keys: ['道頓堀', 'dotonbori', 'glico'],
    brief: 'Il cuore del divertimento di Osaka: un canale illuminato da insegne giganti e pieno di locali e cibo di strada.',
    facts: [['Canale scavato', '1612–1615'], ['Insegna Glico', 'dal 1935']],
    know: [
      'Il canale prende il nome da Yasui Doton, il mercante che iniziò a scavarlo.',
      'Osaka è famosa per il "kuidaore": mangiare fino a rovinarsi.',
      'Qui nacquero i teatri kabuki e bunraku della città.'
    ],
    curiosity: 'L\'omino di Glico che corre a braccia alzate è una delle insegne più fotografate del Giappone.',
    tip: 'Di sera dà il meglio. Per carne pregiata cerca locali di wagyu e kushikatsu di qualità nelle vie laterali.'
  },
  {
    id: 'kuromon', type: 'luogo', title: 'Mercato di Kuromon', ja: '黒門市場',
    keys: ['黒門市場', 'kuromon'],
    brief: 'La "cucina di Osaka": mercato coperto con banchi di pesce, wagyu e frutta, perfetto per assaggi di proteine pregiate.',
    facts: [['Lunghezza', 'circa 600 m'], ['Banchi', 'circa 150'], ['Origine', 'inizio 1800']],
    know: [
      'Il nome viene dalla porta nera ("kuromon") di un tempio vicino che non esiste più.',
      'Molti banchi grigliano al momento spiedini di wagyu, capesante, ricci di mare e tonno.',
      'Riforniva i ristoranti di Osaka ed è ancora usato dagli chef.'
    ],
    curiosity: 'Si trovano granchi giganti e fugu, il pesce palla.',
    tip: 'Vai a fine mattinata; il wagyu A5 a spiedino è caro ma ottimo.'
  },
  {
    id: 'shinsekai', type: 'luogo', title: 'Shinsekai e Tsutenkaku', ja: '新世界・通天閣',
    keys: ['新世界', '通天閣', 'shinsekai', 'tsutenkaku'],
    brief: 'Quartiere retrò costruito nel 1912 ispirandosi a Parigi e New York, con la torre Tsutenkaku. Oggi è famoso per l\'atmosfera anni \'50 e il kushikatsu.',
    facts: [['Quartiere', '1912'], ['Torre attuale', '1956, 103 m']],
    know: [
      'Shinsekai significa "nuovo mondo".',
      'Nella torre c\'è il Billiken, una divinità portafortuna: si strofinano le piante dei piedi.',
      'Il kushikatsu sono spiedini fritti; la salsa è in comune.'
    ],
    curiosity: 'Regola d\'oro del kushikatsu: vietato intingere due volte nella salsa comune.',
    tip: 'Ottimo per una sera informale; zona vivace ma un po\' rude.'
  },

  /* ======================= CIBO ======================= */
  {
    id: 'wagyu', type: 'cibo', title: 'Wagyu e grado A5', ja: '和牛',
    keys: ['和牛', '今半', 'すき焼き', 'はふう', '松阪', 'wagyu', 'sukiyaki', 'kuroge', 'hafuu', 'matsusaka', 'a5'],
    brief: 'Wagyu significa "manzo giapponese". Il più pregiato è il Kuroge (manzo nero), famoso per la marezzatura, cioè le venature di grasso che si sciolgono in cottura.',
    facts: [['Lettera A–C', 'resa di carne dell\'animale'], ['Numero 1–5', 'qualità (5 = massimo)'], ['Kuroge', 'circa 9 wagyu su 10']],
    know: [
      'A5 è il grado più alto: massima marezzatura, colore e consistenza.',
      'Kobe, Matsusaka e Omi sono marchi di manzo di zone specifiche, non razze diverse.',
      'Il sukiyaki si cuoce in brodo dolce-salato e si intinge nell\'uovo crudo sbattuto.'
    ],
    curiosity: 'Il consumo di carne bovina era praticamente vietato in Giappone fino al 1870 circa.',
    tip: 'Tagli da chiedere: Sirloin (controfiletto), Misuji (spalla tenerissima), Zabuton, Hire (filetto). Porzioni piccole: è molto ricco.'
  },
  {
    id: 'yakiniku', type: 'cibo', title: 'Yakiniku', ja: '焼肉',
    keys: ['焼肉', 'yakiniku', 'jumbo'],
    brief: 'Carne grigliata al tavolo, pezzo per pezzo. Nasce nel dopoguerra dalla cucina coreana ed è diventata una passione giapponese.',
    facts: [['Origine', 'anni \'40–\'50'], ['Cottura', 'griglia al tavolo']],
    know: [
      'Si inizia con la lingua (tan) con sale e limone, poi i tagli magri e infine quelli più grassi.',
      'Karubi è la pancia/costata, Harami il diaframma, Misuji la spalla.',
      'Il wagyu marezzato va cotto pochi secondi per lato.'
    ],
    curiosity: 'Ci sono pinze diverse per la carne cruda e per servire quella cotta.',
    tip: 'Per proteine pure: niente riso e kimchi, chiedi assaggi di più tagli "jō" o "tokujō" (premium).'
  },
  {
    id: 'sushi', type: 'cibo', title: 'Sushi e Otoro', ja: '寿司・大トロ',
    keys: ['寿司', '鮨', 'sushi', 'sashimi', 'otoro', 'maguro', 'midori'],
    brief: 'Il sushi moderno, il nigiri, nacque a Edo (Tokyo) nei primi dell\'Ottocento come cibo veloce dei chioschi di strada. Il tonno è il re: l\'otoro è la parte più grassa della pancia.',
    facts: [['Nigiri', 'Edo, anni 1820'], ['Akami', 'tonno magro'], ['Chutoro', 'semi-grasso'], ['Otoro', 'pancia, il più grasso']],
    know: [
      'Il nigiri si mangia in un boccone, anche con le mani; si intinge il pesce, non il riso, nella soia.',
      'Il wasabi di solito è già messo dallo chef: non va sciolto nella soia.',
      'Lo zenzero (gari) serve a pulire il palato tra un pezzo e l\'altro.'
    ],
    curiosity: 'Fino a inizio Novecento l\'otoro era poco apprezzato: si diceva che "nemmeno i gatti lo volessero".',
    tip: 'Ordina à la carte: otoro, chutoro, uni, hotate, hamachi. Per sole proteine chiedi sashimi.'
  },
  {
    id: 'teppanyaki', type: 'cibo', title: 'Teppanyaki', ja: '鉄板焼き',
    keys: ['鉄板焼', 'teppanyaki', 'うかい亭', 'ukai'],
    brief: 'Cucina su piastra di ferro davanti al cliente: lo chef cuoce manzo e frutti di mare come in uno spettacolo.',
    facts: [['Nascita', '1945, a Kobe (ristorante Misono)'], ['Teppan', 'piastra di ferro']],
    know: [
      'Fu reso popolare dai soldati americani dopo la guerra, che amavano vedere cucinare la bistecca.',
      'Nei locali di alto livello si usano wagyu A5, astice, abalone e capesante.',
      'Lo chef taglia la carne a cubetti pronti da mangiare con le bacchette.'
    ],
    curiosity: 'Lo spettacolo con il lancio di uova è nato negli Stati Uniti, non in Giappone.',
    tip: 'Chiedi la cottura "rare" o "medium rare" per il wagyu; il riso all\'aglio si può saltare.'
  },
  {
    id: 'unagi', type: 'cibo', title: 'Unagi (anguilla)', ja: '鰻',
    keys: ['鰻', 'うなぎ', 'unagi', 'unaju', 'unajū'],
    brief: 'Anguilla d\'acqua dolce grigliata e laccata con salsa dolce di soia. È un piatto "energetico" della tradizione.',
    facts: [['Stile Tokyo', 'cotta al vapore poi grigliata'], ['Stile Osaka', 'solo grigliata, più croccante']],
    know: [
      'Si mangia tradizionalmente nel giorno del Bue d\'estate, per avere forza contro il caldo.',
      'Unaju è servita in una scatola laccata su riso; unadon in una ciotola.',
      'Si condisce con sansho, un pepe giapponese agrumato.'
    ],
    curiosity: 'La tradizione dell\'unagi d\'estate nacque come idea pubblicitaria nel 1700.',
    tip: 'Scegli il livello "jō" o "toku-jō" per avere l\'anguilla intera.'
  },

  /* ======================= AGGIUNTE PROGRAMMA v2 ======================= */
  {
    id: 'yanaka', type: 'luogo', title: 'Yanaka', ja: '谷中',
    keys: ['谷中', 'yanaka'],
    brief: 'Quartiere di templi, botteghe e case basse in legno: una delle poche zone di Tokyo sopravvissute al terremoto del 1923 e ai bombardamenti del 1945. È la Tokyo «di una volta».',
    facts: [['Templi', 'circa 70'], ['Cimitero', '1874, 10 ettari'], ['Yanaka Ginza', 'circa 170 m, 60 negozi']],
    know: [
      'Nel periodo Edo i templi furono spostati qui dal centro: per questo ce ne sono così tanti in poche strade.',
      'Nel cimitero riposa l’ultimo shogun, Tokugawa Yoshinobu.',
      'La scalinata Yuyake Dandan («gradini del tramonto») è famosa per la luce della sera e per i gatti.'
    ],
    curiosity: 'Yanaka è considerato il quartiere dei gatti: li trovi dipinti sulle insegne, in statuine di legno sui tetti e spesso vivi sulle scale.',
    tip: 'Fai il giro senza fretta: è il contrario di Shibuya.'
  },
  {
    id: 'akihabara', type: 'luogo', title: 'Akihabara', ja: '秋葉原',
    keys: ['秋葉原', 'akihabara'],
    brief: 'La «città elettrica»: nel dopoguerra un mercato di radio e componenti, oggi il centro di anime, manga, videogiochi ed elettronica.',
    facts: [['Origine', 'mercato nero di componenti, anni ’40'], ['Nome', '«campo d’autunno»']],
    know: [
      'Il nome viene da un santuario contro gli incendi, Akiba, costruito dopo un grande rogo nel 1869.',
      'Negli anni ’80 era il posto dove i giapponesi compravano elettrodomestici; poi sono arrivati computer e anime.',
      'Ci sono negozi di videogiochi retrò con console e cartucce anni ’80–’90.'
    ],
    curiosity: 'Le sale giochi (game center) hanno piani interi di macchine pesca-peluche.',
    tip: 'Nei negozi di elettronica chiedi il tax-free col passaporto.'
  },
  {
    id: 'shinjuku', type: 'luogo', title: 'Shinjuku di sera', ja: '新宿',
    keys: ['都庁', 'ゴールデン街', '歌舞伎町', 'golden gai', 'kabukicho', 'metropolitan government'],
    brief: 'La stazione più trafficata del mondo e il quartiere della notte di Tokyo: grattacieli a ovest, neon e vicoli a est.',
    facts: [['Passeggeri al giorno', 'oltre 3 milioni'], ['Municipio', '243 m, vista gratuita dal 45° piano'], ['Golden Gai', 'circa 200 bar minuscoli']],
    know: [
      'Il Municipio di Tokyo (Tocho) è stato progettato da Kenzo Tange e ricorda una cattedrale gotica.',
      'Omoide Yokocho nacque come mercato nero dopo la guerra; i suoi vicoli di yakitori sono rimasti quasi uguali.',
      'Nei bar della Golden Gai ci stanno 5–10 persone: alcuni chiedono un piccolo coperto.'
    ],
    curiosity: 'Sopra il cinema Toho di Kabukicho c’è una testa di Godzilla a grandezza «naturale» che ogni tanto ruggisce.',
    tip: 'Kabukicho è sicura, ma ignora chi ti invita nei locali dalla strada.'
  },
  {
    id: 'yakitori', type: 'cibo', title: 'Yakitori', ja: '焼き鳥',
    keys: ['焼き鳥', '焼鳥', 'yakitori', '思い出横丁', 'ホッピー', 'omoide', 'hoppy'],
    brief: 'Spiedini di pollo cotti sulla brace di carbone binchotan, che cuoce a lungo e senza fumo. Si usa ogni parte del pollo, ognuna con il suo nome.',
    facts: [['Carbone', 'binchotan, quasi senza fumo'], ['Condimento', 'sale (shio) o salsa (tare)']],
    know: [
      'Momo è la coscia, negima coscia e porro, tsukune la polpetta, seseri il collo, sasami il filetto.',
      'I migliori cuochi scelgono se servire ogni spiedino con sale o con salsa.',
      'Negli izakaya si ordina pochi spiedini alla volta e si continua.'
    ],
    curiosity: 'Il tare di alcuni locali storici è «sempre lo stesso» da decenni: viene allungato ogni giorno senza mai buttarlo.',
    tip: 'Per proteine magre chiedi sasami con wasabi; per gusto tsukune con tuorlo.'
  },
  {
    id: 'teamlab', type: 'luogo', title: 'teamLab Planets', ja: 'チームラボプラネッツ',
    keys: ['チームラボ', 'teamlab'],
    brief: 'Museo di arte digitale «immersiva» del collettivo teamLab: si cammina scalzi dentro installazioni di luce, specchi e acqua.',
    facts: [['Apertura', '2018'], ['Fine prevista', 'fine 2027'], ['Visita', 'circa 1,5–2 ore']],
    know: [
      'In alcune sale si cammina nell’acqua fino al ginocchio: le immagini reagiscono ai tuoi movimenti.',
      'teamLab è un gruppo di artisti, ingegneri e programmatori fondato nel 2001.',
      'C’è anche un giardino con migliaia di orchidee sospese che si alzano e si abbassano.'
    ],
    curiosity: 'Le opere non si ripetono mai uguali: sono generate in tempo reale dal computer.',
    tip: 'Indossa pantaloni che si arrotolano sopra il ginocchio. Gli armadietti sono gratuiti.'
  },
  {
    id: 'hamarikyu', type: 'luogo', title: 'Giardino Hamarikyu', ja: '浜離宮恩賜庭園',
    keys: ['浜離宮', 'hamarikyu', '水上バス'],
    brief: 'Giardino degli shogun Tokugawa affacciato sulla baia, con uno stagno di acqua di mare che sale e scende con la marea.',
    facts: [['Origine', '1654'], ['Aperto al pubblico', '1946'], ['Casa da tè', 'Nakajima, sull’isola']],
    know: [
      'Era la villa al mare degli shogun, dove si cacciavano le anatre.',
      'Lo stagno Shioiri è l’unico a Tokyo collegato al mare.',
      'Dal pontile dentro il giardino parte il battello sul fiume Sumida verso Asakusa.'
    ],
    curiosity: 'Gli shogun bevevano il tè guardando le barche nella baia; oggi davanti hai i grattacieli di Shiodome.',
    tip: 'Matcha con dolcetto alla casa da tè Nakajima: siediti sul tatami vicino alle finestre.'
  },
  {
    id: 'ginza', type: 'luogo', title: 'Ginza e Kabukiza', ja: '銀座・歌舞伎座',
    keys: ['歌舞伎座', 'kabukiza', 'kabuki'],
    brief: 'Il quartiere elegante di Tokyo: grandi magazzini, gallerie e il teatro Kabukiza, la casa del kabuki.',
    facts: [['Nome', '«posto dell’argento»'], ['Kabukiza', 'dal 1889, edificio attuale 2013']],
    know: [
      'Il nome viene dalla zecca dell’argento che qui aveva sede nel 1600.',
      'Il kabuki è teatro del 1600 con soli attori uomini, trucco bianco e costumi spettacolari.',
      'Con il biglietto per un singolo atto (hitomaku-mi) si vede uno spettacolo da circa un’ora.'
    ],
    curiosity: 'Durante le recite il pubblico grida il «nome d’arte» degli attori nei momenti chiave.',
    tip: 'La terrazza di Ginza Six, al 13° piano, è gratuita.'
  },
  {
    id: 'tokyostation', type: 'luogo', title: 'Stazione di Tokyo', ja: '東京駅',
    keys: ['東京駅', 'tokyo station'],
    brief: 'La stazione in mattoni rossi del 1914, restaurata come in origine nel 2012, con le cupole ricostruite.',
    facts: [['Inaugurazione', '1914'], ['Restauro', '2012'], ['Binari', 'oltre 30']],
    know: [
      'Le cupole erano andate distrutte nel 1945 e sono state rifatte uguali agli originali.',
      'Da qui partono quasi tutti gli Shinkansen verso nord e verso Kyoto e Osaka.',
      'Sotto c’è un’intera città sotterranea di negozi e ristoranti.'
    ],
    curiosity: 'All’interno della stazione c’è un hotel storico, il Tokyo Station Hotel.',
    tip: 'Dalla terrazza del KITTE la vedi per intero.'
  },
  {
    id: 'hakonetrains', type: 'luogo', title: 'I treni di Hakone', ja: '箱根登山電車',
    keys: ['箱根登山', 'ロマンスカー', 'romancecar'],
    brief: 'Per salire a Hakone si usa il Romancecar da Tokyo e poi una ferrovia di montagna che si arrampica con le inversioni di marcia.',
    facts: [['Ferrovia di montagna', 'dal 1919'], ['Pendenza massima', '8%'], ['Inversioni', '3 switchback']],
    know: [
      'Il treno sale da 100 a 550 m di quota cambiando direzione tre volte.',
      'A giugno i binari sono costeggiati da ortensie in fiore.',
      'L’Hakone Freepass copre treni, funicolare, funivia, battello e bus della zona.'
    ],
    curiosity: 'Le inversioni servono perché la montagna è troppo ripida per un tracciato normale.',
    tip: 'Siediti vicino al finestrino e goditi la salita.'
  },
  {
    id: 'hakone-openair', type: 'luogo', title: 'Hakone Open-Air Museum', ja: '箱根 彫刻の森美術館',
    keys: ['彫刻の森', 'open-air museum'],
    brief: 'Il primo museo all’aperto del Giappone: oltre cento sculture moderne tra prati e montagne, più un padiglione dedicato a Picasso.',
    facts: [['Apertura', '1969'], ['Sculture all’aperto', 'circa 120'], ['Opere di Picasso', 'circa 300']],
    know: [
      'Ci sono opere di Henry Moore, Rodin, Miró e di molti artisti giapponesi.',
      'La Torre «Symphonic Sculpture» è una torre di vetro colorato con una scala a chiocciola interna.',
      'Dentro il museo c’è un pediluvio termale gratuito.'
    ],
    curiosity: 'Il padiglione Picasso contiene soprattutto ceramiche, meno note dei suoi quadri.',
    tip: 'Compra il biglietto online: costa un po’ meno.'
  },
  {
    id: 'ryokan', type: 'luogo', title: 'Ryokan e onsen: come si vive', ja: '旅館・温泉',
    keys: ['山田家', '旅館', '温泉', '朝風呂', 'ryokan', 'onsen'],
    brief: 'Il ryokan è la locanda tradizionale giapponese: tatami, yukata, bagni termali e cena di molte portate. Hakone è una delle zone termali più famose vicino a Tokyo.',
    facts: [['Onsen in Giappone', 'oltre 3.000 località'], ['Hakone', 'acque termali note dal 700']],
    know: [
      'Togli le scarpe all’ingresso; sul tatami si cammina solo con calze o a piedi nudi.',
      'Lo yukata si chiude con il lato sinistro sopra il destro (il contrario si usa per i defunti).',
      'Al bagno: ci si lava seduti prima di entrare, si entra nudi, l’asciugamano non va nell’acqua.'
    ],
    curiosity: 'Mentre sei a cena il personale prepara i futon nella stanza.',
    tip: 'Fai un bagno la sera e uno al mattino presto: sono i momenti più belli.'
  },
  {
    id: 'kaiseki', type: 'cibo', title: 'Cena kaiseki', ja: '会席料理',
    keys: ['会席', '懐石', 'kaiseki'],
    brief: 'L’alta cucina giapponese in tante piccole portate che seguono la stagione: ogni piatto è pensato anche per la vista.',
    facts: [['Portate', 'di solito 8–12'], ['Origine', 'pasti della cerimonia del tè']],
    know: [
      'Ordine tipico: antipasto, zuppa, sashimi, piatto cotto al vapore, grigliato, piatto caldo, riso e sottaceti, dolce.',
      'I piatti di ceramica sono scelti in base alla stagione.',
      'In maggio compaiono germogli, pesci di fiume e foglie fresche come decorazione.'
    ],
    curiosity: '懐石 (con «pietra calda») indicava una pietra tenuta in grembo dai monaci per scaldarsi lo stomaco durante il digiuno.',
    tip: 'Comunica allergie o intolleranze al check-in, non a tavola.'
  },
  {
    id: 'owakudani', type: 'luogo', title: 'Owakudani', ja: '大涌谷',
    keys: ['大涌谷', 'owakudani', '箱根ロープウェイ'],
    brief: 'Valle vulcanica nata da un’eruzione circa 3.000 anni fa: dal terreno escono vapori sulfurei. La si sorvola in funivia.',
    facts: [['Origine', 'eruzione di circa 3.000 anni fa'], ['Quota', 'circa 1.000 m']],
    know: [
      'Il nome significa «grande valle che ribolle»; prima si chiamava «valle dell’inferno».',
      'La funivia può chiudere quando i gas aumentano o c’è molto vento.',
      'Nelle giornate limpide il Monte Fuji appare proprio dietro la valle.'
    ],
    curiosity: 'Le uova nere (kuro-tamago) si anneriscono per il ferro e lo zolfo dell’acqua: si dice che ognuna allunghi la vita di 7 anni.',
    tip: 'Se soffri l’odore di zolfo resta poco in cima e prosegui per il lago.'
  },
  {
    id: 'ashi', type: 'luogo', title: 'Lago Ashi e Santuario di Hakone', ja: '芦ノ湖・箱根神社',
    keys: ['箱根神社', '平和の鳥居', '海賊船', 'lake ashi', 'hakone shrine'],
    brief: 'Lago nel cratere di un antico vulcano, attraversato da battelli a forma di galeone. Sulla riva il torii rosso del Santuario di Hakone esce dall’acqua.',
    facts: [['Origine', 'circa 3.000 anni fa'], ['Santuario', 'fondato nel 757'], ['Torii nel lago', '«della Pace», 1952']],
    know: [
      'Il santuario è circondato da cedri centenari ed era venerato dai samurai.',
      'Lungo la riva passava l’antica strada Tokaido tra Edo e Kyoto, con un posto di blocco a Hakone.',
      'Il viale di cedri (sugi-namiki) ha alberi di quasi 400 anni.'
    ],
    curiosity: 'Le navi pirata sono ispirate a galeoni europei del Settecento.',
    tip: 'La foto al torii ha spesso la fila: la vista più bella è dal battello mentre arrivi.'
  },
  {
    id: 'teaceremony', type: 'luogo', title: 'Cerimonia del tè', ja: '茶道',
    keys: ['茶道', 'tea ceremony', 'cerimonia del tè'],
    brief: 'Rituale in cui si prepara e si offre il matcha con gesti precisi. È un modo di vivere un momento con calma e attenzione.',
    facts: [['Codificata da', 'Sen no Rikyu, 1500'], ['Tè', 'matcha, polvere di tè verde']],
    know: [
      'Prima si mangia il dolcetto (wagashi), poi si beve il tè, per bilanciarne l’amaro.',
      'Si ruota la tazza prima di bere, per non bere dalla parte «bella» che guarda l’ospite.',
      'Lo scopo è condividere un momento unico: «ichi-go ichi-e», un incontro, una volta.'
    ],
    curiosity: 'Le porte delle case da tè antiche erano bassissime: anche i samurai dovevano inchinarsi e lasciare la spada fuori.',
    tip: 'Indossa calze pulite: ci si siede sul tatami.'
  },
  {
    id: 'yuka', type: 'cibo', title: 'Cenare sul fiume (yuka)', ja: '納涼床',
    keys: ['納涼床', '川床', 'yuka'],
    brief: 'Da maggio a settembre i ristoranti di Pontocho costruiscono terrazze di legno sopra il fiume Kamo: si cena all’aperto con la brezza della sera.',
    facts: [['Stagione', '1 maggio – 30 settembre'], ['Tradizione', 'dal periodo Edo']],
    know: [
      'Pontocho è un vicolo stretto di case da tè e ristoranti tra il fiume e Kiyamachi.',
      'A maggio il «yuka» è spesso aperto anche a pranzo, d’estate solo la sera.',
      'Le terrazze sono basse e guardano verso le colline di Higashiyama.'
    ],
    curiosity: 'Fuori Kyoto, a Kibune, le terrazze sono costruite direttamente sopra un torrente: si chiamano «kawadoko».',
    tip: 'Prenota specificando «yuka seat».'
  },
  {
    id: 'kasuga', type: 'luogo', title: 'Kasuga Taisha', ja: '春日大社',
    keys: ['春日大社', 'kasuga'],
    brief: 'Santuario shintoista di Nara fondato nel 768, famoso per le migliaia di lanterne di pietra e di bronzo donate nei secoli.',
    facts: [['Fondazione', '768'], ['Lanterne', 'circa 3.000'], ['UNESCO', '1998']],
    know: [
      'Le lanterne vengono accese tutte insieme solo due volte l’anno, a febbraio e ad agosto.',
      'Il santuario è legato ai cervi di Nara: si dice che il suo dio sia arrivato su un cervo bianco.',
      'Gli edifici vengono ricostruiti uguali periodicamente, seguendo la tradizione shinto.'
    ],
    curiosity: 'Molte lanterne hanno inciso il nome di chi le ha donate, anche di secoli fa.',
    tip: 'Il viale con le lanterne coperte di muschio è gratuito; l’area interna è a pagamento.'
  },
  {
    id: 'himeji', type: 'luogo', title: 'Castello di Himeji', ja: '姫路城',
    keys: ['姫路城', 'himeji'],
    brief: 'Il più bello dei castelli giapponesi rimasti originali: detto «Airone Bianco» per l’intonaco candido. Non è mai stato distrutto da guerre o incendi.',
    facts: [['Mastio attuale', '1609'], ['UNESCO', '1993, primo in Giappone'], ['Restauro', '2009–2015'], ['Biglietto', '≈ ¥2.500 per i non residenti']],
    know: [
      'È sopravvissuto ai bombardamenti del 1945: una bomba incendiaria cadde sul tetto ma non esplose.',
      'Il percorso è un labirinto pensato per confondere gli assalitori.',
      'Dentro il mastio ci sono sei piani di legno con scale ripidissime.'
    ],
    curiosity: 'In un pozzo del castello, secondo la leggenda, di notte si sente lo spirito di Okiku contare i piatti.',
    tip: 'Arriva all’apertura e indossa scarpe facili da togliere.'
  },
  {
    id: 'kobe', type: 'cibo', title: 'Manzo di Kobe', ja: '神戸牛',
    keys: ['神戸牛', 'kobe beef', 'manzo di kobe'],
    brief: 'Il marchio di manzo più famoso al mondo: solo bovini Tajima nati e allevati nella prefettura di Hyogo, con regole severissime di qualità.',
    facts: [['Razza', 'Tajima (Kuroge Wagyu)'], ['Marezzatura minima', 'BMS 6 su 12'], ['Certificato', 'dal 1983']],
    know: [
      'Ogni pezzo ha un numero che permette di risalire all’animale.',
      'I ristoranti autorizzati espongono una statua di bronzo a forma di toro e un certificato.',
      'Molto del «Kobe» venduto all’estero è in realtà un altro wagyu.'
    ],
    curiosity: 'Il nome nacque perché i marinai stranieri a fine Ottocento assaggiarono questo manzo nel porto di Kobe.',
    tip: 'A pranzo i set costano molto meno. Cottura consigliata: media-al sangue.'
  },
  {
    id: 'umedasky', type: 'luogo', title: 'Umeda Sky Building', ja: '梅田スカイビル',
    keys: ['梅田スカイ', 'umeda sky'],
    brief: 'Due torri unite in cima da un anello: il «giardino sospeso» all’aperto a 173 metri offre Osaka a 360 gradi.',
    facts: [['Apertura', '1993'], ['Altezza', '173 m'], ['Progetto', 'Hiroshi Hara']],
    know: [
      'La parte superiore fu costruita a terra e sollevata intera fino alla cima.',
      'Le scale mobili nel vuoto tra le due torri sono già un’esperienza.',
      'Al piano terra c’è una via che ricostruisce un quartiere degli anni ’20.'
    ],
    curiosity: 'Il Times lo ha inserito tra i 20 edifici più belli del mondo.',
    tip: 'Sali 20 minuti prima del tramonto e resta finché si accendono le luci.'
  },
  {
    id: 'kani', type: 'cibo', title: 'Granchio giapponese', ja: 'かに',
    keys: ['かに道楽', 'かに', 'kani', 'granchio'],
    brief: 'Il granchio (kani) è un piatto di festa in Giappone. Kani Doraku a Dotonbori, con il grande granchio meccanico sull’insegna, ne è il simbolo a Osaka.',
    facts: [['Kani Doraku', 'dal 1962'], ['Specie', 'zuwai-gani, taraba-gani']],
    know: [
      'Si mangia in tanti modi: crudo, alla griglia, in shabu-shabu, in tempura.',
      'Per pulirlo ci sono forbicine e bastoncini speciali.',
      'Il periodo migliore è l’inverno, ma si trova tutto l’anno.'
    ],
    curiosity: 'Il granchio dell’insegna muove zampe e occhi: è uno dei simboli di Dotonbori.',
    tip: 'Mangiare granchio rende silenziosi: un detto giapponese dice che a tavola nessuno parla.'
  }
];

/* Cerca la scheda per una tappa: conta prima il nome (giapponese, poi italiano);
   per i ristoranti si preferiscono le schede "cibo" e, se il nome non basta,
   si guarda anche il testo "Focus cibo". Tra le parole chiave vince la prima che compare. */
export function findGuide(stop) {
  const food = stop.cat === 'food';
  const order = food ? ['cibo', 'luogo'] : ['luogo', 'cibo'];
  const scan = (raw, types) => {
    const text = String(raw || '').toLowerCase();
    if (!text) return null;
    for (const type of types) {
      let best = null, bestPos = Infinity;
      for (const g of GUIDE) {
        if (g.type !== type) continue;
        for (const k of g.keys) {
          const p = text.indexOf(k.toLowerCase());
          if (p >= 0 && p < bestPos) { best = g; bestPos = p; }
        }
      }
      if (best) return best;
    }
    return null;
  };
  return scan(stop.nameJa, order) || scan(stop.name, order) || (food ? scan(stop.food, ['cibo']) : null);
}
