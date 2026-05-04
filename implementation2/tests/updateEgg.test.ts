import { describe, expect, it } from 'vitest'
import { Model, Egg, GameObjects, GameState, ModelUtils, Sprite, World, OutlinedRect, Config, HUDSettings, GameSettings} from '../model'
import { updateEgg } from '../update'
import { HashMap } from 'effect'

describe('updateEgg', () => {
  const testModel = createTestModel()

  it('shouldnt modify eggs HP when no eggnemies are present', () => {
    const res = updateEgg(testModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(20)
    expect(res.gameState.sfxQueue).toEqual([])
  })

  it('damages egg when egg is in collission with enemy and not invincible', () => {
    const egg = testModel.gameObjects.egg
    const eggnemy = createEgg()
    const model = ModelUtils.updateEggState(testModel, {
      timeSinceLastDmg: testModel.gameState.ticks - egg.settings.invinTime - 1
    })
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [eggnemy]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(19) //20 init hp
    expect(res.gameObjects.egg.state.timeSinceLastDmg).toBe(100) 
    expect(res.gameState.sfxQueue).toEqual([])
  })

  it('shouldnt damage egg when is in collission but still invincible', () => {
    const egg = testModel.gameObjects.egg
    const eggnemy = createEgg()
    const model = ModelUtils.updateEggState(testModel, {
      timeSinceLastDmg: testModel.gameState.ticks - egg.settings.invinTime + 1
    })
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [eggnemy]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(20)
  })

  it('shouldnt damage egg when eggnemy is far', () => {
    const eggnemy = createEgg()
    const eggnemy1 = Egg.make({
      ...eggnemy,
      view: Sprite.make({
        ...eggnemy.view,
        x: 690,
        y: 420
      })
    })
    const updatedModel = ModelUtils.updateGameObjects(testModel, {
      eggnemies: [eggnemy1]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(20)
  })

  it('should add gameover.sfx to queue when egg dies', () => {
    const eggnemy = createEgg()
    const weakEggModel = ModelUtils.updateEggState(testModel, {
      currentHP: 1,
      timeSinceLastDmg: 0
    })
    const strongEggnemy = Egg.make({
      ...eggnemy,
      state: {
        ...eggnemy.state,
        attack: 10
      }
    })
    const updatedModel = ModelUtils.updateGameObjects(weakEggModel, {
      eggnemies: [strongEggnemy]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.isDead).toBe(true)
    expect(res.gameState.sfxQueue).toEqual(["gameOver.mp3"])
  })

  it('should handle damage from multiple collissions but only from the first one since egg will become invincible after the first one', () => {
    const eggnemy1 = Egg.make({
      ...createEgg(),
      state: { ...createEgg().state, attack: 1 }
    })
    const bossEggnemy1 = Egg.make({
      ...createEgg(),
      state: { ...createEgg().state, attack: 3 }
    })

    const model = ModelUtils.updateEggState(testModel, {
      timeSinceLastDmg: 0
    })

    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [eggnemy1, bossEggnemy1]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(19)
    expect(res.gameObjects.egg.state.timeSinceLastDmg).toBe(100)
  })

  it('takes damage from a boss and is not invincible', () => {
    const model = ModelUtils.updateEggState(testModel, {
      timeSinceLastDmg: 0
    })
    const updatedModel = ModelUtils.updateGameObjects(model, {
      eggnemies: [bossEggnemy]
    })

    const res = updateEgg(updatedModel)
    expect(res.gameObjects.egg.state.currentHP).toBe(15)
    expect(res.gameObjects.egg.state.timeSinceLastDmg).toBe(100)
  })
})

//init helpers
function createTestModel() {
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
      sfx: ["defeatBoss.mp3", "egghance.mp3", "gameOver.mp3"]
    }),
    gameState: GameState.make({
      sfxQueue: [],
      leaderboardTicks: [],
      leaderboardEntries: [
        "Top 1  --:--",
        "       2  --:--",
        "       3  --:--"
      ],
      ticks: 100,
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

function createEgg() {
  return Egg.make({
    settings: {
      name: "NormalEggnemy",
      imgs: ["normalEggnemy1.png"],
      hitboxRadius: 20,
      invinTime: 0,
      range: 0,
      initMaxHP: 50,
      initAttack: 3,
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
      x: 350,
      y: 350,
      width: 30,
      height: 30,
      color: "pink",
      img: "normalEggnemy1.png"
    })
  })
}

const bossEggnemy = Egg.make({
      settings: {
        name: "BossEggnemy",
        imgs: ["bossEggnemy.png"],
        hitboxRadius: 75,
        invinTime: 0,
        range: 0,
        initMaxHP: 200,
        initAttack: 5,
        initSpeed: 3,
        HPIncPerLevel: 200,
        atkIncPerLevel: 2,
        spdIncPerLevel: 1.5
      },
      state: {
        maxHP: 200,
        attack: 5,
        speed: 3,
        currentHP: 200,
        timeSinceLastDmg: 0,
        isDead: false
      },
      view: Sprite.make({
        x: 350,
        y: 350,
        width: 150,
        height: 150,
        color: "red",
        img: "bossEggnemy.png"
      })
    })

