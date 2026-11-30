// src/data/standhoudersAmsterdam.ts
// Officiële dataset voor standhouders / exposanten - Whisky Festival Amsterdam (De Hallen Studio 2)
// Direct gebaseerd op de officiële plattegrond en standhouderlijst (1 t/m 22 + Organisatie + Catering)

export interface ExhibitorItem {
  id: string;
  name: string;
  category: 'scotch' | 'dutch' | 'independent' | 'world' | 'catering' | 'organisation';
  brands: string[];
  description: string;
  isNotOnMap?: boolean;
  hall?: string;
  isAvailable?: boolean;
}

export const EXHIBITORS_AMSTERDAM: ExhibitorItem[] = [
  // --- Organisatie & Catering ---
  {
    id: "O",
    name: "Organisatie stand (drams verkoop en informatie)",
    category: "organisation",
    brands: ["Drams Verkoop", "Informatie", "Muntverkoop", "Festival Boekjes", "Programma Vragen"],
    description: "Centrale infodesk direct bij de ingang van de zaal. Hier kunt u terecht voor de aankoop en inwisseling van drams, festivalboekjes en vragen over het programma.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "C",
    name: "Catering",
    category: "catering",
    brands: ["Broodjes", "Warme Snacks", "Hartige Hapjes", "Waterpunten"],
    description: "Ambachtelijke cateringstand op de beursvloer voor een stevige bodem tijdens het proeven. Ook de Foodhallen liggen op directe loopafstand.",
    hall: "De Hallen Studio 2"
  },

  // --- Fysieke Stands 1 t/m 22 (exact volgens officiële plattegrond De Hallen) ---
  {
    id: "1",
    name: "Vom Fass",
    category: "independent",
    brands: ["Vom Fass Cask Selections", "Single Cask Whisky", "Exclusieve Vatbottelingen"],
    description: "Rechtstreeks uit het vat gebottelde whisky's en bijzondere vatrijpingen met een eigenzinnig en puur karakter.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "2",
    name: "Japanese Craft Spirits",
    category: "world",
    brands: ["Japanse Single Malts", "Craft Distilleries", "Blended Japanese Whisky"],
    description: "Gespecialiseerd in verfijnde Japanse ambachtelijke whisky's en zeldzame craft releases uit gerenommeerde Japanse distilleerderijen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "3",
    name: "De Monnik Dranken",
    category: "scotch",
    brands: ["GlenAllachie", "Loch Lomond", "Glen Scotia", "Tomatin", "Glencadam"],
    description: "Koninklijk bekroond familiebedrijf en kwaliteitsimporteur met een breed portfolio aan Schotse single malts uit de Highlands, Speyside en Campbeltown.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "4",
    name: "Whisky Fact",
    category: "independent",
    brands: ["Onafhankelijke Bottelingen", "Single Casks", "Proeverij Selecties"],
    description: "Onafhankelijke whiskykenners met een zorgvuldig samengestelde selectie van karaktervolle single casks en verrassende bottelingen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "5",
    name: "Craft Spirits",
    category: "independent",
    brands: ["Craft Spirits Selecties", "Artisan Malts", "Small Batch Releases"],
    description: "Ambachtelijke gedistilleerde dranken, unieke small-batch whisky's en innovatieve expressies met een puur karakter.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "6",
    name: "Mitra",
    category: "world",
    brands: ["Mitra Selecties", "Single Casks", "Exclusieve Import", "Festival Aanbiedingen"],
    description: "Mitra Drankspeciaalzaken presenteert een gevarieerde selectie van bekende en zeldzame whisky's, deskundig advies en festivalaanbiedingen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "7",
    name: "Whisky Import Nederland",
    category: "independent",
    brands: ["Blackadder", "The Ultimate", "Samaroli", "Creative Whisky Co."],
    description: "Gespecialiseerd importeur van exclusieve onafhankelijke bottelingen, ongefilterde single casks en bijzondere distillaatjaren.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "8",
    name: "Dutch Whiskyteers",
    category: "dutch",
    brands: ["Dutch Whiskyteers", "Single Casks", "Independent Selections"],
    description: "Passievolle Nederlandse whisky-enthousiastelingen en bottelaars met eigenzinnige drams, single casks en hart voor het ambacht.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "9",
    name: "Dam Dranken",
    category: "independent",
    brands: ["Dam Dranken Selecties", "Thalassa", "Craft Spirits"],
    description: "Dam Dranken presenteert een veelzijdige selectie van ambachtelijke spirits en karaktervolle whisky's voor de fijnproever.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "10",
    name: "SMWS",
    category: "scotch",
    brands: ["The Scotch Malt Whisky Society", "Single Cask Strength", "Members Exclusives"],
    description: "The Scotch Malt Whisky Society biedt unieke, op vatsterkte gebottelde single cask single malts die uitsluitend per vat verschijnen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "11",
    name: "Stokery Amsterdam",
    category: "dutch",
    brands: ["Stokery Amsterdam", "Amsterdamse Craft Whisky", "Small Batch Spirits"],
    description: "Ambachtelijke stokerij uit Amsterdam met eigen karaktervolle graandistillaten en lokaal gerijpte whisky-expressies.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "12",
    name: "Hogshead Import",
    category: "independent",
    brands: ["Hogshead Selecties", "Independent Single Malts", "Rare Casks"],
    description: "Importeur van onderscheidende onafhankelijke bottelingen en zorgvuldig geselecteerde vaten van kleine en grote distilleerderijen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "13",
    name: "Van Weringhs Whisky World",
    category: "independent",
    brands: ["Oude Whisky's", "Zeldzame Specials", "Vintage Bottelingen", "Collectibles"],
    description: "Zeldzame en oude whisky specials, historische verzamelflessen en bijzondere vondsten voor de doorgewinterde kenner en verzamelaar.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "14",
    name: "International Whisky Society",
    category: "world",
    brands: ["IWS Club", "Festival Bottelingen", "Glazen & Merchandise"],
    description: "De International Whisky Society presenteert exclusieve club- en festivalbottelingen, proefglazen, lidmaatschappen en merchandise.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "15",
    name: "Rampur Indian Single Malt",
    category: "world",
    brands: ["Rampur Double Cask", "Rampur Asava", "Rampur Jugalbandi", "Indian Single Malt"],
    description: "Bekroonde Indiase single malt whisky uit de uitlopers van de Himalaya, rijk aan tropisch fruit, kruiden en complexe vatrijping.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "16",
    name: "Perfect Dram",
    category: "independent",
    brands: ["Perfect Dram Selecties", "Single Cask Bottelingen", "Rare Malts"],
    description: "Gespecialiseerde aanbieder van uitgesproken single cask releases en zorgvuldig geselecteerde drams voor liefhebbers en verzamelaars.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "17",
    name: "Cane & Grain",
    category: "independent",
    brands: ["Cane & Grain Selecties", "Rare Malts", "Distillery Collectibles"],
    description: "Onafhankelijke bottelingen, zeldzame whisky-vondsten en unieke single casks met een verhaal.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "18",
    name: "Brugse Whisky Company",
    category: "world",
    brands: ["Brugse Single Malt", "Vlaamse Whisky Expressies", "Special Cask Finishes"],
    description: "Ambachtelijke whisky rechtstreeks uit het historische Brugge met karaktervolle vatrijpingen en passie voor het vak.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "19",
    name: "Bacardi",
    category: "scotch",
    brands: ["Aberfeldy", "Aultmore", "Craigellachie", "The Deveron", "Royal Brackla"],
    description: "Het befaamde 'Last Great Malts of Scotland' portfolio van Bacardi met onder andere de honingzachte single malts van Aberfeldy en Craigellachie.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "20",
    name: "Right Spirits",
    category: "world",
    brands: ["Right Spirits Portfolio", "Wereldwhisky's", "Premium Spirits"],
    description: "Distributeur van onderscheidende internationale whiskymerken en zorgvuldig geselecteerde premium spirits.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "21",
    name: "Bresser & Timmer",
    category: "scotch",
    brands: ["Signatory Vintage", "Edradour", "Kilchoman", "Gordon & MacPhail"],
    description: "Toonaangevende kwaliteitsimporteur van Schotse independent bottelingen en karaktervolle distilleerderijen.",
    hall: "De Hallen Studio 2"
  },
  {
    id: "22",
    name: "Distilleerderij de Bronckhorst",
    category: "dutch",
    brands: ["Bronckhorst Single Malt", "Achterhoekse Graanwhisky", "Special Cask Finishes"],
    description: "Ambachtelijke Nederlandse single malt whisky, gedistilleerd in de Achterhoek met lokaal graan en zorgvuldige vatrijping.",
    hall: "De Hallen Studio 2"
  }
];
