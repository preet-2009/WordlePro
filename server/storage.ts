import { type GameStats, type InsertGameStats, type DailyWords, type InsertDailyWords, type GameSession, type InsertGameSession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Game Stats
  getGameStats(userId: string): Promise<GameStats | undefined>;
  updateGameStats(userId: string, stats: InsertGameStats): Promise<GameStats>;
  
  // Daily Words
  getDailyWords(date: string): Promise<DailyWords | undefined>;
  setDailyWords(dailyWords: InsertDailyWords): Promise<DailyWords>;
  
  // Game Session
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  getGameSession(id: string): Promise<GameSession | undefined>;
  updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession>;
  
  // Word validation
  isValidWord(word: string): Promise<boolean>;
  getRandomWord(length: number): Promise<string>;
}

export class MemStorage implements IStorage {
  private gameStats: Map<string, GameStats> = new Map();
  private dailyWords: Map<string, DailyWords> = new Map();
  private gameSessions: Map<string, GameSession> = new Map();
  
  // Import word database from client
  private words5: string[] = [
    "AARON", "ABOUT", "ABOVE", "ABUSE", "ACIDS", "ACRES", "ACTOR", "ACUTE", "ADAMS", "ADDED",
    "ADMIN", "ADMIT", "ADOBE", "ADOPT", "ADULT", "AFTER", "AGAIN", "AGENT", "AGING", "AGREE",
    "AHEAD", "AIMED", "ALARM", "ALBUM", "ALERT", "ALIAS", "ALICE", "ALIEN", "ALIGN", "ALIKE",
    "ALIVE", "ALLAH", "ALLAN", "ALLEN", "ALLOW", "ALLOY", "ALONE", "ALONG", "ALPHA", "ALTER",
    "AMBER", "AMEND", "AMINO", "AMONG", "ANGEL", "ANGER", "ANGLE", "ANGRY", "ANIME", "ANNEX",
    "ANNIE", "APART", "APNIC", "APPLE", "APPLY", "APRIL", "AREAS", "ARENA", "ARGUE", "ARISE",
    "ARMED", "ARMOR", "ARRAY", "ARROW", "ASKED", "ASSET", "ATLAS", "AUDIO", "AUDIT", "AVOID",
    "AWAKE", "AWARD", "AWARE", "BADLY", "BADGE", "BANDS", "BASIC", "BASIN", "BASIS", "BATCH",
    "BEACH", "BEANS", "BEARS", "BEAST", "BEGAN", "BEGIN", "BEING", "BELLY", "BELOW", "BENCH",
    "BIKES", "BILLY", "BILLS", "BINGO", "BIRDS", "BIRTH", "BLACK", "BLADE", "BLAME", "BLANK",
    "BLAST", "BLIND", "BLOCK", "BLOOD", "BLOOM", "BLOWN", "BLUES", "BLUNT", "BOARD", "BOAST",
    "BOBBY", "BOMBS", "BONDS", "BONES", "BONUS", "BOOST", "BOOTH", "BOOTS", "BOUND", "BOXER",
    "BOXES", "BRAIN", "BRAKE", "BRAND", "BRASS", "BRAVE", "BREAD", "BREAK", "BREED", "BRICK",
    "BRIDE", "BRIEF", "BRING", "BROAD", "BROKE", "BROWN", "BRUSH", "BUILD", "BUILT", "BUNCH",
    "BURNS", "BURST", "BUSES", "BUYER", "BYTES", "CABLE", "CACHE", "CALIF", "CALLS", "CAMEL",
    "CAMPS", "CANAL", "CANDY", "CARDS", "CARRY", "CASES", "CATCH", "CAUSE", "CAVES", "CEDAR",
    "CHAIN", "CHAIR", "CHAOS", "CHARM", "CHART", "CHASE", "CHEAP", "CHECK", "CHESS", "CHEST",
    "CHIEF", "CHILD", "CHINA", "CHIPS", "CHOSE", "CIVIL", "CLAIM", "CLASS", "CLEAN", "CLEAR",
    "CLICK", "CLIMB", "CLOCK", "CLOSE", "CLOTH", "CLOUD", "CLUBS", "COACH", "COAST", "COATS",
    "CODES", "COINS", "COLOR", "COMES", "COMIC", "CORAL", "COULD", "COUNT", "COURT", "COVER",
    "CRAFT", "CRASH", "CRAZY", "CREAM", "CREEK", "CRIME", "CROPS", "CROSS", "CROWD", "CROWN",
    "CRUDE", "CRUSH", "CURVE", "CYCLE", "DAILY", "DANCE", "DATED", "DEALT", "DEATH", "DEBUT",
    "DELAY", "DELTA", "DEMOS", "DENSE", "DEPTH", "DESKS", "DEVIL", "DIARY", "DIETS", "DIGIT",
    "DIRTY", "DISCS", "DOCKS", "DODGE", "DOING", "DOLLS", "DOORS", "DOUBT", "DOZEN", "DRAFT",
    "DRAIN", "DRAMA", "DRANK", "DRAWS", "DREAM", "DRESS", "DRIED", "DRILL", "DRINK", "DRIVE",
    "DROPS", "DROVE", "DRUGS", "DRUMS", "DRUNK", "DRYER", "DUCKS", "DUCTS", "DYING", "EAGER",
    "EAGLE", "EARLY", "EARTH", "EDGES", "EIGHT", "ELDER", "ELECT", "ELITE", "EMPTY", "ENEMY",
    "ENJOY", "ENTER", "ENTRY", "EQUAL", "ERROR", "EVENT", "EVERY", "EXACT", "EXAMS", "EXIST",
    "EXTRA", "FACED", "FACTS", "FAITH", "FALSE", "FANCY", "FARMS", "FATAL", "FAULT", "FEARS",
    "FEEDS", "FEELS", "FIBER", "FIELD", "FIFTH", "FIFTY", "FIGHT", "FILES", "FILMS", "FINAL",
    "FINDS", "FIRES", "FIRMS", "FIRST", "FIXED", "FLAGS", "FLAME", "FLASH", "FLEET", "FLESH",
    "FLIES", "FLOAT", "FLOOD", "FLOOR", "FLOUR", "FLOWS", "FLUID", "FOCUS", "FOLKS", "FONTS",
    "FOODS", "FORCE", "FORMS", "FORTH", "FORTY", "FORUM", "FOUND", "FRAME", "FRANK", "FRAUD",
    "FRESH", "FRIED", "FRONT", "FROST", "FRUIT", "FULLY", "FUNDS", "FUNNY", "GAMES", "GATES",
    "GENUS", "GHOST", "GIANT", "GIFTS", "GIRLS", "GIVEN", "GLASS", "GLOBE", "GLORY", "GLOVE",
    "GOALS", "GOATS", "GOING", "GOODS", "GRACE", "GRADE", "GRAIN", "GRAND", "GRANT", "GRAPH",
    "GRASS", "GRAVE", "GREAT", "GREEN", "GROSS", "GROUP", "GROWN", "GROWS", "GUARD", "GUESS",
    "GUEST", "GUIDE", "GUILD", "GUILT", "GUITAR", "HAPPY", "HARDY", "HARRY", "HARSH", "HATED",
    "HEARD", "HEART", "HEAVY", "HELLO", "HELPS", "HENCE", "HENRY", "HERBS", "HILLS", "HINTS",
    "HIRED", "HOBBY", "HOLDS", "HOLES", "HOMES", "HONEY", "HOOKS", "HOPED", "HORSE", "HOTEL",
    "HOURS", "HOUSE", "HOVER", "HUMAN", "HUMOR", "HURRY", "ICONS", "IDEAL", "IDEAS", "IMAGE",
    "INCH", "INDEX", "INDIA", "INNER", "INPUT", "INTER", "INTRO", "ISSUE", "ITEMS", "JAPAN",
    "JIMMY", "JOINS", "JOINT", "JOKES", "JONES", "JUDGE", "JUICE", "JULIA", "JUMPS", "KEEPS",
    "KILLS", "KINDS", "KINGS", "KNIFE", "KNITS", "KNOCK", "KNOWN", "KNOWS", "LABEL", "LABOR",
    "LACKS", "LANDS", "LARGE", "LASER", "LATER", "LAUGH", "LAYER", "LEADS", "LEARN", "LEASE",
    "LEAST", "LEAVE", "LEGAL", "LEMON", "LEVEL", "LEWIS", "LIGHT", "LIKES", "LIMIT", "LINED",
    "LINES", "LINKS", "LINUX", "LISTS", "LIVED", "LIVER", "LIVES", "LOANS", "LOCAL", "LOCKS",
    "LODGE", "LOGIC", "LOOSE", "LORDS", "LOSES", "LOVED", "LOVER", "LOVES", "LOWER", "LUCKY",
    "LUNCH", "LYING", "MAGIC", "MAILS", "MAJOR", "MAKES", "MAKER", "MALES", "MARCH", "MARIA",
    "MARKS", "MATCH", "MATES", "MAYBE", "MAYOR", "MEALS", "MEANS", "MEANT", "MEATS", "MEDIA",
    "MEETS", "MENUS", "MERCY", "METAL", "METER", "MIAMI", "MICRO", "MIGHT", "MILES", "MINDS",
    "MINES", "MINOR", "MINUS", "MIXED", "MIXER", "MODAL", "MODEL", "MODEM", "MODES", "MONEY",
    "MONKS", "MONTH", "MORAL", "MOTOR", "MOUNT", "MOUSE", "MOUTH", "MOVED", "MOVES", "MOVIE",
    "MUSIC", "MYSQL", "NAMED", "NAMES", "NASTY", "NEEDS", "NERVE", "NEVER", "NEWLY", "NIGHT",
    "NINTH", "NODES", "NOISE", "NORTH", "NOTED", "NOTES", "NOVEL", "NURSE", "OCCUR", "OCEAN",
    "OFFER", "OFTEN", "OLDER", "OLIVE", "OPENS", "OPERA", "ORDER", "ORGAN", "OTHER", "OUGHT",
    "OWNED", "OWNER", "PAGES", "PAINT", "PAIRS", "PANEL", "PANIC", "PAPER", "PARIS", "PARKS",
    "PARTS", "PARTY", "PASTE", "PATCH", "PATHS", "PAUSE", "PEACE", "PEAKS", "PEERS", "PENNY",
    "PETER", "PHASE", "PHONE", "PHOTO", "PIANO", "PICKS", "PIECE", "PILOT", "PIPES", "PITCH",
    "PIZZA", "PLACE", "PLAIN", "PLANE", "PLANT", "PLATE", "PLAYS", "PLAZA", "PLOTS", "POEMS",
    "POETS", "POINT", "POKER", "POLAR", "POLLS", "POOLS", "PORTS", "POSTS", "POUND", "POWER",
    "PRESS", "PRICE", "PRIDE", "PRIME", "PRINT", "PRIOR", "PRIZE", "PROOF", "PROPS", "PROUD",
    "PROVE", "PROXY", "PSALM", "PUBLIC", "PULLS", "PUMPS", "PUPIL", "PUSSY", "QUEEN", "QUERY",
    "QUEST", "QUICK", "QUIET", "QUITE", "QUOTE", "RADIO", "RAILS", "RAINY", "RAISE", "RANGE",
    "RANKS", "RAPID", "RATES", "RATIO", "REACH", "READS", "READY", "REALM", "REBEL", "REFER",
    "RELAX", "RELAY", "REPLY", "RESET", "RIGHT", "RIGID", "RINGS", "RISKS", "RIVAL", "RIVER",
    "ROADS", "ROBOT", "ROCKS", "ROLES", "ROMAN", "ROOMS", "ROOTS", "ROSES", "ROUGH", "ROUND",
    "ROUTE", "ROYAL", "RUGBY", "RULES", "RURAL", "SADLY", "SAFER", "SALES", "SALON", "SAUCE",
    "SAVED", "SAVES", "SCALE", "SCARE", "SCENE", "SCOPE", "SCORE", "SCOTS", "SCREW", "SEEDS",
    "SEEMS", "SELLS", "SENSE", "SERVE", "SETUP", "SEVEN", "SHADE", "SHAKE", "SHALL", "SHAME",
    "SHAPE", "SHARE", "SHARK", "SHARP", "SHEER", "SHEET", "SHELF", "SHELL", "SHIFT", "SHINE",
    "SHIPS", "SHIRT", "SHOCK", "SHOES", "SHOOT", "SHOPS", "SHORT", "SHOTS", "SHOWN", "SHOWS",
    "SIDES", "SIGHT", "SIGNS", "SILLY", "SIMON", "SINCE", "SINGS", "SITES", "SIXTH", "SIZED",
    "SIZES", "SKILL", "SLEEP", "SLIDE", "SLOW", "SMALL", "SMART", "SMILE", "SMITH", "SMOKE",
    "SNAKE", "SNOW", "SOAPS", "SOCIAL", "SOCKS", "SOLAR", "SOLID", "SOLVE", "SONGS", "SORRY",
    "SORTS", "SOULS", "SOUND", "SOUTH", "SPACE", "SPARE", "SPEAK", "SPEED", "SPELL", "SPEND",
    "SPENT", "SPINE", "SPLIT", "SPOKE", "SPORT", "SPOTS", "SQUAD", "STAFF", "STAGE", "STAKE",
    "STAMP", "STAND", "STARS", "START", "STATE", "STAYS", "STEAL", "STEAM", "STEEL", "STEEP",
    "STEPS", "STICK", "STILL", "STOCK", "STONE", "STOOD", "STOP", "STORE", "STORM", "STORY",
    "STRAP", "STRIP", "STUCK", "STUDY", "STUFF", "STYLE", "SUITS", "SUGAR", "SUITE", "SUNNY",
    "SUPER", "SWEET", "SWING", "SYRIA", "TABLE", "TAKES", "TAKEN", "TALKS", "TANKS", "TAPES",
    "TASKS", "TASTE", "TAXES", "TEACH", "TEAMS", "TEARS", "TEETH", "TELLS", "TERMS", "TESTS",
    "TEXAS", "TEXTS", "THANK", "THEFT", "THEIR", "THEME", "THERE", "THESE", "THICK", "THING",
    "THINK", "THIRD", "THOSE", "THREE", "THREW", "THROW", "THUMB", "TIGER", "TIGHT", "TILES",
    "TIMES", "TIRED", "TITLE", "TODAY", "TOKEN", "TOOLS", "TOPIC", "TOTAL", "TOUCH", "TOUGH",
    "TOURS", "TOWER", "TOWNS", "TRACK", "TRADE", "TRAIL", "TRAIN", "TRANS", "TRASH", "TREAT",
    "TREES", "TREND", "TRIAL", "TRIBE", "TRICK", "TRIED", "TRIES", "TRIPS", "TRUCK", "TRULY",
    "TRUST", "TRUTH", "TUBES", "TURNS", "TWICE", "TWIST", "TYPES", "UNCLE", "UNDER", "UNDUE",
    "UNION", "UNITS", "UNITY", "UNTIL", "UPPER", "UPSET", "URBAN", "URGED", "USAGE", "USERS",
    "USING", "USUAL", "VALID", "VALUE", "VIDEO", "VIEWS", "VINYL", "VIRAL", "VIRUS", "VISIT",
    "VITAL", "VOICE", "VOTES", "WAGES", "WALES", "WALKS", "WALLS", "WANTS", "WASTE", "WATCH",
    "WATER", "WAVES", "WEAK", "WEEKS", "WEIRD", "WELLS", "WELSH", "WHEAT", "WHEEL", "WHERE",
    "WHICH", "WHILE", "WHITE", "WHOLE", "WHOSE", "WIDTH", "WINDS", "WINES", "WINGS", "WIRED",
    "WIRES", "WIVES", "WOMAN", "WOMEN", "WOODS", "WORDS", "WORKS", "WORLD", "WORRY", "WORSE",
    "WORST", "WORTH", "WOULD", "WRITE", "WRONG", "WROTE", "YARDS", "YEARS", "YIELD", "YOUNG",
    "YOURS", "YOUTH", "ZONES"
  ];
  
  private words6: string[] = [
    "ABROAD", "ACCEPT", "ACCESS", "ACCORD", "ACROSS", "ACTION", "ACTIVE", "ACTUAL", "ADVICE",
    "ADVISE", "AERIAL", "AFFECT", "AFFORD", "AFRAID", "AFRICA", "AGENCY", "AGENDA", "AGREED",
    "ALLIES", "ALMOST", "ALWAYS", "AMOUNT", "ANIMAL", "ANNUAL", "ANSWER", "ANYONE", "ANYWAY",
    "APPEAR", "ARABIA", "ARCADE", "ARCHER", "ARGUES", "AROUND", "ARREST", "ARRIVE", "ARTIST",
    "ASPECT", "ASSETS", "ASSIST", "ASSUME", "ATHENS", "ATOMIC", "ATTACH", "ATTACK", "ATTEND",
    "AUGUST", "AUTHOR", "AUTUMN", "AVENUE", "AWARDS", "BACKED", "BACKUP", "BARELY", "BARREL",
    "BATTLE", "BECAME", "BECOME", "BEHALF", "BEHAVE", "BELONG", "BERLIN", "BESIDE", "BETTER",
    "BEYOND", "BIGGER", "BINARY", "BISHOP", "BLACKS", "BOARDS", "BODIES", "BORDER", "BOSTON",
    "BOTTLE", "BOTTOM", "BOUGHT", "BRANCH", "BREATH", "BRIDGE", "BRIGHT", "BRINGS", "BRITAIN",
    "BROKEN", "BUDGET", "BURDEN", "BUTTON", "BUYERS", "BUYING", "CABLES", "CALLED", "CAMERA",
    "CAMPUS", "CANCEL", "CANCER", "CANNOT", "CANVAS", "CARBON", "CAREER", "CASTLE", "CASUAL",
    "CAUGHT", "CENTER", "CENTRE", "CHAINS", "CHAIRS", "CHANCE", "CHANGE", "CHARGE", "CHOICE",
    "CHOOSE", "CHOSEN", "CHURCH", "CIRCLE", "CLIENT", "CLOSED", "CLOSER", "COFFEE", "COLUMN",
    "COMBAT", "COMING", "COMMIT", "COMMON", "COPPER", "CORNER", "COTTON", "COUNTY", "COUPLE",
    "COURSE", "COUSIN", "COVERS", "CREATE", "CREDIT", "CRISIS", "CUSTOM", "DAMAGE", "DANGER",
    "DEADLY", "DEALER", "DEBATE", "DECADE", "DECIDE", "DEFEAT", "DEFEND", "DEGREE", "DEMAND",
    "DEPEND", "DEPUTY", "DESERT", "DESIGN", "DESIRE", "DETAIL", "DEVICE", "DIFFER", "DINNER",
    "DIRECT", "DOCTOR", "DOLLAR", "DOMAIN", "DOUBLE", "DRIVEN", "DRIVER", "DURING", "EASILY",
    "EATING", "EDITOR", "EFFECT", "EFFORT", "EITHER", "ELEVEN", "EMERGE", "EMPIRE", "EMPLOY",
    "ENABLE", "ENDING", "ENERGY", "ENGINE", "ENOUGH", "ENSURE", "ENTIRE", "ENTITY", "EQUITY",
    "ESCAPE", "ETHNIC", "EUROPE", "EVENTS", "EXCEED", "EXCEPT", "EXCUSE", "EXEMPT", "EXPAND",
    "EXPECT", "EXPERT", "EXPORT", "EXTEND", "EXTENT", "FABRIC", "FACIAL", "FAMILY", "FATHER",
    "FEMALE", "FINGER", "FINISH", "FISCAL", "FLIGHT", "FOLLOW", "FORCED", "FOREST", "FORGET",
    "FORMAT", "FORMER", "FOSTER", "FOURTH", "FRANCE", "FRIEND", "FROZEN", "GARDEN", "GENDER",
    "GENTLE", "GERMAN", "GLOBAL", "GOLDEN", "GORDON", "GROUND", "GROWTH", "GUILTY", "HAMMER",
    "HANDLE", "HAPPEN", "HARDLY", "HEADED", "HEALTH", "HELPED", "HIDDEN", "HOLDER", "HONEST",
    "HUNTER", "IGNORE", "IMMUNE", "IMPACT", "IMPORT", "INCOME", "INDEED", "INFANT", "INJECT",
    "INJURY", "INSIDE", "INTEND", "INTENT", "INVEST", "INVITE", "ISLAND", "ITSELF", "JERSEY",
    "JOSEPH", "JUNIOR", "KILLED", "LABOUR", "LATEST", "LATTER", "LAUNCH", "LAWYER", "LEADER",
    "LEAGUE", "LEARNS", "LEAVES", "LEGACY", "LENGTH", "LESSON", "LETTER", "LIKELY", "LINKED",
    "LIQUID", "LISTEN", "LITTLE", "LIVING", "LOCKED", "LONDON", "LONGER", "LOOKED", "LOVELY",
    "LUXURY", "MAINLY", "MAKING", "MANAGE", "MANNER", "MANUAL", "MARGIN", "MARINE", "MARKED",
    "MARKET", "MASTER", "MATTER", "MATURE", "MEMBER", "MEMORY", "MENTAL", "MERELY", "METHOD",
    "MIDDLE", "MILLER", "MINING", "MINUTE", "MIRROR", "MISSED", "MOBILE", "MODERN", "MODEST",
    "MODULE", "MOMENT", "MOSTLY", "MOTHER", "MOTION", "MOVING", "MURDER", "MUSCLE", "MUSEUM",
    "MUTUAL", "MYSELF", "NATION", "NATIVE", "NATURE", "NEARBY", "NEARLY", "NEEDED", "NEURAL",
    "NOBODY", "NORMAL", "NOTICE", "NOTION", "NUMBER", "OBJECT", "OBTAIN", "OFFICE", "ONLINE",
    "OPTION", "ORANGE", "ORIGIN", "OTTAWA", "OUTFIT", "OUTPUT", "OXFORD", "PACKED", "PALACE",
    "PARENT", "PARTLY", "PASSED", "PATENT", "PATROL", "PATRON", "PAYING", "PEOPLE", "PERIOD",
    "PERMIT", "PERSON", "PHRASE", "PICKED", "PIECES", "PLANET", "PLEASE", "PLENTY", "POCKET",
    "POETRY", "POLICE", "POLICY", "POLISH", "POSTED", "POTATO", "POWDER", "PRAISE", "PRAYER",
    "PRETTY", "PRIEST", "PRINCE", "PRISON", "PROFIT", "PROPER", "PROVEN", "PUBLIC", "PURSUE",
    "PUZZLE", "PYTHON", "QUEBEC", "RACIAL", "RAISED", "RANDOM", "RARELY", "RATHER", "RATING",
    "READER", "REALLY", "REASON", "RECALL", "RECENT", "RECIPE", "RECORD", "REDUCE", "REFORM",
    "REFUSE", "REGARD", "REGION", "RELATE", "RELIEF", "REMAIN", "REMOTE", "REMOVE", "REPAIR",
    "REPEAT", "REPORT", "RESCUE", "RESIST", "RESORT", "RESULT", "RETAIL", "RETURN", "REVEAL",
    "REVIEW", "REWARD", "RIDING", "RISING", "ROBUST", "ROUTER", "RUBBER", "RULING", "SAFETY",
    "SALARY", "SAMPLE", "SAVING", "SAYING", "SCHEME", "SCHOOL", "SCREEN", "SCRIPT", "SEARCH",
    "SEASON", "SECOND", "SECRET", "SECTOR", "SECURE", "SEEING", "SELECT", "SELLER", "SENATE",
    "SENIOR", "SERIAL", "SERIES", "SERVER", "SETTLE", "SEVERE", "SEXUAL", "SHADOW", "SHARED",
    "SHIELD", "SHOULD", "SHOWED", "SHOWER", "SIMPLE", "SINGER", "SINGLE", "SISTER", "SLIGHT",
    "SMOOTH", "SOCCER", "SOCIAL", "SODIUM", "SOFTER", "SOURCE", "SOVIET", "SPEECH", "SPIRIT",
    "SPOKEN", "SPREAD", "SPRING", "SQUARE", "STABLE", "STAGES", "STANDS", "STATUS", "STEADY",
    "STOLEN", "STRAIN", "STRAND", "STREAM", "STREET", "STRESS", "STRICT", "STRIKE", "STRING",
    "STROKE", "STRONG", "STRUCK", "STUDIO", "STUPID", "SUBMIT", "SUBTLE", "SUBURB", "SUDDEN",
    "SUFFER", "SUMMER", "SUMMIT", "SUPPLY", "SURELY", "SURVEY", "SWITCH", "SYMBOL", "SYSTEM",
    "TAKING", "TALENT", "TALKED", "TARGET", "TAUGHT", "TEMPLE", "TENANT", "TENDER", "TENNIS",
    "THANKS", "THEORY", "THIRTY", "THOUGH", "THREAD", "THREAT", "THRUST", "TICKET", "TIMBER",
    "TIMING", "TISSUE", "TITLED", "TOWARD", "TRAVEL", "TREATY", "TRYING", "TUNNEL", "TURNED",
    "TWELVE", "TWENTY", "TYPING", "UNABLE", "UNIQUE", "UNITED", "UNLESS", "UNLIKE", "UPDATE",
    "USEFUL", "VALLEY", "VARIED", "VENDOR", "VERSUS", "VICTIM", "VIEWER", "VIOLET", "VOLUME",
    "WAKING", "WALKED", "WANTED", "WARMTH", "WASHED", "WEALTH", "WEAPON", "WEEKLY", "WEIGHT",
    "WINDOW", "WINNER", "WINTER", "WISDOM", "WITHIN", "WONDER", "WOODEN", "WORKER", "WRIGHT",
    "WRITER", "YELLOW"
  ];
  
  private words7: string[] = [
    "ABILITY", "ABSENCE", "ACADEMY", "ACCOUNT", "ACCUSED", "ACHIEVE", "ACQUIRE", "ADDRESS",
    "ADVANCE", "ADVERSE", "ADVISER", "AGAINST", "AIRLINE", "AIRPORT", "ALCOHOL", "ALREADY",
    "ANALYST", "ANCIENT", "ANOTHER", "ANXIETY", "ANXIOUS", "ANYBODY", "APPLIED", "APPROVE",
    "ARRANGE", "ARRIVAL", "ARTICLE", "ATHLETE", "ATTEMPT", "ATTRACT", "AUCTION", "AUSTRIA",
    "AWESOME", "BALANCE", "BALLOON", "BANKING", "BATTERY", "BEARING", "BEATING", "BECAUSE",
    "BEDROOM", "BELIEVE", "BENEFIT", "BERNARD", "BETWEEN", "BICYCLE", "BIGGEST", "BILLING",
    "BIOLOGY", "BLANKET", "BOOKING", "BOWLING", "BROTHER", "BROUGHT", "BUILDER", "BURNING",
    "CABINET", "CALIBER", "CALLING", "CAPABLE", "CAPITAL", "CAPTION", "CAPTURE", "CARDIAC",
    "CAREFUL", "CARRIER", "CARTOON", "CASTING", "CATALOG", "CEILING", "CENTRAL", "CENTURY",
    "CERTAIN", "CHAMBER", "CHANNEL", "CHAPTER", "CHARITY", "CHARLIE", "CHICKEN", "CIRCUIT",
    "CITIZEN", "CLASSIC", "CLOTHES", "COATING", "COLLECT", "COLLEGE", "COMBINE", "COMFORT",
    "COMMAND", "COMMENT", "COMPANY", "COMPARE", "COMPETE", "COMPLEX", "CONCEPT", "CONCERN",
    "CONCERT", "CONDUCT", "CONFIRM", "CONNECT", "CONSENT", "CONSIST", "CONSOLE", "CONTENT",
    "CONTEST", "CONTEXT", "CONTROL", "CONVERT", "COOKING", "CORRECT", "COUNCIL", "COUNTER",
    "COUNTRY", "COURAGE", "CREATED", "CRICKET", "CRYSTAL", "CULTURE", "CURRENT", "CUSTODY",
    "CUSTOMS", "CUTTING", "DANCING", "DECLARE", "DEFAULT", "DEFENCE", "DELIVER", "DENSITY",
    "DESKTOP", "DESTINY", "DESTROY", "DEVELOP", "DEVOTED", "DIAMOND", "DIGITAL", "DISABLE",
    "DISCUSS", "DISEASE", "DISPLAY", "DISTANT", "DRAWING", "DRIVING", "DYNAMIC", "EARLIER",
    "EASTERN", "ECOLOGY", "ECONOMY", "EDITION", "ELEMENT", "EMBASSY", "EMOTION", "EMPEROR",
    "EVENING", "EXACTLY", "EXAMINE", "EXAMPLE", "EXCITED", "EXCLUDE", "EXHIBIT", "EXISTED",
    "EXPENSE", "EXPLAIN", "EXPLORE", "EXPRESS", "EXTREME", "FACTORY", "FACULTY", "FAILURE",
    "FANTASY", "FASHION", "FEATURE", "FEDERAL", "FEELING", "FICTION", "FIFTEEN", "FINANCE",
    "FINDING", "FISHING", "FITNESS", "FOREIGN", "FOREVER", "FORMULA", "FORTUNE", "FORWARD",
    "FOUNDER", "FREEDOM", "FREIGHT", "FURTHER", "GALLERY", "GARBAGE", "GENERAL", "GENETIC",
    "GENUINE", "GETTING", "GILBERT", "GOURMET", "GRAPHIC", "GRAVITY", "GROCERY", "GROWING",
    "HABITAT", "HANGING", "HARMONY", "HEADING", "HEALTHY", "HEARING", "HEATING", "HELPFUL",
    "HIGHWAY", "HISTORY", "HOLDING", "HOLIDAY", "HORIZON", "HOUSING", "HUNDRED", "HUNTING",
    "HUSBAND", "ILLNESS", "IMAGINE", "IMPROVE", "INCLUDE", "INCOMES", "INITIAL", "INQUIRY",
    "INSPECT", "INSTALL", "INSTANT", "INSTEAD", "INTENSE", "INTERIM", "IRELAND", "ISLANDS",
    "ITALIAN", "JACKET", "JEALOUS", "JEFFREY", "JESSICA", "JOHNSON", "JOURNAL", "JOURNEY",
    "JUSTICE", "JUSTIFY", "KENNEDY", "KEEPING", "KITCHEN", "KNOCKED", "KNOWING", "LACKING",
    "LANDING", "LARGELY", "LARGEST", "LASTING", "LAUNDRY", "LAWSUIT", "LAWYERS", "LEADING",
    "LEARNED", "LEATHER", "LEAVING", "LECTURE", "LEISURE", "LIBERAL", "LIBRARY", "LICENSE",
    "LIMITED", "LISTING", "LITERAL", "LOCATED", "LOGICAL", "LONGEST", "LOOKING", "MACHINE",
    "MANAGER", "MAPPING", "MARLINS", "MARRIED", "MASSIVE", "MASTERS", "MATCHED", "MAXIMUM",
    "MEANING", "MEASURE", "MEDICAL", "MEETING", "MEMBERS", "MENTION", "MERCURY", "MESSAGE",
    "METHODS", "MICHAEL", "MILLION", "MINERAL", "MINIMUM", "MIRACLE", "MISSING", "MISSION",
    "MISTAKE", "MIXTURE", "MODULES", "MOMENTS", "MONITOR", "MONTHLY", "MORNING", "MOTHERS",
    "MOUNTED", "MUSICAL", "MYSTERY", "NATIONS", "NATURAL", "NAUGHTY", "NEAREST", "NEEDLES",
    "NETWORK", "NEUTRAL", "NEWBORN", "NOMINAL", "NORFOLK", "NOTHING", "NUMBERS", "NURSING",
    "OAKLAND", "OBESITY", "OBJECTS", "OBSCURE", "OBVIOUS", "OFFENSE", "OFFICES", "OFFLINE",
    "OPENING", "OPERATE", "OPINION", "OPTIMAL", "ORDERED", "ORGANIC", "ORIGINS", "PACKAGE",
    "PACKETS", "PAINTED", "PAINTER", "PARKING", "PARTIAL", "PARTIES", "PARTNER", "PASSING",
    "PASSION", "PASSIVE", "PATCHES", "PATHWAY", "PATIENT", "PATTERN", "PAYMENT", "PAYROLL",
    "PENALTY", "PENDING", "PEOPLES", "PERFECT", "PERFORM", "PERHAPS", "PERIODS", "PERSONS",
    "PHYSICS", "PICTURE", "PIONEER", "PLASTIC", "PLAYERS", "PLAYING", "PLEASED", "POINTER",
    "POPULAR", "POVERTY", "POWERED", "PRECISE", "PREDICT", "PREMIER", "PREMIUM", "PREPARE",
    "PRESENT", "PRESSED", "PRESUME", "PREVIEW", "PRIMARY", "PRINTER", "PRIVACY", "PRIVATE",
    "PROBLEM", "PROCESS", "PRODUCE", "PRODUCT", "PROFILE", "PROFITS", "PROJECT", "PROMISE",
    "PROMOTE", "PROTECT", "PROTEIN", "PROTEST", "PROVIDE", "PUBLISH", "PURPOSE", "PURSUIT",
    "QUALITY", "QUARTER", "QUICKLY", "QUIETLY", "RADICAL", "RANKING", "READILY", "READING",
    "REALITY", "REALIZE", "REASONS", "RECEIVE", "RECORDS", "RECOVER", "REDUCED", "REFLECT",
    "REFUSED", "REGULAR", "RELATED", "RELEASE", "REMAINS", "REMOVED", "REPLACE", "REPORTS",
    "REQUEST", "REQUIRE", "RESERVE", "RESPECT", "RESPOND", "RESTORE", "RESULTS", "RETIRED",
    "RETURNS", "REVENUE", "REVERSE", "REVIEWS", "REVISED", "RICHARD", "ROLLING", "RUNNING",
    "SAMPLES", "SCANDAL", "SCIENCE", "SCREENS", "SCRIPTS", "SECONDS", "SECTION", "SELLING",
    "SENDING", "SENIORS", "SERIOUS", "SERVICE", "SESSION", "SETTING", "SEVERAL", "SHARING",
    "SHELTER", "SHOWING", "SIMILAR", "SINGLES", "SITTING", "SIXTEEN", "SMALLER", "SMOKING",
    "SOCIETY", "SOMEHOW", "SOMEONE", "SPEAKER", "SPECIAL", "SPIRITS", "SPONSOR", "STARTED",
    "STATION", "STORAGE", "STRANGE", "STUDENT", "STUDIES", "SUBJECT", "SUCCESS", "SUGGEST",
    "SUPPORT", "SUPREME", "SURFACE", "SURGERY", "SURPLUS", "SURVIVE", "SUSPECT", "SYSTEMS",
    "TALKING", "TEACHER", "TELLING", "TESTING", "THERAPY", "THEREBY", "THOUGHT", "THROUGH",
    "TICKETS", "TONIGHT", "TOTALLY", "TOUCHED", "TOURING", "TOWARDS", "TRAFFIC", "TRAINED",
    "TRAINER", "TRANSIT", "TRAVELS", "TREATED", "TROUBLE", "TURNING", "TYPICAL", "UNIFORM",
    "UNKNOWN", "UNUSUAL", "UPDATED", "UPDATES", "UPGRADE", "UPLOADS", "URGENCY", "UTILITY",
    "VARIETY", "VARIOUS", "VEHICLE", "VERSION", "VICTIMS", "VILLAGE", "VIOLATE", "VIRTUAL",
    "VISIBLE", "VISITOR", "VOLTAGE", "WARNING", "WASHING", "WATCHES", "WEDDING", "WEEKEND",
    "WEIGHTS", "WELCOME", "WESTERN", "WHETHER", "WILLING", "WINDOWS", "WINNING", "WITHOUT",
    "WORKING", "WRITTEN", "YOUNGER"
  ];
  
  constructor() {
    // Initialize some daily words for the current and next few days
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      this.dailyWords.set(dateStr, {
        id: randomUUID(),
        date: dateStr,
        word5: this.getRandomWordFromArray(this.words5),
        word6: this.getRandomWordFromArray(this.words6),
        word7: this.getRandomWordFromArray(this.words7),
      });
    }
  }

  private getRandomWordFromArray(words: string[]): string {
    return words[Math.floor(Math.random() * words.length)];
  }

  async getGameStats(userId: string): Promise<GameStats | undefined> {
    return this.gameStats.get(userId);
  }

  async updateGameStats(userId: string, stats: InsertGameStats): Promise<GameStats> {
    const existing = this.gameStats.get(userId);
    const updated: GameStats = {
      id: existing?.id || randomUUID(),
      userId: userId,
      gamesPlayed: stats.gamesPlayed || 0,
      gamesWon: stats.gamesWon || 0,
      currentStreak: stats.currentStreak || 0,
      maxStreak: stats.maxStreak || 0,
      guessDistribution: stats.guessDistribution || "{}",
      lastPlayedDate: stats.lastPlayedDate || null,
    };
    this.gameStats.set(userId, updated);
    return updated;
  }

  async getDailyWords(date: string): Promise<DailyWords | undefined> {
    return this.dailyWords.get(date);
  }

  async setDailyWords(dailyWords: InsertDailyWords): Promise<DailyWords> {
    const newDailyWords: DailyWords = {
      id: randomUUID(),
      ...dailyWords,
    };
    this.dailyWords.set(dailyWords.date, newDailyWords);
    return newDailyWords;
  }

  async createGameSession(session: InsertGameSession): Promise<GameSession> {
    const id = randomUUID();
    const newSession: GameSession = {
      id,
      startTime: new Date(),
      endTime: null,
      userId: session.userId,
      wordLength: session.wordLength,
      targetWord: session.targetWord,
      gameType: session.gameType,
      attempts: session.attempts || "[]",
      status: session.status || "playing",
      hintsUsed: session.hintsUsed || 0,
    };
    this.gameSessions.set(id, newSession);
    return newSession;
  }

  async getGameSession(id: string): Promise<GameSession | undefined> {
    return this.gameSessions.get(id);
  }

  async updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession> {
    const existing = this.gameSessions.get(id);
    if (!existing) {
      throw new Error("Game session not found");
    }
    const updated = { ...existing, ...updates };
    this.gameSessions.set(id, updated);
    return updated;
  }

  async isValidWord(word: string): Promise<boolean> {
    const upperWord = word.toUpperCase();
    const length = word.length;
    
    if (length === 5) {
      return this.words5.includes(upperWord);
    } else if (length === 6) {
      return this.words6.includes(upperWord);
    } else if (length === 7) {
      return this.words7.includes(upperWord);
    }
    
    return false;
  }

  async getRandomWord(length: number): Promise<string> {
    if (length === 5) {
      return this.getRandomWordFromArray(this.words5);
    } else if (length === 6) {
      return this.getRandomWordFromArray(this.words6);
    } else if (length === 7) {
      return this.getRandomWordFromArray(this.words7);
    }
    
    throw new Error(`Invalid word length: ${length}`);
  }
}

export const storage = new MemStorage();
