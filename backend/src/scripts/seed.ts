import "dotenv/config";
import mongoose from "mongoose";
import Game from "../models/Game";
import Category from "../models/Category";

// embedUrl values below were curl-verified (no X-Frame-Options / CSP frame-ancestors block).
// A few are genre-fit open-source stand-ins rather than the literal branded title, since
// commercial games like Subway Surfers, Temple Run, Among Us and Moto X3M have no legitimate
// freely-embeddable web build. Edit any embedUrl/description in the Admin panel as needed.
const GAMES = [
  { slug: "2048", title: "2048", description: "Slide tiles to combine numbers and reach 2048!", thumbnail: "https://picsum.photos/seed/2048puzzle/400/225", embedUrl: "https://gabrielecirulli.github.io/2048/", category: "Puzzle", tags: ["puzzle", "numbers", "strategy"], featured: true, plays: 12500000, rating: 4.8 },
  { slug: "subway-surfers", title: "Subway Surfers", description: "Dash as fast as you can through the subway! Dodge trains and collect coins in this endless runner.", thumbnail: "https://picsum.photos/seed/subway/400/225", embedUrl: "https://tutsplus.github.io/kandi-runner/", category: "Arcade", tags: ["runner", "endless", "arcade"], featured: true, plays: 45000000, rating: 4.9 },
  { slug: "temple-run", title: "Temple Run", description: "Run for your life through ancient ruins! Tilt, turn and jump to collect relics and escape the monster.", thumbnail: "https://picsum.photos/seed/temple/400/225", embedUrl: "https://cave-runner.netlify.app/", category: "Adventure", tags: ["runner", "adventure", "3d"], featured: true, plays: 38000000, rating: 4.7 },
  { slug: "chess", title: "Chess", description: "The classic game of Chess. Play against the computer or challenge a friend.", thumbnail: "https://picsum.photos/seed/chess/400/225", embedUrl: "https://www.ishaanpatel.info/Chess/", category: "Strategy", tags: ["chess", "strategy", "board"], featured: false, plays: 8700000, rating: 4.6 },
  { slug: "bubble-shooter", title: "Bubble Shooter", description: "Aim and shoot colored bubbles to create matches of three or more.", thumbnail: "https://picsum.photos/seed/bubble/400/225", embedUrl: "https://legilioli.github.io/js-bubble-shooter/", category: "Puzzle", tags: ["bubble", "casual", "match"], featured: false, plays: 6200000, rating: 4.4 },
  { slug: "racing-fever", title: "Racing Fever", description: "Hit the gas and race through traffic on a busy highway.", thumbnail: "https://picsum.photos/seed/racing/400/225", embedUrl: "https://nada-khater.github.io/Car-Racing-JS/", category: "Racing", tags: ["car", "speed", "highway", "racing"], featured: false, plays: 5400000, rating: 4.5 },
  { slug: "snake-game", title: "Snake", description: "Guide the snake to eat food and grow longer without hitting the walls.", thumbnail: "https://picsum.photos/seed/snake/400/225", embedUrl: "https://umaidansari12.github.io/snake_game/index.html", category: "Arcade", tags: ["snake", "classic", "retro"], featured: false, plays: 9800000, rating: 4.3 },
  { slug: "minecraft-classic", title: "Minecraft Classic", description: "Build anything you can imagine in this iconic sandbox game.", thumbnail: "https://picsum.photos/seed/minecraft/400/225", embedUrl: "https://classic.minecraft.net/", category: "Adventure", tags: ["building", "sandbox", "3d"], featured: true, plays: 22000000, rating: 4.9 },
  { slug: "stickman-archer", title: "Stickman Archer", description: "Draw your bow and fire arrows at stickman enemies.", thumbnail: "https://picsum.photos/seed/archer/400/225", embedUrl: "https://nitinyadav.xyz/stickman-archer/", category: "Shooting", tags: ["archer", "stickman", "aim"], featured: false, plays: 3100000, rating: 4.2 },
  { slug: "basketball-stars", title: "Basketball Stars", description: "Show off your basketball skills in fast-paced 1v1 matches.", thumbnail: "https://picsum.photos/seed/basketball/400/225", embedUrl: "https://bonbonlemon.github.io/basketball/", category: "Sports", tags: ["basketball", "sports", "1v1"], featured: false, plays: 7600000, rating: 4.5 },
  { slug: "crossword-puzzle", title: "Crossword Puzzle", description: "Challenge your vocabulary and knowledge with daily crossword puzzles.", thumbnail: "https://picsum.photos/seed/crossword/400/225", embedUrl: "https://monolithpl.github.io/half-a-crossword/", category: "Puzzle", tags: ["word", "crossword", "brain"], featured: false, plays: 2900000, rating: 4.1 },
  { slug: "tank-battle", title: "Tank Battle", description: "Command your tank on the battlefield.", thumbnail: "https://picsum.photos/seed/tank/400/225", embedUrl: "https://griffio.github.io/tank-game/index.html", category: "Action", tags: ["tank", "war", "strategy"], featured: false, plays: 4300000, rating: 4.3 },
  { slug: "drift-hunters", title: "Drift Hunters", description: "Master the art of drifting with a huge selection of tunable cars.", thumbnail: "https://picsum.photos/seed/drift/400/225", embedUrl: "https://drifthunters.io/", category: "Racing", tags: ["drift", "cars", "tuning", "racing"], featured: false, plays: 11200000, rating: 4.7 },
  { slug: "geometry-dash", title: "Geometry Dash Lite", description: "Jump and fly your way through danger in this rhythm-based platformer.", thumbnail: "https://picsum.photos/seed/geometry/400/225", embedUrl: "https://ishaansh06.github.io/PolyDash/", category: "Action", tags: ["rhythm", "platformer", "reflex"], featured: true, plays: 19500000, rating: 4.8 },
  { slug: "mahjong-classic", title: "Mahjong Classic", description: "Match pairs of identical tiles to clear the board.", thumbnail: "https://picsum.photos/seed/mahjong/400/225", embedUrl: "https://ffalt.github.io/mah/", category: "Puzzle", tags: ["mahjong", "tiles", "match"], featured: false, plays: 5800000, rating: 4.4 },
  { slug: "zombie-shooter", title: "Zombie Shooter", description: "Survive the zombie apocalypse by shooting waves of undead enemies.", thumbnail: "https://picsum.photos/seed/zombie/400/225", embedUrl: "https://djonesdev.github.io/Project_1---JS-Zombie-Shooter/", category: "Shooting", tags: ["zombie", "horror", "shooter"], featured: false, plays: 6700000, rating: 4.6 },
  { slug: "football-stars", title: "Football Stars", description: "Compete in fast-paced football matches.", thumbnail: "https://picsum.photos/seed/football/400/225", embedUrl: "https://blenderous.github.io/penalty-shootout-game/", category: "Sports", tags: ["football", "soccer", "sports"], featured: false, plays: 8900000, rating: 4.5 },
  { slug: "moto-x3m", title: "Moto X3M", description: "Race your motorbike through insane obstacle courses.", thumbnail: "https://picsum.photos/seed/motox3m/400/225", embedUrl: "https://wcoolers.github.io/bike-game/", category: "Racing", tags: ["moto", "stunt", "physics", "racing"], featured: false, plays: 14600000, rating: 4.7 },
  { slug: "tower-defense", title: "Tower Defense", description: "Place towers strategically to stop waves of enemies.", thumbnail: "https://picsum.photos/seed/towerdef/400/225", embedUrl: "https://rednasn.github.io/Tower-Defense/", category: "Strategy", tags: ["tower", "defense", "strategy"], featured: false, plays: 3400000, rating: 4.3 },
  { slug: "dinosaur-game", title: "Dinosaur Game", description: "Help the T-Rex run through the desert without hitting cacti.", thumbnail: "https://picsum.photos/seed/dino/400/225", embedUrl: "https://chromedino.com/", category: "Arcade", tags: ["dino", "runner", "reflex"], featured: false, plays: 28000000, rating: 4.5 },
  { slug: "among-us-online", title: "Among Us Online", description: "Find the impostors hidden among the crew.", thumbnail: "https://picsum.photos/seed/amongus/400/225", embedUrl: "https://21david.github.io/Amongst-Us/", category: "Action", tags: ["social", "strategy", "multiplayer"], featured: true, plays: 31000000, rating: 4.8 },
  { slug: "block-puzzle", title: "Block Puzzle", description: "Drag and drop blocks to fill rows and columns.", thumbnail: "https://picsum.photos/seed/blockpuzzle/400/225", embedUrl: "https://oliviercm.github.io/tetris-clone/", category: "Puzzle", tags: ["blocks", "tetris", "casual"], featured: false, plays: 4100000, rating: 4.2 },
  { slug: "stickman-fight", title: "Stickman Fight", description: "Battle waves of stickman enemies with powerful combos.", thumbnail: "https://picsum.photos/seed/stickfight/400/225", embedUrl: "https://sergey-khl.github.io/Stick-Game/", category: "Action", tags: ["stickman", "fighting", "beat-em-up"], featured: false, plays: 5500000, rating: 4.4 },
  { slug: "word-search", title: "Word Search", description: "Find hidden words in a grid of letters.", thumbnail: "https://picsum.photos/seed/wordsearch/400/225", embedUrl: "https://bunkat.github.io/wordfind/example/index.html", category: "Puzzle", tags: ["word", "search", "educational"], featured: false, plays: 2200000, rating: 4.0 },
];

// Powers the homepage filter cards (featured = large squares, regular = small horizontal cards).
// Icon values are Iconify icon-set names, rendered via <Icon icon="..."/>.
const CATEGORIES = [
  // Featured — large square cards
  { label: "Car Games",         icon: "fluent-emoji:racing-car",          filterType: "category", filterValue: "Racing",      section: "featured", order: 0 },
  { label: "Shooting Games",    icon: "fluent-emoji:pistol",              filterType: "category", filterValue: "Shooting",    section: "featured", order: 1 },
  { label: "Puzzle Games",      icon: "fluent-emoji:puzzle-piece",        filterType: "category", filterValue: "Puzzle",      section: "featured", order: 2 },
  { label: "Action Games",      icon: "fluent-emoji:boom",                filterType: "category", filterValue: "Action",      section: "featured", order: 3 },
  { label: "Adventure Games",   icon: "fluent-emoji:world-map",           filterType: "category", filterValue: "Adventure",   section: "featured", order: 4 },
  { label: "Sports Games",      icon: "fluent-emoji:soccer-ball",         filterType: "category", filterValue: "Sports",      section: "featured", order: 5 },
  // Regular — small horizontal cards
  { label: "Fighting Games",    icon: "fluent-emoji:boxing-glove",        filterType: "tag",      filterValue: "fighting",    section: "regular",  order: 0 },
  { label: "Arcade Games",      icon: "fluent-emoji:joystick",            filterType: "category", filterValue: "Arcade",      section: "regular",  order: 1 },
  { label: "Strategy Games",    icon: "fluent-emoji:game-die",            filterType: "category", filterValue: "Strategy",    section: "regular",  order: 2 },
  { label: "Zombie Games",      icon: "fluent-emoji:zombie",              filterType: "tag",      filterValue: "zombie",      section: "regular",  order: 3 },
  { label: "Stickman Games",    icon: "fluent-emoji:ninja",               filterType: "tag",      filterValue: "stickman",    section: "regular",  order: 4 },
  { label: "2 Player Games",    icon: "fluent-emoji:people-hugging",      filterType: "tag",      filterValue: "1v1",         section: "regular",  order: 5 },
  { label: "Racing Games",      icon: "fluent-emoji:chequered-flag",      filterType: "category", filterValue: "Racing",      section: "regular",  order: 6 },
  { label: "Dress Up Games",    icon: "fluent-emoji:dress",               filterType: "tag",      filterValue: "dress",       section: "regular",  order: 7 },
  { label: "War Games",         icon: "fluent-emoji:military-medal",      filterType: "tag",      filterValue: "war",         section: "regular",  order: 8 },
  { label: "Tank Games",        icon: "fluent-emoji:shield",              filterType: "tag",      filterValue: "tank",        section: "regular",  order: 9 },
  { label: "Dinosaur Games",    icon: "fluent-emoji:t-rex",               filterType: "tag",      filterValue: "dino",        section: "regular",  order: 10 },
  { label: "Brain Games",       icon: "fluent-emoji:brain",               filterType: "tag",      filterValue: "brain",       section: "regular",  order: 11 },
  { label: "Running Games",     icon: "fluent-emoji:person-running",      filterType: "tag",      filterValue: "runner",      section: "regular",  order: 12 },
  { label: "3D Games",          icon: "fluent-emoji:gem-stone",           filterType: "tag",      filterValue: "3d",          section: "regular",  order: 13 },
  { label: "Multiplayer Games", icon: "fluent-emoji:busts-in-silhouette", filterType: "tag",      filterValue: "multiplayer", section: "regular",  order: 14 },
  { label: "Popular Games",     icon: "fluent-emoji:trophy",              filterType: "tag",      filterValue: "casual",      section: "regular",  order: 15 },
  { label: "Bubble Games",      icon: "fluent-emoji:soap",                filterType: "tag",      filterValue: "bubble",      section: "regular",  order: 16 },
  { label: "All Games",         icon: "fluent-emoji:video-game",          filterType: "all",      filterValue: "",            section: "regular",  order: 17 },
];

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/managames";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  await Game.deleteMany({});
  await Game.insertMany(GAMES);
  console.log(`Seeded ${GAMES.length} games`);

  await Category.deleteMany({});
  await Category.insertMany(CATEGORIES);
  console.log(`Seeded ${CATEGORIES.length} categories`);

  await mongoose.disconnect();
  console.log("Done");
}

seed().catch((err) => { console.error(err); process.exit(1); });
