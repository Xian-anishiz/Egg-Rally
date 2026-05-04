from model import Model
from view import View


class Controller:
    def __init__(self, model: Model, view: View) -> None:
        self._model = model
        self._view = view

    def start(self) -> None:
        model = self._model
        self._view.start(self, self, model.fps)

    def update(self):
        self._model.update(self._view)

    def draw(self):
        self._view.clear_screen()

        if not self._model.is_egg_dead:
            self._view.draw_egg_hero(self._model.egg_hero)

        self._view.draw_eggnemies(self._model.eggnemies)
