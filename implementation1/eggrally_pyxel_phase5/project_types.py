from __future__ import annotations
from dataclasses import dataclass
from typing import Protocol, TypeVar
from abc import ABC

"""
supertype Character defined which has a subtype of either hero or eggnemy
currently boss eggnemy does not have special characteristics aside from
higher base stats, but current implementation allows for future extension
"""

class UpdateHandler(Protocol):
    def update(self):
        ...


class DrawHandler(Protocol):
    def draw(self):
        ...


@dataclass
class Border:
    x: int
    y: int
    width: int
    height: int
    color: int


@dataclass
class Character(ABC):
    x: float
    y: float
    width: int
    height: int
    cur_hp: int
    max_hp: int
    color: int
    speed: float
    attack: int

    @property
    def top(self):
        return self.y

    @property
    def bottom(self):
        return self.y + self.height

    @property
    def right(self):
        return self.x + self.width

    @property
    def left(self):
        return self.x

    @property
    def mid_x(self):
        return self.x + (self.width // 2)

    @property
    def mid_y(self):
        return self.y + (self.height // 2)

@dataclass
class EggHero(Character):
    range: int
    invinsibilityTime: int
    eggxperience: int

@dataclass
class Eggnemy(Character):
    ...

class BossEggnemy(Eggnemy):
    ...


EggnemyT = TypeVar('EggnemyT', bound=Eggnemy)
