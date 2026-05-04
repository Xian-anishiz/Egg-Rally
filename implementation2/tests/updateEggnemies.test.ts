import { describe, it, expect } from 'vitest' 
import { updateEggnemies } from '../update'
import { Model, Egg} from  '../model'
import { HashMap } from 'effect' 

describe('updateEggnemies', () => {

  it('moves toward the player', () => {
    const player = eggnemy(100, 100, 0, 20, 'Egg') 
    const eggnemy1 = eggnemy(200, 200, 2, 15, 'NormalEggnemy') 
    const eggnemy2 = eggnemy(300, 300, 2, 15, 'NormalEggnemy') 
    const model = testModel(player, [eggnemy1, eggnemy2]) 
    const res = updateEggnemies(model) 

    expect(res.gameObjects.eggnemies[0].view.x).not.toBe(eggnemy1.view.x) 
    expect(res.gameObjects.eggnemies[0].view.y).not.toBe(eggnemy1.view.y) 
    expect(res.gameObjects.eggnemies[1].view.x).not.toBe(eggnemy2.view.x) 
    expect(res.gameObjects.eggnemies[1].view.y).not.toBe(eggnemy2.view.y) 
  }) 

  it('works for given an empty array', () => {
    const player = eggnemy(100, 100, 0, 20, 'Egg') 
    const model = testModel(player, []) 
    
    const res = updateEggnemies(model) 
    expect(res.gameObjects.eggnemies).toEqual([]) 
  }) 

  it('shouldnt modify other eggnemy properties', () => {
    const player = eggnemy(100, 100, 0, 20, 'Egg') 
    const testEggnemy = eggnemy(200, 200, 2, 15, 'NormalEggnemy') 
    const model = testModel(player, [testEggnemy]) 
    const res = updateEggnemies(model) 
    const movedEggnemy = res.gameObjects.eggnemies[0] 
    
    expect(movedEggnemy.state).toEqual(testEggnemy.state) 
    expect(movedEggnemy.settings).toEqual(testEggnemy.settings) 
    expect(movedEggnemy.view.width).toBe(testEggnemy.view.width) 
    expect(movedEggnemy.view.height).toBe(testEggnemy.view.height) 
  }) 

  it('works for both normal and boss eggnemy', () => {
    const player = eggnemy(100, 100, 0, 20, 'Egg') 
    const normaleggnemy = eggnemy(200, 200, 5, 15, 'NormalEggnemy') 
    const bosseggnemy = eggnemy(300, 300, 1, 15, 'BossEggnemy') 
    const model = testModel(player, [normaleggnemy, bosseggnemy]) 
    
    const res = updateEggnemies(model) 
    const d1 = Math.sqrt(
      (res.gameObjects.eggnemies[0].view.x - normaleggnemy.view.x) ** 2 +
      (res.gameObjects.eggnemies[0].view.y - normaleggnemy.view.y, 2) ** 2
    ) 
    const d2 = Math.sqrt(
      (res.gameObjects.eggnemies[1].view.x - bosseggnemy.view.x, 2) **2 +
      (res.gameObjects.eggnemies[1].view.y - bosseggnemy.view.y, 2) ** 2
    ) 

    expect(d1).toBeGreaterThan(d2) 
  }) 

  it('shouldnt go out of bounds', () => {
    const player = eggnemy(50, 50, 0, 20, 'Egg') 
    const eggnemy1 = eggnemy(5, 5, 10, 15, 'NormalEggnemy')  
    const model = testModel(player, [eggnemy1]) 
    const res = updateEggnemies(model) 
    const movedEggnemy1 = res.gameObjects.eggnemies[0] 

    expect(movedEggnemy1.view.x).toBeGreaterThanOrEqual(0) 
    expect(movedEggnemy1.view.y).toBeGreaterThanOrEqual(0) 
    expect(movedEggnemy1.view.x + movedEggnemy1.view.width).toBeLessThanOrEqual(1000) 
    expect(movedEggnemy1.view.y + movedEggnemy1.view.height).toBeLessThanOrEqual(1000) 
  }) 
}) 


const eggnemy = (
    x: number,
    y: number,
    speed: number,
    hitboxRadius: number,
    name: 'Egg' | 'NormalEggnemy' | 'BossEggnemy' = 'Egg'
  ): Egg => ({
    settings: {
      name,
      imgs: [],
      hitboxRadius,
      invinTime: 30,
      range: 50,
      initMaxHP: 100,
      initAttack: 10,
      initSpeed: speed,
      HPIncPerLevel: 10,
      atkIncPerLevel: 5,
      spdIncPerLevel: 1
    },
    state: {
      maxHP: 100,
      attack: 10,
      speed,
      currentHP: 100,
      timeSinceLastDmg: 0,
      isDead: false
    },
    view: {
      x,
      y,
      width: hitboxRadius * 2,
      height: hitboxRadius * 2,
      color: '',
      img: ''
    }
  }) 

  const HUDSettings = {
    HUDColor: 'white',
    HUDFontSize: 20,
    HUDOffset: 30,
    HUDLineSpacing: 25,
    HPOffset: 15,
    eggHPColor: 'lightblue',
    eggHPFontSize: 16,
    eggnemyHPColor: 'pink',
    eggnemyHPFontSize: 14,
    lvlUpPromptWidth: 400,
    lvlUpPromptHeight: 200,
    lvlUpPromptBGColor: 'black',
    lvlUpPromptLineColor: 'white',
    lvlUpPromptLineWidth: 2,
    gameOverFontSize: 50
  } 
  const testModel = (
    egg: Egg,
    eggnemies: Egg[],
    pathAccuracy: number = 0.25
  ): Model => ({
    config: {
      screenWidth: 1000,
      screenHeight: 1000,
      fps: 60,
      canvasId: 'canvas'
    },
    HUDSettings,
    gameSettings: {
      pathAccuracy,
      eggnemyTypes: ['NormalEggnemy', 'BossEggnemy'],
      expPerLevel: 10,
      initEggnemyCount: 5,
      initSpawnChance: 0.015,
      spawnChanceIncPerBoss: 0.015,
      bossTrigger: 30,
      sfx: []
    },
    gameState: {
      sfxQueue: [],
      leaderboardTicks: [],
      leaderboardEntries: ['Top 1 --:--', '2 --:--', '3 --:--'],
      ticks: 0,
      time: '00:00',
      totalDefeated: 0,
      totalBossesSpawned: 0,
      totalBossesDefeated: 0,
      spawnChance: 0.015,
      eggnemyTemplates: HashMap.empty(),
      exp: 0,
      level: 1,
      difficulty: 0
    },
    gameObjects: {
      egg,
      eggnemies,
      world: {
        view: {
          x: 0,
          y: 0,
          width: 1000,
          height: 1000,
          color: 'black',
          lineWidth: 3
        },
        bgColor: 'black',
        bgImg: ''
      }
    }
  }) 