import { describe, it, expect } from 'vitest' 
import { moveIndivEggnemy } from'../update'
import { Egg, World, Sprite, EggState, EggSettings } from  '../model'

describe('moveIndivEggnemy', () => {
  it('shouldnt move when eggnemy is exactly on player', () => {
    const eggnemy = egg(250, 250, 0, 20) 
    const player = egg(250, 250, 0, 20) 
    const pathAccuracy = 0.1 

    const res = moveIndivEggnemy(eggnemy, player, pathAccuracy, world, []) 
    expect(res.view.x).toBe(eggnemy.view.x) 
    expect(res.view.y).toBe(eggnemy.view.y) 
  }) 

  it('shouldnt go out of bounds', () => {
    const eggnemy = egg(50, 50, 10, 20) 
    const player = egg(25, 25, 0, 20)  
    const pathAccuracy = 0.2 

    const res = moveIndivEggnemy(eggnemy, player, pathAccuracy, world, []) 

    expect(res.view.x).toBeGreaterThanOrEqual(world.view.x) 
    expect(res.view.y).toBeGreaterThanOrEqual(world.view.y) 
    expect(res.view.x).toBeLessThanOrEqual(world.view.x + world.view.width) 
    expect(res.view.y).toBeLessThanOrEqual(world.view.y + world.view.height) 
  }) 

  it('shouldnt modify other properties', () => {
    const originalEggnemy = egg(100, 100, 5, 20) 
    const player = egg(200, 200, 0, 20) 
    const pathAccuracy = 0.1 

    const res = moveIndivEggnemy(originalEggnemy, player, pathAccuracy, world, []) 
    expect(res.state).toEqual(originalEggnemy.state) 
    expect(res.settings).toEqual(originalEggnemy.settings) 
    expect(res.view.width).toBe(originalEggnemy.view.width) 
    expect(res.view.height).toBe(originalEggnemy.view.height) 
    expect(res.view.color).toBe(originalEggnemy.view.color) 
    expect(res.view.img).toBe(originalEggnemy.view.img) 
  }) 

  it('moves eggnemy toward player', () => {
    const eggnemy = egg(100, 100, 5, 20) 
    const player = egg(200, 200, 0, 20) 
    const otherEggnemies: Egg[] = [] 
    const pathAccuracy = 0.1 

    const res = moveIndivEggnemy(eggnemy, player, pathAccuracy, world, otherEggnemies) 

    expect(res.view.x).toBeGreaterThan(eggnemy.view.x) 
    expect(res.view.y).toBeGreaterThan(eggnemy.view.y) 
    expect(res.view.x).toBeCloseTo(eggnemy.view.x + 3.535) 
    expect(res.view.y).toBeCloseTo(eggnemy.view.y + 3.535) 
  }) 
}) 

  const egg = (x: number, y: number, speed: number, hitboxRadius: number): Egg => ({
    settings: {
      hitboxRadius,
      name: 'NormalEggnemy',
      imgs: [],
      invinTime: 0,
      range: 0,
      initMaxHP: 0,
      initAttack: 0,
      initSpeed: speed,
      HPIncPerLevel: 0,
      atkIncPerLevel: 0,
      spdIncPerLevel: 0
    } as EggSettings,
    state: {
      speed,
      maxHP: 0,
      attack: 0,
      currentHP: 0,
      timeSinceLastDmg: 0,
      isDead: false
    } as EggState,
    view: {
      x,
      y,
      width: hitboxRadius * 2,
      height: hitboxRadius * 2,
      color: '',
      img: ''
    } as Sprite
  }) 

  const  world: World = {
    view: {
      x: 0,
      y: 0,
      width: 1000,
      height: 1000,
      color: '',
      lineWidth: 0
    },
    bgColor: '',
    bgImg: ''
  } 
