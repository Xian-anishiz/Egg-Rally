import { Schema as S, Array, HashMap, String, pipe } from "effect"
import settings from "./settings.json"

// Model GameObjects Structs

export const Sprite = S.Struct({
  x: S.Number,
  y: S.Number,
  width: S.Number,
  height: S.Number,
  color: S.String,
  img: S.String,
})
export type Sprite = typeof Sprite.Type 

export const Rectangle = S.Struct({
  x: S.Number,
  y: S.Number,
  width: S.Number,
  height: S.Number,
  color: S.String,
})
export type Rectangle = typeof Rectangle.Type 

export const OutlinedRect = S.Struct({
  x: S.Number,
  y: S.Number,
  width: S.Number,
  height: S.Number,
  color: S.String,
  lineWidth: S.Number,
})
export type OutlinedRect = typeof OutlinedRect.Type 

export const World = S.Struct({
  view: OutlinedRect,
  bgColor: S.String,
  bgImg: S.String,
})
export type World = typeof World.Type 

export const EggSettings = S.Struct({
  name: S.Union(
    S.Literal(settings["egg"]["name"]),
    S.Literal(settings["eggnemy"]["normal"]["name"]),
    S.Literal(settings["eggnemy"]["boss"]["name"]),
  ),
  imgs: S.Array(S.String),
  hitboxRadius: S.Number,
  invinTime: S.Int,
  range: S.Number,
  initMaxHP: S.Int,
  initAttack: S.Int,
  initSpeed: S.Number,
  HPIncPerLevel: S.Int,
  atkIncPerLevel: S.Int,
  spdIncPerLevel: S.Number,
})
export type EggSettings = typeof EggSettings.Type 

export const EggState = S.Struct({
  maxHP: S.Int,
  attack: S.Int,
  speed: S.Number,
  currentHP: S.Int,
  timeSinceLastDmg: S.Int,
  isDead: S.Boolean,
})
export type EggState = typeof EggState.Type 

export const Egg = S.Struct({
  settings: EggSettings,
  state: EggState,
  view: Sprite,
})
export type Egg = typeof Egg.Type 



// Utils

export const ShapeUtils = {
  top: (shape: Rectangle | OutlinedRect | Sprite) =>
    shape.y,
  bottom: (shape: Rectangle | OutlinedRect | Sprite) => 
    shape.y + shape.height,
  left: (shape: Rectangle | OutlinedRect | Sprite) => 
    shape.x,
  right: (shape: Rectangle | OutlinedRect | Sprite) => 
    shape.x + shape.width,
  centerX: (shape: Rectangle | OutlinedRect | Sprite) => 
    shape.x + (shape.width / 2),
  centerY: (shape: Rectangle | OutlinedRect | Sprite) => 
    shape.y + (shape.height / 2),
}

export const ModelUtils = {
  updateGameState: (model: Model, updates: Partial<GameState>) =>
    Model.make({
      ...model,
      gameState: GameState.make({
        ...model.gameState,
        ...updates,
      })
    }),
  updateGameObjects: (model: Model, updates: Partial<GameObjects>) =>
    Model.make({
      ...model,
      gameObjects: GameObjects.make({
        ...model.gameObjects,
        ...updates,
      })
    }),
  updateEgg: (model: Model, updates: Partial<Egg>) =>
    Model.make({
      ...model,
      gameObjects: GameObjects.make({
        ...model.gameObjects,
        egg: Egg.make({
          ...model.gameObjects.egg,
          ...updates,
        })
      })
    }),
  updateEggView: (model: Model, updates: Partial<Sprite>) =>
    Model.make({
      ...model,
      gameObjects: GameObjects.make({
        ...model.gameObjects,
        egg: Egg.make({
          ...model.gameObjects.egg,
          view: Sprite.make({
            ...model.gameObjects.egg.view,
            ...updates,
          })
        })
      })
    }),
  updateEggState: (model: Model, updates: Partial<EggState>) =>
    Model.make({
      ...model,
      gameObjects: GameObjects.make({
        ...model.gameObjects,
        egg: Egg.make({
          ...model.gameObjects.egg,
          state: EggState.make({
            ...model.gameObjects.egg.state,
            ...updates,
          })
        })
      })
    }),
}



// Model Sub-structs

export const Config = S.Struct({
  screenWidth: S.Int,
  screenHeight: S.Int,
  fps: S.Int,
  canvasId: S.String,
})

export const HUDSettings = S.Struct({
  HUDColor: S.String,
  HUDFontSize: S.Number,
  HUDOffset: S.Number,
  HUDLineSpacing: S.Number,
  HPOffset: S.Number,
  eggHPColor: S.String,
  eggHPFontSize: S.Number,
  eggnemyHPColor: S.String,
  eggnemyHPFontSize: S.Number,
  lvlUpPromptWidth: S.Number,
  lvlUpPromptHeight: S.Number,
  lvlUpPromptBGColor: S.String,
  lvlUpPromptLineColor: S.String,
  lvlUpPromptLineWidth: S.Number,
  gameOverFontSize: S.Number,
})

export const GameSettings = S.Struct({
  expPerLevel: S.Int,
  pathAccuracy: S.Number,
  initEggnemyCount: S.Number,
  initSpawnChance: S.Number,
  spawnChanceIncPerBoss: S.Number,
  bossTrigger: S.Int,
  eggnemyTypes: S.Array(S.String),
  sfx: S.Array(S.String),
})

export const GameState = S.Struct({
  sfxQueue: S.Array(S.String),
  leaderboardTicks: S.Array(S.Number),
  leaderboardEntries: S.Array(S.String),
  ticks: S.Int,
  time: S.String,
  totalDefeated: S.Int,
  totalBossesSpawned: S.Int,
  totalBossesDefeated: S.Int,
  spawnChance: S.Number,
  eggnemyTemplates: S.HashMap({ key: S.String, value: Egg }),
  exp: S.Int,
  level: S.Int,
  difficulty: S.Int,
})
export type GameState = typeof GameState.Type 

export const GameObjects = S.Struct({
  world: World,
  egg: Egg,
  eggnemies: S.Array(Egg),
})
export type GameObjects = typeof GameObjects.Type 



// templates

const EggnemyNormal = Egg.make({
  settings: EggSettings.make({
    name: settings["eggnemy"]["normal"]["name"],
    imgs: settings["eggnemy"]["normal"]["imgs"],
    hitboxRadius: settings["eggnemy"]["normal"]["hitboxRadius"],
    invinTime: settings["general"]["fps"] 
             * settings["eggnemy"]["normal"]["invinTime"],
    range: settings["eggnemy"]["normal"]["range"],
    initMaxHP: settings["eggnemy"]["normal"]["initMaxHP"],
    initAttack: settings["eggnemy"]["normal"]["initAttack"],
    initSpeed: settings["eggnemy"]["normal"]["initSpeed"],
    HPIncPerLevel: settings["eggnemy"]["normal"]["HPIncPerLevel"],
    atkIncPerLevel: settings["eggnemy"]["normal"]["atkIncPerLevel"],
    spdIncPerLevel: settings["eggnemy"]["normal"]["spdIncPerLevel"],
  }),

  state: EggState.make({
    maxHP: settings["eggnemy"]["normal"]["initMaxHP"],
    attack: settings["eggnemy"]["normal"]["initAttack"],
    speed: settings["eggnemy"]["normal"]["initSpeed"],
    currentHP: settings["eggnemy"]["normal"]["initMaxHP"],
    timeSinceLastDmg: 0,
    isDead: false,
  }),
  
  view: Sprite.make({
    x: 0,
    y: 0,
    width: settings["eggnemy"]["normal"]["width"], 
    height: settings["eggnemy"]["normal"]["height"],
    color: settings["eggnemy"]["normal"]["color"],
    img: "",
  }),
})

const EggnemyBoss = Egg.make({
  settings: EggSettings.make({
    name: settings["eggnemy"]["boss"]["name"],
    imgs: [settings["eggnemy"]["boss"]["img"]],
    hitboxRadius: settings["eggnemy"]["boss"]["hitboxRadius"],
    invinTime: settings["general"]["fps"] 
             * settings["eggnemy"]["boss"]["invinTime"],
    range: settings["eggnemy"]["boss"]["range"],
    initMaxHP: settings["eggnemy"]["boss"]["initMaxHP"],
    initAttack: settings["eggnemy"]["boss"]["initAttack"],
    initSpeed: settings["eggnemy"]["boss"]["initSpeed"],
    HPIncPerLevel: settings["eggnemy"]["boss"]["HPIncPerLevel"],
    atkIncPerLevel: settings["eggnemy"]["boss"]["atkIncPerLevel"],
    spdIncPerLevel: settings["eggnemy"]["boss"]["spdIncPerLevel"],
  }),

  state: EggState.make({
    maxHP: settings["eggnemy"]["boss"]["initMaxHP"],
    attack: settings["eggnemy"]["boss"]["initAttack"],
    speed: settings["eggnemy"]["boss"]["initSpeed"],
    currentHP: settings["eggnemy"]["boss"]["initMaxHP"],
    timeSinceLastDmg: 0,
    isDead: false,
  }),

  view: Sprite.make({
    x: 0,
    y: 0,
    width: settings["eggnemy"]["boss"]["width"], 
    height: settings["eggnemy"]["boss"]["height"],
    color: settings["eggnemy"]["boss"]["color"],
    img: settings["eggnemy"]["boss"]["img"],
  }),
})



// Model

export const Model = S.Struct({
  config: Config,
  HUDSettings: HUDSettings,
  gameSettings: GameSettings,
  gameState: GameState,
  gameObjects: GameObjects,
})
export type Model = typeof Model.Type 

export const initModel = Model.make({
  config: Config.make({
    screenWidth: settings["general"]["screenWidth"],
    screenHeight: settings["general"]["screenHeight"],
    fps: settings["general"]["fps"],
    canvasId: "canvas",
  }),

  HUDSettings: HUDSettings.make({
    HUDColor: settings["hud"]["HUDColor"],
    HUDFontSize: settings["hud"]["HUDFontSize"],
    HUDOffset: settings["hud"]["HUDOffset"],
    HUDLineSpacing: settings["hud"]["HUDLineSpacing"],
    HPOffset: settings["hud"]["HPOffset"],
    eggHPColor: settings["hud"]["eggHPColor"],
    eggHPFontSize: settings["hud"]["eggHPFontSize"],
    eggnemyHPColor: settings["hud"]["eggnemyHPColor"],
    eggnemyHPFontSize: settings["hud"]["eggnemyHPFontSize"],
    lvlUpPromptWidth: settings["hud"]["lvlUpPromptWidth"],
    lvlUpPromptHeight: settings["hud"]["lvlUpPromptHeight"],
    lvlUpPromptBGColor: settings["hud"]["lvlUpPromptBGColor"],
    lvlUpPromptLineColor: settings["hud"]["lvlUpPromptLineColor"],
    lvlUpPromptLineWidth: settings["hud"]["lvlUpPromptLineWidth"],
    gameOverFontSize: settings["hud"]["gameOverFontSize"],
  }),

  gameSettings: GameSettings.make({
    sfx: [
      settings["sfx"]["defeatBoss"],
      settings["sfx"]["egghance"],
      settings["sfx"]["gameOver"],
    ],
    expPerLevel: settings["egg"]["expPerLevel"],
    pathAccuracy: settings["eggnemy"]["pathAccuracy"],
    initEggnemyCount: settings["eggnemy"]["initCount"],
    initSpawnChance: settings["eggnemy"]["spawnChance"],
    spawnChanceIncPerBoss: settings["eggnemy"]["spawnChanceIncPerBoss"],
    bossTrigger: settings["eggnemy"]["bossTrigger"],
    eggnemyTypes: [
      settings["eggnemy"]["normal"]["name"],
      settings["eggnemy"]["boss"]["name"],
    ],
  }),

  gameState: GameState.make({
    sfxQueue: [],
    leaderboardTicks: [],
    leaderboardEntries: [
      "Top 1  --:--",
      "       2  --:--",
      "       3  --:--",
    ],
    ticks: 0,
    time: "00:00",
    totalDefeated: 0,
    totalBossesSpawned: 0,
    totalBossesDefeated: 0,
    spawnChance: settings["eggnemy"]["spawnChance"],
    eggnemyTemplates: HashMap.make(
      [ settings["eggnemy"]["normal"]["name"], EggnemyNormal ],
      [ settings["eggnemy"]["boss"]["name"], EggnemyBoss ],
    ),
    exp: 0,
    level: 1,
    difficulty: 0,
  }),

  gameObjects: GameObjects.make({
    
    world: World.make({
      view: OutlinedRect.make({
        x: (settings["general"]["screenWidth"] / 2)
         - (settings["world"]["width"] / 2),
        y: (settings["general"]["screenHeight"] / 2) 
         - (settings["world"]["height"] / 2),
        width: settings["world"]["width"],
        height: settings["world"]["height"],
        color: settings["world"]["lineColor"],
        lineWidth: settings["world"]["lineWidth"],
      }),
      bgColor: settings["world"]["bgColor"],
      bgImg: settings["world"]["bgImg"],
    }),

    egg: Egg.make({
      settings: EggSettings.make({
        name: settings["egg"]["name"],
        imgs: [settings["egg"]["img"]],
        hitboxRadius: settings["egg"]["hitboxRadius"],
        invinTime: settings["general"]["fps"] 
                 * settings["egg"]["invinTime"],
        range: settings["egg"]["range"],
        initMaxHP: settings["egg"]["initMaxHP"],
        initAttack: settings["egg"]["initAttack"],
        initSpeed: settings["egg"]["initSpeed"],
        HPIncPerLevel: settings["egg"]["HPIncPerLevel"],
        atkIncPerLevel: settings["egg"]["atkIncPerLevel"],
        spdIncPerLevel: settings["egg"]["spdIncPerLevel"],
      }),

      state: EggState.make({
        maxHP: settings["egg"]["initMaxHP"],
        attack: settings["egg"]["initAttack"],
        speed: settings["egg"]["initSpeed"],
        currentHP: settings["egg"]["initMaxHP"],
        timeSinceLastDmg: 0,
        isDead: false,
      }),

      view: Sprite.make({
        x: (settings["general"]["screenHeight"] / 2) 
        - (settings["egg"]["width"] / 2),
        y: (settings["general"]["screenWidth"] / 2) 
        - (settings["egg"]["height"] / 2),
        width: settings["egg"]["width"], 
        height: settings["egg"]["height"],
        color: settings["egg"]["color"],
        img: settings["egg"]["img"],
      }),
    }),
    
    eggnemies: pipe(
      Array.replicate(EggnemyNormal, settings["eggnemy"]["initCount"]),
      Array.map((eggnemy) => {
        return Egg.make({
          ...eggnemy,
          view: Sprite.make({
            ...eggnemy.view,
            x: (settings["general"]["screenWidth"] / 2)
             - (settings["world"]["width"] / 2)
             + (Math.random() 
             * (settings["world"]["width"] - eggnemy.view.width)), 
            y: (settings["general"]["screenHeight"] / 2)
             - (settings["world"]["height"] / 2)
             + (Math.random() 
             * (settings["world"]["height"] - eggnemy.view.height)),
            img: settings["eggnemy"]["normal"]["imgs"][
              Math.floor(Math.random() 
            * Array.length(settings["eggnemy"]["normal"]["imgs"]))
            ],
          })
        })
      })
    ),
  }),
})
