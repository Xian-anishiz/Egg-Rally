import { describe, expect, it } from 'vitest'
import { attack } from '../update'
import {Model, Egg, GameObjects, ModelUtils, Sprite, World, OutlinedRect, Config, HUDSettings, GameSettings, GameState} from  '../model'
import { HashMap } from 'effect'

describe('attack', () => {
    const model = testModel()

  it('shouldnt damage any eggnemies that are  not in range', () => {
    const eggnemy1 = makeNormalEggnemy(420, 690)
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [eggnemy1]
    })
    const res = attack(updatedModel)
    expect(res.gameObjects.eggnemies[0].state.currentHP).toBe(50)
  })

  it('damages normal eggnemies that are in attack range', () => {
    const normal = makeNormalEggnemy()
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [normal]
    })
    const res = attack(updatedModel)
    expect(res.gameObjects.eggnemies[0].state.currentHP).toBe(45)
  })

  it('damages boss eggnemy when in attack range', () => {
    const boss = makeBossEggnemy()
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [boss]
    })
    const res = attack(updatedModel)
    expect(res.gameObjects.eggnemies[0].state.currentHP).toBe(195)
  })

  it('kill eggnemy when eggnemy hp is 0', () => {
    const increaseAttack = ModelUtils.updateEggState(model, {attack: 100})
    const normal = makeNormalEggnemy()
    const updatedModel = ModelUtils.updateGameObjects(increaseAttack, {
      eggnemies: [normal]
    })
    const res = attack(updatedModel)
    const eggnemy1 = res.gameObjects.eggnemies[0]
    expect(eggnemy1.state.isDead).toBe(true)
    expect(eggnemy1.state.currentHP).toBe(0)
  })

  it('attacks multiple enemies in range ', () => {
    const eggnemy1 = makeNormalEggnemy(351, 349)
    const eggnemy2 = makeNormalEggnemy(369, 350)
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [eggnemy1, eggnemy2]
    })

    const res = attack(updatedModel)
    expect(res.gameObjects.eggnemies[0].state.currentHP).toBe(45)
    expect(res.gameObjects.eggnemies[1].state.currentHP).toBe(45)
  })
})

//init helpers
function testModel(): Model {
  return Model.make({
    config: Config.make({
      screenWidth: 700,
      screenHeight: 700,
      fps: 30,
      canvasId: "canvas"
    }),
    HUDSettings: HUDSettings.make({
      HUDColor: "white",
      HUDFontSize: 30,
      HUDOffset: 50,
      HUDLineSpacing: 40,
      HPOffset: 20,
      eggHPColor: "lightblue",
      eggHPFontSize: 17,
      eggnemyHPColor: "pink",
      eggnemyHPFontSize: 15,
      lvlUpPromptWidth: 550,
      lvlUpPromptHeight: 250,
      lvlUpPromptBGColor: "black",
      lvlUpPromptLineColor: "white",
      lvlUpPromptLineWidth: 3,
      gameOverFontSize: 100
    }),
    gameSettings: GameSettings.make({
      expPerLevel: 10,
      pathAccuracy: 0.25,
      initEggnemyCount: 5,
      initSpawnChance: 0.015,
      spawnChanceIncPerBoss: 0.015,
      bossTrigger: 30,
      eggnemyTypes: ["NormalEggnemy", "BossEggnemy"],
      sfx: [
        "defeatBoss.mp3",
        "egghance.mp3",
        "gameOver.mp3"
      ]
    }),
    gameState: GameState.make({
      sfxQueue: [],
      leaderboardTicks: [],
      leaderboardEntries: [
        "Top 1  --:--",
        "       2  --:--",
        "       3  --:--"
      ],
      ticks: 0,
      time: "00:00",
      totalDefeated: 0,
      totalBossesSpawned: 0,
      totalBossesDefeated: 0,
      spawnChance: 0.015,
      eggnemyTemplates: HashMap.empty(),
      exp: 0,
      level: 1,
      difficulty: 0
    }),
    gameObjects: GameObjects.make({
      world: World.make({
        view: OutlinedRect.make({
          x: 0,
          y: 0,
          width: 1000,
          height: 1000,
          color: "white",
          lineWidth: 3
        }),
        bgColor: "black",
        bgImg: "worldBG.png"
      }),
      egg: Egg.make({
        settings: {
          name: "Egg",
          imgs: ["egg.png"],
          hitboxRadius: 35,
          invinTime: 30,
          range: 80,
          initMaxHP: 20,
          initAttack: 5,
          initSpeed: 10,
          HPIncPerLevel: 10,
          atkIncPerLevel: 3,
          spdIncPerLevel: 3
        },
        state: {
          maxHP: 20,
          attack: 5,
          speed: 10,
          currentHP: 20,
          timeSinceLastDmg: 0,
          isDead: false
        },
        view: Sprite.make({
          x: 350,
          y: 350,
          width: 70,
          height: 70,
          color: "lightblue",
          img: "egg.png"
        })
      }),
      eggnemies: []
    })
  })
}

function makeNormalEggnemy(x = 350, y = 350): Egg {
  return Egg.make({
    settings: {
      name: "NormalEggnemy",
      imgs: ["normalEggnemy1.png"],
      hitboxRadius: 15,
      invinTime: 0,
      range: 0,
      initMaxHP: 50,
      initAttack: 1,
      initSpeed: 2,
      HPIncPerLevel: 30,
      atkIncPerLevel: 1,
      spdIncPerLevel: 1
    },
    state: {
      maxHP: 50,
      attack: 1,
      speed: 2,
      currentHP: 50,
      timeSinceLastDmg: 0,
      isDead: false
    },
    view: Sprite.make({
      x,
      y,
      width: 30,
      height: 30,
      color: "pink",
      img: "normalEggnemy1.png"
    })
  })
}

function makeBossEggnemy(x = 350, y = 350): Egg {
  return Egg.make({
    settings: {
      name: "BossEggnemy",
      imgs: ["bossEggnemy.png"],
      hitboxRadius: 75,
      invinTime: 0,
      range: 0,
      initMaxHP: 200,
      initAttack: 3,
      initSpeed: 3,
      HPIncPerLevel: 200,
      atkIncPerLevel: 2,
      spdIncPerLevel: 1.5
    },
    state: {
      maxHP: 200,
      attack: 3,
      speed: 3,
      currentHP: 200,
      timeSinceLastDmg: 0,
      isDead: false
    },
    view: Sprite.make({
      x,
      y,
      width: 150,
      height: 150,
      color: "red",
      img: "bossEggnemy.png"
    })
  })
}