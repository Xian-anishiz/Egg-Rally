import { describe, it, expect } from 'vitest'
import { Egg, EggState, EggSettings, Sprite } from '../model'
import { damageEgg } from '../update'

describe('damageEgg', () => {
  const createEgg = (currentHP: number, maxHP: number, attack: number, speed: number): Egg => {
    return Egg.make({
      settings: EggSettings.make({
        name: "NormalEggnemy",
        imgs: [],
        hitboxRadius: 10,
        invinTime: 30,
        range: 50,
        initMaxHP: maxHP,
        initAttack: attack,
        initSpeed: speed,
        HPIncPerLevel: 5,
        atkIncPerLevel: 2,
        spdIncPerLevel: 1,
      }),
      state: EggState.make({
        maxHP,
        attack,
        speed,
        currentHP,
        timeSinceLastDmg: 0,
        isDead: false,
      }),
      view: Sprite.make({
        x: 0,
        y: 0,
        width: 20,
        height: 20,
        color: "blue",
        img: "",
      }),
    })
  }

  it('decreases egg hp with damage', () => {
    const egg = createEgg(50, 50, 5, 2)
    const ticks = 100
    const dmg = 10

    const res = damageEgg(ticks, egg, dmg)
    expect(res.state.currentHP).toBe(40)
    expect(res.state.isDead).toBe(false)
    expect(res.state.timeSinceLastDmg).toBe(ticks)
  })

  it('triggers isDead properly', () => {
    const egg = createEgg(30, 50, 5, 2)
    const ticks = 100
    const dmg = 30
    const res = damageEgg(ticks, egg, dmg)
    expect(res.state.currentHP).toBe(0)
    expect(res.state.isDead).toBe(true)
    expect(res.state.timeSinceLastDmg).toBe(ticks)
  })

  it('update timesincelastdmg properly', () => {
    const egg = createEgg(50, 50, 5, 2)
    const ticks = 150
    const dmg = 5
    const res = damageEgg(ticks, egg, dmg)
    expect(res.state.timeSinceLastDmg).toBe(ticks)
    expect(res.state.currentHP).toBe(45)
  })

  it('shouldnt modify other properties', () => {
    const egg = createEgg(50, 50, 5, 2)
    const ticks = 100
    const dmg = 10
    const res = damageEgg(ticks, egg, dmg)

    expect(res.settings).toEqual(egg.settings)
    expect(res.view).toEqual(egg.view)
    expect(res.state.maxHP).toBe(egg.state.maxHP)
    expect(res.state.attack).toBe(egg.state.attack)
    expect(res.state.speed).toBe(egg.state.speed)
  })
})