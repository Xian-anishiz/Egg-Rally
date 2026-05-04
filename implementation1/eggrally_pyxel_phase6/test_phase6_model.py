from __future__ import annotations
from project_types import EggHero, Eggnemy, BossEggnemy
from model import (GameLogicManager, PlayerManager, EggnemySpawnManager,
                   NormalEggnemyManager, BossEggnemyManager, ScoreManager, 
                   TimeManager, ContactManager, LeaderboardManager,
                   CombatManager, LevelUpManager, GameOverManager, EnemyCleanUpManager)
from view import PyxelInputHandler
import math

class MockInputHandler(PyxelInputHandler):
    def __init__(self, w: bool=False, a: bool=False, s: bool=False, d: bool=False,
                 up: bool=False, left: bool=False, down: bool=False, right: bool=False, 
                 L: bool=False, was_L:bool=False,
                 k1: bool=False, k2:bool=False, k3:bool=False,
                 kp1: bool=False, kp2:bool=False, kp3:bool=False):
        self._w = w
        self._a = a
        self._s = s
        self._d = d
        self._up = up
        self._left = left
        self._down = down
        self._right = right
        self._was_L = was_L
        self._L = L
        self._k1 = k1
        self._k2 = k2
        self._k3 = k3
        self._kp1 = kp1
        self._kp2 = kp2
        self._kp3 = kp3

    def is_key_w_pressed(self): return self._w
    def is_key_a_pressed(self): return self._a
    def is_key_s_pressed(self): return self._s
    def is_key_d_pressed(self): return self._d
    def is_up_arrow_pressed(self): return self._up
    def is_left_arrow_pressed(self): return self._left
    def is_down_arrow_pressed(self): return self._down
    def is_right_arrow_pressed(self): return self._right
    def was_key_l_pressed(self): return self._was_L
    def is_key_l_pressed(self): return self._L
    def was_key_1_pressed(self): return self._k1
    def was_key_2_pressed(self): return self._k2
    def was_key_3_pressed(self): return self._k3
    def was_kp_1_pressed(self): return self._kp1
    def was_kp_2_pressed(self): return self._kp2
    def was_kp_3_pressed(self): return self._kp3

# Initialize constants
worldSide = 1600
borderSide = 26
fps = 30

egg_hero_init_attrs: dict[str, int] = {
    "width": 16,
    "height": 16,
    "cur_hp": 20,
    "max_hp": 20,
    "color": 3,
    "speed": 3,
    "attack": 1,
    "range": 40,
    "invinsibilityTime": 0,
    "eggxperience": 0
}

eggnemy_init_attrs: dict[str, int] = {
    "width": 12,
    "height": 12,
    "cur_hp": 2,
    "max_hp": 2,
    "color": 15,
    "speed": 1,
    "attack": 1,
}

boss_eggnemy_init_attrs: dict[str, int] = {
    "width": 36,
    "height": 36,
    "cur_hp": 20,
    "max_hp": 20,
    "color": 2,
    "speed": 2,
    "attack": 3,
}

gameplay: dict[str, int] = {
	"lvlUpTrigger": 10,
	"HPEnhancement": 2,
	"spdEnhancement": 1,
	"atkEnhancement": 1,
	"safeSpawnRadius": 80,
	"trigger": 20,
	"initialEnemyNumber": 10,
	"maxEnemyNumber": 50,
	"eggnemySpawnChance": 3,
	"HPIncreaseScale": 2,
    "atkIncreaseScale": 1,
    "spdIncreaseScale": 1
}

# GameLogicManager
class TestGameLogicManager:
    def test_init(self):
        initGameLogicManager = GameLogicManager()
        assert not initGameLogicManager.is_egg_dead
        assert not initGameLogicManager.is_game_over
        assert not initGameLogicManager.is_leveling_up
        assert not initGameLogicManager.is_paused

    def test_should_level_up(self):
        initGameLogicManager = GameLogicManager()
        lvl_up_trigger = 10
        max_exp_trigger_lesser = 5
        max_exp_trigger_equals = 10
        max_exp_trigger_greater = 15

        assert not initGameLogicManager.should_level_up(max_exp_trigger_lesser, lvl_up_trigger)
        assert initGameLogicManager.should_level_up(max_exp_trigger_equals, lvl_up_trigger)
        assert initGameLogicManager.should_level_up(max_exp_trigger_greater, lvl_up_trigger)

    def test_action_done(self):
        initGameLogicManager = GameLogicManager()
        initGameLogicManager.is_paused = True
        initGameLogicManager.is_leveling_up = True

        initGameLogicManager.action_done()

        assert not initGameLogicManager.is_paused
        assert not initGameLogicManager.is_leveling_up

    def test_should_spawn_boss(self):
        initGameLogicManager = GameLogicManager()
        boss_trigger = 50
        dead_eggnemies_lesser = 30
        dead_eggnemies_equals = 50
        dead_eggnemies_greater = 80

        assert not initGameLogicManager.should_spawn_boss(boss_trigger, dead_eggnemies_lesser)
        assert initGameLogicManager.should_spawn_boss(boss_trigger, dead_eggnemies_equals)
        assert initGameLogicManager.should_spawn_boss(boss_trigger, dead_eggnemies_greater)

    def test_pathfind(self):
        initGameLogicManager = GameLogicManager()
        # edge case 0/0
        assert initGameLogicManager.pathfind(0, 0, 1) == (0,0)
        
        # edge case 0 speed
        assert initGameLogicManager.pathfind(5, 5, 0) == (0,0)

        # horizontal and vertical movements
        result = initGameLogicManager.pathfind(10, 0, 1) 
        assert math.isclose(result[0],0,abs_tol=1e-9) and math.isclose(result[1],1,abs_tol=1e-9)
        result = initGameLogicManager.pathfind(0, 10, 1)
        assert math.isclose(result[0],1,abs_tol=1e-9) and math.isclose(result[1],0,abs_tol=1e-9)
        result = initGameLogicManager.pathfind(-10, 0, 1)
        assert math.isclose(result[0],0,abs_tol=1e-9) and math.isclose(result[1],-1,abs_tol=1e-9)
        result = initGameLogicManager.pathfind(0, -10, 1)
        assert math.isclose(result[0],-1,abs_tol=1e-9) and math.isclose(result[1],0,abs_tol=1e-9)

        # correct directions
        result = initGameLogicManager.pathfind(5, 5, 1)
        assert result[0] > 0 and result[1] > 0
        result = initGameLogicManager.pathfind(-5, 5, 1)
        assert result[0] > 0 and result[1] < 0
        result = initGameLogicManager.pathfind(5, -5, 1)
        assert result[0] < 0 and result[1] > 0
        result = initGameLogicManager.pathfind(-5, -5, 1)
        assert result[0] < 0 and result[1] < 0

    def test_killed_enemy_handler(self):
        initGameLogicManager = GameLogicManager()
        initEggHero = EggHero(500,500,**egg_hero_init_attrs)
        initEggnemies: list[Eggnemy] = []
        for _ in range(10):
            initEggnemies.append(Eggnemy(0,0,**eggnemy_init_attrs))
        
        # no dead
        copy1 = initEggnemies.copy()
        assert initGameLogicManager.killed_enemy_handler(copy1, initEggHero) == (copy1,0)

        # some dead
        copy2 = initEggnemies.copy()
        result2: list[Eggnemy] = []
        for i in range(5):
            copy2[i].cur_hp = 0
        for i in range(5,10):
            result2.append(copy2[i])
        assert initGameLogicManager.killed_enemy_handler(copy1, initEggHero) == (result2,5)

        # all dead
        copy3 = initEggnemies.copy()
        result3: list[Eggnemy] = []
        for i in range(10):
            copy3[i].cur_hp = 0
        assert initGameLogicManager.killed_enemy_handler(copy1, initEggHero) == (result3,10)

class TestPlayerManager:
    def test_init(self):
        initPlayerManager = PlayerManager(500,500,egg_hero_init_attrs)
        assert initPlayerManager.egg_hero == EggHero(250,250, **egg_hero_init_attrs)

    def test_invinsibility_handler(self):
        initPlayerManager = PlayerManager(500,500,egg_hero_init_attrs)
        eggHero = initPlayerManager.egg_hero
        
        # invinsibility at 0
        initPlayerManager.invinsibility_handler()
        assert eggHero.invinsibilityTime == 0

        # invinsibility negative
        eggHero.invinsibilityTime = -1
        initPlayerManager.invinsibility_handler()
        assert eggHero.invinsibilityTime == -1

        # decrease
        eggHero.invinsibilityTime = 30
        initPlayerManager.invinsibility_handler()
        assert eggHero.invinsibilityTime == 29

    def test_player_movement_handler(self):
        initPlayerManager = PlayerManager(500, 500, egg_hero_init_attrs)
        initEggHero = initPlayerManager.egg_hero
        original_x, original_y = initEggHero.x, initEggHero.y
        speed = initEggHero.speed

        # W/up
        initPlayerManager.player_movement_handler(MockInputHandler(w=True))
        assert initEggHero.y == original_y - speed
        initEggHero.y = original_y 

        initPlayerManager.player_movement_handler(MockInputHandler(up=True))
        assert initEggHero.y == original_y - speed
        initEggHero.y = original_y 

        # A/left
        initPlayerManager.player_movement_handler(MockInputHandler(a=True))
        assert initEggHero.x == original_x - speed
        initEggHero.x = original_x 

        initPlayerManager.player_movement_handler(MockInputHandler(left=True))
        assert initEggHero.x == original_x - speed
        initEggHero.x = original_x 

        # S/down
        initPlayerManager.player_movement_handler(MockInputHandler(s=True))
        assert initEggHero.y == original_y + speed
        initEggHero.y = original_y 

        initPlayerManager.player_movement_handler(MockInputHandler(down=True))
        assert initEggHero.y == original_y + speed
        initEggHero.y = original_y 

        # D/right
        initPlayerManager.player_movement_handler(MockInputHandler(d=True))
        assert initEggHero.x == original_x + speed
        initEggHero.x = original_x 

        initPlayerManager.player_movement_handler(MockInputHandler(right=True))
        assert initEggHero.x == original_x + speed
        initEggHero.x = original_x 

        # multiple keys
        initPlayerManager.player_movement_handler(MockInputHandler(w=True, d=True))
        assert initEggHero.y == original_y - speed
        assert initEggHero.x == original_x + speed
        initEggHero.x = original_x 
        initEggHero.y = original_y 

        initPlayerManager.player_movement_handler(MockInputHandler(a=True, s=True))
        assert initEggHero.y == original_y + speed
        assert initEggHero.x == original_x - speed
        initEggHero.x = original_x 
        initEggHero.y = original_y 

        initPlayerManager.player_movement_handler(MockInputHandler(w=True, s=True))
        assert initEggHero.y == original_y

        initPlayerManager.player_movement_handler(MockInputHandler(a=True, d=True))
        assert initEggHero.x == original_x 


class TestEggnemySpawnManager:
    def test_init(self):
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        assert type(initEggnemySpawnManager.contact_manager) is ContactManager
        assert initEggnemySpawnManager.killed_bosses == 0
        assert initEggnemySpawnManager.hp_increase_scale == 2
        assert initEggnemySpawnManager.atk_increase_scale == 1
        assert initEggnemySpawnManager.spd_increase_scale == 1

    def test_increase_kill_count(self):
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)

        initEggnemySpawnManager.increase_kill_count(kill_count = -1)
        assert initEggnemySpawnManager.killed_bosses == 0

        initEggnemySpawnManager.increase_kill_count(kill_count = 0)
        assert initEggnemySpawnManager.killed_bosses == 0

        initEggnemySpawnManager.increase_kill_count(kill_count = 1)
        assert initEggnemySpawnManager.killed_bosses == 1      

    def test_scale_stats(self):
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        base_attrs: dict[str, int] = {"cur_hp": 2,
                                      "max_hp": 2,
                                      "attack": 1,
                                      "speed": 1
                                      }
        # no killed bosses
        assert initEggnemySpawnManager.scale_stats(base_attrs) == (2, 2, 1, 1)

        # killed bosses
        initEggnemySpawnManager.killed_bosses = 2
        assert initEggnemySpawnManager.scale_stats(base_attrs) == (6, 6, 3, 3)


class TestNormalEggnemyManager:
    def test_add_enemy(self):
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        init_numbers = 10
        initNormalEggnemyManager = NormalEggnemyManager(12, 12, eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager, init_numbers)

        initNormalEggnemyManager.add_enemy(initEggHero)
        assert len(initNormalEggnemyManager.eggnemies) > init_numbers

    def test_increase_stats(self):
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)

        # No killed Boss Eggnemies
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initNormalEggnemyManager = NormalEggnemyManager(12, 12, eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager, 10)

        initNormalEggnemyManager.increase_stats()
        
        assert initNormalEggnemyManager.attrs['cur_hp'] == 2
        assert initNormalEggnemyManager.attrs['max_hp'] == 2
        assert initNormalEggnemyManager.attrs['attack'] == 1
        assert initNormalEggnemyManager.attrs['speed'] == 1

        # Killed Boss Eggnemy
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initEggnemySpawnManager.killed_bosses = 1
        initNormalEggnemyManager = NormalEggnemyManager(12, 12, eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager, 10)
        
        initNormalEggnemyManager.increase_stats()
        assert initNormalEggnemyManager.attrs['cur_hp'] == 4
        assert initNormalEggnemyManager.attrs['max_hp'] == 4
        assert initNormalEggnemyManager.attrs['attack'] == 2
        assert initNormalEggnemyManager.attrs['speed'] == 2

class TestBossEggnemyManager:
    def test_add_enemy(self):
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initBossEggnemyManager = BossEggnemyManager(12, 12, eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager)

        initBossEggnemyManager.add_enemy(initEggHero)
        assert len(initBossEggnemyManager.eggnemies) > 0
        
    def test_increase_stats(self):
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)

        # No killed Boss Eggnemies
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initBossEggnemyManager = BossEggnemyManager(12, 12, boss_eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager)

        initBossEggnemyManager.increase_stats()
        
        assert initBossEggnemyManager.attrs['cur_hp'] == 20
        assert initBossEggnemyManager.attrs['max_hp'] == 20
        assert initBossEggnemyManager.attrs['attack'] == 3
        assert initBossEggnemyManager.attrs['speed'] == 2

        # Killed Boss Eggnemy
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initEggnemySpawnManager.killed_bosses = 1
        initBossEggnemyManager = BossEggnemyManager(12, 12, boss_eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager)
        
        initBossEggnemyManager.increase_stats()
        assert initBossEggnemyManager.attrs['cur_hp'] == 22
        assert initBossEggnemyManager.attrs['max_hp'] == 22
        assert initBossEggnemyManager.attrs['attack'] == 4
        assert initBossEggnemyManager.attrs['speed'] == 3

class TestScoreManager:
    def increase_score(self):
        initScoreManager = ScoreManager()

        initScoreManager.increase_score()
        assert initScoreManager.score_counter == 1


class TestTimeManager:
    def test_add_second(self):
        initTimeManager = TimeManager()
        fps = 30

        # frames less than fps
        frame_count = 29
        initTimeManager.add_second(frame_count, fps)
        assert initTimeManager.seconds_passed == 0

        # frames == fps
        frame_count = 30
        initTimeManager.add_second(frame_count, fps)
        assert initTimeManager.seconds_passed == 1


    def test_add_minute(self):
        initTimeManager = TimeManager()
        
        # less than 60 seconds
        initTimeManager.seconds_passed = 59
        initTimeManager.add_minute()
        assert initTimeManager.minutes_passed == 0

        # 60 seconds
        initTimeManager.seconds_passed = 60
        initTimeManager.add_minute()
        assert initTimeManager.seconds_passed == 0
        assert initTimeManager.minutes_passed == 1

    def test_total_seconds(self):
        initTimeManager = TimeManager()
        initTimeManager.minutes_passed = 4
        initTimeManager.seconds_passed = 32

        assert initTimeManager.total_seconds() == 272

class TestContactManager:
    def test_in_egg_hero_radius(self): # test invalid input
        initContactManager = ContactManager()
        initEggHero = EggHero(200, 200, **egg_hero_init_attrs)

        # all valid input
        outside_radius_x_loc = 150
        outside_radius_y_loc = 150
        inside_radius_x_loc = 180
        inside_radius_y_loc = 180

        assert not initContactManager.in_egg_hero_radius(initEggHero, outside_radius_x_loc, outside_radius_y_loc, initEggHero.range)
        assert not initContactManager.in_egg_hero_radius(initEggHero, outside_radius_x_loc, inside_radius_y_loc, initEggHero.range)
        assert initContactManager.in_egg_hero_radius(initEggHero, inside_radius_x_loc, inside_radius_y_loc, initEggHero.range)

    def test_is_in_contact(self): # test == values
        initContactManager = ContactManager()
        initEggHero = EggHero(200, 200, **egg_hero_init_attrs)
        initEggnemyInContact = Eggnemy(195, 195, **eggnemy_init_attrs)
        initEggNemyNotInContact = Eggnemy(160, 160, **eggnemy_init_attrs)

        assert initContactManager.is_in_contact(initEggHero, initEggnemyInContact)
        assert not initContactManager.is_in_contact(initEggHero, initEggNemyNotInContact)

    def test_bound_controller(self):
        initContactManager = ContactManager()
        initEggHeroWithinBounds = EggHero(200, 200, **egg_hero_init_attrs)
        initEggHeroOutsideLeftBound = EggHero(1, 100, **egg_hero_init_attrs)
        initEggHeroOutsideUpperBound = EggHero(100, 1, **egg_hero_init_attrs)
        initEggHeroOutsideRightBound = EggHero(1559, 100, **egg_hero_init_attrs   )
        initEggHeroOutsideLowerBound = EggHero(100, 1559, **egg_hero_init_attrs)

        initContactManager.bound_controller(initEggHeroWithinBounds, worldSide, worldSide, borderSide, borderSide)
        assert initEggHeroWithinBounds.x == 200 and initEggHeroWithinBounds.y == 200

        initContactManager.bound_controller(initEggHeroOutsideLeftBound, worldSide, worldSide, borderSide, borderSide)
        assert initEggHeroOutsideLeftBound.x == 26 and initEggHeroOutsideLeftBound.y == 100

        initContactManager.bound_controller(initEggHeroOutsideUpperBound, worldSide, worldSide, borderSide, borderSide)
        assert initEggHeroOutsideUpperBound.x == 100 and initEggHeroOutsideUpperBound.y == 26

        initContactManager.bound_controller(initEggHeroOutsideRightBound, worldSide, worldSide, borderSide, borderSide)
        assert initEggHeroOutsideRightBound.x == 1558 and initEggHeroOutsideRightBound.y == 100

        initContactManager.bound_controller(initEggHeroOutsideLowerBound, worldSide, worldSide, borderSide, borderSide)
        assert initEggHeroOutsideLowerBound.x == 100 and initEggHeroOutsideLowerBound.y == 1558

    def test_prevent_overlap(self):
        initContactManager = ContactManager()
        initEggnemyA = Eggnemy(200, 200, **eggnemy_init_attrs)
        initEggnemyB = Eggnemy(195, 195, **eggnemy_init_attrs)
        initEggnemyC = Eggnemy(100, 100, **eggnemy_init_attrs)
        initEggnemyD = Eggnemy(88, 100, **eggnemy_init_attrs)
        initEggnemies = [initEggnemyA, initEggnemyB, initEggnemyC, initEggnemyD]

        #EggnemyA and EggnemyB overlap; EggnemyC is side-to-side with EggnemyD
        initContactManager.prevent_overlap(initEggnemies)
        assert round(initEggnemyA.x) == 202 and round(initEggnemyA.y) == 202
        assert round(initEggnemyB.x) == 193 and round(initEggnemyB.y) == 193
        assert initEggnemyC.x == 100 and initEggnemyC.y == 100
        assert initEggnemyD.x == 88 and initEggnemyD.y == 100


class TestLeaderboardManager:
    def test_leaderboard_parser(self):
        initLeaderboardManager = LeaderboardManager()

        # No runs yet
        initLeaderboardManager.leaderboards_tick = [0, 0, 0]
        initLeaderboardManager.leaderboard_parser()
        assert initLeaderboardManager.leaderboards == ["--:--", "--:--", "--:--"]

        # First run
        initLeaderboardManager.leaderboards_tick = [54, 0, 0]
        initLeaderboardManager.leaderboard_parser()
        assert initLeaderboardManager.leaderboards == ["00:54", "--:--", "--:--"]

        # Second run
        initLeaderboardManager.leaderboards_tick = [54, 24, 0]
        initLeaderboardManager.leaderboard_parser()
        assert initLeaderboardManager.leaderboards == ["00:54", "00:24", "--:--"]

        # Third run
        initLeaderboardManager.leaderboards_tick = [71, 54, 24]
        initLeaderboardManager.leaderboard_parser()
        assert initLeaderboardManager.leaderboards == ["01:11", "00:54", "00:24"]

    def test_leaderboard_handler(self):
        initLeaderboardManager = LeaderboardManager()

        # First run
        initLeaderboardManager.leaderboard_handler(54)
        assert initLeaderboardManager.leaderboards_tick == [54, 0, 0]

        # Second run
        initLeaderboardManager.leaderboard_handler(24)
        assert initLeaderboardManager.leaderboards_tick == [54, 24, 0]

        # Third run
        initLeaderboardManager.leaderboard_handler(71)
        assert initLeaderboardManager.leaderboards_tick == [71, 54, 24]

        # Fourth run, lesser time than top 3
        initLeaderboardManager.leaderboard_handler(15)
        assert initLeaderboardManager.leaderboards_tick == [71, 54, 24]

        # Fifth run, same time with record already on leaderboard top 3
        initLeaderboardManager.leaderboard_handler(54)
        assert initLeaderboardManager.leaderboards_tick == [71, 54, 54]


class TestCombatManager:
    def test_apply_eggnemy_damage(self):
        initCombatManager = CombatManager()
        initContactManager = ContactManager()
        initNotInContactEggnemy = Eggnemy(450, 450, **eggnemy_init_attrs)
        initInContactEggnemyA = Eggnemy(490, 490, **eggnemy_init_attrs)
        initInContactEggnemyB = Eggnemy(510, 510, **eggnemy_init_attrs)
        initDeadEggnemy = Eggnemy(510, 510, 12, 12, 0, 2, 15, 1, 1)

        # No Eggnemies in contact
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemies = [initNotInContactEggnemy]
        initCombatManager.apply_eggnemy_damage(initEggHero, initEggnemies, initContactManager, fps)
        assert initEggHero.cur_hp == 20
        assert initEggHero.invinsibilityTime == 0

        # One Eggnemy in contact
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemies = [initNotInContactEggnemy, initInContactEggnemyA]
        initCombatManager.apply_eggnemy_damage(initEggHero, initEggnemies, initContactManager, fps)
        assert initEggHero.cur_hp == 19
        assert initEggHero.invinsibilityTime == 30

        # Eggnemy in contact is dead
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemies = [initDeadEggnemy]
        initCombatManager.apply_eggnemy_damage(initEggHero, initEggnemies, initContactManager, fps)
        assert initEggHero.cur_hp == 20
        assert initEggHero.invinsibilityTime == 0

        # Multiple Eggnemies in contact
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemies = [initInContactEggnemyA, initInContactEggnemyB]
        initCombatManager.apply_eggnemy_damage(initEggHero, initEggnemies, initContactManager, fps)
        assert initEggHero.cur_hp == 19
        assert initEggHero.invinsibilityTime == 30

    def test_apply_player_damage(self):
        initCombatManager = CombatManager()
        initContactManager = ContactManager()
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)

        # Not Attacking / No Eggnemies in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler())
        assert initNotInRangeEggnemy.cur_hp == 2

        # Press-Attack / No Eggnemies in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(was_L = True))
        assert initNotInRangeEggnemy.cur_hp == 2

        # Hold-Attack / No Eggnemies in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(L = True))
        assert initNotInRangeEggnemy.cur_hp == 2

        # Not Attacking / Some Eggnemy in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initInRangeEggnemy = Eggnemy(490, 490, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy, initInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler())
        assert initNotInRangeEggnemy.cur_hp == 2
        assert initInRangeEggnemy.cur_hp == 2

        # Press-Attack / Some Eggnemy in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initInRangeEggnemy = Eggnemy(490, 490, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy, initInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(was_L = True))
        assert initNotInRangeEggnemy.cur_hp == 2
        assert initInRangeEggnemy.cur_hp == 1

        # Hold-Attack / Some Eggnemy in range
        initNotInRangeEggnemy = Eggnemy(400, 400, **eggnemy_init_attrs)
        initInRangeEggnemy = Eggnemy(490, 490, **eggnemy_init_attrs)
        initEggnemies = [initNotInRangeEggnemy, initInRangeEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(L = True))
        assert initNotInRangeEggnemy.cur_hp == 2
        assert initInRangeEggnemy.cur_hp == 1

        # Not Attacking / Dead Eggnemy in range
        initDeadEggnemy = Eggnemy(510, 510, 12, 12, 0, 2, 15, 1, 1)
        initEggnemies = [initDeadEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler())
        assert initDeadEggnemy.cur_hp == 0

        # Press-Attack / Dead Eggnemy in range
        initDeadEggnemy = Eggnemy(510, 510, 12, 12, 0, 2, 15, 1, 1)
        initEggnemies = [initDeadEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(was_L = True))
        assert initDeadEggnemy.cur_hp == 0

        # Hold-Attack / Dead Eggnemy in range
        initDeadEggnemy = Eggnemy(510, 510, 12, 12, 0, 2, 15, 1, 1)
        initEggnemies = [initDeadEggnemy]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(L = True))
        assert initDeadEggnemy.cur_hp == 0

        # Not Attacking / All Eggnemies in range
        initInRangeEggnemyA = Eggnemy(490, 490, **eggnemy_init_attrs)
        initInRangeEggnemyB = Eggnemy(510, 510, **eggnemy_init_attrs)
        initEggnemies = [initInRangeEggnemyA, initInRangeEggnemyB]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler())
        assert initInRangeEggnemyA.cur_hp == 2
        assert initInRangeEggnemyB.cur_hp == 2

        # Press-Attack / All Eggnemies in range
        initInRangeEggnemyA = Eggnemy(490, 490, **eggnemy_init_attrs)
        initInRangeEggnemyB = Eggnemy(510, 510, **eggnemy_init_attrs)
        initEggnemies = [initInRangeEggnemyA, initInRangeEggnemyB]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(was_L = True))
        assert initInRangeEggnemyA.cur_hp == 1
        assert initInRangeEggnemyB.cur_hp == 1

        # Hold-Attack / All Eggnemies in range
        initInRangeEggnemyA = Eggnemy(490, 490, **eggnemy_init_attrs)
        initInRangeEggnemyB = Eggnemy(510, 510, **eggnemy_init_attrs)
        initEggnemies = [initInRangeEggnemyA, initInRangeEggnemyB]
        initCombatManager.apply_player_damage(initEggHero, initEggnemies, initContactManager, MockInputHandler(L = True))
        assert initInRangeEggnemyA.cur_hp == 1
        assert initInRangeEggnemyB.cur_hp == 1


class TestLevelUpManager:
    def test_level_up_handler(self):
        initLogicManager = GameLogicManager()
        initInputHandler = MockInputHandler()
        initLevelUpManager = LevelUpManager(initLogicManager, initInputHandler, gameplay)

        # Not leveling up
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        exp_trigger = 9
        assert initLevelUpManager.level_up_handler(initEggHero, exp_trigger) == exp_trigger
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused

        # Levels Up
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        exp_trigger = 10
        assert initLevelUpManager.level_up_handler(initEggHero, exp_trigger) == 0
        assert initLevelUpManager.logic_manager.is_leveling_up
        assert initLevelUpManager.logic_manager.is_paused

        # Select HP Enhancement / Pressed Key_1
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k1 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.cur_hp == 22
        assert initEggHero.max_hp == 22

        # Select HP Enhancement / Pressed Keypad_1
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(kp1 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.cur_hp == 22
        assert initEggHero.max_hp == 22

        # Select ATK Enhancement / Pressed Key_2
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k2 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.attack == 2

        # Select ATK Enhancement / Pressed Keypad_2
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(kp2 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.attack == 2

        # Select SPD Enhancement / Pressed Key_3
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k3 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.speed == 4

        # Select SPD Enhancement / Pressed Keypad_3
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(kp3 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.speed == 4

        # Select HP and ATK simultaneously
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k1 = True, k2 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.cur_hp == 22
        assert initEggHero.max_hp == 22
        assert initEggHero.attack == 1

        # Select HP and SPD simultaneously
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k1 = True, k3 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.cur_hp == 22
        assert initEggHero.max_hp == 22
        assert initEggHero.speed == 3

        # Select ATK and SPD simultaneously
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k2 = True, k3 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.attack == 2
        assert initEggHero.speed == 3

        # Select HP, ATK, and SPD simultaneously
        initLevelUpManager = LevelUpManager(initLogicManager, MockInputHandler(k1 = True, k2 = True, k3 = True), gameplay)
        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initLevelUpManager.level_up_handler(initEggHero, exp_trigger)
        assert not initLevelUpManager.logic_manager.is_leveling_up
        assert not initLevelUpManager.logic_manager.is_paused
        assert initEggHero.cur_hp == 22
        assert initEggHero.max_hp == 22
        assert initEggHero.attack == 1
        assert initEggHero.speed == 3


class TestGameOverManager:
    def test_game_over_handler(self):
        initLogicManager = GameLogicManager()
        initLeaderboardManager = LeaderboardManager()
        initTimeManager = TimeManager()
        initEggHero = EggHero(500,500,**egg_hero_init_attrs)
        initGameOverManager = GameOverManager(initLogicManager,initLeaderboardManager,initTimeManager)

        # egg is alive
        assert not initGameOverManager.game_over_handler(initEggHero)

        # egg is dead
        initEggHero.cur_hp = 0
        assert initGameOverManager.game_over_handler(initEggHero)

class TestEnemyCleanUpManager:
    def test_cleanup(self):
        initLogicManager = GameLogicManager()
        initScoreManager = ScoreManager()
        initEnemyCleanUpManager = EnemyCleanUpManager(initLogicManager, initScoreManager)

        initEggHero = EggHero(500, 500, **egg_hero_init_attrs)
        initEggnemy = Eggnemy(250, 250, **eggnemy_init_attrs)
        initDeadEggnemy = Eggnemy(250, 250, 12, 12, 0, 2, 15, 1, 1)
        initBossEggnemy = BossEggnemy(100, 100, **boss_eggnemy_init_attrs)
        initDeadBossEggnemy = BossEggnemy(100, 100, 36, 36, 0, 20, 2, 2, 3)
        initEggnemySpawnManager = EggnemySpawnManager(gameplay)
        initNormalEggnemyManager = NormalEggnemyManager(12, 12, eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager, 10)
        initBossEggnemyManager = BossEggnemyManager(32, 32, boss_eggnemy_init_attrs, 80, initEggHero, initEggnemySpawnManager )

        # No Eggnemies
        initNormalEggnemyManager.eggnemies = []
        initBossEggnemyManager.eggnemies = []
        assert initEnemyCleanUpManager.cleanup(initNormalEggnemyManager, initBossEggnemyManager, initEggHero) == (0, 0, [])
        
        # Only alive Eggnemies
        initNormalEggnemyManager.eggnemies = [initEggnemy]
        initBossEggnemyManager.eggnemies = [initBossEggnemy]
        assert initEnemyCleanUpManager.cleanup(initNormalEggnemyManager, initBossEggnemyManager, initEggHero) == (0, 0, [initEggnemy, initBossEggnemy])

        # Some dead Eggnemies
        initNormalEggnemyManager.eggnemies = [initEggnemy, initDeadEggnemy]
        initBossEggnemyManager.eggnemies = [initBossEggnemy, initDeadBossEggnemy]
        assert initEnemyCleanUpManager.cleanup(initNormalEggnemyManager, initBossEggnemyManager, initEggHero) == (2, 1, [initEggnemy, initBossEggnemy])

        # Some dead Eggnemies
        initNormalEggnemyManager.eggnemies = [initDeadEggnemy]
        initBossEggnemyManager.eggnemies = [initDeadBossEggnemy]
        assert initEnemyCleanUpManager.cleanup(initNormalEggnemyManager, initBossEggnemyManager, initEggHero) == (2, 1, [])