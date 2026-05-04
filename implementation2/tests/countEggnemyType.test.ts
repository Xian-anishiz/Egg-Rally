import { describe, it, expect } from "vitest" 
import { countEggnemyType } from'../update'
import { Egg } from  '../model'
import { Array } from "effect" 

describe("countEggnemyType", () => {
  it("0 for empty array", () => {
    const result = countEggnemyType([], "NormalEggnemy") 
    expect(result).toBe(0) 
  }) 

it("handles multiple eggnemy", () => {
    const eggnemies = [
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
    ] 

    const res = countEggnemyType(eggnemies, "NormalEggnemy") 
    expect(res).toBe(20) 

  }) 


  it("counts different eggnemies correctly", () => {
    const eggnemies = [
      eggnemy("NormalEggnemy"),
      eggnemy("BossEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("BossEggnemy")
    ] 

    const res_normal = countEggnemyType(eggnemies, "NormalEggnemy") 
    const res_boss = countEggnemyType(eggnemies, "BossEggnemy") 

    expect(res_normal).toBe(3) 
    expect(res_boss).toBe(2) 
  }) 

  it("case-sensitive", () => {
    const eggnemies = [
      eggnemy("NormalEggnemy"),
      eggnemy("normaleggnemy"),
      eggnemy("NORMALEGGNEMY")
    ] 

    const res_normal1 = countEggnemyType(eggnemies, "NormalEggnemy") 
    const res_normal2 = countEggnemyType(eggnemies, "normaleggnemy") 

    expect(res_normal1).toBe(1) 
    expect(res_normal2).toBe(1) 
  }) 

  it("counts both alive and dead eggnemies", () => {
    const eggnemies = [
      { ...eggnemy("NormalEggnemy"), state: { ...eggnemy("NormalEggnemy").state, isDead: true } },
      eggnemy("NormalEggnemy"),
      { ...eggnemy("NormalEggnemy"), state: { ...eggnemy("NormalEggnemy").state, isDead: true } },
      eggnemy("BossEggnemy")
    ] 

    const res1 = countEggnemyType(eggnemies, "NormalEggnemy") 
    expect(res1).toBe(3)
    const res2 = countEggnemyType(eggnemies, "BossEggnemy") 
    expect(res2).toBe(1)
  }) 

  it("counts readonly arrays too", () => {
    const eggnemies = Array.make(
      eggnemy("NormalEggnemy"),
      eggnemy("NormalEggnemy"),
      eggnemy("BossEggnemy")
    ) as readonly Egg[] 

    const res1 = countEggnemyType(eggnemies, "NormalEggnemy") 
    expect(res1).toBe(2)
    const res2 = countEggnemyType(eggnemies, "BossEggnemy") 
    expect(res2).toBe(1) 
  }) 
}) 

const eggnemy = (name: string): Egg => ({
    settings: {
      name,
      imgs: [],
      hitboxRadius: 20,
      invinTime: 0,
      range: 0,
      initMaxHP: 100,
      initAttack: 0,
      initSpeed: 0,
      HPIncPerLevel: 0,
      atkIncPerLevel: 0,
      spdIncPerLevel: 0
    },
    state: {
      maxHP: 100,
      attack: 0,
      speed: 0,
      currentHP: 100,
      timeSinceLastDmg: 0,
      isDead: false
    },
    view: {
      x: 0,
      y: 0,
      width: 40,
      height: 40,
      color: "",
      img: ""
    }
  }) 