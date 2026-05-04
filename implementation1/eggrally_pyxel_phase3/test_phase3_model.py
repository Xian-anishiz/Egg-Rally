from __future__ import annotations

from project_types import EggHero, Eggnemy
from model import Model
from view import View
import math
import json

# Initialize Constants
worldSide = 1600
screenWidth = 320
screenHeight = 240
fps = 30
with open("settings.json", "r") as f:
    settings = json.load(f)

egg_hero_init_attrs: dict[str, int] = {
    "width": 16,
    "height": 16,
    "cur_hp": 20,
    "max_hp": 20,
    "color": 3,
    "speed": 3,
    "range": 30,
    "damage": 1,
    "invinsibilityTime": 0
}

eggnemy_init_attrs: dict[str, int] = {
    "width": 12,
    "height": 12,
    "cur_hp": 2,
    "max_hp": 2,
    "color": 15,
    "speed": 1,
    "damage": 1,
}


class TestModel():
    def test_init_state(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        assert initModel.egg_hero == EggHero(792, 792, **egg_hero_init_attrs)
        assert len(initModel.eggnemies) == initModel.initial_eggnemy_number


class TestUpdateInnerFunctions():
    def test_is_in_contact(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initEggHero = EggHero(200, 200, **egg_hero_init_attrs)
        initEggnemyInContact = Eggnemy(195, 195, **eggnemy_init_attrs)
        initEggNemyNotInContact = Eggnemy(160, 160, **eggnemy_init_attrs)

        assert initModel.is_in_contact(initEggHero, initEggnemyInContact)
        assert not initModel.is_in_contact(initEggHero, initEggNemyNotInContact)

    def test_bound_controller(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initEggHeroWithinBounds = EggHero(200, 200, **egg_hero_init_attrs)
        initEggHeroOutsideLeftBound = EggHero(1, 100, **egg_hero_init_attrs)
        initEggHeroOutsideUpperBound = EggHero(100, 1, **egg_hero_init_attrs)
        initEggHeroOutsideRightBound = EggHero(1559, 100, **egg_hero_init_attrs   )
        initEggHeroOutsideLowerBound = EggHero(100, 1559, **egg_hero_init_attrs)

        initModel.bound_controller(initEggHeroWithinBounds)
        assert initEggHeroWithinBounds.x == 200 and initEggHeroWithinBounds.y == 200

        initModel.bound_controller(initEggHeroOutsideLeftBound)
        assert initEggHeroOutsideLeftBound.x == 26 and initEggHeroOutsideLeftBound.y == 100

        initModel.bound_controller(initEggHeroOutsideUpperBound)
        assert initEggHeroOutsideUpperBound.x == 100 and initEggHeroOutsideUpperBound.y == 26

        initModel.bound_controller(initEggHeroOutsideRightBound)
        assert initEggHeroOutsideRightBound.x == 1558 and initEggHeroOutsideRightBound.y == 100

        initModel.bound_controller(initEggHeroOutsideLowerBound)
        assert initEggHeroOutsideLowerBound.x == 100 and initEggHeroOutsideLowerBound.y == 1558

    def test_in_egg_hero_radius(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initEggHero = EggHero(200, 200, **egg_hero_init_attrs)

        outside_radius_x_loc = 150
        outside_radius_y_loc = 150
        inside_radius_x_loc = 190
        inside_radius_y_loc = 190

        assert not initModel.in_egg_hero_radius(initEggHero, outside_radius_x_loc, outside_radius_y_loc, initEggHero.range)
        assert not initModel.in_egg_hero_radius(initEggHero, outside_radius_x_loc, inside_radius_y_loc, initEggHero.range)
        assert initModel.in_egg_hero_radius(initEggHero, inside_radius_x_loc, inside_radius_y_loc, initEggHero.range)

    def test_pathfind(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initEggHero = EggHero(10, 10, **egg_hero_init_attrs)
        initAlignedEggnemy = Eggnemy(12, 12, **eggnemy_init_attrs)

        aligned_result = initModel.pathfind(initEggHero, initAlignedEggnemy)
        assert math.isclose(aligned_result[0], 1, abs_tol=1e-9) and math.isclose(aligned_result[1], 0, abs_tol=1e-9) 

        # horizontal and vertical movements
        initNorthEggnemy = Eggnemy(12, 2, **eggnemy_init_attrs)
        initEastEggnemy = Eggnemy(22, 12, **eggnemy_init_attrs)
        initWestEggnemy = Eggnemy(2, 12, **eggnemy_init_attrs)
        initSouthEggnemy = Eggnemy(12, 22, **eggnemy_init_attrs)
        
        north_result = initModel.pathfind(initEggHero, initNorthEggnemy)
        assert math.isclose(north_result[0],0,abs_tol=1e-9) and math.isclose(north_result[1],1,abs_tol=1e-9)
        east_result = initModel.pathfind(initEggHero, initEastEggnemy)
        assert math.isclose(east_result[0],-1,abs_tol=1e-9) and math.isclose(east_result[1],0,abs_tol=1e-9)
        west_result = initModel.pathfind(initEggHero, initWestEggnemy)
        assert math.isclose(west_result[0],1,abs_tol=1e-9) and math.isclose(west_result[1],0,abs_tol=1e-9)
        south_result = initModel.pathfind(initEggHero, initSouthEggnemy)
        assert math.isclose(south_result[0],0,abs_tol=1e-9) and math.isclose(south_result[1],-1,abs_tol=1e-9)

        # correct directions
        initNorthEastEggnemy = Eggnemy(7, 17, **eggnemy_init_attrs)
        initNorthWestEggnemy = Eggnemy(7, 7, **eggnemy_init_attrs)
        initSouthEastEggnemy = Eggnemy(17, 17, **eggnemy_init_attrs)
        initSouthWestEggnemy = Eggnemy(17, 7, **eggnemy_init_attrs)

        northeast_result = initModel.pathfind(initEggHero, initNorthEastEggnemy)
        assert northeast_result[0] > 0 and northeast_result[1] < 0
        northwest_result = initModel.pathfind(initEggHero, initNorthWestEggnemy)
        assert northwest_result[0] > 0 and northwest_result[1] > 0
        southeast_result = initModel.pathfind(initEggHero, initSouthEastEggnemy)
        assert southeast_result[0] < 0 and southeast_result[1] < 0
        southwest_result = initModel.pathfind(initEggHero, initSouthWestEggnemy)
        assert southwest_result[0] < 0 and southwest_result[1] > 0

    def test_remove_dead_eggnemies(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initEggnemies: list[Eggnemy] = []
        for _ in range(10):
            initEggnemies.append(Eggnemy(0,0,**eggnemy_init_attrs))
            
        # no dead
        copy1 = initEggnemies.copy()
        assert initModel.remove_dead_eggnemies(copy1) == (copy1)

        # some dead
        copy2 = initEggnemies.copy()
        result2: list[Eggnemy] = []
        for i in range(5):
            copy2[i].cur_hp = 0
        for i in range(5,10):
            result2.append(copy2[i])
        assert initModel.remove_dead_eggnemies(copy1) == (result2)

        # all dead
        copy3 = initEggnemies.copy()
        result3: list[Eggnemy] = []
        for i in range(10):
            copy3[i].cur_hp = 0
        assert initModel.remove_dead_eggnemies(copy1) == (result3)

    def test_reset(self):
        initModel = Model(worldSide, worldSide, fps, settings)

        # Simulate game over
        initModel.is_boss_dead = True
        initModel.is_game_over = True

        initModel.reset()

        assert not initModel.is_boss_dead
        assert not initModel.is_game_over

class TestUpdate():
    def test_egg_hero_dies(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initView = View(screenWidth, screenHeight, settings)
        initDeadEggHero = EggHero(200, 200, 16, 16, 0, 20, 3, 3, 39, 1, 0)
        initModel.egg_hero = initDeadEggHero

        initModel.update(initView)
        assert initModel.is_egg_dead
        assert initModel.is_game_over
        assert initModel.leaderboard_finalized

    def test_defeated_boss_eggnemy(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initView = View(screenWidth, screenHeight, settings)
        initModel.seconds_passed = 3
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        assert initModel.is_game_over
        assert initModel.leaderboard_finalized
        assert initModel.leaderboards_tick[0] != float("inf")

    def test_is_game_over(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initView = View(screenWidth, screenHeight, settings)

        # Either Egg Hero or Boss Eggnemy Dead
        initModel.is_egg_dead = True
        initModel.is_boss_dead = False
        initModel.update(initView)
        assert initModel.is_game_over

        initModel.is_egg_dead = False
        initModel.is_boss_dead = True
        initModel.update(initView)
        assert initModel.is_game_over

        # Both Egg Hero and Boss Eggnemy Dead
        initModel.is_egg_dead = True
        initModel.is_boss_dead = True
        initModel.update(initView)
        assert initModel.is_game_over

    def test_leaderboard_sort(self):
        initModel = Model(worldSide, worldSide, fps, settings)
        initView = View(screenWidth, screenHeight, settings)
        
        # First run
        initModel.seconds_passed = 54
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        initModel.reset()

        assert initModel.leaderboards_tick == [54, float('inf'), float('inf')]

        # Second run
        initModel.seconds_passed = 24
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        initModel.reset()

        assert initModel.leaderboards_tick == [24, 54, float('inf')]

        # Third run
        initModel.minutes_passed = 1
        initModel.seconds_passed = 11
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        initModel.reset()

        assert initModel.leaderboards_tick == [24, 54, 71]

        # Fourth run, greater time than top 3
        initModel.minutes_passed = 2
        initModel.seconds_passed = 2
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        initModel.reset()

        assert initModel.leaderboards_tick == [24, 54, 71]

        # Fifth run, two same values
        initModel.seconds_passed = 24
        initModel.is_boss_spawned = True
        initModel.boss_eggnemies = []

        initModel.update(initView)
        initModel.reset()

        assert initModel.leaderboards_tick == [24, 24, 54]
