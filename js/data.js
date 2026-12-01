/* Dati iniziali del viaggio. Vengono caricati solo al primo avvio
   (o con "Ripristina dati di esempio"). Poi tutto vive in localStorage. */

export const TRIP_YEAR = 2027;
export const TRIP_START = '2027-05-09';
export const TRIP_END = '2027-05-23';

export const SEED = {
  version: 1,
  settings: { travelMode: 'walking' },
  flights: {
    outbound: {
      airline: '', number: '', from: 'MXP', depDate: '2027-05-09', depTime: '',
      to: 'HND', arrDate: '', arrTime: '', notes: ''
    },
    inbound: {
      airline: '', number: '', from: 'HND', depDate: '2027-05-22', depTime: '',
      to: 'MXP', arrDate: '', arrTime: '', notes: ''
    }
  },
  hotels: [
    { id: 'h-tokyo', city: 'Tokyo', name: '', nameJa: '', address: '', addressJa: '', exit: '',
      link: '', mapsLink: '', checkInDate: '2027-05-09', checkInTime: '15:00',
      checkOutDate: '', checkOutTime: '11:00', lat: null, lng: null, notes: '' },
    { id: 'h-kyoto', city: 'Kyoto', name: '', nameJa: '', address: '', addressJa: '', exit: '',
      link: '', mapsLink: '', checkInDate: '', checkInTime: '15:00',
      checkOutDate: '', checkOutTime: '11:00', lat: null, lng: null, notes: '' },
    { id: 'h-osaka', city: 'Osaka', name: '', nameJa: '', address: '', addressJa: '', exit: '',
      link: '', mapsLink: '', checkInDate: '', checkInTime: '15:00',
      checkOutDate: '2027-05-22', checkOutTime: '11:00', lat: null, lng: null, notes: '' }
  ],
  days: {
    '2027-05-09': { title: 'Partenza da Malpensa', stops: [
      { id: 's0901', time: '', cat: 'move', name: 'Volo MXP → Tokyo', nameJa: '東京行きのフライト',
        addressJa: '', exit: '', lat: 45.6301, lng: 8.7231, mode: 'transit',
        route: 'Completa orari e codice volo in Logistica.', food: '', notes: '', done: false }
    ]},
    '2027-05-10': { title: 'Asakusa & Ueno', stops: [
      { id: 's1001', time: '09:00', cat: 'visit',
        name: 'Senso-ji Temple', nameJa: '浅草寺',
        addressJa: '東京都台東区浅草2-3-1', exit: 'Asakusa Station (Ginza Line) – Exit 1',
        lat: 35.71477, lng: 139.79661, mode: '',
        route: 'Dall\'Exit 1 gira a destra e cammina 1 minuto fino alla porta Kaminarimon (雷門). Attraversala e percorri tutta la Nakamise-dori (仲見世通り, ~250 m di bancarelle) fino alla porta Hozomon (宝蔵門); oltre c\'è il Main Hall. Arriva prima delle 9:30 per evitare la folla.',
        food: '', notes: 'Il tempio è aperto sempre; Main Hall 6:00–17:00. Omikuji (oracolo) a 100¥.', done: false },
      { id: 's1002', time: '11:45', cat: 'food',
        name: 'Asakusa Imahan (main store)', nameJa: '浅草今半 本店',
        addressJa: '東京都台東区西浅草3-1-12', exit: 'Tsukuba Express Asakusa – Exit A1',
        lat: 35.71335, lng: 139.79238, mode: '',
        route: 'Dal Senso-ji esci a ovest sulla Denboin-dori (伝法院通り), prosegui dritto fino all\'incrocio con la Kokusai-dori (国際通り), gira a destra: Imahan è sull\'angolo dopo ~150 m. Totale ~8 minuti.',
        food: 'Wagyu Kuroge (manzo nero giapponese) dal 1895. Ordina il set Sukiyaki o Shabu-shabu con taglio premium (特選 tokusen): fette di controfiletto marmorizzato, solo carne + uovo crudo. Salta riso e verdure extra. Alternativa unagi: unajū (鰻重) "jō" con anguilla intera in un locale di Asakusa.',
        notes: 'Pranzo più conveniente della cena. Prenota online o arriva all\'apertura (11:30).', done: false },
      { id: 's1003', time: '13:30', cat: 'walk',
        name: 'Kaminarimon → Kappabashi → Ueno', nameJa: 'かっぱ橋道具街',
        addressJa: '東京都台東区松が谷3-18', exit: '',
        lat: 35.71338, lng: 139.78826, mode: '',
        route: 'Da Imahan prendi la Kokusai-dori verso sud per 2 isolati, poi a destra sulla Asakusa-dori (浅草通り) fino all\'incrocio di Kappabashi (chef gigante sul palazzo Niimi). Gira a destra e percorri la Kappabashi Dougu-gai verso nord per ~800 m (coltelli, ceramiche, food sample). Torna sulla Asakusa-dori e prosegui dritta verso ovest per ~1,2 km fino a Ueno: dopo il ponte della JR sei alla Central Exit.',
        food: '', notes: 'Negozi di coltelli: Kamata, Tsubaya. Molti chiudono la domenica.', done: false },
      { id: 's1004', time: '15:00', cat: 'visit',
        name: 'Ueno Park & Ameyoko Market', nameJa: '上野恩賜公園・アメ横',
        addressJa: '東京都台東区上野公園', exit: 'Ueno Station (JR) – Central Exit',
        lat: 35.71155, lng: 139.77435, mode: '',
        route: 'Dalla Central Exit attraversa la strada e sali le scale verso la statua di Saigo Takamori: sei nel parco. Giro: stagno Shinobazu → santuario Toshogu → torna alla statua. Riscendi e infila la Ameyoko (アメ横) sotto i binari JR verso sud fino a Okachimachi.',
        food: 'In Ameyoko spuntino proteico: spiedini di granchio o ricci di mare ai banchi del pesce.',
        notes: 'Ameyoko è più viva tra le 16 e le 18.', done: false },
      { id: 's1005', time: '19:00', cat: 'food',
        name: 'Yakiniku Jumbo Hanare (Hongo)', nameJa: '焼肉ジャンボ はなれ',
        addressJa: '東京都文京区本郷3丁目', exit: 'Hongo-sanchome Station (Marunouchi Line) – Exit 2',
        lat: 35.70748, lng: 139.76042, mode: 'transit',
        route: 'Da Okachimachi/Ueno-Hirokoji 1 fermata di Ginza Line + cambio, oppure taxi 7 minuti. A piedi da Ueno-Hirokoji: Kasuga-dori verso ovest ~1,3 km.',
        food: 'Yakiniku Wagyu A5 Kuroge. Ordina: 上カルビ Jō-Karubi, サーロイン Sirloin, ミスジ Misuji (spalla, tenerissima), 特選タン Tongue spesso, Zabuton. Niente riso/kimchi: solo tagli nobili, cottura veloce.',
        notes: 'Locale molto richiesto: PRENOTA con anticipo (o scegli un yakiniku A5 a Ueno). Verifica indirizzo esatto.', done: false }
    ]},
    '2027-05-11': { title: 'Harajuku, Omotesando & Shibuya', stops: [
      { id: 's1101', time: '08:30', cat: 'visit',
        name: 'Meiji Jingu Shrine', nameJa: '明治神宮',
        addressJa: '東京都渋谷区代々木神園町1-1', exit: 'Harajuku Station (JR) – Omotesando Exit',
        lat: 35.67635, lng: 139.69932, mode: '',
        route: 'Dalla Omotesando Exit gira a destra, attraversa il ponte Jingu-bashi (神宮橋) e passa sotto il primo torii. Segui il viale di ghiaia nel bosco (~10 min), poi il grande torii in legno di cipresso fino al Honden.',
        food: '', notes: 'Apre all\'alba. Inchino prima di ogni torii, purificazione al chozuya.', done: false },
      { id: 's1102', time: '10:30', cat: 'walk',
        name: 'Takeshita Street → Cat Street', nameJa: '竹下通り・キャットストリート',
        addressJa: '東京都渋谷区神宮前', exit: 'Harajuku Station (JR) – Takeshita Exit',
        lat: 35.67135, lng: 139.70450, mode: '',
        route: 'Torna verso Harajuku Station, dalla Takeshita Exit attraversa la strada ed entra in Takeshita-dori (竹下通り, 350 m). In fondo gira a destra sulla Meiji-dori, attraversa la Omotesando all\'incrocio Jingumae e prosegui 50 m: a sinistra imbocca Cat Street (キャットストリート), vicolo pedonale che scende verso sud fino a Miyashita Park/Shibuya.',
        food: '', notes: 'Deviazione: Omotesando Hills e Gyre sull\'avenue Omotesando.', done: false },
      { id: 's1103', time: '12:30', cat: 'food',
        name: 'Umegaoka Sushi no Midori – Shibuya', nameJa: '梅丘寿司の美登利 渋谷店',
        addressJa: '東京都渋谷区道玄坂1-12-3 渋谷マークシティ イースト4F', exit: 'Shibuya Station – Mark City / Inokashira Line Exit',
        lat: 35.65815, lng: 139.69856, mode: '',
        route: 'Cat Street termina su Meiji-dori vicino a Miyashita Park: prosegui a sud verso Shibuya Station, entra nel complesso Mark City (lato Keio Inokashira) e sali al 4F East.',
        food: 'Sashimi e nigiri di qualità: 大トロ Otoro, 中トロ Chutoro, 本マグロ赤身 Maguro, ハマチ Hamachi, 天然サーモン salmone selvaggio, 雲丹 uni, 穴子 anago intero. Ordina à la carte i pezzi di pesce, evita roll e tempura.',
        notes: 'Prendi il biglietto numerato alla macchinetta appena arrivi (code lunghe).', done: false },
      { id: 's1104', time: '14:30', cat: 'walk',
        name: 'Shibuya Crossing & Hachiko', nameJa: '渋谷スクランブル交差点・ハチ公像',
        addressJa: '東京都渋谷区道玄坂2-1', exit: 'Shibuya Station – Hachiko Exit',
        lat: 35.65905, lng: 139.70061, mode: '',
        route: 'Scendi da Mark City verso la Hachiko Exit: la statua di Hachiko è nella piazza appena fuori. Attraversa lo Scramble Crossing in diagonale verso lo Starbucks/Q-Front. Vista dall\'alto: Shibuya Sky (Scramble Square, prenota il tramonto) o il ponte di Mark City.',
        food: '', notes: '', done: false },
      { id: 's1105', time: '19:30', cat: 'food',
        name: 'Ukai-tei Omotesando (Teppanyaki)', nameJa: 'うかい亭 表参道',
        addressJa: '東京都渋谷区神宮前5-10-1 表参道ジャイル5F', exit: 'Meiji-jingumae Station – Exit 4',
        lat: 35.66745, lng: 139.70825, mode: 'transit',
        route: 'Da Shibuya: Fukutoshin Line 1 fermata a Meiji-jingumae, Exit 4, poi 3 minuti su Omotesando verso Aoyama: edificio GYRE, 5° piano. A piedi da Shibuya ~20 min via Cat Street.',
        food: 'Teppanyaki d\'autore: Wagyu Kuroge (filetto o controfiletto) cotto al piatto davanti a te, astice e capesante, abalone (awabi). Scegli il corso con carne premium; salta il riso all\'aglio se vuoi solo proteine.',
        notes: 'Prenotazione obbligatoria, dress code smart. Verifica disponibilità.', done: false }
    ]},
    '2027-05-12': { title: 'Tokyo', stops: [] },
    '2027-05-13': { title: 'Tokyo', stops: [] },
    '2027-05-14': { title: 'Tokyo', stops: [] },
    '2027-05-15': { title: 'Tokyo → Kyoto', stops: [] },
    '2027-05-16': { title: 'Kyoto', stops: [] },
    '2027-05-17': { title: 'Kyoto', stops: [] },
    '2027-05-18': { title: 'Kyoto', stops: [] },
    '2027-05-19': { title: 'Kyoto → Osaka', stops: [] },
    '2027-05-20': { title: 'Osaka', stops: [] },
    '2027-05-21': { title: 'Osaka', stops: [] },
    '2027-05-22': { title: 'Rientro', stops: [] },
    '2027-05-23': { title: 'Arrivo a Malpensa (opz.)', stops: [] }
  }
};
