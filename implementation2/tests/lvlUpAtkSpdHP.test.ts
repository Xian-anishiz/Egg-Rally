import { describe, it, expect } from 'vitest'
import { lvlUpHP, lvlUpAtk, lvlUpSpd } from '../update'
import { Model, Egg, EggState, ModelUtils } from '../model'
import { Array,HashMap } from 'effect'

describe('lvlUpHP', () => {
  it('increase maxHP and currentHP by HPIncPerLevel', () => {
    const initialModel = testModel(15, 20, 1)
    const res = lvlUpHP(initialModel)
    
    expect(res.gameObjects.egg.state.maxHP).toBe(30) 
    expect(res.gameObjects.egg.state.currentHP).toBe(25) 
  })

  it('++ level on lvlUpHP', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpHP(initialModel)
    
    expect(res.gameState.level).toBe(2)
  })

  it('adds the level-up sfx to sfxQueue', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpHP(initialModel)
    
    expect(res.gameState.sfxQueue).toEqual(
      Array.append(initialModel.gameState.sfxQueue, 'egghance.mp3')
    )
  })

    it('should handle multiple level ups correctly', () => {
    let model = testModel(20, 20, 1)
    model = lvlUpHP(model) //plus 10
    model = lvlUpHP(model) //plus 10
    
    expect(model.gameObjects.egg.state.currentHP).toBe(40) 
    expect(model.gameState.level).toBe(3)
  })

  it('still work correctly when currentHP is less than maxHP', () => {
    const initialModel = testModel(5, 20, 1)
    const res = lvlUpHP(initialModel)
    
    expect(res.gameObjects.egg.state.maxHP).toBe(30)
    expect(res.gameObjects.egg.state.currentHP).toBe(15)
  })

  it('shouldnt modify other egg stats', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpHP(initialModel)
    
    expect(res.gameObjects.egg.state.attack).toBe(5)
    expect(res.gameObjects.egg.state.speed).toBe(10)
    expect(res.gameObjects.egg.state.isDead).toBe(false)
  })
})

describe('lvlUpAtk', () => {
  it('increase attack by atkIncPerLevel', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpAtk(initialModel)
  
    expect(res.gameObjects.egg.state.attack).toBe(8) 
  })

  it('++ level on lvlUpAtk', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpAtk(initialModel)
    
    expect(res.gameState.level).toBe(2)
  })

  it('adds the level-up sound effect to sfxQueue', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpAtk(initialModel)
    
    expect(res.gameState.sfxQueue).toEqual(
      Array.append(initialModel.gameState.sfxQueue, 'egghance.mp3')
    )
  })

  it('shouldnt modify other egg stats', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpAtk(initialModel)
    
    expect(res.gameObjects.egg.state.maxHP).toBe(20)
    expect(res.gameObjects.egg.state.currentHP).toBe(20)
    expect(res.gameObjects.egg.state.speed).toBe(10)
    expect(res.gameObjects.egg.state.isDead).toBe(false)
  })

  it('should handle multiple level ups correctly', () => {
    let model = testModel(20, 20, 1)
    model = lvlUpAtk(model) 
    model = lvlUpAtk(model) 
    
    expect(model.gameObjects.egg.state.attack).toBe(11) 
    expect(model.gameState.level).toBe(3)
  })
})

describe('lvlUpSpd', () => {
  it('increase speed by spdIncPerLevel', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpSpd(initialModel)
    
    expect(res.gameObjects.egg.state.speed).toBe(13)
  })

  it('++ level on lvlUpSpd', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpSpd(initialModel)
    
    expect(res.gameState.level).toBe(2)
  })

  it('adds the level-up sound effect to sfxQueue', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpSpd(initialModel)
    
    expect(res.gameState.sfxQueue).toEqual(
      Array.append(initialModel.gameState.sfxQueue, 'egghance.mp3')
    )
  })

  it('shouldnt modify other egg stats', () => {
    const initialModel = testModel(20, 20, 1)
    const res = lvlUpSpd(initialModel)
    
    expect(res.gameObjects.egg.state.maxHP).toBe(20)
    expect(res.gameObjects.egg.state.currentHP).toBe(20)
    expect(res.gameObjects.egg.state.attack).toBe(5)
    expect(res.gameObjects.egg.state.isDead).toBe(false)
  })

  it('should handle multiple level ups correctly', () => {
    let model = testModel(20, 20, 1)
    model = lvlUpSpd(model) 
    model = lvlUpSpd(model) 
    
    expect(model.gameObjects.egg.state.speed).toBe(16) 
    expect(model.gameState.level).toBe(3)
  })

})

const testModel = (currentHP: number, maxHP: number, level: number) => {
  return Model.make({
    gameObjects: {
      egg: Egg.make({
        state: EggState.make({
          currentHP,
          maxHP,
          attack: 5,
          speed: 10,
          timeSinceLastDmg: 0,
          isDead: false
        }),
        settings: {
          name: 'Egg',
          imgs: [],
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
        view: {
          x: 0,
          y: 0,
          width: 70,
          height: 70,
          color: 'lightblue',
          img: ''
        }
      }),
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
        bgImg: ''
      }
    },
    gameState: {
      sfxQueue: [],
      leaderboardTicks: [],
      leaderboardEntries: [],
      ticks: 0,
      time: '00:00',
      totalDefeated: 0,
      totalBossesSpawned: 0,
      totalBossesDefeated: 0,
      spawnChance: 0.015,
      eggnemyTemplates: HashMap.empty(), 
      exp: 0,
      level,
      difficulty: 0
    },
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
    }
  })
}