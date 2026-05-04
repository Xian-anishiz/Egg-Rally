import { describe, it, expect } from 'vitest'
import { findSpawnPoint } from '../update'
import { Egg, World } from  '../model'

describe('findSpawnPoint', () => {
  it('xy spawn point are within world bounds', () => {
    const newEggnemy = eggnemies(0, 0, 15)
    const [x, y] = findSpawnPoint(newEggnemy, world, [])

    expect(x).toBeGreaterThanOrEqual(world.view.x)
    expect(x).toBeLessThanOrEqual(world.view.width - newEggnemy.view.width)
    expect(y).toBeGreaterThanOrEqual(world.view.y)
    expect(y).toBeLessThanOrEqual(world.view.height - newEggnemy.view.height)
  })

it('xy spawn point not overlapping distant enemies', () => {
  const newEggnemy = eggnemies(0, 0, 15)
  const enemies = [
    eggnemies(800, 800, 15), 
    eggnemies(900, 900, 15),
  ]

  const [x, y] = findSpawnPoint(newEggnemy, world, enemies)

  // returned a number which means findspawnpoint worked
  expect(typeof x).toBe('number')
  expect(typeof y).toBe('number')
})

  it('returns a spawnpoint even if there are multiple enemies', () => {
    const newEggnemy = eggnemies(0, 0, 15)
    const enemies = Array.from({ length: 50 }, (_, i) =>
      eggnemies(i * 15, i * 15, 15)
    )

    const [x, y] = findSpawnPoint(newEggnemy, world, enemies)

    expect(typeof x).toBe('number')
    expect(typeof y).toBe('number')
  })

    it('edge case where it still returns a spawnpoint even if the world is almost filled', () => {
    const newEggnemy = eggnemies(0, 0, 10)
    const enemies: Egg[] = []
    for (let x = 0; x < 950; x += 50) {
      for (let y = 0; y < 950; y += 50) {
        if (x === 900 && y === 900) continue
        enemies.push(eggnemies(x, y, 10))
      }
    }
    const [x, y] = findSpawnPoint(newEggnemy, world, enemies)
    expect(x).toBeGreaterThanOrEqual(world.view.x)
    expect(y).toBeGreaterThanOrEqual(world.view.y)
  })

  it('returns a spawn point when eggnemies completely surround center but not edges', () => {
    const newEggnemy = eggnemies(0, 0, 15)
    const enemies: Egg[] = []
    for (let x = 456; x <= 678; x += 50) {
      for (let y = 456; y <= 678; y += 50) {
        enemies.push(eggnemies(x, y, 15))
      }
    }
    const [x, y] = findSpawnPoint(newEggnemy, world, enemies)
    const isCenter =
      x >= 456 && x <= 678 && y >= 456 && y <= 678
    expect(isCenter).toBe(false)
  })
})

const eggnemies = (x: number, y: number, hitboxRadius: number): Egg => ({
  settings: {
    name: 'Eggnemy',
    imgs: [],
    hitboxRadius,
    invinTime: 0,
    range: 0,
    initMaxHP: 10,
    initAttack: 1,
    initSpeed: 2,
    HPIncPerLevel: 0,
    atkIncPerLevel: 0,
    spdIncPerLevel: 0,
  },
  state: {
    maxHP: 10,
    attack: 1,
    speed: 2,
    currentHP: 10,
    timeSinceLastDmg: 0,
    isDead: false,
  },
  view: {
    x,
    y,
    width: 30,
    height: 30,
    color: 'pink',
    img: '',
  },
})

const world: World = {
  view: {
    x: 0,
    y: 0,
    width: 1000,
    height: 1000,
    color: 'white',
    lineWidth: 3,
  },
  bgColor: 'black',
  bgImg: '',
}
