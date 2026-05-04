import { describe, it, expect } from'vitest'
import { checkEggnemyCollisions } from '../update'
import { Egg, World} from  '../model'

describe("checkEggnemyCollisions", () => {
  it("true for when egg is away from enemy", () => {
    const res = checkEggnemyCollisions(13, 13, 10, world, [
      eggnemies(600, 900, 20),
    ])
    expect(res).toBe(true)
  })

  it("true when egg is away from enemies", () => {
    const res = checkEggnemyCollisions(50, 50, 10, world, [
      eggnemies(500, 500, 30),
      eggnemies(800, 800, 50),
    ])
    expect(res).toBe(true)
  })

  it("false when egg x and y are out of bounds", () => {
    const res = checkEggnemyCollisions(1000.1, 1000.1, 10, world, [])
    expect(res).toBe(false)
  })

  it("false when egg x is out of bounds", () => {
    const res = checkEggnemyCollisions(1000.1, 500, 10, world, [])
    expect(res).toBe(false)
  })

  it("false when egg y is out of bounds", () => {
    const res = checkEggnemyCollisions(500, 1000.1, 10, world, [])
    expect(res).toBe(false)
  })

  it("false when egg is barely out of bounds", () => {
    const res = checkEggnemyCollisions(-0.1, -0.1, 10, world, [])
    expect(res).toBe(false)
  })

  it("false when egg collides with one eggnemy", () => {
    const res = checkEggnemyCollisions(100, 100, 15, world, [
      eggnemies(90, 90, 15),
    ])
    expect(res).toBe(false)
  })

  it("false when egg collides with at least one enemy", () => {
    const res = checkEggnemyCollisions(95, 95, 10, world, [
      eggnemies(300, 300, 15),
      eggnemies(90, 90, 10), // <-collides
      eggnemies(800, 800, 30),
    ])
    expect(res).toBe(false)
  })

  it("true when egg is still safe from collision with small distance away", () => {
    const res = checkEggnemyCollisions(150, 150, 30, world, [
      eggnemies(170, 170, 10),
    ])
    expect(res).toBe(true)
  })

  it("true when egg is near hitbox but not inside", () => {
    const res = checkEggnemyCollisions(100, 100, 14.5, world, [
      eggnemies(121, 121, 14.5),
    ])
    expect(res).toBe(true)
  })

  it("false if same center", () => {
    const res = checkEggnemyCollisions(210, 210, 0, world, [
      eggnemies(210, 210, 15),
    ])
    expect(res).toBe(false)
  })

  it("true if egg is away from multiple eggnemies", () => {
    const res = checkEggnemyCollisions(100, 100, 10, world, [
      eggnemies(300, 300, 15),
      eggnemies(400, 400, 20),
      eggnemies(800, 800, 30),
    ])
    expect(res).toBe(true)
  })

  it("true when egg is just barely outside the eggnemy radius", () => {
    const res = checkEggnemyCollisions(100, 100, 1, world, [
      eggnemies(120.1, 120.1, 14.1),
    ])
    expect(res).toBe(true)
  })

  it("false when egg collides with boss eggnemy", () => {
    const res = checkEggnemyCollisions(100, 100, 10, world, [
      eggnemies(200, 200, 5000),
    ])
    expect(res).toBe(false)
  })

  it("true when egg is just barely outside boss eggnemy hitbox", () => {
    const res = checkEggnemyCollisions(100, 100, 10, world, [
      eggnemies(6000.1, 100, 5000),
    ])
    expect(res).toBe(true)
  })
})

const eggnemies = (x: number, y: number, hitboxRadius: number): Egg => ({
    settings: {
      name: "Eggnemy",
      imgs: [],
      hitboxRadius,
      invinTime: 0,
      range: 0,
      initMaxHP: 2,
      initAttack: 1,
      initSpeed: 2,
      HPIncPerLevel: 0,
      atkIncPerLevel: 0,
      spdIncPerLevel: 0
    },
    state: {
      maxHP: 2,
      attack: 1,
      speed: 2,
      currentHP: 2,
      timeSinceLastDmg: 0,
      isDead: false
    },
    view: {
      x,
      y,
      width: 20,
      height: 20,
      color: "pink",
      img: ""
    }
  })

  const world: World = {
    view: {
      x: 0,
      y: 0,
      width: 1000,
      height: 1000,
      color: "white",
      lineWidth: 3
    },
    bgColor: "black",
    bgImg: ""
  }