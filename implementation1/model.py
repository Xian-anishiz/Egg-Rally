from __future__ import annotations
from project_types import EggHero, Eggnemy, BossEggnemy, EggnemyT
from typing import Generic, cast
from view import PyxelInputHandler
from collections.abc import Sequence
import random
import math
from abc import ABC, abstractmethod

class GameLogicManager:
    def __init__(self) -> None:
        self._is_game_over = False
        self._is_paused = False
        self._is_leveling_up = False
        self._is_egg_dead = False
        self._is_new_boss_killed = False

    def should_level_up(self, max_exp_trigger: int, lvl_up_trigger: int) -> bool:
        return (max_exp_trigger >= lvl_up_trigger and not self._is_leveling_up)
        
    def action_done(self) -> None:
        self._is_paused = False
        self._is_leveling_up = False

    def should_spawn_boss(self, boss_trigger: int, dead_eggnemies: int) -> bool:
        return dead_eggnemies >= boss_trigger

    def should_spawn_enemy(self, base_chance: int, game_time: int, max_enemies: int, alive_enemies: int) -> bool:
        chance = min(base_chance+(game_time*0.01), 2.5)
        return (random.randint(0, 100) < chance and alive_enemies < max_enemies)

    def pathfind(self, dy: float, dx: float, speed: int) -> tuple[float, float]:
        if dy == dx == 0:
            return (0,0)
        angle = math.atan2(dy,
                           dx)
        return (math.cos(angle)*speed, math.sin(angle)*speed)

    def killed_enemy_handler(self, eggnemies: list[EggnemyT], egg_hero: EggHero) -> tuple[list[EggnemyT], int]:
        new_eggnemies: list[EggnemyT] = []
        dead_count = 0
        for eggnemy in eggnemies:
            if eggnemy.cur_hp > 0:
                new_eggnemies.append(eggnemy)
            else:
                dead_count += 1
                egg_hero.eggxperience += 1
        return new_eggnemies, dead_count
    
    @property
    def is_paused(self) -> bool:
        return self._is_paused

    @property
    def is_leveling_up(self) -> bool:
        return self._is_leveling_up

    @property
    def is_game_over(self) -> bool:
        return self._is_game_over
    
    @property
    def is_egg_dead(self) -> bool:
        return self._is_egg_dead
    
    @property
    def is_new_boss_killed(self) -> bool:
        return self._is_new_boss_killed
    
    @is_paused.setter
    def is_paused(self, value: bool) -> None:
        self._is_paused = value

    @is_leveling_up.setter
    def is_leveling_up(self, value: bool) -> None:
        self._is_leveling_up = value

    @is_game_over.setter
    def is_game_over(self, value: bool) -> None:
        self._is_game_over = value
    
    @is_egg_dead.setter
    def is_egg_dead(self, value: bool) -> None:
        self._is_egg_dead = value
    
    @is_new_boss_killed.setter
    def is_new_boss_killed(self, value: bool) -> None:
        self._is_new_boss_killed = value

class PlayerManager:
    def __init__(self, width: int, height:int, init_attrs: dict[str, int]) -> None:
        self._egg_hero = EggHero(width//2,
                                 height//2,
                                 **init_attrs)
        self._egg_hero_level = 1
    
    def invinsibility_handler(self):
        if self._egg_hero.invinsibilityTime > 0:
            self._egg_hero.invinsibilityTime -= 1

    def player_movement_handler(self, input_handler: PyxelInputHandler) -> None:
        if input_handler.is_key_w_pressed() or input_handler.is_up_arrow_pressed():
            self._egg_hero.y -= self._egg_hero.speed
        if input_handler.is_key_a_pressed() or input_handler.is_left_arrow_pressed():
            self._egg_hero.x -= self._egg_hero.speed
        if input_handler.is_key_s_pressed() or input_handler.is_down_arrow_pressed():
            self._egg_hero.y += self._egg_hero.speed
        if input_handler.is_key_d_pressed() or input_handler.is_right_arrow_pressed():
            self._egg_hero.x += self._egg_hero.speed

    @property
    def egg_hero(self) -> EggHero:
        return self._egg_hero
    
    @property
    def egg_hero_level(self) -> int:
        return self._egg_hero_level
    
    @egg_hero_level.setter
    def egg_hero_level(self, value: int) -> None:
        self._egg_hero_level = value
    
class EggnemySpawnManager:
    def __init__(self, gameplay: dict[str,int]) -> None:
        self._contact_manager = ContactManager()
        self._killed_bosses = 0
        self._hp_increase_scale: float = gameplay["HPIncreaseScale"]
        self._atk_increase_scale: float = gameplay["atkIncreaseScale"]
        self._spd_increase_scale: float = gameplay["spdIncreaseScale"]
        pass

    def increase_kill_count(self, kill_count:int) -> None:
        if kill_count<0:
            return
        self._killed_bosses += kill_count

    def scale_stats(self, base_attrs: dict[str,int]) -> tuple[int,int,int,int]:
        new_cur_hp = int(base_attrs["cur_hp"] + (self._hp_increase_scale * self._killed_bosses))
        new_max_hp = int(base_attrs["max_hp"] + (self._hp_increase_scale * self._killed_bosses))
        new_atk = int(base_attrs["attack"] + (self._atk_increase_scale * self._killed_bosses))
        new_spd = int(base_attrs["speed"] + (self._spd_increase_scale * self._killed_bosses))
        return (new_cur_hp, new_max_hp, new_atk, new_spd)

    def eggnemy_loc_randomizer(self, 
                               width: int, 
                               height: int, 
                               safe_spawn_radius:int, 
                               egg_hero: EggHero) -> tuple[int, int]:
        rand_x_pos = random.randint(0, width)
        rand_y_pos = random.randint(0, height)
        while self._contact_manager.in_egg_hero_radius(egg_hero, rand_x_pos, rand_y_pos, safe_spawn_radius):
            rand_x_pos = random.randint(0, width)
            rand_y_pos = random.randint(0, height)

        return (rand_x_pos, rand_y_pos)
    
    def spawn_eggnemy(self, 
                      enemy_type: type[EggnemyT], 
                      egg_hero: EggHero, 
                      attrs: dict[str, int],
                      width: int,
                      height: int,
                      safe_spawn_radius: int) -> EggnemyT:
        rand_x_pos, rand_y_pos = self.eggnemy_loc_randomizer(width,
                                                             height,
                                                             safe_spawn_radius,
                                                             egg_hero)
        return enemy_type(
            rand_x_pos,
            rand_y_pos,
            **attrs
        )
    
    @property
    def killed_bosses(self) -> int:
        return self._killed_bosses
    
class EggnemyManager(ABC, Generic[EggnemyT]):
    def __init__(self, 
                 width: int, 
                 height:int, 
                 init_attrs: dict[str, int], 
                 safe_spawn_radius: int, 
                 egg_hero: EggHero,
                 spawn_manager: EggnemySpawnManager) -> None:
        self._width = width
        self._height = height
        self._safe_spawn_radius = safe_spawn_radius
        self._egg_hero = egg_hero
        self._attrs = init_attrs.copy()
        self._base_attrs = init_attrs.copy()
        self._contact_manager = ContactManager()
        self._eggnemies: list[EggnemyT] = []
        self._spawn_manager = spawn_manager

    @abstractmethod
    def add_enemy(self, egg_hero: EggHero) -> None:
        ...

    def eggnemy_movement_handler(self, egg_hero:EggHero, logic_manager: GameLogicManager) -> None:
        for eggnemy in self._eggnemies:
            dy = egg_hero.mid_y - eggnemy.mid_y
            dx = egg_hero.mid_x - eggnemy.mid_x
            deltaX, deltaY = logic_manager.pathfind(dy, dx, eggnemy.speed)
            eggnemy.x += deltaX
            eggnemy.y += deltaY

    def increase_stats(self):
        [self._attrs['cur_hp'],
        self._attrs['max_hp'],
        self._attrs['attack'],
        self._attrs['speed']] = self._spawn_manager.scale_stats(self._base_attrs)
    
    @property
    def eggnemies(self) -> list[EggnemyT]:
        return self._eggnemies
    
    @eggnemies.setter
    def eggnemies(self, value: list[EggnemyT]) -> None:
        self._eggnemies = value

    @property
    def alive_enemy_count(self) -> int:
        return len(self._eggnemies)

class NormalEggnemyManager(EggnemyManager[Eggnemy]):
    def __init__(self, 
                 width: int, 
                 height:int, 
                 init_attrs: dict[str, int], 
                 safe_spawn_radius: int, 
                 egg_hero: EggHero,
                 spawn_manager: EggnemySpawnManager,
                 init_numbers: int,) -> None:
        super().__init__(width, height, init_attrs, safe_spawn_radius, egg_hero, spawn_manager)
        self._init_numbers = init_numbers

        for _ in range(init_numbers):
            self._eggnemies.append(
                self._spawn_manager.spawn_eggnemy(
                Eggnemy, 
                self._egg_hero, 
                self._attrs,
                self._width,
                self._height,
                self._safe_spawn_radius))
      
    def add_enemy(self, egg_hero: EggHero) -> None:
            self._eggnemies.append(
                self._spawn_manager.spawn_eggnemy(Eggnemy, 
                                   egg_hero, 
                                   self._attrs,
                                   self._width,
                                   self._height,
                                   self._safe_spawn_radius))

class BossEggnemyManager(EggnemyManager[BossEggnemy]):
    def __init__(self, 
                 width: int, 
                 height:int, 
                 init_attrs: dict[str, int], 
                 safe_spawn_radius: int, 
                 egg_hero: EggHero,
                 spawn_manager: EggnemySpawnManager,) -> None:
        super().__init__(width, height, init_attrs, safe_spawn_radius, egg_hero, spawn_manager)

    def add_enemy(self, egg_hero: EggHero) -> None:
        self._eggnemies.append(
            self._spawn_manager.spawn_eggnemy(BossEggnemy, 
                               egg_hero, 
                               self._attrs,
                               self._width,
                               self._height,
                               self._safe_spawn_radius))

class ScoreManager:
    def __init__(self) -> None:
        self._score_counter = 0

    def increase_score(self) -> None:
        self._score_counter += 1

    @property
    def score_counter(self) -> int:
        return self._score_counter

class TimeManager:
    def __init__(self) -> None:
        self._minutes_passed = 0
        self._seconds_passed = 0

    def add_second(self, frame_count:int, fps: int) -> None:
        if frame_count % fps == 0:
            self._seconds_passed += 1

    def add_minute(self) -> None:
        if self._seconds_passed == 60:
            self._seconds_passed = 0
            self._minutes_passed += 1

    def total_seconds(self) -> int:
        return self._minutes_passed*60 + self._seconds_passed
    
    @property
    def seconds_passed(self) -> int:
        return self._seconds_passed
    
    @property
    def minutes_passed(self) -> int:
        return self._minutes_passed

class ContactManager:
    def in_egg_hero_radius(self, 
                           egg_hero: EggHero, 
                           x_loc: float, 
                           y_loc: float, 
                           radius: int) -> bool:
        if not all(map(math.isfinite, [x_loc, y_loc, egg_hero.mid_x, egg_hero.mid_y])):
            return False
        dist = ((x_loc - egg_hero.mid_x)**2 + (y_loc - egg_hero.mid_y)**2)**0.5
        return dist <= radius

    def is_in_contact(self, egg_hero: EggHero, eggnemy: Eggnemy) -> bool:
        return not (
            egg_hero.right < eggnemy.left or
            egg_hero.left > eggnemy.right or
            egg_hero.bottom < eggnemy.top or
            egg_hero.top > eggnemy.bottom
        )
    
    def bound_controller(self, egg_hero: EggHero, 
                         width: int, 
                         height: int,
                         border_x: int, 
                         border_y: int) -> None:
        if egg_hero.left < border_x:
            egg_hero.x = border_x
        if egg_hero.top < border_y:
            egg_hero.y = border_y
        if egg_hero.right > width - border_x:
            egg_hero.x = width - border_x - egg_hero.width
        if egg_hero.bottom > height - border_y:
            egg_hero.y = height - border_y - egg_hero.height

    def prevent_overlap(self, eggnemies: list[Eggnemy]) -> None:
        for i, enemy in enumerate(eggnemies):
            for j, other in enumerate(eggnemies):
                if i == j:
                    continue

                dx = enemy.mid_x - other.mid_x
                dy = enemy.mid_y - other.mid_y
                dist = (dx ** 2 + dy ** 2) ** 0.5

                if dist == 0:
                    continue

                min_dist = (enemy.width + other.width)/2

                if dist < min_dist:
                    overlap = min_dist - dist
                    push_x = (dx / dist) * (overlap / 2)
                    push_y = (dy / dist) * (overlap / 2)

                    enemy.x += push_x
                    enemy.y += push_y
                    other.x -= push_x
                    other.y -= push_y

class LeaderboardManager:
    def __init__(self) -> None:
        self._leaderboards_tick: list[int] = [0,0,0]
        self._leaderboards: list[str] = []
        self._leaderboard_finalized = False

    def leaderboard_parser(self) -> None:
        cache_leaderboard: list[str] = []
        for i in self._leaderboards_tick:
            if i == 0:
                cache_leaderboard.append("--:--")
            else:
                cache_leaderboard.append(f"{(i // 60):02}:{(i % 60):02}")
        self._leaderboards = cache_leaderboard

    def leaderboard_handler(self, total_seconds:int) -> None:
        self._leaderboards_tick.append(total_seconds)
        self._leaderboards_tick.sort(reverse=True)
        self._leaderboards_tick = self._leaderboards_tick[:3]

    @property
    def leaderboards(self) -> list[str]:
        return self._leaderboards
    
    @property
    def leaderboard_finalized(self) -> bool:
        return self._leaderboard_finalized
    
    @leaderboard_finalized.setter
    def leaderboard_finalized(self, value:bool) -> None:
        self._leaderboard_finalized = value

class CombatManager:
    def apply_eggnemy_damage(self, 
                             egg_hero: EggHero, 
                             eggnemies: list[Eggnemy], 
                             contact_manager: ContactManager,
                             fps: int):
        for eggnemy in eggnemies:
            if eggnemy.cur_hp > 0 and contact_manager.is_in_contact(egg_hero, eggnemy) and egg_hero.invinsibilityTime == 0:
                egg_hero.cur_hp -= eggnemy.attack
                egg_hero.invinsibilityTime = fps

    def apply_player_damage(self, 
                            egg_hero: EggHero, 
                            eggnemies: list[Eggnemy], 
                            contact_manager: ContactManager,
                            input_handler: PyxelInputHandler):
        for eggnemy in eggnemies:
            if (eggnemy.cur_hp > 0 and
                contact_manager.in_egg_hero_radius(egg_hero, 
                                                  eggnemy.mid_x, 
                                                  eggnemy.mid_y, 
                                                  egg_hero.range) and 
                (input_handler.was_key_l_pressed() or 
                 input_handler.is_key_l_pressed())):
                eggnemy.cur_hp -= egg_hero.attack

class LevelUpManager:
    def __init__(self, logic_manager: GameLogicManager, input_handler: PyxelInputHandler, gameplay: dict[str,int]) -> None:
        self._logic_manager = logic_manager
        self._input_handler = input_handler
        self._gameplay = gameplay
        self._cur_level = 1
        self._has_leveled_up = False

    def level_up_handler(self, egg_hero:EggHero, max_exp_trigger: int):
        if self._logic_manager.should_level_up(max_exp_trigger, self._gameplay["lvlUpTrigger"]):
            self._cur_level += 1
            self._logic_manager.is_leveling_up = True
            self._logic_manager.is_paused = True
            max_exp_trigger -= self._gameplay["lvlUpTrigger"]

        if (self._input_handler.was_key_1_pressed() or self._input_handler.was_kp_1_pressed()) and self._logic_manager.is_paused:
            egg_hero.cur_hp += self._gameplay["HPEnhancement"]
            egg_hero.max_hp += self._gameplay["HPEnhancement"]
            self._logic_manager.action_done()
        elif (self._input_handler.was_key_2_pressed() or self._input_handler.was_kp_2_pressed()) and self._logic_manager.is_paused:
            egg_hero.attack += self._gameplay["atkEnhancement"]
            self._logic_manager.action_done()
        elif (self._input_handler.was_key_3_pressed() or self._input_handler.was_kp_3_pressed()) and self._logic_manager.is_paused:
            egg_hero.speed += self._gameplay["spdEnhancement"]
            self._logic_manager.action_done()
        return max_exp_trigger

    @property
    def cur_level(self) -> int:
        return self._cur_level
    
    @property
    def has_leveled_up(self) -> bool:
        return self._has_leveled_up
    
    @has_leveled_up.setter
    def has_leveled_up(self, value: bool) -> None:
        self._has_leveled_up = value
    

class GameOverManager:
    def __init__(self, logic_manager: GameLogicManager, leaderboard_manager: LeaderboardManager, time_manager:TimeManager) -> None:
        self._logic_manager = logic_manager
        self._leaderboard_manager = leaderboard_manager
        self._time_manager = time_manager
        self._has_game_ended: bool = False

    def game_over_handler(self, egg_hero: EggHero) -> bool:
        if egg_hero.cur_hp <= 0 and not self._leaderboard_manager.leaderboard_finalized:
            self._logic_manager.is_egg_dead = True
            total_seconds = self._time_manager.total_seconds()
            self._leaderboard_manager.leaderboard_handler(total_seconds)

        if self._logic_manager.is_egg_dead and not self._logic_manager.is_game_over:
            self._logic_manager.is_game_over = True
            if not self._leaderboard_manager.leaderboard_finalized:
                self._leaderboard_manager.leaderboard_parser()
                self._leaderboard_manager.leaderboard_finalized = True

        return self._logic_manager.is_game_over
    
    @property
    def has_game_ended(self) -> bool:
        return self._has_game_ended
    
    @has_game_ended.setter
    def has_game_ended(self, value: bool) -> None:
        self._has_game_ended = value


class EnemyCleanUpManager:
    """
    cast is used since pyright is complaining regarding the return Type of the function
    """
    def __init__(self, logic_manager: GameLogicManager, score_manager: ScoreManager) -> None:
        self._logic_manager = logic_manager
        self._score_manager = score_manager

    def cleanup(self, eggnemy_manager: EggnemyManager[EggnemyT], boss_manager: BossEggnemyManager, egg_hero: EggHero) -> tuple[int, int, list[Eggnemy]]:
        eggnemy_manager.eggnemies, normal_eggnemy_kill_count = self._logic_manager.killed_enemy_handler(eggnemy_manager.eggnemies, egg_hero)
        boss_manager.eggnemies, boss_eggnemy_kill_count = self._logic_manager.killed_enemy_handler(boss_manager.eggnemies, egg_hero)
        dead_count = normal_eggnemy_kill_count + boss_eggnemy_kill_count
        for _ in range(dead_count):
            self._score_manager.increase_score()
        return (dead_count, boss_eggnemy_kill_count, cast(list[Eggnemy], eggnemy_manager.eggnemies + boss_manager.eggnemies))

class Model:
    def __init__(self, world_info: list[int], game_info: list[dict[str, int]], input_handler: PyxelInputHandler) -> None:
        # world_info extraction
        [self._width,
         self._height,
         self._fps,
         self._border_x,
         self._border_y] = world_info
        
        # game_info extraction
        [self._egg_hero_init_attrs,
        self._eggnemy_init_attrs,
        self._boss_init_attrs,
        self._gameplay] = game_info
        
        # Manager Initialization
        self._input_handler = input_handler

        self._leaderboard_manager = LeaderboardManager()
        self._leaderboard_manager.leaderboard_parser()

        self.init_state()

    def init_state(self) -> None:
        # Initializations
        self._logic_manager = GameLogicManager()
        self._player_manager = PlayerManager(self._width, self._height, self._egg_hero_init_attrs)
        self._spawn_manager = EggnemySpawnManager(self._gameplay)
        self._eggnemy_manager = NormalEggnemyManager(self._width, 
                                                   self._height, 
                                                   self._eggnemy_init_attrs,
                                                   self._gameplay["safeSpawnRadius"],
                                                   self._player_manager.egg_hero,
                                                   self._spawn_manager,
                                                   self._gameplay["initialEggnemyNumber"],)
        self._boss_manager = BossEggnemyManager(self._width, 
                                                self._height, 
                                                self._boss_init_attrs, 
                                                self._gameplay["safeSpawnRadius"],
                                                self._player_manager.egg_hero,
                                                self._spawn_manager)
        self._contact_manager = ContactManager()
        self._score_manager = ScoreManager()
        self._time_manager = TimeManager()
        self._combat_manager = CombatManager()
        self._level_up_manager = LevelUpManager(self._logic_manager,self._input_handler, self._gameplay)
        self._game_over_manager = GameOverManager(self._logic_manager,self._leaderboard_manager,self._time_manager)
        self._enemy_clean_up_manager = EnemyCleanUpManager(self._logic_manager,self._score_manager)
        self._all_eggnemies: list[Eggnemy] = []
        self._dead_eggnemies: int = 0
        self._max_exp_trigger: int = 0
        self._frame_count: int = 0

    def update(self):
        egg_hero = self._player_manager.egg_hero
        killed_bosses = self._spawn_manager.killed_bosses

        # Level up SFX
        if self._player_manager.egg_hero_level < self._level_up_manager.cur_level:
            self._player_manager.egg_hero_level = self._level_up_manager.cur_level
            self._level_up_manager.has_leveled_up = True
        else:
            self._level_up_manager.has_leveled_up = False

        # Remove dead eggnemies, experience handler
        dead_count, dead_bosses, self._all_eggnemies = self._enemy_clean_up_manager.cleanup(self._eggnemy_manager,self._boss_manager, egg_hero)
        self._dead_eggnemies += dead_count
        self._max_exp_trigger += dead_count

        # Enemy stat increase handler
        if dead_bosses > 0:
            self._spawn_manager.increase_kill_count(dead_bosses)
            self._eggnemy_manager.increase_stats()
            self._boss_manager.increase_stats()

        if killed_bosses < self._spawn_manager.killed_bosses:
            self._logic_manager.is_new_boss_killed = True
        else: 
            self._logic_manager.is_new_boss_killed = False

        self._max_exp_trigger = self._level_up_manager.level_up_handler(egg_hero, self._max_exp_trigger)

        if self._logic_manager.is_paused:
            return

        if self._game_over_manager.has_game_ended != self._logic_manager.is_game_over:
            self._game_over_manager.has_game_ended = self._logic_manager.is_game_over

        if self._game_over_manager.game_over_handler(egg_hero):
            return

        # Spawn Boss
        if self._logic_manager.should_spawn_boss(self._gameplay["bossEggnemyTrigger"],
                                                 self._dead_eggnemies):
            self._boss_manager.add_enemy(egg_hero)
            self._dead_eggnemies -= self._gameplay["bossEggnemyTrigger"]

        # Spawn eggnemies, max set to 50 to prevent lag
        if self._logic_manager.should_spawn_enemy(self._gameplay["eggnemySpawnChance"], 
                                                  self._time_manager.total_seconds(),
                                                  self._gameplay["maxEggnemyNumber"],
                                                  self._eggnemy_manager.alive_enemy_count):
            self._eggnemy_manager.add_enemy(egg_hero)

        # Damage from eggnemy
        self._combat_manager.apply_eggnemy_damage(egg_hero,
                                                 self._all_eggnemies,
                                                 self._contact_manager,
                                                 self._fps)

        # Damage to eggnemy
        self._combat_manager.apply_player_damage(egg_hero,
                                                 self._all_eggnemies,
                                                 self._contact_manager,
                                                 self._input_handler)

        # Egg movement
        self._player_manager.player_movement_handler(self._input_handler)

        # Prevent eggnemy overlap
        self._contact_manager.prevent_overlap(self._all_eggnemies)

        # Eggnemy movement
        self._eggnemy_manager.eggnemy_movement_handler(egg_hero, self._logic_manager)
        self._boss_manager.eggnemy_movement_handler(egg_hero, self._logic_manager)

        # Ensures the egg does not stay out of bounds
        self._contact_manager.bound_controller(self._player_manager.egg_hero,
                                               self._width,
                                               self._height,
                                               self._border_x,
                                               self._border_y)

        self._frame_count += 1

        self._player_manager.invinsibility_handler()

        # Start Timer
        self._time_manager.add_second(self._frame_count, self._fps)
        self._time_manager.add_minute()

    def reset(self):
        self.init_state()
        self._leaderboard_manager.leaderboard_finalized = False

    @property
    def fps(self):
        return self._fps

    @property
    def egg_hero(self):
        return self._player_manager.egg_hero
    
    @property
    def is_egg_dead(self):
        return self._logic_manager.is_egg_dead

    @property
    def is_game_over(self):
        return self._logic_manager.is_game_over

    @property
    def is_paused(self):
        return self._logic_manager.is_paused

    @property
    def eggnemies(self) -> Sequence[Eggnemy]:
        return self._eggnemy_manager.eggnemies
    
    @property
    def boss_eggnemies(self) -> Sequence[BossEggnemy]:
        return self._boss_manager.eggnemies

    @property
    def score_counter(self) -> str:
        return str(self._score_manager.score_counter)

    @property
    def minutes_passed(self):
        return self._time_manager.minutes_passed

    @property
    def seconds_passed(self):
        return self._time_manager.seconds_passed

    @property
    def leaderboards(self):
        return self._leaderboard_manager.leaderboards
    
    @property
    def is_new_boss_killed(self):
        return self._logic_manager.is_new_boss_killed
    
    @property
    def is_leveling_up(self):
        return self._logic_manager.is_leveling_up
    
    @property
    def has_leveled_up(self):
        return self._level_up_manager.has_leveled_up
    
    @property
    def has_game_ended(self):
        return self._game_over_manager.has_game_ended