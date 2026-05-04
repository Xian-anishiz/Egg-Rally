import { describe, it, expect } from 'vitest'
import { updateDifficulty } from '../update'
import { Model, Egg, EggState, ModelUtils, World, Config, HUDSettings, GameSettings } from  '../model'
import { Array, HashMap } from 'effect'

describe('updateDifficulty', () => {
  it('increase difficulty when a boss is defeated', () => {
    const model = testModel(5, 3)
    const res = updateDifficulty(model)
    expect(res.gameState.difficulty).toBe(4)
  })

  it('increase enemy stats when difficulty increases', () => {
    const model = testModel(2, 1)
    const res = updateDifficulty(model)
    const normalEgg = HashMap.unsafeGet(res.gameState.eggnemyTemplates, 'NormalEggnemy')
    expect(normalEgg.state.maxHP).toBe(80) 
    expect(normalEgg.state.attack).toBe(2) 
    
    const bossEgg = HashMap.unsafeGet(res.gameState.eggnemyTemplates, 'BossEggnemy')
    expect(bossEgg.state.maxHP).toBe(400) 
    expect(bossEgg.state.attack).toBe(5) 
  })

  it('adds defeatBoss sound to sfxQueue', () => {
    const model = testModel(2, 1)
    const res = updateDifficulty(model)
    expect(res.gameState.sfxQueue).toEqual(['defeatBoss.mp3'])
  })

  it('shouldnt update difficulty if bossdefeated < difficulty', () => {
    const model = testModel(1, 2)
    const res = updateDifficulty(model)
    expect(res).toBe(model)
  })

  it('shouldnt update difficulty if bossdefeated === difficulty', () => {
  const model = testModel(2, 2)
  const res = updateDifficulty(model)
  expect(res).toBe(model)
})

it('increase spawnChance by configured amount after boss defeat', () => {
  const model = testModel(2, 1, 0.05)
  const res = updateDifficulty(model)
  expect(res.gameState.spawnChance).toBeCloseTo(0.065)
})

it('updates enemies stats correctly on different difficulty levels', () => {
  const model = testModel(5, 2)
  const res = updateDifficulty(model)
  const normal = HashMap.unsafeGet(res.gameState.eggnemyTemplates, 'NormalEggnemy')
  const boss = HashMap.unsafeGet(res.gameState.eggnemyTemplates, 'BossEggnemy')

  expect(normal.state.maxHP).toBe(80)
  expect(normal.state.attack).toBe(2)

  expect(boss.state.maxHP).toBe(400) 
  expect(boss.state.attack).toBe(5) 
})

it('shouldnt change other properties', () => {
  const model = testModel(3, 1)
  const res = updateDifficulty(model)
  expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
  expect(res.gameObjects.world.view.color).toBe('white')
})

it('increase only difficulty once even if bossdefeated > difficulty + 1', () => {
  const model = testModel(5, 2)
  const res = updateDifficulty(model)
  expect(res.gameState.difficulty).toBe(3) 
})

})

  const eggTemplate = (type: 'normal' | 'boss'): Egg => {
    const init = {
      settings: {
        name: type === 'normal' ? 'NormalEggnemy' : 'BossEggnemy',
        imgs: type === 'normal' ? 
          Array.range(1, 20).map(n => `normalEggnemy${n}.png`) : 
          ['bossEggnemy.png'],
        hitboxRadius: type === 'normal' ? 15 : 75,
        invinTime: 0,
        range: 0,
        initMaxHP: type === 'normal' ? 50 : 200,
        initAttack: type === 'normal' ? 1 : 3,
        initSpeed: type === 'normal' ? 2 : 3,
        HPIncPerLevel: type === 'normal' ? 30 : 200,
        atkIncPerLevel: type === 'normal' ? 1 : 2,
        spdIncPerLevel: type === 'normal' ? 1 : 1.5
      },
      state: {
        maxHP: type === 'normal' ? 50 : 200,
        currentHP: type === 'normal' ? 50 : 200,
        attack: type === 'normal' ? 1 : 3,
        speed: type === 'normal' ? 2 : 3,
        timeSinceLastDmg: 0,
        isDead: false
      },
      view: {
        x: 0,
        y: 0,
        width: type === 'normal' ? 30 : 150,
        height: type === 'normal' ? 30 : 150,
        color: type === 'normal' ? 'pink' : 'red',
        img: type === 'normal' ? 'normalEggnemy1.png' : 'bossEggnemy.png'
      }
    }
    return Egg.make(init)
  }

  const testModel = (
    totalBossesDefeated: number,
    difficulty: number,
    spawnChance: number = 0.015
  ): Model => {
    const normalEgg = eggTemplate('normal')
    const bossEgg = eggTemplate('boss')
    
    return Model.make({
      config: Config.make({
        screenWidth: 700,
        screenHeight: 700,
        fps: 30,
        canvasId: 'canvas'
      }),
      HUDSettings: HUDSettings.make({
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
      }),
      gameSettings: GameSettings.make({
        expPerLevel: 10,
        pathAccuracy: 0.25,
        initEggnemyCount: 5,
        initSpawnChance: 0.015,
        spawnChanceIncPerBoss: 0.015,
        bossTrigger: 30,
        eggnemyTypes: ['NormalEggnemy', 'BossEggnemy'],
        sfx: ['defeatBoss.mp3', 'egghance.mp3', 'gameOver.mp3']
      }),
      gameState: {
        totalBossesDefeated,
        difficulty,
        spawnChance,
        eggnemyTemplates: HashMap.make(
          ['NormalEggnemy', normalEgg],
          ['BossEggnemy', bossEgg]
        ),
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
        exp: 0,
        level: 1
      },
      gameObjects: {
        egg: Egg.make({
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
          state: EggState.make({
            maxHP: 20,
            currentHP: 20,
            attack: 5,
            speed: 10,
            timeSinceLastDmg: 0,
            isDead: false
          }),
          view: {
            x: 350,
            y: 350,
            width: 70,
            height: 70,
            color: 'lightblue',
            img: 'egg.png'
          }
        }),
        eggnemies: [],
        world: World.make({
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
        })
      }
    })
  }