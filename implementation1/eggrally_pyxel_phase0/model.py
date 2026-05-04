from __future__ import annotations
from project_types import EggHero, Eggnemy
from view import View
from collections.abc import Sequence
import random
import math


class Model:
    def __init__(self, width: int, height: int, fps: int, settings: dict[str, dict[str, int]]) -> None:
        # General constants
        self._width = width
        self._height = height
        self._fps = fps

        # Egg hero attrs
        self._egg_hero_init_attrs = {
            "width": settings["egg"]["width"],
            "height": settings["egg"]["height"],
            "cur_hp": settings["egg"]["maxHP"],
            "max_hp": settings["egg"]["maxHP"],
            "color": settings["egg"]["color"],
            "speed": settings["egg"]["speed"],
            "range": settings["egg"]["range"],
            "damage": settings["egg"]["damage"],
            "invinsibilityTime": 0,
        }
        self._safe_spawn_radius = settings["egg"]["safeSpawnRadius"]

        # Eggnemy attrs
        self._eggnemy_init_attrs = {
            "width": settings["eggnemy"]["width"],
            "height": settings["eggnemy"]["height"],
            "color": settings["eggnemy"]["color"],
            "speed": settings["eggnemy"]["speed"],
            "damage": settings["eggnemy"]["damage"],
        }
        self._initial_eggnemy_number = settings["eggnemy"]["initialEnemyNumber"]

        # Initializations
        self._egg_hero = EggHero((self._width//2) - (settings["egg"]["width"]//2),
                                 (self._height//2) -
                                 (settings["egg"]["height"]//2),
                                 **self._egg_hero_init_attrs)
        self._eggnemies: list[Eggnemy] = []
        for i in range(self._initial_eggnemy_number):
            self._eggnemies.append(self.spawn_eggnemy(
                Eggnemy, self._egg_hero, self._eggnemy_init_attrs))
            i += 1
        self._is_egg_dead = False

    def update(self, view: View):
        egg_hero = self._egg_hero
        eggnemies = self._eggnemies

        if egg_hero.cur_hp == 0:
            self._is_egg_dead = True

        if self._is_egg_dead:
            return

        # Damage from eggnemy
        for eggnemy in eggnemies:
            if self.is_in_contact(egg_hero, eggnemy) and egg_hero.invinsibilityTime == 0:
                egg_hero.cur_hp -= eggnemy.damage
                egg_hero.invinsibilityTime = self._fps

        # Damage to eggnemy
        for eggnemy in eggnemies:
            if self.in_egg_hero_radius(egg_hero, eggnemy.mid_x, eggnemy.mid_y, egg_hero.range) and (view.was_key_l_pressed() or view.is_key_l_pressed()):
                self._eggnemies.remove(eggnemy)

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
        for eggnemy in eggnemies:
            deltaX, deltaY = self.pathfind(egg_hero, eggnemy)
            eggnemy.x += deltaX
            eggnemy.y += deltaY

        # Ensures the egg does not stay out of bounds
        self.bound_controller(egg_hero)

        if egg_hero.invinsibilityTime != 0:
            egg_hero.invinsibilityTime -= 1
        else:
            egg_hero.invinsibilityTime = self._fps

    def is_in_contact(self, egg_hero: EggHero, eggnemy: Eggnemy):
        return not (
            egg_hero.right < eggnemy.left or
            egg_hero.left > eggnemy.right or
            egg_hero.bottom < eggnemy.top or
            egg_hero.top > eggnemy.bottom
        )

    def bound_controller(self, egg_hero: EggHero) -> None:
        if egg_hero.left < 0:
            egg_hero.x = 0
        if egg_hero.top < 0:
            egg_hero.y = 0
        if egg_hero.right > self._width:
            egg_hero.x = self._width - egg_hero.width
        if egg_hero.bottom > self._height:
            egg_hero.y = self._height - egg_hero.height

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

    def spawn_eggnemy(self, enemy_type: type[Eggnemy], egg_hero: EggHero, attrs: dict[str, int]):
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
    def is_egg_dead(self):
        return self._is_egg_dead
