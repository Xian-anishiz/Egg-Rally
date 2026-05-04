import { describe, it, expect } from 'vitest'
import { updateEggxperience} from '../update'
import { Model, Egg, ModelUtils } from  '../model'
import { HashMap } from 'effect'

describe('updateEggxperience', () => {
  
  it('sets exp to totaldefeated', () => {
    const model = testModel(55, 51)
    const res = updateEggxperience(model)
    expect(res.gameState.exp).toBe(55)
    expect(res.gameState.totalDefeated).toBe(55)
  })

  it('sets exp to totaldefeated (0) ', () => {
    const model = testModel(0, 0)
    const res = updateEggxperience(model)
    expect(res.gameState.exp).toBe(0)
    expect(res.gameState.totalDefeated).toBe(0)
  })

  it('sets exp to totaldefeated (high)', () => {
    const model = testModel(1000, 988)
    const res = updateEggxperience(model)
    expect(res.gameState.exp).toBe(1000)
    expect(res.gameState.totalDefeated).toBe(1000)
  })

  it('shouldnt add randomly and should be tied with totaldefeated', () => {
    const model = testModel(7, 7)
    const res = updateEggxperience(model)
    expect(res.gameState.exp).toBe(7)
  })

  it('shouldnt modify other properties', () => {
    const model = testModel(10, 5)
    const res = updateEggxperience(model)
    expect(res.gameState.level).toBe(1)
    expect(res.config.screenWidth).toBe(700)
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
