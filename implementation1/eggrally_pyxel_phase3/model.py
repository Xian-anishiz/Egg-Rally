from __future__ import annotations
from project_types import EggHero, Eggnemy, BossEggnemy, EggnemyT
from view import View
from collections.abc import Sequence
import random
import math


class Model:
    def __init__(self, width: int, height: int, fps: int, settings: dict[str, dict[str, int]]) -> None:
        # General constants / does not change when restarting run
        self._width = width
        self._height = height
        self._fps = fps
        self._settings = settings
        self._leaderboards_tick: list[int|float] = [float('inf'),float('inf'),float('inf')]
        self._leaderboards: list[str] = []
        self.leaderboard_parser()
        self.init_state()

    def init_state(self) -> None:
        # Egg hero attrs
        self._egg_hero_init_attrs = {
            "width": self._settings["egg"]["width"],
            "height": self._settings["egg"]["height"],
            "cur_hp": self._settings["egg"]["maxHP"],
            "max_hp": self._settings["egg"]["maxHP"],
            "color": self._settings["egg"]["color"],
            "speed": self._settings["egg"]["speed"],
            "range": self._settings["egg"]["range"],
            "damage": self._settings["egg"]["damage"],
            "invinsibilityTime": 0,
        }
        self._safe_spawn_radius = self._settings["egg"]["safeSpawnRadius"]

        # Eggnemy attrs
        self._eggnemy_init_attrs = {
            "width": self._settings["eggnemy"]["width"],
            "height": self._settings["eggnemy"]["height"],
            "cur_hp": self._settings["eggnemy"]["maxHP"],
            "max_hp": self._settings["eggnemy"]["maxHP"],
            "color": self._settings["eggnemy"]["color"],
            "speed": self._settings["eggnemy"]["speed"],
            "damage": self._settings["eggnemy"]["damage"],
        }
        self._initial_eggnemy_number = self._settings["eggnemy"]["initialEnemyNumber"]

        # Boss eggnemy attrs
        self._boss_eggnemy_init_attrs = {
            "width": self._settings["boss"]["width"],
            "height": self._settings["boss"]["height"],
            "cur_hp": self._settings["boss"]["maxHP"],
            "max_hp": self._settings["boss"]["maxHP"],
            "color": self._settings["boss"]["color"],
            "speed": self._settings["boss"]["speed"],
            "damage": self._settings["boss"]["damage"],
        }
        self._boss_eggnemy_trigger = self._settings["boss"]["trigger"]

        # Border constants
        self._border_x = self._settings["border"]["x"] + 1
        self._border_y = self._settings["border"]["y"] + 1

        # Initializations
        self._egg_hero = EggHero((self._width//2) - (self._settings["egg"]["width"]//2),
                                 (self._height//2) -
                                 (self._settings["egg"]["height"]//2),
                                 **self._egg_hero_init_attrs)
        self._eggnemies: list[Eggnemy] = []
        for i in range(self._initial_eggnemy_number):
            self._eggnemies.append(self.spawn_eggnemy(
                Eggnemy, self._egg_hero, self._eggnemy_init_attrs))
            i += 1
        self._boss_eggnemies: list[BossEggnemy] = []
        self._all_eggnemies: list[Eggnemy] = []
        self._score_counter = 0
        self._dead_eggnemies = 0
        self._frame_count = 0
        self._minutes_passed = 0
        self._seconds_passed = 0
        self._enemy_spawn_chance = 0.03
        self._is_egg_dead = False
        self._is_boss_dead = False
        self._is_boss_spawned = False
        self._is_game_over = False
        self._leaderboard_finalized = False

    def update(self, view: View):
        """
        remove dead eggnemies does not count killed boss eggnemies yet
        self._dead_eggnemies are used for spawning boss based on number of eggnemies killed
        note: victory is not centered
        """
        egg_hero = self._egg_hero

        if egg_hero.cur_hp == 0:
            self.leaderboard_parser()
            self._is_egg_dead = True

        if self._is_boss_spawned and len(self._boss_eggnemies) == 0:
            self._is_boss_dead = True
            if not self._leaderboard_finalized:
                total_seconds = self.minutes_passed*60 + self.seconds_passed
                self._leaderboards_tick.append(total_seconds)
                self._leaderboards_tick.sort()
                self._leaderboards_tick = self._leaderboards_tick[:3]

        if self._is_egg_dead or self._is_boss_dead:
            self._is_game_over = True

        if self._is_game_over:
            if not self._leaderboard_finalized:
                self.leaderboard_parser()
                self._leaderboard_finalized = True
            return

        # Remove dead eggnemies
        self._eggnemies = self.remove_dead_eggnemies(self._eggnemies)
        self._boss_eggnemies = self.remove_dead_eggnemies(self._boss_eggnemies)
        self._all_eggnemies: list[Eggnemy] = self._eggnemies + \
            self._boss_eggnemies

        # Spawn Boss, ensures only 1 boss will be spawned in this phase
        if (not self._is_boss_spawned and
            self._dead_eggnemies >= self._boss_eggnemy_trigger
            and len(self._boss_eggnemies) < 1
            ):
            self._boss_eggnemies.append(self.spawn_eggnemy(
                BossEggnemy, egg_hero, self._boss_eggnemy_init_attrs))
            self._is_boss_spawned = True
            self._dead_eggnemies %= self._boss_eggnemy_trigger

        # Spawn eggnemies
        if self.is_enemy_spawned(self._enemy_spawn_chance, self._seconds_passed):
            self._eggnemies.append(self.spawn_eggnemy(
                Eggnemy, egg_hero, self._eggnemy_init_attrs))

        # Damage from eggnemy
        for eggnemy in self._all_eggnemies:
            if self.is_in_contact(egg_hero, eggnemy) and egg_hero.invinsibilityTime == 0:
                egg_hero.cur_hp -= eggnemy.damage
                egg_hero.invinsibilityTime = self._fps

        # Damage to eggnemy
        for eggnemy in self._all_eggnemies:
            if self.in_egg_hero_radius(egg_hero, eggnemy.mid_x, eggnemy.mid_y, egg_hero.range) and (view.was_key_l_pressed() or view.is_key_l_pressed()):
                eggnemy.cur_hp -= 1

        # Egg movement
        if view.is_key_w_pressed() or view.is_up_arrow_pressed():
            egg_hero.y -= egg_hero.speed
        if view.is_key_a_pressed() or view.is_left_arrow_pressed():
            egg_hero.x -= egg_hero.speed
        if view.is_key_s_pressed() or view.is_down_arrow_pressed():
            egg_hero.y += egg_hero.speed
        if view.is_key_d_pressed() or view.is_right_arrow_pressed():
            egg_hero.x += egg_hero.speed

        # Eggnemy movement
        for eggnemy in self._all_eggnemies:
            deltaX, deltaY = self.pathfind(egg_hero, eggnemy)
            eggnemy.x += deltaX
            eggnemy.y += deltaY

        # Ensures the egg does not stay out of bounds
        self.bound_controller(egg_hero)

        self._frame_count += 1

        if egg_hero.invinsibilityTime != 0:
            egg_hero.invinsibilityTime -= 1
        else:
            egg_hero.invinsibilityTime = self._fps

        # Start Timer
        if self._frame_count % self._fps == 0:
            self._seconds_passed += 1

        if self._seconds_passed == 60:
            self._seconds_passed = 0
            self._minutes_passed += 1

    def leaderboard_parser(self):
        cache_leaderboard: list[str] = []
        for i in self._leaderboards_tick:
            if i == float('inf'):
                cache_leaderboard.append("--:--")
            else:
                cache_leaderboard.append(f"{(i // 60):02}:{(i % 60):02}")
        self._leaderboards = cache_leaderboard

    def is_in_contact(self, egg_hero: EggHero, eggnemy: Eggnemy):
        return not (
            egg_hero.right < eggnemy.left or
            egg_hero.left > eggnemy.right or
            egg_hero.bottom < eggnemy.top or
            egg_hero.top > eggnemy.bottom
        )

    def bound_controller(self, egg_hero: EggHero) -> None:
        if egg_hero.left < self._border_x:
            egg_hero.x = self._border_x
        if egg_hero.top < self._border_y:
            egg_hero.y = self._border_y
        if egg_hero.right > self._width - self._border_x:
            egg_hero.x = self._width - self._border_x - egg_hero.width
        if egg_hero.bottom > self._height - self._border_y:
            egg_hero.y = self._height - self._border_y - egg_hero.height

    def in_egg_hero_radius(self, egg_hero: EggHero, x_loc: float, y_loc: float, radius: int) -> int:
        dist = ((x_loc - egg_hero.mid_x)**2 + (y_loc - egg_hero.mid_y)**2)**0.5
        return dist <= radius

    def eggnemy_loc_randomizer(self, egg_hero: EggHero) -> tuple[int, int]:
        rand_x_pos = random.randint(0, self._width)
        rand_y_pos = random.randint(0, self._height)
        while self.in_egg_hero_radius(egg_hero, rand_x_pos, rand_y_pos, self._safe_spawn_radius):
            rand_x_pos = random.randint(0, self._width)
            rand_y_pos = random.randint(0, self._height)

        return (rand_x_pos, rand_y_pos)

    def spawn_eggnemy(self, enemy_type: type[EggnemyT], egg_hero: EggHero, attrs: dict[str, int]):
        rand_x_pos, rand_y_pos = self.eggnemy_loc_randomizer(egg_hero)
        return enemy_type(
            rand_x_pos,
            rand_y_pos,
            **attrs
        )

    def pathfind(self, egg_hero: EggHero, eggnemy: Eggnemy) -> tuple[float, float]:
        angle = math.atan2(egg_hero.mid_y - eggnemy.mid_y,
                           egg_hero.mid_x - eggnemy.mid_x)
        return (math.cos(angle)*eggnemy.speed, math.sin(angle)*eggnemy.speed)

    def remove_dead_eggnemies(self, eggnemies: list[EggnemyT]):
        new_eggnemies: list[EggnemyT] = []
        for eggnemy in eggnemies:
            if eggnemy.cur_hp > 0:
                new_eggnemies.append(eggnemy)
            else:
                self._score_counter += 1
                self._dead_eggnemies += 1
        return new_eggnemies

    # increases probability with time
    def is_enemy_spawned(self, base_chance: float, game_time: int) -> bool:
        chance = min(base_chance+(game_time*0.001), 0.25)
        return random.random() < chance
    
    def reset(self):
        self.init_state()

    @property
    def width(self):
        return self._width

    @property
    def height(self):
        return self._height

    @property
    def fps(self):
        return self._fps

    @property
    def egg_hero(self):
        return self._egg_hero

    @property
    def eggnemies(self) -> Sequence[Eggnemy]:
        return self._eggnemies

    @property
    def boss_eggnemies(self) -> Sequence[BossEggnemy]:
        return self._boss_eggnemies

    @property
    def all_eggnemies(self) -> Sequence[Eggnemy]:
        return self._all_eggnemies

    @property
    def score_counter(self) -> str:
        return str(self._score_counter)

    @property
    def minutes_passed(self):
        return self._minutes_passed

    @property
    def seconds_passed(self):
        return self._seconds_passed

    @property
    def is_boss_dead(self):
        return self._is_boss_dead

    @property
    def is_game_over(self):
        return self._is_game_over
    
    @property
    def leaderboards(self):
        return self._leaderboards
    
    @property
    def initial_eggnemy_number(self):
        return self._initial_eggnemy_number
    
    @property
    def leaderboard_finalized(self):
        return self._leaderboard_finalized
    
    @property
    def is_boss_spawned(self):
        return self._is_boss_spawned
    
    @property
    def leaderboards_tick(self):
        return self._leaderboards_tick
    
    @property
    def is_egg_dead(self):
        return self._is_egg_dead
    
    @is_boss_dead.setter
    def is_boss_dead(self, value: bool):
        self._is_boss_dead = value

    @is_game_over.setter
    def is_game_over(self, value: bool):
        self._is_game_over = value

    @egg_hero.setter
    def egg_hero(self, value: EggHero):
        self._egg_hero = value

    @is_boss_spawned.setter
    def is_boss_spawned(self, value: bool):
        self._is_boss_spawned = value

    @seconds_passed.setter
    def seconds_passed(self, value: int):
        self._seconds_passed = value

    @boss_eggnemies.setter
    def boss_eggnemies(self, value: list[BossEggnemy]):
        self._boss_eggnemies = value

    @is_egg_dead.setter
    def is_egg_dead(self, value: bool):
        self._is_egg_dead = value

    @minutes_passed.setter
    def minutes_passed(self, value: int):
        self._minutes_passed = value