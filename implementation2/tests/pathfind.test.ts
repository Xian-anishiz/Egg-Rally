import { describe, it, expect } from 'vitest' 
import { pathfind } from '../update'
import { Egg, World, ShapeUtils } from  '../model'

describe('pathfind', () => {
  it('find direct path', () => {
    const eggnemy = egg(100, 100, 5, 20) 
    const player = egg(200, 200, 0, 20) 
    const otherEggnemies: Egg[] = [] 
    const pathAccuracy = 0.1 

    const [dx, dy] = pathfind(eggnemy, player, pathAccuracy, testWorld, otherEggnemies) 

    expect(dx).toBeGreaterThan(0) 
    expect(dy).toBeGreaterThan(0) 
    expect(Math.sqrt(dx * dx + dy * dy)).toBeCloseTo(eggnemy.state.speed) 
  }) 


  it('shouldnt go out of bounds', () => {
    const eggnemy = egg(50, 50, 10, 20) 
    const player = egg(25, 25, 0, 20) 
    const pathAccuracy = 0.2 

    const [dx, dy] = pathfind(eggnemy, player, pathAccuracy, testWorld, []) 

    const newX = eggnemy.view.x + dx 
    const newY = eggnemy.view.y + dy 
    expect(newX).toBeGreaterThanOrEqual(testWorld.view.x) 
    expect(newY).toBeGreaterThanOrEqual(testWorld.view.y) 
    expect(newX).toBeLessThanOrEqual(testWorld.view.x + testWorld.view.width) 
    expect(newY).toBeLessThanOrEqual(testWorld.view.y + testWorld.view.height) 
  }) 

  it('correct speed for 0 speed', () => {
    const eggnemy = egg(100, 100, 10, 20) 
    const player = egg(200, 200, 0, 20) 
    const pathAccuracy = 0.1 

    const [dx, dy] = pathfind(eggnemy, player, pathAccuracy, testWorld, []) 

    expect(dx).toBeCloseTo(7.07) 
    expect(dy).toBeCloseTo(7.07) 
  }) 
}) 

  const egg = (x: number, y: number, speed: number, hitboxRadius: number): Egg => ({
    settings: {
      hitboxRadius,
      name: 'Normal Enemy',
      imgs: [],
      invinTime: 0,
      range: 0,
      initMaxHP: 50,
      initAttack: 1,
      initSpeed: speed,
      HPIncPerLevel: 30,
      atkIncPerLevel: 1,
      spdIncPerLevel: 1
    },
    state: {
      speed,
      maxHP: 0,
      attack: 0,
      currentHP: 0,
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

    const testWorld: World = {
    view: {
      x: 0,
      y: 0,
      width: 1000,
      height: 1000,
      color: '',
      lineWidth: 3
    },
    bgColor: '',
    bgImg: ''
  } 