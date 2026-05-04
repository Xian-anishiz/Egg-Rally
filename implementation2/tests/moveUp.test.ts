import { describe, it, expect } from "vitest"
import { moveUp } from "../update"
import { initModel, Model } from "../model"



describe("moveUp", () => {
it("moves up with egg speed if possible", () => {
  const model: Model = {
  ...initModel,
  gameObjects: {
    ...initModel.gameObjects,
    egg: {
      ...initModel.gameObjects.egg,
      view: { ...initModel.gameObjects.egg.view, y: 200 },
      state: { ...initModel.gameObjects.egg.state, speed: -10 }
    },
    world: {
      ...initModel.gameObjects.world,
      view: { ...initModel.gameObjects.world.view, y: 100 }
    }
  }
}
  const res = moveUp(model)
  expect(res.gameObjects.egg.view.y).toBe(model.gameObjects.egg.view.y)
  expect(res.gameObjects.world.view.y).toBe(model.gameObjects.world.view.y - 10)

  model.gameObjects.eggnemies.forEach((before, i) => {
    const newPos = res.gameObjects.eggnemies[i]
    expect(newPos.view.y).toBe(before.view.y - 10)
  })
})


  it("does not move if new y < world y", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 90 },
          state: { ...initModel.gameObjects.egg.state, speed: -10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: 100 }
        }
      }
    }
    const res = moveUp(model)
    expect(res.gameObjects.world.view.y).toBe(model.gameObjects.world.view.y)
    expect(res.gameObjects.egg.view.y).toBe(model.gameObjects.egg.view.y)
  })

it("objects move with the same distance as egg speed", () => {
  const speed = -7
  const model: Model = {
    ...initModel,
    gameObjects: {
      ...initModel.gameObjects,
      egg: {
        ...initModel.gameObjects.egg,
        view: { ...initModel.gameObjects.egg.view, y: 150 },
        state: { ...initModel.gameObjects.egg.state, speed }
      },
      world: {
        ...initModel.gameObjects.world,
        view: { ...initModel.gameObjects.world.view, y: 100 }
      }
    }
  }

  const res = moveUp(model)
  expect(res.gameObjects.egg.view.y).toBe(model.gameObjects.egg.view.y)
  expect(res.gameObjects.world.view.y).toBe(model.gameObjects.world.view.y + speed)
  expect(res.gameObjects.eggnemies[0].view.y).toBe(model.gameObjects.eggnemies[0].view.y + speed)
})

  it("has new updated model", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 300 },
          state: { ...initModel.gameObjects.egg.state, speed: -8 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: 100 }
        }
      }
    }
    const res = moveUp(model)
    expect(res).not.toBe(model)
  })

  it("doesnt move if world top === egg newY", () => {
    const alignedY = 100
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: alignedY },
          state: { ...initModel.gameObjects.egg.state, speed: -10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: alignedY }
        }
      }
    }
    const res = moveUp(model)
    expect(res).toEqual(model)
  })
})
