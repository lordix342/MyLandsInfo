/* MyLands Info - Perfect Artifact Improvements (A/B/C, tiers I-III) in Battle Calculator
 * Injects a compact badge button on each hero equipment slot, renders a floating picker popover,
 * and applies all 20 combat-relevant effects directly inside kalk_bonusu().
 */
(function () {
  "use strict";

  var TIER_ROMAN = ["", "I", "II", "III"];
  var TIER_SHORT = ["", "1", "2", "3"];

  var SLOT_I18N_KEY = {
    0: "slot.helmet",
    1: "slot.necklace",
    2: "slot.ring",
    3: "slot.weapon",
    4: "slot.armor",
    5: "slot.belt",
    6: "slot.boots",
    7: "slot.backpack",
    8: "slot.shield",
    9: "slot.bracers",
    10: "slot.greaves",
    11: "slot.cloak"
  };

  // Same verified dataset as docs/improvements.html.
  // combat: { scope: "self"|"ally"|"enemy", lane: "def"|"atk"|"hp"|"maxdef"|"heal"|"tower_enemy"|"xp"|"fear", onlyMonsters?: true, onlyAttacker?: true }
  var SLOT_BRANCHES = {
    0: {
      A: { stat: "fear", target: "enemy", unit: "%", vals: [[3,4,6,8,10], [5,8,12,16,20], [10,14,21,28,35]], combat: { scope: "enemy", lane: "fear" } },
      B: { stat: "science_speed", target: "self_global", unit: "", vals: [200, 400, 800], combat: null },
      C: { stat: "hero_xp", target: "self", unit: "%", vals: [20, 40, 80], combat: { scope: "self", lane: "xp" } }
    },
    1: {
      A: { stat: "troop_attack", target: "enemy", unit: "%", vals: [[-2,-3,-4,-5,-7], [-4,-6,-8,-10,-12], [-6,-10,-15,-20,-25]], combat: { scope: "enemy", lane: "atk" } },
      B: { stat: "min_attack_chance", target: "enemy", unit: "%", vals: [3, 5, 10], combat: null },
      C: { stat: "explorer_death", target: "self", unit: "%", vals: [-2, -4, -8], combat: null }
    },
    4: {
      A: { stat: "troop_health", target: "self", unit: "%", vals: [3, 5, 10], combat: { scope: "self", lane: "hp" } },
      B: { stat: "max_defense_cap", target: "self", unit: "", vals: [[2,3,4,5,7], [4,6,9,12,15], [8,12,18,24,30]], combat: { scope: "self", lane: "maxdef" } },
      C: { stat: "troop_health", target: "enemy", unit: "%", vals: [[-3,-4,-6,-8,-10], [-5,-6,-9,-12,-15], [-8,-12,-18,-24,-30]], combat: { scope: "enemy", lane: "hp" } }
    },
    5: {
      A: { stat: "hero_bag", target: "self", unit: "", vals: [2, 3, 5], combat: null },
      B: { stat: "mission_mgmt", target: "self", unit: "", vals: [1, 2, 3], combat: null },
      C: { stat: "alchemist_lab", target: "self", unit: "%", vals: [2, 4, 8], combat: null }
    },
    6: {
      A: { stat: "mission_duration", target: "self", unit: "%", vals: [-1, -2, -4], combat: null },
      B: { stat: "incoming_attack_time", target: "self", unit: "%", vals: [[2,4,6,8,10], [3,6,8,10,12], [5,10,15,20,25]], combat: null },
      C: { stat: "ruin_magic_item", target: "self", unit: "%", vals: [10, 20, 40], combat: null }
    },
    2: {
      A: { stat: "spell_fail", target: "self", unit: "%", vals: [2, 4, 8], combat: null },
      B: { stat: "max_defense_cap", target: "enemy", unit: "", vals: [-1, -2, -4], combat: { scope: "enemy", lane: "maxdef" } },
      C: { stat: "max_attack_chance", target: "self", unit: "%", vals: [4, 7, 12], combat: null }
    },
    7: {
      A: { stat: "mana_regen", target: "self", unit: "", vals: [20, 30, 60], combat: null },
      B: { stat: "healers_resurrect", target: "self", unit: "%", vals: [4, 7, 10], combat: { scope: "self", lane: "heal" } },
      C: { stat: "fear", target: "monsters", unit: "%", vals: [3, 6, 10], combat: { scope: "enemy", lane: "fear", onlyMonsters: true } }
    },
    3: {
      A: { stat: "troop_attack", target: "self", unit: "%", vals: [2, 4, 8], combat: { scope: "self", lane: "atk" } },
      B: { stat: "troop_attack", target: "ally", unit: "%", vals: [[2,3,4,5,7], [4,6,9,12,15], [8,12,18,24,30]], combat: { scope: "ally", lane: "atk" } },
      C: { stat: "troop_attack", target: "monsters", unit: "%", vals: [[4,6,9,12,15], [8,12,18,24,30], [15,24,36,48,60]], combat: { scope: "self", lane: "atk", onlyMonsters: true } }
    },
    8: {
      A: { stat: "troop_defense", target: "self", unit: "", vals: [2, 4, 8], combat: { scope: "self", lane: "def" } },
      B: { stat: "troop_defense", target: "ally", unit: "", vals: [[2,3,4,5,7], [4,6,9,12,15], [8,12,18,24,30]], combat: { scope: "ally", lane: "def" } },
      C: { stat: "troop_defense", target: "monsters", unit: "", vals: [[4,6,9,12,15], [8,12,18,24,30], [15,24,36,48,60]], combat: { scope: "self", lane: "def", onlyMonsters: true } }
    },
    9: {
      A: { stat: "building_damage", target: "self", unit: "%", vals: [10, 15, 30], combat: null },
      B: { stat: "magic_tower_attack", target: "enemy", unit: "%", vals: [-2, -3, -5], combat: { scope: "enemy", lane: "tower_enemy", onlyAttacker: true } },
      C: { stat: "troop_defense", target: "enemy", unit: "", vals: [-2, -3, -6], combat: { scope: "enemy", lane: "def" } }
    },
    11: {
      A: { stat: "max_mana", target: "self", unit: "", vals: [200, 400, 800], combat: null },
      B: { stat: "ruin_loot", target: "ruins", unit: "%", vals: [3, 5, 10], combat: null },
      C: { stat: "slaves_capture", target: "self", unit: "%", vals: [2, 3, 5], combat: null }
    },
    10: {
      A: { stat: "troop_health", target: "ally", unit: "%", vals: [2, 4, 7], combat: { scope: "ally", lane: "hp" } },
      B: { stat: "hero_xp", target: "ally", unit: "%", vals: [10, 20, 40], combat: { scope: "ally", lane: "xp" } },
      C: { stat: "troop_health", target: "monsters", unit: "%", vals: [4, 7, 15], combat: { scope: "self", lane: "hp", onlyMonsters: true } }
    }
  };

  var TEXTS = {
    uk: {
      title: "Вдосконалення",
      btnTip: "Вдосконалення досконалого артефакту (A/B/C, I–III)",
      lvlShort: "Рів.",
      off: "Вимк",
      noArt: "Артефакт не одягнений (розрахунок активується після екіпірування)",
      nonCombat: "Поза боєм",
      clear: "Скинути",
      close: "Закрити",
      targets: {
        self: "собі",
        self_global: "глобально",
        ally: "собі й союз.",
        enemy: "ворогу",
        monsters: "проти монстрів",
        ruins: "руїни"
      },
      stats: {
        fear: "Жах",
        science_speed: "Швидкість науки/год",
        hero_xp: "Досвід героя",
        troop_attack: "Атака військ",
        min_attack_chance: "Мін. атака військ",
        explorer_death: "Загибель дослідника",
        troop_health: "Здоров'я військ",
        max_defense_cap: "Межа захисту",
        hero_bag: "Сумка героя",
        mission_mgmt: "Керування місіями",
        alchemist_lab: "Лабораторія алхіміка",
        mission_duration: "Тривалість місії",
        incoming_attack_time: "Вхідні атаки",
        ruin_magic_item: "Маг. предмет у руїнах",
        spell_fail: "Провал закляття",
        max_attack_chance: "Макс. атака військ",
        mana_regen: "Реген мани/год",
        healers_resurrect: "Воскресіння цілителями",
        troop_defense: "Захист військ",
        building_damage: "Пошкодження будівель",
        magic_tower_attack: "Атака маг. веж",
        max_mana: "Макс. мана",
        ruin_loot: "Грабунок у руїнах",
        slaves_capture: "Захоплення рабів"
      }
    },
    ru: {
      title: "Усовершенствование",
      btnTip: "Усовершенствование совершенного артефакта (A/B/C, I–III)",
      lvlShort: "Ур.",
      off: "Выкл",
      noArt: "Артефакт не надет (расчёт активируется после экипировки)",
      nonCombat: "Вне боя",
      clear: "Сбросить",
      close: "Закрыть",
      targets: {
        self: "себе",
        self_global: "глобально",
        ally: "себе и союз.",
        enemy: "врагу",
        monsters: "против монстров",
        ruins: "руины"
      },
      stats: {
        fear: "Ужас",
        science_speed: "Скорость науки/ч",
        hero_xp: "Опыт героя",
        troop_attack: "Атака войск",
        min_attack_chance: "Мин. атака войск",
        explorer_death: "Гибель исследователя",
        troop_health: "Здоровье войск",
        max_defense_cap: "Предел защиты",
        hero_bag: "Сумка героя",
        mission_mgmt: "Управление миссиями",
        alchemist_lab: "Лаборатория алхимика",
        mission_duration: "Длительность миссии",
        incoming_attack_time: "Входящие атаки",
        ruin_magic_item: "Маг. предмет в руинах",
        spell_fail: "Провал заклинания",
        max_attack_chance: "Макс. атака войск",
        mana_regen: "Реген маны/ч",
        healers_resurrect: "Воскрешение целителями",
        troop_defense: "Защита войск",
        building_damage: "Повреждение зданий",
        magic_tower_attack: "Атака маг. башен",
        max_mana: "Макс. мана",
        ruin_loot: "Грабёж в руинах",
        slaves_capture: "Захват рабов"
      }
    },
    en: {
      title: "Improvement",
      btnTip: "Perfect artifact improvement (A/B/C, I–III)",
      lvlShort: "Lvl",
      off: "Off",
      noArt: "No artifact equipped (applies once equipped)",
      nonCombat: "Non-combat",
      clear: "Clear",
      close: "Close",
      targets: {
        self: "self",
        self_global: "global",
        ally: "self + allies",
        enemy: "enemy",
        monsters: "vs monsters",
        ruins: "ruins"
      },
      stats: {
        fear: "Horror",
        science_speed: "Science speed/hr",
        hero_xp: "Hero XP",
        troop_attack: "Troop attack",
        min_attack_chance: "Min attack chance",
        explorer_death: "Explorer death",
        troop_health: "Troop health",
        max_defense_cap: "Max defense cap",
        hero_bag: "Bag capacity",
        mission_mgmt: "Mission mgmt",
        alchemist_lab: "Alchemist lab",
        mission_duration: "Mission duration",
        incoming_attack_time: "Incoming attacks",
        ruin_magic_item: "Ruin magic item",
        spell_fail: "Spell failure",
        max_attack_chance: "Max attack chance",
        mana_regen: "Mana regen/hr",
        healers_resurrect: "Healers resurrect",
        troop_defense: "Troop defense",
        building_damage: "Building damage",
        magic_tower_attack: "Magic tower atk",
        max_mana: "Max mana",
        ruin_loot: "Ruin loot",
        slaves_capture: "Slaves captured"
      }
    }
  };

  var openCtx = null; // { heroIdx, slot }

  function L() {
    var lang = (window.MLI18N && window.MLI18N.lang) || "uk";
    return TEXTS[lang] || TEXTS.uk;
  }

  function slotName(slot) {
    var key = SLOT_I18N_KEY[slot];
    if (window.MLI18N && typeof window.MLI18N.t === "function") {
      return window.MLI18N.t(key);
    }
    return "Slot " + slot;
  }

  function ensureHeroImp(hero) {
    if (!hero) return null;
    if (!Array.isArray(hero.perf_imp) || hero.perf_imp.length !== 12) {
      hero.perf_imp = Array.from({ length: 12 }, function () { return { branch: "", tier: 0 }; });
    }
    return hero.perf_imp;
  }

  function getSlotArtifactLevel(hero, slot) {
    if (!hero || !hero.dress) return 0;
    var dressIdx = hero.dress[slot];
    if (dressIdx == null || dressIdx < 0) return 0;
    if (window.MLKalkLvl45Data && Array.isArray(window.MLKalkLvl45Data.sets)) {
      var start = window.MLKalkLvl45Data.setStartIndex || 49;
      if (dressIdx >= start) {
        var s = window.MLKalkLvl45Data.sets[dressIdx - start];
        if (s && s.level >= 1 && s.level <= 5) return s.level;
      }
    }
    if (Array.isArray(window.db_lvl_dress) && window.db_lvl_dress[dressIdx] >= 1 && window.db_lvl_dress[dressIdx] <= 5) {
      return window.db_lvl_dress[dressIdx];
    }
    return 5;
  }

  function computeBonus(slot, branch, tier, artLvl) {
    var slotDef = SLOT_BRANCHES[slot];
    if (!slotDef || !slotDef[branch] || tier < 1 || tier > 3 || artLvl < 1 || artLvl > 5) return 0;
    var entry = slotDef[branch].vals[tier - 1];
    return Array.isArray(entry) ? entry[artLvl - 1] : entry * artLvl;
  }

  function fmtVal(val, unit) {
    return (val > 0 ? "+" : "") + val + unit;
  }

  function isEnemyMonsters(heroIdx) {
    if (!window.unitu) return false;
    var isAtk = (heroIdx === 0 || heroIdx === 1 || heroIdx === 6);
    var enemy = isAtk ? window.unitu[2] : window.unitu[0];
    return !!(enemy && enemy.type === 4);
  }

  function applyPerfImprovements(heroIdx, tmpBonus, tmpBonusSouz, tmpBonusVrag) {
    var hero = window.heroes && window.heroes[heroIdx];
    if (!hero || !hero.perf_imp || !hero.dress) return;
    var isAtk = (heroIdx === 0 || heroIdx === 1 || heroIdx === 6);
    var vsMonsters = isEnemyMonsters(heroIdx);

    for (var slot = 0; slot < 12; slot++) {
      var dressIdx = hero.dress[slot];
      if (dressIdx == null || dressIdx < 0) continue;
      var cfg = hero.perf_imp[slot];
      if (!cfg || !cfg.tier || !cfg.branch) continue;
      var slotDef = SLOT_BRANCHES[slot];
      var def = slotDef && slotDef[cfg.branch];
      if (!def || !def.combat) continue;
      if (def.combat.onlyMonsters && !vsMonsters) continue;
      if (def.combat.onlyAttacker && !isAtk) continue;

      var artLvl = getSlotArtifactLevel(hero, slot);
      if (!artLvl) continue;
      var val = computeBonus(slot, cfg.branch, cfg.tier, artLvl);
      if (!val) continue;

      var arr = def.combat.scope === "enemy"
        ? tmpBonusVrag
        : (def.combat.scope === "ally" ? tmpBonusSouz : tmpBonus);
      var m;
      switch (def.combat.lane) {
        case "def":
          for (m = 0; m < 8; m++) arr[m] += val;
          break;
        case "atk":
          for (m = 0; m < 8; m++) arr[8 + m] += val;
          break;
        case "hp":
          for (m = 0; m < 8; m++) arr[16 + m] += val;
          break;
        case "maxdef":
          arr[24] += val;
          break;
        case "heal":
          arr[25] += val;
          break;
        case "tower_enemy":
          arr[30] += val;
          break;
        case "xp":
          arr[34] += val;
          break;
        case "fear":
          if (val > arr[35]) arr[35] = val;
          break;
      }
    }
  }

  function syncSlot(heroIdx, slot) {
    var btn = document.getElementById("perf_imp_" + slot + "_" + heroIdx);
    if (!btn) return;
    var hero = window.heroes && window.heroes[heroIdx];
    var arr = ensureHeroImp(hero);
    var cfg = arr ? arr[slot] : null;
    var t = L();

    if (cfg && cfg.tier >= 1 && cfg.branch && SLOT_BRANCHES[slot] && SLOT_BRANCHES[slot][cfg.branch]) {
      var artLvl = getSlotArtifactLevel(hero, slot);
      var def = SLOT_BRANCHES[slot][cfg.branch];
      var previewLvl = artLvl || 5;
      var val = computeBonus(slot, cfg.branch, cfg.tier, previewLvl);
      btn.className = "perf_imp_btn is-active br-" + cfg.branch;
      btn.textContent = cfg.branch + TIER_SHORT[cfg.tier];
      btn.title = t.title + ": " + cfg.branch + " · " + TIER_ROMAN[cfg.tier] +
        " (" + fmtVal(val, def.unit) + " " + t.stats[def.stat] + " · " + t.targets[def.target] + ")" +
        (artLvl ? "" : " [" + t.noArt + "]");
    } else {
      btn.className = "perf_imp_btn";
      btn.textContent = "P";
      btn.title = t.btnTip;
    }

    if (openCtx && openCtx.heroIdx === heroIdx && openCtx.slot === slot) {
      renderPopoverContent();
    }
  }

  function syncHero(heroIdx) {
    for (var slot = 0; slot < 12; slot++) {
      syncSlot(heroIdx, slot);
    }
  }

  function ensurePopover() {
    var el = document.getElementById("ml-perf-popover");
    if (!el) {
      el = document.createElement("div");
      el.id = "ml-perf-popover";
      el.className = "ml-perf-popover";
      el.style.display = "none";
      el.addEventListener("click", function (e) { e.stopPropagation(); });
      document.body.appendChild(el);
    }
    return el;
  }

  function closePopover() {
    var el = document.getElementById("ml-perf-popover");
    if (el) el.style.display = "none";
    openCtx = null;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderPopoverContent() {
    if (!openCtx) return;
    var el = ensurePopover();
    var heroIdx = openCtx.heroIdx;
    var slot = openCtx.slot;
    var hero = window.heroes && window.heroes[heroIdx];
    var arr = ensureHeroImp(hero);
    var cfg = arr ? arr[slot] : { branch: "", tier: 0 };
    var artLvl = getSlotArtifactLevel(hero, slot);
    var previewLvl = artLvl || 5;
    var t = L();
    var slotDef = SLOT_BRANCHES[slot];

    var tierBtns = [0, 1, 2, 3].map(function (tr) {
      var label = tr === 0 ? t.off : TIER_ROMAN[tr];
      var active = cfg.tier === tr;
      return '<button type="button" class="ml-pp-tier' + (active ? ' is-active' : '') + '" data-tier="' + tr + '">' + label + '</button>';
    }).join("");

    var cards = ["A", "B", "C"].map(function (br) {
      var def = slotDef[br];
      var dispTier = cfg.tier >= 1 ? cfg.tier : 3;
      var val = computeBonus(slot, br, dispTier, previewLvl);
      var selected = cfg.tier >= 1 && cfg.branch === br;
      var tag = def.combat
        ? '<span class="ml-pp-tag is-combat">' + escapeHtml(t.targets[def.target]) + '</span>'
        : '<span class="ml-pp-tag is-off">' + escapeHtml(t.nonCombat) + '</span>';
      return '<button type="button" class="ml-pp-card' + (selected ? ' is-selected' : '') + '" data-branch="' + br + '">' +
        '<div class="ml-pp-card-top"><span class="ml-pp-br br-' + br + '">' + br + '</span>' + tag + '</div>' +
        '<div class="ml-pp-stat">' + escapeHtml(t.stats[def.stat]) + '</div>' +
        '<div class="ml-pp-val">' + TIER_ROMAN[dispTier] + ': <b>' + fmtVal(val, def.unit) + '</b></div>' +
      '</button>';
    }).join("");

    var lvlBadge = artLvl
      ? '<span class="ml-pp-lvl">' + escapeHtml(t.lvlShort) + ' ' + artLvl + '</span>'
      : '<span class="ml-pp-lvl is-empty">' + escapeHtml(t.lvlShort) + ' 5*</span>';

    el.innerHTML =
      '<div class="ml-pp-head">' +
        '<div><b>' + escapeHtml(slotName(slot)) + '</b> ' + lvlBadge + '</div>' +
        '<button type="button" class="ml-pp-close" data-act="close" title="' + escapeHtml(t.close) + '">×</button>' +
      '</div>' +
      (artLvl ? '' : '<div class="ml-pp-warn">' + escapeHtml(t.noArt) + '</div>') +
      '<div class="ml-pp-tiers">' + tierBtns + '</div>' +
      '<div class="ml-pp-cards">' + cards + '</div>' +
      '<div class="ml-pp-foot">' +
        '<button type="button" class="ml-pp-clear" data-act="clear">' + escapeHtml(t.clear) + '</button>' +
      '</div>';

    el.querySelectorAll("[data-tier]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!arr) return;
        var tr = Number(b.getAttribute("data-tier"));
        if (tr === 0) {
          arr[slot] = { branch: "", tier: 0 };
        } else {
          arr[slot] = { branch: arr[slot].branch || "A", tier: tr };
        }
        syncSlot(heroIdx, slot);
      });
    });

    el.querySelectorAll("[data-branch]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!arr) return;
        var br = b.getAttribute("data-branch");
        var nextTier = arr[slot].tier >= 1 ? arr[slot].tier : 1;
        arr[slot] = { branch: br, tier: nextTier };
        syncSlot(heroIdx, slot);
      });
    });

    var clearBtn = el.querySelector('[data-act="clear"]');
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (!arr) return;
        arr[slot] = { branch: "", tier: 0 };
        syncSlot(heroIdx, slot);
      });
    }
    var closeBtn = el.querySelector('[data-act="close"]');
    if (closeBtn) closeBtn.addEventListener("click", closePopover);
  }

  function openPopover(heroIdx, slot, anchorEl) {
    if (openCtx && openCtx.heroIdx === heroIdx && openCtx.slot === slot) {
      closePopover();
      return;
    }
    openCtx = { heroIdx: heroIdx, slot: slot };
    var el = ensurePopover();
    renderPopoverContent();
    el.style.display = "block";

    var rect = anchorEl.getBoundingClientRect();
    var popW = el.offsetWidth || 260;
    var popH = el.offsetHeight || 220;
    var left = rect.right + 8 + window.scrollX;
    if (rect.right + 8 + popW > window.innerWidth - 8) {
      left = Math.max(8 + window.scrollX, rect.left - popW - 8 + window.scrollX);
    }
    var top = rect.top + window.scrollY;
    if (rect.top + popH > window.innerHeight - 8) {
      top = Math.max(8 + window.scrollY, window.innerHeight - popH - 8 + window.scrollY);
    }
    el.style.left = left + "px";
    el.style.top = top + "px";
  }

  function inject() {
    for (var n = 0; n < 7; n++) {
      for (var slot = 0; slot < 12; slot++) {
        var worn = document.getElementById("shmotka_" + slot + "_" + n);
        if (!worn) continue;
        var id = "perf_imp_" + slot + "_" + n;
        if (!document.getElementById(id)) {
          var btn = document.createElement("div");
          btn.id = id;
          btn.className = "perf_imp_btn";
          btn.textContent = "P";
          btn.addEventListener("click", (function (hIdx, sIdx, b) {
            return function (e) {
              e.stopPropagation();
              openPopover(hIdx, sIdx, b);
            };
          })(n, slot, btn));
          worn.appendChild(btn);
        }
        syncSlot(n, slot);
      }
    }
  }

  function refreshLabels() {
    for (var n = 0; n < 7; n++) syncHero(n);
    if (openCtx) renderPopoverContent();
  }

  document.addEventListener("click", function () {
    if (openCtx) closePopover();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openCtx) closePopover();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject);
  } else {
    inject();
  }
  window.addEventListener("load", function () {
    inject();
    if (window.MLI18N) {
      var prev = window.MLI18N.onChange;
      window.MLI18N.onChange = function () {
        if (typeof prev === "function") prev();
        refreshLabels();
      };
    }
  });

  window.mlApplyPerfectImprovements = applyPerfImprovements;
  window.MLKalkPerfectImp = {
    inject: inject,
    syncHero: syncHero,
    syncSlot: syncSlot,
    closePopover: closePopover,
    refreshLabels: refreshLabels,
    getSlotArtifactLevel: getSlotArtifactLevel,
    computeBonus: computeBonus,
    SLOT_BRANCHES: SLOT_BRANCHES
  };
})();
