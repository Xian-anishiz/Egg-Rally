import { Match, String, Array, HashMap, pipe, Order } from "effect"
import { CanvasMsg } from "cs12242-mvu/src/canvas"
import { 
  Model, 
  Egg, 
  Sprite,
  Rectangle, 
  ShapeUtils, 
  World, 
  OutlinedRect, 
  ModelUtils, 
  GameState, 
  GameObjects, 
  EggState 
} from './model';
import { Cmd, ModelCmd } from "cs12242-mvu/src";
type Msg = CanvasMsg

// Update

export const update = (msg: Msg, model: Model): ModelCmd<Model, Msg> =>
  Match.value(msg).pipe(
    Match.tag("Canvas.MsgTick", () => 
      model.gameObjects.egg.state.isDead
      || model.gameState.exp / model.gameSettings.expPerLevel 
         >= model.gameState.level 
      ? model 
      : pipe(
        model,
        updateTicks,
        updateTime,
        updateEgg,
        updateDeadEggnemies,
        spawnNormalEggnemy,
        spawnBossEggnemy,
        updateEggnemies,
        updateEggxperience,
        updateDifficulty,
        updateSFX,
      )
    ),
    Match.tag("Canvas.MsgKeyDown", ({ key }) => 
      model.gameObjects.egg.state.isDead
      ? pipe(
        model,
        key === "r" || key === "R" ? restart :
        () => model
      ) 
      : model.gameState.exp / model.gameSettings.expPerLevel 
        >= model.gameState.level 
      ? pipe(
        model,
        key === "1" || key === "!" ? lvlUpHP : 
        key === "2" || key === "@" ? lvlUpAtk : 
        key === "3" || key === "#" ? lvlUpSpd : 
        () => model
      )
      : pipe(
        model,
        key === "w" || key === "W" || key === "ArrowUp" ? moveUp : 
        key === "a" || key === "A" || key === "ArrowLeft"? moveLeft : 
        key === "s" || key === "S" || key === "ArrowDown"? moveDown : 
        key === "d" || key === "D" || key === "ArrowRight" ? moveRight : 
        key === "l" || key === "L" ? attack : 
        () => model
      )
    ),
    Match.orElse(() => model),
  )



// updateTicks

export const updateTicks = (model: Model): Model => 
  ModelUtils.updateGameState(model, { ticks: model.gameState.ticks + 1})



// updateTime

export const updateTime = (model: Model): Model  => 
  ModelUtils.updateGameState(model, {
    time: `${ticksToMinutes(model.gameState.ticks, model.config.fps)}\
:${ticksToSeconds(model.gameState.ticks, model.config.fps)}`
  })

export const ticksToMinutes = (ticks: number, fps: number): string => {
  const minutes = Math.floor((ticks / fps) / 60)
  return minutes < 10 ? `0${minutes}` : `${minutes}`
}

export const ticksToSeconds = (ticks: number, fps: number): string => {
  const seconds = Math.floor((ticks / fps) % 60)
  return seconds < 10 ? `0${seconds}` : `${seconds}`
}



// updateEgg

export const updateEgg = (model: Model): Model  => {
  const egg = model.gameObjects.egg
  const eggnemies = model.gameObjects.eggnemies
  const ticks = model.gameState.ticks
  const collidingEggnemies = Array.filter(
    eggnemies,
    (eggnemy) => checkCircleCollision(
      ShapeUtils.centerX(eggnemy.view), 
      ShapeUtils.centerY(eggnemy.view), 
      eggnemy.settings.hitboxRadius,
      ShapeUtils.centerX(egg.view), 
      ShapeUtils.centerY(egg.view), 
      egg.settings.hitboxRadius,
    )
  )
  // checks if the Egg is colliding with any Eggnemy
  const newEgg = Array.length(collidingEggnemies) > 0 && // checks if time elapsed since last damage exceeds the invinTime
    (ticks - egg.state.timeSinceLastDmg) >= egg.settings.invinTime
  ? damageEgg(ticks, egg, collidingEggnemies[0].state.attack)
  : egg
  
  return Model.make({
    ...model,
    gameObjects: GameObjects.make({
      ...model.gameObjects,
      egg: newEgg,
    }),
    gameState: GameState.make({
      ...model.gameState,
      sfxQueue: newEgg.state.isDead ? Array.append(
        model.gameState.sfxQueue, 
        model.gameSettings.sfx[2]
      ) : model.gameState.sfxQueue,
    })
  })
}



// updateDeadEggnemies

export const updateDeadEggnemies = (model: Model): Model  => {
  const eggnemies = model.gameObjects.eggnemies
  const aliveEggnemies = Array.filter(
    eggnemies, (eggnemy) => !eggnemy.state.isDead
  ) 
  return Model.make({
    ...model,
    gameState: GameState.make({
      ...model.gameState,
      totalDefeated: model.gameState.totalDefeated 
                  + Array.length(eggnemies) 
                  - Array.length(aliveEggnemies),
      totalBossesDefeated: model.gameState.totalBossesDefeated 
        + countEggnemyType(
          eggnemies, 
          model.gameSettings.eggnemyTypes[1]
        ) - countEggnemyType(
          aliveEggnemies, 
          model.gameSettings.eggnemyTypes[1]
        ),
    }),
    gameObjects: GameObjects.make({
      ...model.gameObjects,
      eggnemies: aliveEggnemies,
    })
  })
}

export const countEggnemyType = (
  eggnemies: readonly Egg[], 
  eggnemyType: string
): number => 
  pipe(
    Array.filter(eggnemies, (eggnemy) => 
      eggnemy.settings.name === eggnemyType
    ),
    Array.length, 
  )



// spawnNormalEggnemy

export const spawnNormalEggnemy = (model: Model): Model => 
  Math.random() <= model.gameState.spawnChance 
  ? ModelUtils.updateGameObjects(model, {
    eggnemies: spawnEggnemy(
      model.gameObjects.eggnemies, 
      model.gameState.eggnemyTemplates, 
      model.gameSettings.eggnemyTypes[0], 
      1,
      model.gameObjects.world
    )
  })
  : model



// spawnBossEggnemy

export const spawnBossEggnemy = (model: Model): Model => 
  model.gameState.totalDefeated / model.gameSettings.bossTrigger 
  >= model.gameState.totalBossesSpawned + 1 
  ? Model.make({
    ...model,
    gameState: GameState.make({
      ...model.gameState,
      totalBossesSpawned: model.gameState.totalBossesSpawned + 1
    }),
    gameObjects: GameObjects.make({
      ...model.gameObjects,
      eggnemies: spawnEggnemy(
        model.gameObjects.eggnemies, 
        model.gameState.eggnemyTemplates, 
        model.gameSettings.eggnemyTypes[1], 
        1,
        model.gameObjects.world
      )
    }),
  })
  : model



// updateEggnemies

export const updateEggnemies = (model: Model) => 
  ModelUtils.updateGameObjects(model, {
    eggnemies: Array.map(model.gameObjects.eggnemies, (eggnemy: Egg) => 
      moveIndivEggnemy(
        eggnemy, 
        model.gameObjects.egg,
        model.gameSettings.pathAccuracy,
        model.gameObjects.world,
        Array.filter(
          model.gameObjects.eggnemies, (otherEggnemy: Egg) => 
            JSON.stringify(otherEggnemy) !== JSON.stringify(eggnemy)
        ),
      )
    ),
  }) 

export const moveIndivEggnemy = (
  eggnemy: Egg, 
  egg: Egg, 
  pathAccuracy: number,
  world: World, 
  otherEggnemies: Egg[]
) => {
  const [deltaX, deltaY] = pathfind(
    eggnemy, 
    egg, 
    pathAccuracy,
    world,
    otherEggnemies,
  )
  return Egg.make({
    ...eggnemy,
    view: Sprite.make({
      ...eggnemy.view,
      x: eggnemy.view.x + deltaX,
      y: eggnemy.view.y + deltaY,
    })
  })
}

export const pathfind = (
  eggFollower: Egg, 
  eggTarget: Egg, 
  pathAccuracy: number,
  world: World, 
  otherEggnemies: Egg[],
): [number, number] => {
  const speed = eggFollower.state.speed
  
  const x0 = ShapeUtils.centerX(eggFollower.view)
  const y0 = ShapeUtils.centerY(eggFollower.view)
  const xt = ShapeUtils.centerX(eggTarget.view)
  const yt = ShapeUtils.centerY(eggTarget.view)
  
  const forwardAngle = Math.atan2(yt - y0, xt - x0)
  const deltaPositions: [number, number][] = pipe(
    Array.range(1, Math.floor(Math.PI / pathAccuracy)),
    Array.map((n) => [
      forwardAngle - (n * pathAccuracy), 
      forwardAngle + (n * pathAccuracy),
    ]),
    Array.prepend([forwardAngle]),
    Array.flatten,
    Array.map((angle) => [
      Math.cos(angle) * speed, 
      Math.sin(angle) * speed,
    ]),
  )
  for (const [deltaX, deltaY] of deltaPositions) {
    if (checkEggnemyCollisions(
        x0 + deltaX, 
        y0 + deltaY, 
        eggFollower.settings.hitboxRadius,
        world, 
        otherEggnemies,
    )) { return [deltaX, deltaY] }
  } 
  return [
    Math.cos(forwardAngle + Math.PI) * speed, 
    Math.sin(forwardAngle + Math.PI) * speed,
  ]
}



// updateEggxperience

export const updateEggxperience = (model: Model): Model => 
  ModelUtils.updateGameState(model, {
    exp: model.gameState.totalDefeated,
  })
  


// updateDifficulty

export const updateDifficulty = (model: Model): Model => 
  model.gameState.totalBossesDefeated > model.gameState.difficulty
  ? ModelUtils.updateGameState(model, {
    sfxQueue: Array.append(
      model.gameState.sfxQueue, 
      model.gameSettings.sfx[0]
    ),
    spawnChance: model.gameState.spawnChance 
               + model.gameSettings.spawnChanceIncPerBoss,
    eggnemyTemplates: pipe(
      model.gameState.eggnemyTemplates,
      HashMap.map((template) => 
        Egg.make({
          ...template,
          state: EggState.make({
            ...template.state,
            maxHP: template.state.maxHP + template.settings.HPIncPerLevel,
            currentHP: template.state.maxHP + template.settings.HPIncPerLevel,
            attack: template.state.attack + template.settings.atkIncPerLevel,
            speed: template.state.speed + template.settings.spdIncPerLevel,
          })
        })
      )
    ),
    difficulty: model.gameState.difficulty + 1
  }) : model



// updateSFX

export const updateSFX = (model: Model): ModelCmd<Model, Msg> => ({
  model: ModelUtils.updateGameState(model, {
    sfxQueue: []
  }),
  cmd: Cmd.ofSub(async () => {
    for (const sfx of model.gameState.sfxQueue) {
      new Audio(sfx).play()
    }
  })
})



// moveEgg

export const moveDown = (model: Model) => {
  const egg = model.gameObjects.egg
  const world = model.gameObjects.world
  const deltaY = ShapeUtils.bottom(egg.view) < ShapeUtils.bottom(world.view) 
    ? -egg.state.speed : 0
  return moveObjects(model, 0, deltaY)
}
export  const moveRight = (model: Model) => {
  const egg = model.gameObjects.egg
  const world = model.gameObjects.world
  const deltaX = ShapeUtils.right(egg.view) < ShapeUtils.right(world.view)
    ? -egg.state.speed : 0
  return moveObjects(model, deltaX, 0)
}
export  const moveUp = (model: Model) => {
  const egg = model.gameObjects.egg
  const world = model.gameObjects.world
  const deltaY = ShapeUtils.top(egg.view) > ShapeUtils.top(world.view) 
    ? egg.state.speed : 0
  return moveObjects(model, 0, deltaY)
}
export  const moveLeft = (model: Model) => {
  const egg = model.gameObjects.egg
  const world = model.gameObjects.world
  const deltaX = ShapeUtils.left(egg.view) > ShapeUtils.left(world.view) 
    ? egg.state.speed : 0
  return moveObjects(model, deltaX, 0)
}

export const moveObjects = (model: Model, deltaX: number, deltaY: number) => {
  const world = model.gameObjects.world
  const eggnemies = model.gameObjects.eggnemies
  return ModelUtils.updateGameObjects(model, {
    world: World.make({
      ...world,
      view: OutlinedRect.make({
        ...world.view,
        x: world.view.x + deltaX,
        y: world.view.y + deltaY,
      })
    }),
    eggnemies: Array.map(eggnemies, (eggnemy) =>
      Egg.make({
        ...eggnemy,
        view: Sprite.make({
          ...eggnemy.view,
          x: eggnemy.view.x + deltaX,
          y: eggnemy.view.y + deltaY,
        })
      })
    )
  })
}



// attack

export const attack = (model: Model) => {
  const egg = model.gameObjects.egg
  const eggnemies = model.gameObjects.eggnemies
  const eggnemiesAfterAttack = Array.map(
    eggnemies,
    (eggnemy) => 
      checkCircleCollision(
        ShapeUtils.centerX(egg.view), 
        ShapeUtils.centerY(egg.view),
        egg.settings.range,
        ShapeUtils.centerX(eggnemy.view), 
        ShapeUtils.centerY(eggnemy.view),
        eggnemy.settings.hitboxRadius,
      ) 
      ? damageEgg(model.gameState.ticks, eggnemy, egg.state.attack) 
      : eggnemy
  )
  return ModelUtils.updateGameObjects(model, {
    eggnemies: eggnemiesAfterAttack
  }) 
}



// lvlUp

export const lvlUpHP = (model: Model) => {
  const buffedEggModel = ModelUtils.updateEgg(model, {
    state: EggState.make({
      ...model.gameObjects.egg.state,
      maxHP: model.gameObjects.egg.state.maxHP 
           + model.gameObjects.egg.settings.HPIncPerLevel, 
      currentHP: model.gameObjects.egg.state.currentHP 
               + model.gameObjects.egg.settings.HPIncPerLevel, 
    })
  })
  return ModelUtils.updateGameState(buffedEggModel, {
    sfxQueue: Array.append(
      model.gameState.sfxQueue, 
      model.gameSettings.sfx[1]
    ),
    level: model.gameState.level + 1
  })
}
export const lvlUpAtk = (model: Model) => {
  const buffedEggModel = ModelUtils.updateEgg(model, {
    state: EggState.make({
      ...model.gameObjects.egg.state,
      attack: model.gameObjects.egg.state.attack 
            + model.gameObjects.egg.settings.atkIncPerLevel, 
    })
  })
  return ModelUtils.updateGameState(buffedEggModel, {
    sfxQueue: Array.append(
      model.gameState.sfxQueue, 
      model.gameSettings.sfx[1]
    ),
    level: model.gameState.level + 1,
  })
}
export const lvlUpSpd = (model: Model) => {
  const buffedEggModel = ModelUtils.updateEgg(model, {
    state: EggState.make({
      ...model.gameObjects.egg.state,
      speed: model.gameObjects.egg.state.speed 
           + model.gameObjects.egg.settings.spdIncPerLevel, 
    })
  })
  return ModelUtils.updateGameState(buffedEggModel, {
    sfxQueue: Array.append(
      model.gameState.sfxQueue, 
      model.gameSettings.sfx[1]
    ),
    level: model.gameState.level + 1
  })
}



// restart

export const restart = (model: Model) => {
  
  // record score on leaderboard
  const leaderboardTicks = pipe(
    Array.append(model.gameState.leaderboardTicks, model.gameState.ticks),
    Array.sort(Order.number),
    Array.reverse
  )

  // reset world position
  const oldWorld = model.gameObjects.world
  const world = World.make({
    ...oldWorld,
    view: OutlinedRect.make({
      ...oldWorld.view,
      x: (model.config.screenWidth / 2)
        - (oldWorld.view.width / 2),
      y: (model.config.screenHeight / 2) 
        - (oldWorld.view.height / 2),
    })
  })

  // reset eggnemyTemplates
  const eggnemyTemplates = pipe(
    model.gameState.eggnemyTemplates,
    HashMap.map((template) => 
      Egg.make({
        ...template,
        state: EggState.make({
          ...template.state,
          maxHP: template.settings.initMaxHP,
          currentHP: template.settings.initMaxHP,
          attack: template.settings.initAttack,
          speed: template.settings.initSpeed,
        })
      })
    )
  )

  const eggSettings = model.gameObjects.egg.settings
  return Model.make({
    ...model,
    gameObjects: GameObjects.make({
      ...model.gameObjects,
      world,
      egg: Egg.make({
        ...model.gameObjects.egg,
        state: EggState.make({
          maxHP: eggSettings.initMaxHP,
          attack: eggSettings.initAttack,
          speed: eggSettings.initSpeed,
          currentHP: eggSettings.initMaxHP,
          timeSinceLastDmg: 0,
          isDead: false,
        })
      }),
      eggnemies: spawnEggnemy(
        Array.empty(),
        eggnemyTemplates,
        model.gameSettings.eggnemyTypes[0],
        model.gameSettings.initEggnemyCount,
        world,
      ),
    }),
    gameState: GameState.make({
      sfxQueue: [],
      leaderboardTicks,
      leaderboardEntries: pipe(
        Array.map(Array.range(0, 2), (i) => 
          leaderboardTicks[i] 
          ? `       ${i+1}  ${ticksToMinutes(
              leaderboardTicks[i], model.config.fps
            )}:${ticksToSeconds(
              leaderboardTicks[i], model.config.fps
            )}`
          : `       ${i+1}  --:--`
        ),
        Array.modify(0, String.replace("      ", "Top")),
      ),
      ticks: 0,
      time: "00:00",
      totalDefeated: 0,
      totalBossesSpawned: 0,
      totalBossesDefeated: 0,
      spawnChance: model.gameSettings.initSpawnChance,
      eggnemyTemplates,
      exp: 0,
      level: 1,
      difficulty: 0,
    })
  })
}



// general functions

// used in attack, updateEgg
export const damageEgg = (ticks: number, egg: Egg, attack: number): Egg => {
  const newCurrentHP = egg.state.currentHP - attack
  return Egg.make({
    ...egg,
    state: EggState.make({
      ...egg.state,
      timeSinceLastDmg: ticks,
      currentHP: newCurrentHP > 0 ? newCurrentHP : 0,
      isDead: newCurrentHP > 0 ? false : true
    })
  })
}
  

// used in spawnNormalEggnemy, spawnBossEggnemy, restart
export const spawnEggnemy = (
  eggnemies: readonly Egg[], 
  eggnemyTemplates: HashMap.HashMap<string, Egg>, 
  eggnemyType: string,
  count: number,
  world: World,
) => {
  if (count <= 0) { return eggnemies }
  const newEggnemy = HashMap.unsafeGet(eggnemyTemplates, eggnemyType)
  return Array.appendAll(eggnemies, 
    Array.map(Array.replicate("_", count), () => {
      const [x, y] = findSpawnPoint(newEggnemy, world, eggnemies)
      return Egg.make({
        ...newEggnemy,
        view: Sprite.make({
          ...newEggnemy.view,
          x, 
          y,
          img: newEggnemy.settings.name === "NormalEggnemy" 
          ? newEggnemy.settings.imgs[
            Math.floor(Math.random() * Array.length(newEggnemy.settings.imgs))
          ] : newEggnemy.view.img
        })
      })
    })
  )
}

export const findSpawnPoint = (
  newEggnemy: Egg, 
  world: World, 
  eggnemies: readonly Egg[]
) => { 
  const x = world.view.x 
          + (Math.random() 
          * (world.view.width - newEggnemy.view.width))
  const y = world.view.y 
          + (Math.random() 
          * (world.view.height - newEggnemy.view.height))
  return checkEggnemyCollisions(
    x,
    y,
    newEggnemy.settings.hitboxRadius * 2, 
    // doubles the hitbox radius to further ensure a safe spawn
    world,
    eggnemies,
  ) 
  ? [x, y]
  : findSpawnPoint(newEggnemy, world, eggnemies)
}

// used in pathfind, findSpawnPoint
export const checkEggnemyCollisions = (
  x0: number, 
  y0: number, 
  hitboxRadius: number,
  world: World, 
  eggnemies: readonly Egg[]
) => 
  checkCircInRect(x0, y0, hitboxRadius, world.view) && 
  Array.every(eggnemies, (eggnemy) => 
    !checkCircleCollision(
      x0, 
      y0, 
      hitboxRadius, 
      ShapeUtils.centerX(eggnemy.view),
      ShapeUtils.centerY(eggnemy.view),
      eggnemy.settings.hitboxRadius,
    ) 
  )



// collision checkers

export const checkCircleCollision = (
  cx1: number, cy1: number, r1: number, 
  cx2: number, cy2: number, r2: number,
): boolean => 
  (((cx2 - cx1) ** 2) + ((cy2 - cy1) ** 2)) < ((r1 + r2) ** 2)

export const checkCircInRect = (
  cx: number,
  cy: number,
  radius: number,
  rect: Rectangle | OutlinedRect | Sprite,
): boolean => 
     cy + radius <= ShapeUtils.bottom(rect) 
  && cx + radius <= ShapeUtils.right(rect)
  && cy - radius >= ShapeUtils.top(rect) 
  && cx - radius >= ShapeUtils.left(rect) 
