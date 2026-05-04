from dataclasses import dataclass
from typing import Protocol, TypeVar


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
class EggHero:
    x: float
    y: float
    width: int
    height: int
    cur_hp: int
    max_hp: int
    color: int
    speed: float
    range: int
    damage: int
    invinsibilityTime: int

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
        return self.x + (self.width//2)

    @property
    def mid_y(self):
        return self.y + (self.height//2)


@dataclass
class Eggnemy:
    x: float
    y: float
    width: int
    height: int
    cur_hp: int
    max_hp: int
    color: int
    speed: float
    damage: int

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
        return self.x + (self.width//2)

    @property
    def mid_y(self):
        return self.y + (self.height//2)


class BossEggnemy(Eggnemy):
    ...


EggnemyT = TypeVar('EggnemyT', bound=Eggnemy)
