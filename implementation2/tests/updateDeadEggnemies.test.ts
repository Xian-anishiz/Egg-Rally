import { describe, it, expect } from 'vitest'
import { updateDeadEggnemies } from '../update'
import { Egg, Model } from  '../model'
import { HashMap } from 'effect'


describe("updateDeadEggnemies", () => {
  it("++ totaldefeated and removes defeated enemies", () => {
    const init = testModel(0, 0)
    const model: Model = {
      ...init,
      gameObjects: {
        ...init.gameObjects,
        eggnemies: [
          makeEggnemy(false),
          makeEggnemy(true),
          makeEggnemy(true)
        ]
      }
    }

    const res = updateDeadEggnemies(model)
    expect(res.gameObjects.eggnemies.length).toBe(1)
    expect(res.gameObjects.eggnemies[0].state.isDead).toBe(false)
    expect(res.gameState.totalDefeated).toBe(2)
  })

  it("alive enemies are unchanged", () => {
    const init = testModel(5, 0)
    const model: Model = {
      ...init,
      gameObjects: {
        ...init.gameObjects,
        eggnemies: [
          makeEggnemy(false),
          makeEggnemy(false)
        ]
      }
    }
    const res = updateDeadEggnemies(model)
    expect(res.gameObjects.eggnemies.length).toBe(2)
    expect(res.gameState.totalDefeated).toBe(5)
  })

  it("empies out the array if all enemies are defeated", () => {
    const init = testModel(1, 0)
    const model: Model = {
      ...init,
      gameObjects: {
        ...init.gameObjects,
        eggnemies: [
          makeEggnemy(true),
          makeEggnemy(true)
        ]
      }
    }
    const res = updateDeadEggnemies(model)
    expect(res.gameObjects.eggnemies).toEqual([])
    expect(res.gameState.totalDefeated).toBe(3)
  })

  it("handles when there are no eggnemies", () => {
    const init = testModel(10, 0)
    const model: Model = {
      ...init,
      gameObjects: {
        ...init.gameObjects,
        eggnemies: []
      }
    }
    const res = updateDeadEggnemies(model)
    expect(res.gameObjects.eggnemies).toEqual([])
    expect(res.gameState.totalDefeated).toBe(10)
  })
})

const egg = (): Egg => ({
  settings: {
    name: 'Egg',
    imgs: ['egg.png'],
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
    currentHP: 20,
    attack: 5,
    speed: 10,
    timeSinceLastDmg: 0,
    isDead: false
  },
  view: {
    x: 0,
    y: 0,
    width: 70,
    height: 70,
    color: 'lightblue',
    img: 'egg.png'
  }
})

//inits
const makeEggnemy = (isDead: boolean): Egg => ({
  settings: {
    name: "NormalEggnemy",
    imgs: [],
    hitboxRadius: 20,
    invinTime: 0,
    range: 0,
    initMaxHP: 1,
    initAttack: 1,
    initSpeed: 1,
    HPIncPerLevel: 0,
    atkIncPerLevel: 0,
    spdIncPerLevel: 0
  },
  state: {
    maxHP: 1,
    currentHP: isDead ? 0 : 1,
    attack: 1,
    speed: 1,
    timeSinceLastDmg: 0,
    isDead
  },
  view: {
    x: 0,
    y: 0,
    width: 20,
    height: 20,
    color: "pink",
    img: ""
  }
})

const testModel = (totalDefeated: number, exp: number): Model => ({
  config: {
    screenWidth: 700,
    screenHeight: 700,
    fps: 30,
    canvasId: 'canvas'
  },
  HUDSettings: {
    HUDColor: 'white',
    HUDFontSize: 30,
    HUDOffset: 50,
    HUDLineSpacing: 40,
    HPOffset: 20,
    eggHPColor: 'lightblue',
    eggHPFontSize: 17,
    eggnemyHPColor: 'pink',
    eggnemyHPFontSize: 15,
    lvlUpPromptWidth: 550,
    lvlUpPromptHeight: 250,
    lvlUpPromptBGColor: 'black',
    lvlUpPromptLineColor: 'white',
    lvlUpPromptLineWidth: 3,
    gameOverFontSize: 100
  },
  gameSettings: {
    expPerLevel: 10,
    pathAccuracy: 0.25,
    initEggnemyCount: 5,
    initSpawnChance: 0.015,
    spawnChanceIncPerBoss: 0.015,
    bossTrigger: 30,
    eggnemyTypes: ['NormalEggnemy', 'BossEggnemy'],
    sfx: ['sfx1.mp3', 'egghance.mp3', 'gameOver.mp3']
  },
  gameState: {
    totalDefeated,
    exp,
    sfxQueue: [],
    leaderboardTicks: [],
    leaderboardEntries: [
      "Top 1  --:--",
      "       2  --:--",
      "       3  --:--"
    ],
    ticks: 0,
    time: "00:00",
    totalBossesSpawned: 0,
    totalBossesDefeated: 0,
    spawnChance: 0.015,
    eggnemyTemplates: HashMap.empty(),
    level: 1,
    difficulty: 0
  },
  gameObjects: {
    egg: egg(),
    eggnemies: [],
    world: {
      view: {
        x: 0,
        y: 0,
        width: 1000,
        height: 1000,
        color: 'white',
        lineWidth: 3
      },
      bgColor: 'black',
      bgImg: 'world.png'
    }
  }
})
