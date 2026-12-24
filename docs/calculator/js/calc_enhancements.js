/* MyLands Info - Calculator enhancements:
 * 1) Battle JSON export / import (works completely offline on GitHub Pages)
 * 2) Full-set picker search + level filter (1..5) and per-slot artifact search
 * 3) Rune word presets (Normal / Ancient / Hybrid) directly inside hero rune panels
 */
(function () {
  "use strict";

  function t(key, vars) {
    if (window.MLI18N && typeof window.MLI18N.t === "function") {
      return window.MLI18N.t(key, vars);
    }
    var fallbacks = {
      "calc.exportJson": "Export JSON",
      "calc.importJson": "Import JSON",
      "calc.exported": "Battle exported to JSON",
      "calc.imported": "Battle imported from JSON",
      "calc.importError": "Invalid battle JSON file",
      "calc.setSearch": "Search set...",
      "calc.itemSearch": "Search artifact...",
      "calc.allLevels": "All",
      "calc.runePreset": "Rune word preset...",
      "calc.runePresetGroupNormal": "Regular",
      "calc.runePresetGroupAncient": "Ancient",
      "calc.runePresetGroupHybrid": "Hybrid",
      "calc.runePresetHint": "Rune word preset",
      "calc.runeLimitToast": "Maximum {max} runes per artifact",
      "calc.runeTabRunes": "Runes & Rune words",
      "calc.runeTabSharp": "Sharpening & Bonuses",
      "calc.slotBtnRunes": "Runes and rune words",
      "calc.slotBtnSharp": "Sharpening and extra bonuses",
      "calc.slotBtnAlch": "Alchemist / crystal artifact bonus",
      "calc.slotBtnOld": "Ancient artifact (toggle)",
      "calc.slotOldTag": "An",
      "calc.slotLegend": "Left: Runes · Sharpening · A Ancient runes | Right: Crystal · P Improvement · An Ancient art",
      "calc.apply": "Apply"
    };
    var s = fallbacks[key] || key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = String(s).split("{" + k + "}").join(String(vars[k]));
        }
      }
    }
    return s;
  }

  function tEffect(text) {
    if (window.MLI18N && typeof window.MLI18N.tEffect === "function") {
      return window.MLI18N.tEffect(text);
    }
    return text;
  }

  function showToast(msg, isError) {
    var el = document.getElementById("ml-calc-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ml-calc-toast";
      el.className = "ml-calc-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
    el.classList.add("is-show");
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.classList.remove("is-show");
    }, 2600);
  }

  function clone(val) {
    return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
  }

  // ---------------------------------------------------------------------------
  // 1) Battle JSON export / import
  // ---------------------------------------------------------------------------

  function safeVal(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function collectBattleState() {
    var env = {
      spes: typeof window.spes === "number" ? window.spes : 0,
      max_z: !!window.max_z,
      teretory: typeof window.teretory === "number" ? window.teretory : 0,
      limit_b: typeof window.limit_b === "number" ? window.limit_b : 0,
      lvl_mb_1: typeof window.lvl_mb_1 === "number" ? window.lvl_mb_1 : -1,
      lvl_mb_2: typeof window.lvl_mb_2 === "number" ? window.lvl_mb_2 : -1,
      lvl_mb_3: typeof window.lvl_mb_3 === "number" ? window.lvl_mb_3 : -1,
      lvl_bb_1: typeof window.lvl_bb_1 === "number" ? window.lvl_bb_1 : -1,
      lvl_bb_2: typeof window.lvl_bb_2 === "number" ? window.lvl_bb_2 : -1,
      lvl_bb_3: typeof window.lvl_bb_3 === "number" ? window.lvl_bb_3 : -1,
      kol_vo_yb: Array.isArray(window.kol_vo_yb) ? clone(window.kol_vo_yb) : [0, 0, 0, 0, 0, 0, 0, 0],
      type_raz_: typeof window.type_raz_ === "number" ? window.type_raz_ : 0,
      num_volna: typeof window.num_volna === "number" ? window.num_volna : 0,
      ficha_ruinu: window.ficha_ruinu || 0,
      othero: !!window.othero,
      kz: !!window.kz,
      gate_hp: Array.isArray(window.gate_hp) ? clone(window.gate_hp) : [2000000, 2000000, 2000000],
      gate_lvl: typeof window.gate_lvl === "number" ? window.gate_lvl : 0,
      flags_gate: Array.isArray(window.flags_gate) ? clone(window.flags_gate) : [false, false, false],
      type_server: typeof window.type_server === "number" ? window.type_server : 1,
      hp_gate_input: safeVal("hp_gate", "2000000")
    };

    var units = [];
    var heroList = [];
    for (var n = 0; n < 7; n++) {
      var u = window.unitu && window.unitu[n];
      units.push(u ? {
        qq: clone(u.qq || [0, 0, 0, 0, 0, 0, 0, 0]),
        vq: clone(u.vq || [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]]),
        lvl: clone(u.lvl || [3, 3, 3, 3, 3, 3, 3, 3]),
        type: u.type || 0,
        red: !!u.red,
        otst: u.otst != null ? u.otst : 100,
        bul_v_boy: !!u.bul_v_boy,
        hero: !!u.hero,
        min_max: u.min_max != null ? u.min_max : 0,
        shtandart: clone(u.shtandart || []),
        monster_type: u.monster_type || 0,
        create_bonus: clone(u.create_bonus || []),
        create_bonus_no_standart: clone(u.create_bonus_no_standart || [0, 0, 0, 0]),
        create_bonus_no_standart_vrag: clone(u.create_bonus_no_standart_vrag || [0, 0, 0])
      } : null);

      var h = window.heroes && window.heroes[n];
      heroList.push(h ? {
        class_hero: h.class_hero || 0,
        profession: h.profession || 0,
        profession2: h.profession2 != null ? h.profession2 : -1,
        profession3: h.profession3 != null ? h.profession3 : -1,
        pol_hero: !!h.pol_hero,
        lvl_hero: h.lvl_hero || 0,
        skils: clone(h.skils || []),
        dress: clone(h.dress || Array(12).fill(-1)),
        dress_old: clone(h.dress_old || Array(12).fill(0)),
        dress_alximick: clone(h.dress_alximick || Array(12).fill(0)),
        rynu: clone(h.rynu || []),
        rynu_ancient: clone(h.rynu_ancient || Array(12).fill(0)),
        rynu_anc: clone(h.rynu_anc || Array.from({ length: 12 }, function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0]; })),
        perf_imp: clone(h.perf_imp || Array.from({ length: 12 }, function () { return { branch: "", tier: 0 }; })),
        efects_change: clone(h.efects_change || []),
        magick: clone(h.magick || [])
      } : null);
    }

    return {
      format: "mylands-battle",
      version: 1,
      exportedAt: new Date().toISOString(),
      env: env,
      units: units,
      heroes: heroList
    };
  }

  function exportBattleJson() {
    try {
      var data = collectBattleState();
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      var stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      a.href = url;
      a.download = "mylands-battle-" + stamp + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast(t("calc.exported"), false);
    } catch (e) {
      console.error(e);
      showToast(t("calc.importError"), true);
    }
  }

  function applyBattleState(data) {
    if (!data || !Array.isArray(data.units) || !Array.isArray(data.heroes)) {
      throw new Error("Invalid battle JSON structure");
    }

    var env = data.env || {};
    var scalarKeys = ["spes", "max_z", "teretory", "limit_b", "lvl_mb_1", "lvl_mb_2", "lvl_mb_3", "lvl_bb_1", "lvl_bb_2", "lvl_bb_3", "type_raz_", "num_volna", "ficha_ruinu", "othero", "kz", "gate_lvl", "type_server"];
    for (var k = 0; k < scalarKeys.length; k++) {
      var key = scalarKeys[k];
      if (env[key] !== undefined) window[key] = env[key];
    }
    if (Array.isArray(env.kol_vo_yb)) {
      window.kol_vo_yb = clone(env.kol_vo_yb);
      for (var y = 0; y < 8; y++) {
        var yEl = document.getElementById("_Y" + y);
        if (yEl) yEl.value = window.kol_vo_yb[y] || 0;
      }
    }
    if (Array.isArray(env.gate_hp)) window.gate_hp = clone(env.gate_hp);
    if (Array.isArray(env.flags_gate)) window.flags_gate = clone(env.flags_gate);

    var terEl = document.getElementById("ter");
    if (terEl && typeof env.teretory === "number") terEl.selectedIndex = env.teretory;

    var hpGateEl = document.getElementById("hp_gate");
    if (hpGateEl && env.hp_gate_input !== undefined) hpGateEl.value = env.hp_gate_input;

    var servEl = document.getElementById("servak-" + (env.type_server || 1));
    if (servEl) servEl.checked = true;

    var doingEl = document.getElementById("type_doing");
    if (doingEl && typeof env.type_raz_ === "number") doingEl.selectedIndex = env.type_raz_;

    var mzEl = document.getElementById("mz");
    if (mzEl) mzEl.checked = !!env.max_z;
    var ozEl = document.getElementById("oz");
    if (ozEl) ozEl.checked = !!env.othero;
    var kzEl = document.getElementById("kz");
    if (kzEl) kzEl.checked = !!env.kz;

    if (typeof window.change_spec === "function" && typeof env.spes === "number") {
      try { window.change_spec(env.spes); } catch (_) {}
    }

    for (var n = 0; n < 7; n++) {
      var uData = data.units[n];
      var u = window.unitu && window.unitu[n];
      if (uData && u) {
        u.qq = clone(uData.qq || [0, 0, 0, 0, 0, 0, 0, 0]);
        if (Array.isArray(uData.vq)) u.vq = clone(uData.vq);
        u.lvl = clone(uData.lvl || [3, 3, 3, 3, 3, 3, 3, 3]);
        u.type = uData.type || 0;
        u.red = !!uData.red;
        u.otst = uData.otst != null ? uData.otst : 100;
        u.bul_v_boy = !!uData.bul_v_boy;
        u.hero = !!uData.hero;
        u.min_max = uData.min_max != null ? uData.min_max : 0;
        if (Array.isArray(uData.shtandart)) u.shtandart = clone(uData.shtandart);
        if (uData.monster_type !== undefined) u.monster_type = uData.monster_type;
        if (Array.isArray(uData.create_bonus)) u.create_bonus = clone(uData.create_bonus);
        if (Array.isArray(uData.create_bonus_no_standart)) u.create_bonus_no_standart = clone(uData.create_bonus_no_standart);
        if (Array.isArray(uData.create_bonus_no_standart_vrag)) u.create_bonus_no_standart_vrag = clone(uData.create_bonus_no_standart_vrag);

        var typeSel = document.getElementById("type_" + n);
        if (typeSel) {
          var targetIdx = (n === 2 && window.ficha_ruinu > 8) ? window.ficha_ruinu : u.type;
          if (targetIdx < typeSel.options.length) typeSel.selectedIndex = targetIdx;
        }
        var redEl = document.getElementById("red_" + n);
        if (redEl) redEl.checked = u.red;
        var otstEl = document.getElementById("input_otst_" + n);
        if (otstEl) otstEl.value = u.otst;
        var mmEl = document.getElementById("type_doing_" + n);
        if (mmEl && mmEl.options.length > u.min_max) mmEl.selectedIndex = u.min_max;

        for (var j = 0; j < 8; j++) {
          var inp = document.getElementById("input_" + n + "_" + j);
          if (inp) inp.value = u.qq[j] || 0;
        }
        if (typeof u.div_true === "function") {
          try { u.div_true(); } catch (_) {}
        }
        if (typeof u.change_all_img === "function") {
          try { u.change_all_img(n); } catch (_) {}
        }
      }

      var hData = data.heroes[n];
      var h = window.heroes && window.heroes[n];
      if (hData && h) {
        h.class_hero = hData.class_hero || 0;
        h.profession = hData.profession || 0;
        h.profession2 = hData.profession2 != null ? hData.profession2 : -1;
        h.profession3 = hData.profession3 != null ? hData.profession3 : -1;
        h.pol_hero = !!hData.pol_hero;
        h.lvl_hero = hData.lvl_hero || 0;
        if (Array.isArray(hData.skils)) h.skils = clone(hData.skils);
        if (Array.isArray(hData.dress)) h.dress = clone(hData.dress);
        if (Array.isArray(hData.dress_old)) h.dress_old = clone(hData.dress_old);
        if (Array.isArray(hData.dress_alximick)) h.dress_alximick = clone(hData.dress_alximick);
        if (Array.isArray(hData.rynu)) h.rynu = clone(hData.rynu);
        h.rynu_ancient = Array.isArray(hData.rynu_ancient) ? clone(hData.rynu_ancient) : Array(12).fill(0);
        h.rynu_anc = Array.isArray(hData.rynu_anc) ? clone(hData.rynu_anc) : Array.from({ length: 12 }, function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0]; });
        h.perf_imp = Array.isArray(hData.perf_imp) ? clone(hData.perf_imp) : Array.from({ length: 12 }, function () { return { branch: "", tier: 0 }; });
        if (Array.isArray(hData.efects_change)) h.efects_change = clone(hData.efects_change);
        if (Array.isArray(hData.magick)) h.magick = clone(hData.magick);

        for (var slot = 0; slot < 12; slot++) {
          if (typeof h.to_dress_one === "function") {
            try { h.to_dress_one(slot, h.dress[slot]); } catch (_) {}
          }
          if (typeof window.set_rynu_by_info === "function") {
            try { window.set_rynu_by_info(n, slot); } catch (_) {}
          }
          syncAncientRuneBtn(n, slot);
        }
        if (typeof h.change_image_skils === "function") {
          for (var s = 0; s < 24; s++) {
            try {
              h.change_image_skils(n, s);
              var skEl = document.getElementById("skils_" + s + "_" + n);
              if (skEl && h.skils) skEl.innerHTML = "<br/><br/>" + (h.skils[s] || 0) + "/5";
            } catch (_) {}
          }
        }
      }
    }

    if (typeof window.syncTowerUi === "function") {
      try { window.syncTowerUi(); } catch (_) {}
    }

    if (window.MLKalkAncientRunes && typeof window.MLKalkAncientRunes.inject === "function") {
      try { window.MLKalkAncientRunes.inject(); } catch (_) {}
    }
    if (window.MLKalkPerfectImp && typeof window.MLKalkPerfectImp.inject === "function") {
      try { window.MLKalkPerfectImp.inject(); } catch (_) {}
    }

    var beginBtn = document.getElementById("begin");
    if (beginBtn && !beginBtn.disabled) {
      try { beginBtn.click(); } catch (_) {}
    }
  }

  function injectBattleIo() {
    var volnu = document.getElementById("volnu");
    if (!volnu || document.getElementById("ml-battle-io")) return;

    var bar = document.createElement("span");
    bar.id = "ml-battle-io";
    bar.className = "ml-battle-io";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "cursor ml-io-btn";
    exportBtn.id = "ml-export-json";
    exportBtn.textContent = t("calc.exportJson");
    exportBtn.addEventListener("click", exportBattleJson);

    var importLabel = document.createElement("button");
    importLabel.type = "button";
    importLabel.className = "cursor ml-io-btn";
    importLabel.id = "ml-import-json";
    importLabel.textContent = t("calc.importJson");

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    fileInput.style.display = "none";
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          applyBattleState(parsed);
          showToast(t("calc.imported"), false);
        } catch (err) {
          console.error(err);
          showToast(t("calc.importError"), true);
        } finally {
          fileInput.value = "";
        }
      };
      reader.readAsText(file, "UTF-8");
    });
    importLabel.addEventListener("click", function () {
      fileInput.click();
    });

    bar.appendChild(exportBtn);
    bar.appendChild(importLabel);
    bar.appendChild(fileInput);
    volnu.appendChild(bar);
  }

  // ---------------------------------------------------------------------------
  // 2) Full-set picker search + level filter & per-slot artifact search
  // ---------------------------------------------------------------------------

  function getSetLevel(idx) {
    if (window.MLKalkLvl45Data && Array.isArray(window.MLKalkLvl45Data.sets)) {
      var start = window.MLKalkLvl45Data.setStartIndex || 49;
      var s = window.MLKalkLvl45Data.sets[idx - start];
      if (s && s.level) return s.level;
    }
    if (Array.isArray(window.db_lvl_dress) && window.db_lvl_dress[idx] != null) {
      return window.db_lvl_dress[idx];
    }
    return 0;
  }

  function parseSetIdxFromRow(el) {
    var m = (el.id || "").match(/name_select_dress_(\d+)_/);
    if (m) return Number(m[1]);
    var oc = el.getAttribute("onclick") || el.getAttribute("onClick") || "";
    var m2 = oc.match(/to_dress\((\d+)\)/);
    return m2 ? Number(m2[1]) : -1;
  }

  function applySetFilter(container) {
    var input = container.querySelector(".ml-set-search");
    var query = (input ? input.value : "").trim().toLowerCase();
    var activeBtn = container.querySelector(".ml-lvl-btn.is-active");
    var lvl = activeBtn ? Number(activeBtn.getAttribute("data-lvl")) : 0;

    var rows = container.querySelectorAll(".name_select_dress");
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var name = (row.textContent || "").toLowerCase();
      var idx = parseSetIdxFromRow(row);
      var rowLvl = idx >= 0 ? getSetLevel(idx) : 0;
      var matchText = !query || name.indexOf(query) !== -1;
      var matchLvl = !lvl || rowLvl === lvl;
      row.style.display = (matchText && matchLvl) ? "" : "none";
    }
  }

  function injectSetFilters() {
    for (var n = 0; n < 7; n++) {
      var box = document.getElementById("update_art_list_" + n) || document.getElementById("complect_dres_" + n);
      if (!box || box.querySelector(".ml-picker-bar")) continue;

      var bar = document.createElement("div");
      bar.className = "ml-picker-bar";

      var input = document.createElement("input");
      input.type = "search";
      input.className = "ml-set-search";
      input.placeholder = t("calc.setSearch");
      input.addEventListener("input", (function (container) {
        return function () { applySetFilter(container); };
      })(box));
      input.addEventListener("click", function (e) { e.stopPropagation(); });

      var levels = document.createElement("div");
      levels.className = "ml-lvl-group";
      [0, 1, 2, 3, 4, 5].forEach(function (lv) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ml-lvl-btn" + (lv === 0 ? " is-active" : "");
        btn.setAttribute("data-lvl", String(lv));
        btn.textContent = lv === 0 ? t("calc.allLevels") : String(lv);
        btn.addEventListener("click", (function (container, b) {
          return function (e) {
            e.stopPropagation();
            var sibs = container.querySelectorAll(".ml-lvl-btn");
            for (var s = 0; s < sibs.length; s++) sibs[s].classList.remove("is-active");
            b.classList.add("is-active");
            applySetFilter(container);
          };
        })(box, btn));
        levels.appendChild(btn);
      });

      bar.appendChild(input);
      bar.appendChild(levels);
      box.insertBefore(bar, box.firstChild);
    }
  }

  function injectItemSearches() {
    for (var n = 0; n < 7; n++) {
      for (var slot = 0; slot < 12; slot++) {
        var picker = document.getElementById("select_shmotka_" + slot + "_" + n);
        if (!picker || picker.querySelector(".ml-item-search-bar")) continue;

        var bar = document.createElement("span");
        bar.className = "ml-item-search-bar";
        var input = document.createElement("input");
        input.type = "search";
        input.className = "ml-item-search";
        input.placeholder = t("calc.itemSearch");
        input.addEventListener("click", function (e) { e.stopPropagation(); });
        input.addEventListener("input", (function (container, inp) {
          return function () {
            var q = (inp.value || "").trim().toLowerCase();
            var tiles = container.querySelectorAll(".smotkisu");
            for (var i = 0; i < tiles.length; i++) {
              var title = (tiles[i].getAttribute("title") || "").toLowerCase();
              var show = !q || title.indexOf(q) !== -1;
              tiles[i].style.opacity = show ? "" : "0.15";
              tiles[i].style.outline = (q && show) ? "2px solid #d4a017" : "";
            }
          };
        })(picker, input));
        bar.appendChild(input);
        picker.appendChild(bar);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3) Rune word presets (Normal / Ancient / Hybrid) in calculator rune panels
  // ---------------------------------------------------------------------------

  // Rune index mapping in calculator (matches ryna_count_<idx>_<slot>_<n>):
  // 0:feo, 1:ur, 2:thorn, 3:io, 4:rad, 5:tyr, 6:gifu, 7:hegl, 8:yar
  var RUNE_IDX = { feo: 0, ur: 1, thorn: 2, io: 3, rad: 4, tyr: 5, gifu: 6, hegl: 7, yar: 8 };
  var RUNE_META = [
    { key: "feo",   idx: 0, regIcon: "f",  ancIcon: "fp",  ancBonus: "+30% XP (monsters)" },
    { key: "ur",    idx: 1, regIcon: "u",  ancIcon: "up",  ancBonus: "+12% XP" },
    { key: "thorn", idx: 2, regIcon: "th", ancIcon: "thp", ancBonus: "+6 def (monsters)" },
    { key: "io",    idx: 3, regIcon: "eo", ancIcon: "eop", ancBonus: "+4 def (all)" },
    { key: "rad",   idx: 4, regIcon: "r",  ancIcon: "rp",  ancBonus: "+6% HP (all)" },
    { key: "tyr",   idx: 5, regIcon: "t",  ancIcon: "tp",  ancBonus: "-6% atk (monsters)" },
    { key: "gifu",  idx: 6, regIcon: "x",  ancIcon: "xp",  ancBonus: "+4% atk (all)" },
    { key: "yar",   idx: 8, regIcon: "ia", ancIcon: "iap", ancBonus: "-3% mission time" },
    { key: "hegl",  idx: 7, regIcon: "h",  ancIcon: "hp",  ancBonus: "-4% atk (enemy)" }
  ];
  var RUNE_ICON_BASE = "../wp-content/assets/shared/artifacts/rune/";

  // Work bonus index mapping in ryna_work_count_<idx>_<slot>_<n> / hero.rynu[slot][1]:
  // 0:fear, 1:attack_enemy, 2:attack_all, 3:tower_attack_enemy,
  // 4:health_enemy, 5:health_all, 6:defense_all, 7:defense_cap,
  // 9:defense_enemy, 10:attack_all_ally, 72:defense_all_ally, 73:health_all_ally, 74:defense_cap_ally
  var RUNE_PRESETS = {
    0: {
      normal: [
        { runes: ["feo", "ur", "thorn"], work: { 0: 12 }, label: "Жах 12%" },
        { runes: ["rad", "gifu"], work: { 0: 24 }, label: "Жах 24%" },
        { runes: ["ur", "thorn"], work: {}, label: "+700 науки на годину" },
        { runes: ["thorn", "thorn", "thorn"], work: {}, label: "+1200 науки на годину" },
        { runes: ["thorn", "rad", "tyr", "gifu"], work: {}, label: "+2400 науки на годину" },
        { runes: ["feo", "feo", "feo"], work: {}, label: "+1200 максимальної мани" },
        { runes: ["gifu", "yar"], work: {}, label: "+3600 максимальної мани" }
      ],
      ancient: [],
      hybrid: []
    },
    1: {
      normal: [
        { runes: ["feo", "thorn"], work: { 1: -7 }, label: "Атака всіх військ (діє на противника) -7%" },
        { runes: ["feo", "io", "rad", "rad"], work: { 1: -12 }, label: "Атака всіх військ (діє на противника) -12%" },
        { runes: ["gifu", "hegl", "hegl"], work: { 1: -18 }, label: "Атака всіх військ (діє на противника) -18%" }
      ],
      ancient: [
        { runes: ["rad:ancient", "tyr:ancient", "yar:ancient"], work: {}, label: "Максимальна мана +3500 / реген +250" }
      ],
      hybrid: []
    },
    2: {
      normal: [
        { runes: ["feo", "ur"], work: {}, label: "Шанс провалу ворожого закляття 18%" },
        { runes: ["feo", "feo", "feo", "tyr"], work: {}, label: "Шанс провалу ворожого закляття 36%" },
        { runes: ["io", "yar"], work: {}, label: "Шанс провалу ворожого закляття 54%" }
      ],
      ancient: [
        { runes: ["gifu:ancient", "yar:ancient"], work: {}, label: "Провал закляття +60% / вежі +12%" }
      ],
      hybrid: []
    },
    3: {
      normal: [
        { runes: ["feo", "feo", "feo", "ur"], work: { 2: 18 }, label: "Атака всіх військ +18%" },
        { runes: ["feo", "io", "rad"], work: { 2: 36 }, label: "Атака всіх військ +36%" },
        { runes: ["thorn", "thorn", "tyr", "yar"], work: { 2: 54 }, label: "Атака всіх військ +54%" },
        { runes: ["feo", "feo", "ur", "ur"], work: {}, label: "Шанс пошкодити кожну будівлю +30%" },
        { runes: ["feo", "ur", "thorn", "io"], work: {}, label: "Шанс пошкодити кожну будівлю +60%" }
      ],
      ancient: [
        { runes: ["feo:ancient", "rad:ancient", "gifu:ancient", "hegl:ancient"], work: { 10: 36, 4: -24 }, label: "Атака +36% (собі/союз.) / HP ворога -24%" }
      ],
      hybrid: []
    },
    4: {
      normal: [
        { runes: ["ur", "ur", "thorn"], work: { 4: -12 }, label: "Здоров'я всіх військ (діє на противника) -12%" },
        { runes: ["ur", "ur", "io", "rad"], work: { 4: -24 }, label: "Здоров'я всіх військ (діє на противника) -24%" },
        { runes: ["feo", "yar", "hegl"], work: { 4: -36 }, label: "Здоров'я всіх військ (діє на противника) -36%" },
        { runes: ["feo", "feo", "feo", "feo"], work: { 5: 18 }, label: "Здоров'я всіх військ +18%" },
        { runes: ["thorn", "thorn", "rad"], work: { 5: 36 }, label: "Здоров'я всіх військ +36%" },
        { runes: ["gifu", "yar", "hegl"], work: { 5: 54 }, label: "Здоров'я всіх військ +54%" },
        { runes: ["gifu", "yar", "yar", "yar", "hegl"], work: { 5: 55, 1: -12 }, label: "HP +55% / атака ворога -12%" }
      ],
      ancient: [
        { runes: ["io:ancient", "yar:ancient", "yar:ancient", "yar:ancient", "hegl:ancient"], work: { 7: 36, 4: -24 }, label: "Межа захисту +36 / HP ворога -24%" }
      ],
      hybrid: []
    },
    5: {
      normal: [
        { runes: ["thorn", "rad", "tyr"], work: {}, label: "Шанс знайти магічний предмет +120%" }
      ],
      ancient: [
        { runes: ["ur:ancient", "gifu:ancient"], work: {}, label: "Сумка +12 / Алхімія +12%" },
        { runes: ["feo:ancient", "thorn:ancient", "yar:ancient"], work: {}, label: "Маг. предмет +240% / Досвід +240%" }
      ],
      hybrid: []
    },
    6: {
      normal: [
        { runes: ["ur", "io", "rad"], work: {}, label: "Вартість місій -12%" },
        { runes: ["thorn", "rad", "tyr", "yar"], work: {}, label: "Вартість місій -24%" },
        { runes: ["tyr", "gifu", "gifu", "hegl"], work: {}, label: "Вартість місій -36%" }
      ],
      ancient: [
        { runes: ["tyr:ancient", "yar:ancient"], work: {}, label: "Тривалість місії -12% / вартість -12%" },
        { runes: ["thorn:ancient", "rad:ancient", "gifu:ancient", "yar:ancient"], work: {}, label: "Вхідні атаки +36% / дальність +6" }
      ],
      hybrid: [
        { runes: ["tyr", "gifu:ancient", "yar"], work: {}, label: "Тривалість місії -15% / вхідні атаки +36%" }
      ]
    },
    7: {
      normal: [
        { runes: ["ur", "ur"], work: {}, label: "Регенерація мани героя +120 / год" },
        { runes: ["feo", "feo", "feo", "thorn"], work: {}, label: "Регенерація мани героя +240 / год" },
        { runes: ["io", "tyr"], work: {}, label: "Регенерація мани героя +360 / год" }
      ],
      ancient: [
        { runes: ["ur:ancient", "yar:ancient"], work: {}, label: "Спостереження +4 / Шпигунство +4" }
      ],
      hybrid: []
    },
    8: {
      normal: [
        { runes: ["feo", "ur", "ur"], work: { 6: 12 }, label: "Захист усіх військ +12" },
        { runes: ["thorn", "io", "io"], work: { 6: 24 }, label: "Захист усіх військ +24" },
        { runes: ["feo", "rad", "rad", "tyr"], work: { 6: 36 }, label: "Захист усіх військ +36" },
        { runes: ["ur", "ur", "ur", "ur"], work: { 7: 7 }, label: "Межа максимального захисту +7" },
        { runes: ["thorn", "io", "tyr"], work: { 7: 12 }, label: "Межа максимального захисту +12" },
        { runes: ["ur", "yar", "yar", "hegl"], work: { 7: 18 }, label: "Межа максимального захисту +18" },
        { runes: ["ur", "ur", "ur"], work: { 3: -7 }, label: "Атака магічних веж (діє на противника) -7%" },
        { runes: ["feo", "feo", "rad", "tyr"], work: { 3: -12 }, label: "Атака магічних веж (діє на противника) -12%" }
      ],
      ancient: [
        { runes: ["thorn:ancient", "io:ancient", "yar:ancient", "yar:ancient"], work: { 72: 30, 3: -12 }, label: "Захист +30 (собі/союз.) / маг. вежі -12%" }
      ],
      hybrid: [
        { runes: ["yar", "yar", "yar:ancient", "yar:ancient", "yar:ancient"], work: { 6: 36, 7: 12, 3: -12 }, label: "Захист +36 / межа +12 / маг. вежі -12%" }
      ]
    },
    9: {
      normal: [
        { runes: ["feo", "rad", "yar"], work: { 10: 18 }, label: "Атака всіх військ (діє на себе і союзника) +18%" }
      ],
      ancient: [
        { runes: ["tyr:ancient", "gifu:ancient"], work: { 2: 24, 11: 36 }, label: "Посилення атаки +24% / переслідувачі +36%" }
      ],
      hybrid: []
    },
    10: {
      normal: [
        { runes: ["feo", "feo", "feo", "io"], work: { 73: 12 }, label: "Здоров'я всіх військ (діє на себе і союзника) +12%" },
        { runes: ["tyr", "yar", "hegl", "hegl"], work: { 73: 36 }, label: "Здоров'я всіх військ (діє на себе і союзника) +36%" }
      ],
      ancient: [
        { runes: ["feo:ancient", "io:ancient", "yar:ancient", "hegl:ancient"], work: { 74: 18 }, label: "Межа максимального захисту собі і союзнику +18" }
      ],
      hybrid: []
    },
    11: {
      normal: [
        { runes: ["feo", "ur", "ur", "thorn"], work: {}, label: "Грабунок монстрів +12%" },
        { runes: ["feo", "thorn", "rad", "rad"], work: {}, label: "Грабунок монстрів +24%" }
      ],
      ancient: [
        { runes: ["tyr:ancient", "tyr:ancient", "tyr:ancient"], work: {}, label: "Грабунок в руїні +48% / досвід +120%" }
      ],
      hybrid: [
        { runes: ["gifu", "gifu", "yar:ancient"], work: { 9: -24 }, label: "Грабунок в руїні +60% / захист ворога -24" }
      ]
    }
  };

  function ensureAncArray(hero, slot) {
    if (!hero) return [0, 0, 0, 0, 0, 0, 0, 0, 0];
    if (!Array.isArray(hero.rynu_anc)) {
      hero.rynu_anc = Array.from({ length: 12 }, function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0]; });
    }
    if (!Array.isArray(hero.rynu_anc[slot])) {
      hero.rynu_anc[slot] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    }
    return hero.rynu_anc[slot];
  }

  function runeShortName(entry) {
    var parts = entry.split(":");
    var key = parts[0];
    var isAnc = parts[1] === "ancient";
    var name = (window.MLI18N && MLI18N.t) ? MLI18N.t("rune." + key) : key;
    return (isAnc ? "★" : "") + name;
  }

  function syncAncientRuneBtn(heroIdx, slot) {
    var hero = window.heroes && window.heroes[heroIdx];
    var hasAnc = false;
    if (hero && hero.rynu_anc && hero.rynu_anc[slot]) {
      for (var i = 0; i < 9; i++) {
        if ((hero.rynu_anc[slot][i] || 0) > 0) { hasAnc = true; break; }
      }
    }
    var on = hasAnc || !!(hero && hero.rynu_ancient && hero.rynu_ancient[slot]);
    var btn = document.getElementById("ancient_rune_" + slot + "_" + heroIdx);
    if (btn) {
      btn.className = on ? "ancient_rune_vkl" : "ancient_rune";
    }
  }

  var MAX_RUNES_PER_SLOT = 5;
  var lastRuneLimitToastAt = 0;

  function notifyRuneLimit() {
    var now = Date.now();
    if (now - lastRuneLimitToastAt < 1200) return;
    lastRuneLimitToastAt = now;
    showToast(t("calc.runeLimitToast", { max: MAX_RUNES_PER_SLOT }), true);
  }

  function applyRuneInputLocks(panel, isFull) {
    var allInputs = panel.querySelectorAll(".ryna_count, .ml-anc-count");
    for (var i = 0; i < allInputs.length; i++) {
      var el = allInputs[i];
      var val = parseInt(el.value, 10) || 0;
      var lock = isFull && val === 0;
      el.readOnly = lock;
      el.classList.toggle("is-rune-locked", lock);
      if (lock) {
        if (!el.hasAttribute("data-orig-title")) {
          el.setAttribute("data-orig-title", el.getAttribute("title") || "");
        }
        el.setAttribute("title", t("calc.runeLimitToast", { max: MAX_RUNES_PER_SLOT }));
      } else if (el.hasAttribute("data-orig-title")) {
        var orig = el.getAttribute("data-orig-title");
        if (orig) el.setAttribute("title", orig);
        else el.removeAttribute("title");
        el.removeAttribute("data-orig-title");
      }
    }
  }

  function syncRuneUi(heroIdx, slot) {
    var hero = window.heroes && window.heroes[heroIdx];
    if (!hero || !hero.rynu || !hero.rynu[slot]) return;
    var reg = hero.rynu[slot][0];
    var anc = ensureAncArray(hero, slot);
    var slotAnc = !!(hero.rynu_ancient && hero.rynu_ancient[slot]);

    var panel = document.getElementById("select_rynu_" + slot + "_" + heroIdx);
    if (!panel) return;

    // Sync ancient inputs and active stone glow (preserve empty string while actively focused)
    var inputs = panel.querySelectorAll(".ml-anc-count");
    for (var i = 0; i < inputs.length; i++) {
      var idx = Number(inputs[i].getAttribute("data-inp"));
      var val = anc[idx] || 0;
      var isFocusedEmpty = (document.activeElement === inputs[i] && inputs[i].value === "" && val === 0);
      if (!isFocusedEmpty) {
        inputs[i].value = String(val);
      }
      if (inputs[i].parentNode && inputs[i].parentNode.classList) {
        inputs[i].parentNode.classList.toggle("is-active", val > 0);
      }
    }

    // Build visual status summary
    var regTotal = 0;
    var ancTotal = 0;
    var chips = [];
    for (var r = 0; r < RUNE_META.length; r++) {
      var meta = RUNE_META[r];
      var rc = reg[meta.idx] || 0;
      var ac = anc[meta.idx] || 0;
      if (ac === 0 && slotAnc && rc > 0) {
        ancTotal += rc;
        chips.push(
          '<span class="ml-rune-status-item" title="★' + meta.key + '">' +
            '<img src="' + RUNE_ICON_BASE + meta.ancIcon + '.png" alt="">' +
            '<b>×' + rc + '</b></span>'
        );
      } else {
        if (rc > 0) {
          regTotal += rc;
          chips.push(
            '<span class="ml-rune-status-item" title="' + meta.key + '">' +
              '<img src="' + RUNE_ICON_BASE + meta.regIcon + '.png" alt="">' +
              '<b>×' + rc + '</b></span>'
          );
        }
        if (ac > 0) {
          ancTotal += ac;
          chips.push(
            '<span class="ml-rune-status-item" title="★' + meta.key + '">' +
              '<img src="' + RUNE_ICON_BASE + meta.ancIcon + '.png" alt="">' +
              '<b>×' + ac + '</b></span>'
          );
        }
      }
    }

    var totalRunes = regTotal + ancTotal;
    applyRuneInputLocks(panel, totalRunes >= MAX_RUNES_PER_SLOT);

    var statusEl = panel.querySelector(".ml-rune-status");
    if (statusEl) {
      if (!totalRunes) {
        statusEl.innerHTML = "";
        statusEl.style.display = "none";
      } else {
        statusEl.style.display = "flex";
        var modeClass = "is-normal";
        var modeText = t("calc.runeModeNormal");
        if (regTotal > 0 && ancTotal > 0) {
          modeClass = "is-hybrid";
          modeText = t("calc.runeModeHybrid");
        } else if (ancTotal > 0) {
          modeClass = "is-ancient";
          modeText = t("calc.runeModeAncient");
        }
        var cntClass = totalRunes > MAX_RUNES_PER_SLOT
          ? "is-over"
          : (totalRunes === MAX_RUNES_PER_SLOT ? "is-full" : "");
        statusEl.innerHTML =
          '<span class="ml-rune-badge ' + modeClass + '">' + modeText + '</span>' +
          '<span class="ml-rune-counter ' + cntClass + '">' + totalRunes + '/' + MAX_RUNES_PER_SLOT + '</span>' +
          chips.join("");
      }
    }
    syncAncientRuneBtn(heroIdx, slot);
    syncSharpBtn(heroIdx, slot);
  }

  function syncSharpBtn(heroIdx, slot) {
    var hero = window.heroes && window.heroes[heroIdx];
    var hasSharp = false;
    if (hero && hero.rynu && hero.rynu[slot] && Array.isArray(hero.rynu[slot][1])) {
      var arr = hero.rynu[slot][1];
      for (var i = 0; i < arr.length; i++) {
        if ((Number(arr[i]) || 0) !== 0) { hasSharp = true; break; }
      }
    }
    var btn = document.getElementById("sharp_label_" + slot + "_" + heroIdx);
    if (btn) {
      btn.className = hasSharp ? "sharp_label_vkl" : "sharp_label";
      btn.title = t("calc.slotBtnSharp");
    }
  }

  function splitRuneAndSharpPanel(panel, n, slot) {
    if (!panel || panel.getAttribute("data-ml-split") === "1") return;
    panel.setAttribute("data-ml-split", "1");

    // Find the div containing the "ЗАТОЧКИ" heading
    var sharpMarker = null;
    var h5s = panel.querySelectorAll("h5");
    for (var i = 0; i < h5s.length; i++) {
      if ((h5s[i].textContent || "").indexOf("ЗАТОЧКИ") !== -1) {
        sharpMarker = h5s[i].parentNode && h5s[i].parentNode !== panel ? h5s[i].parentNode : h5s[i];
        break;
      }
    }
    if (!sharpMarker) return;

    var runesPane = document.createElement("div");
    runesPane.className = "ml-rp-pane ml-rp-runes";
    var sharpPane = document.createElement("div");
    sharpPane.className = "ml-rp-pane ml-rp-sharp";
    sharpPane.style.display = "none";

    // Move existing live nodes into the two panes without breaking jQuery listeners
    var children = [];
    for (var c = panel.firstChild; c; c = c.nextSibling) children.push(c);
    var inSharp = false;
    for (var k = 0; k < children.length; k++) {
      var node = children[k];
      if (node === sharpMarker) inSharp = true;
      if (inSharp) sharpPane.appendChild(node);
      else runesPane.appendChild(node);
    }

    // Add bottom action buttons inside sharpPane too so Apply/Clear are always handy
    var sharpFoot = document.createElement("div");
    sharpFoot.className = "ml-rp-foot";
    var applyBtn = document.createElement("button");
    applyBtn.type = "button";
    applyBtn.className = "hide_select_rynu button_nw_mrg";
    applyBtn.style.marginLeft = "0";
    applyBtn.textContent = t("calc.apply");
    applyBtn.addEventListener("click", function () {
      if (typeof window.hide_menu_rynu === "function") window.hide_menu_rynu(slot, n);
    });
    sharpFoot.appendChild(applyBtn);
    sharpPane.appendChild(sharpFoot);

    var tabBar = document.createElement("div");
    tabBar.className = "ml-rp-tabs";
    var tabRunes = document.createElement("button");
    tabRunes.type = "button";
    tabRunes.className = "ml-rp-tab is-active";
    tabRunes.setAttribute("data-tab", "runes");
    tabRunes.textContent = t("calc.runeTabRunes");
    tabRunes.addEventListener("click", function (e) {
      e.stopPropagation();
      switchRuneTab(n, slot, "runes");
    });

    var tabSharp = document.createElement("button");
    tabSharp.type = "button";
    tabSharp.className = "ml-rp-tab";
    tabSharp.setAttribute("data-tab", "sharp");
    tabSharp.textContent = t("calc.runeTabSharp");
    tabSharp.addEventListener("click", function (e) {
      e.stopPropagation();
      switchRuneTab(n, slot, "sharp");
    });

    tabBar.appendChild(tabRunes);
    tabBar.appendChild(tabSharp);

    panel.appendChild(tabBar);
    panel.appendChild(runesPane);
    panel.appendChild(sharpPane);
  }

  function switchRuneTab(heroIdx, slot, tab) {
    var panel = document.getElementById("select_rynu_" + slot + "_" + heroIdx);
    if (!panel) return;
    splitRuneAndSharpPanel(panel, heroIdx, slot);
    var runesPane = panel.querySelector(".ml-rp-runes");
    var sharpPane = panel.querySelector(".ml-rp-sharp");
    if (!runesPane || !sharpPane) return;
    var isSharp = tab === "sharp";
    runesPane.style.display = isSharp ? "none" : "block";
    sharpPane.style.display = isSharp ? "block" : "none";
    panel.querySelectorAll(".ml-rp-tab").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-tab") === (isSharp ? "sharp" : "runes"));
    });
    panel.scrollTop = 0;
  }

  function injectSlotControls() {
    var oldTag = t("calc.slotOldTag");
    for (var n = 0; n < 7; n++) {
      var doll = document.getElementById("fon_gero_" + n);
      if (doll && doll.parentNode && !doll.parentNode.querySelector(".ml-doll-legend")) {
        var leg = document.createElement("div");
        leg.className = "ml-doll-legend";
        leg.textContent = t("calc.slotLegend");
        doll.parentNode.insertBefore(leg, doll.nextSibling);
      }
      for (var slot = 0; slot < 12; slot++) {
        var worn = document.getElementById("shmotka_" + slot + "_" + n);
        if (!worn) continue;

        var rBtn = document.getElementById("rynu_label_" + slot + "_" + n);
        if (rBtn) rBtn.title = t("calc.slotBtnRunes");

        var alBtn = document.getElementById("alximick_" + slot + "_" + n);
        if (alBtn) alBtn.title = t("calc.slotBtnAlch");

        var oldBtn = document.getElementById("old_dress_" + slot + "_" + n);
        if (oldBtn) {
          oldBtn.title = t("calc.slotBtnOld");
          oldBtn.setAttribute("data-tag", oldTag);
        }

        var sId = "sharp_label_" + slot + "_" + n;
        if (!document.getElementById(sId)) {
          var sBtn = document.createElement("div");
          sBtn.id = sId;
          sBtn.className = "sharp_label";
          sBtn.title = t("calc.slotBtnSharp");
          sBtn.setAttribute("onclick", "event.stopPropagation(); vkl_sharp_label(" + slot + "," + n + ")");
          worn.appendChild(sBtn);
        }
        syncSharpBtn(n, slot);
      }
    }
  }

  function applyRunePreset(heroIdx, slot, mode, presetIdx) {
    var slotData = RUNE_PRESETS[slot];
    if (!slotData || !slotData[mode] || !slotData[mode][presetIdx]) return;
    var preset = slotData[mode][presetIdx];
    var hero = window.heroes && window.heroes[heroIdx];
    if (!hero || !hero.rynu || !hero.rynu[slot]) return;

    var regCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    var ancCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (var i = 0; i < preset.runes.length; i++) {
      var parts = preset.runes[i].split(":");
      var key = parts[0];
      var isAnc = parts[1] === "ancient" || mode === "ancient";
      var rIdx = RUNE_IDX[key];
      if (rIdx === undefined) continue;
      if (isAnc) ancCounts[rIdx] += 1;
      else regCounts[rIdx] += 1;
    }

    for (var r = 0; r < 9; r++) {
      hero.rynu[slot][0][r] = regCounts[r];
    }
    var ancArr = ensureAncArray(hero, slot);
    for (var a = 0; a < 9; a++) {
      ancArr[a] = ancCounts[a];
    }
    for (var w = 0; w < hero.rynu[slot][1].length; w++) {
      hero.rynu[slot][1][w] = 0;
    }
    var workMap = preset.work || {};
    for (var wk in workMap) {
      if (Object.prototype.hasOwnProperty.call(workMap, wk)) {
        hero.rynu[slot][1][Number(wk)] = workMap[wk];
      }
    }

    if (!hero.rynu_ancient) hero.rynu_ancient = Array(12).fill(0);
    // Per-rune ancient counts live in rynu_anc; keep legacy whole-slot toggle off so any manual regular rune stays regular.
    hero.rynu_ancient[slot] = 0;

    if (typeof window.set_rynu_by_info === "function") {
      window.set_rynu_by_info(heroIdx, slot);
    } else {
      syncRuneUi(heroIdx, slot);
    }
  }

  function injectAncientRuneRow(panel, n, slot) {
    if (panel.querySelector(".ml-anc-section")) return;
    var sec = document.createElement("div");
    sec.className = "ml-anc-section";

    var titleEl = document.createElement("div");
    titleEl.className = "ml-anc-title";
    titleEl.textContent = t("calc.ancientRunesRow");
    sec.appendChild(titleEl);

    var row = document.createElement("div");
    row.className = "ml-anc-row";
    RUNE_META.forEach(function (meta, pos) {
      if (pos > 0) row.appendChild(document.createTextNode(" "));
      var blk = document.createElement("span");
      blk.className = "ml-anc-block";
      var img = document.createElement("img");
      img.className = "ml-anc-img";
      img.src = RUNE_ICON_BASE + meta.ancIcon + ".png";
      img.alt = "★" + meta.key;
      img.title = "★ " + ((window.MLI18N && MLI18N.t) ? MLI18N.t("rune." + meta.key) : meta.key) + ": " + meta.ancBonus;

      var inp = document.createElement("input");
      inp.type = "text";
      inp.className = "listbox_nw ml-anc-count";
      inp.value = "0";
      inp.setAttribute("data-num", String(n));
      inp.setAttribute("data-smotka", String(slot));
      inp.setAttribute("data-inp", String(meta.idx));
      inp.addEventListener("click", function (e) { e.stopPropagation(); });
      inp.addEventListener("focus", function () {
        if (inp.readOnly) return;
        if (inp.value.trim() === "0") inp.value = "";
      });
      inp.addEventListener("blur", function () {
        if (inp.value.trim() === "") inp.value = "0";
      });
      var handleAncChange = function (e) {
        var h = window.heroes && window.heroes[n];
        if (!h) return;
        var arr = ensureAncArray(h, slot);
        var raw = String(inp.value || "").replace(/[^\d]/g, "");
        if (raw === "") {
          arr[meta.idx] = 0;
          if (typeof window.check_show_ryna_one === "function") {
            window.check_show_ryna_one(slot, n);
          }
          syncRuneUi(n, slot);
          return;
        }
        var clampedRes;
        if (typeof window.mlClampRuneCount === "function") {
          clampedRes = window.mlClampRuneCount(h, slot, "anc", meta.idx, raw);
        } else {
          var other = 0;
          if (h.rynu && h.rynu[slot] && h.rynu[slot][0]) {
            for (var ri = 0; ri < 9; ri++) other += Math.max(0, parseInt(h.rynu[slot][0][ri], 10) || 0);
          }
          for (var ai = 0; ai < 9; ai++) {
            if (ai === meta.idx) continue;
            other += Math.max(0, parseInt(arr[ai], 10) || 0);
          }
          var parsed = Math.max(0, parseInt(raw, 10) || 0);
          var maxA = Math.max(0, MAX_RUNES_PER_SLOT - other);
          clampedRes = { value: parsed > maxA ? maxA : parsed, limited: parsed > maxA };
        }
        arr[meta.idx] = clampedRes.value;
        var nextStr = String(clampedRes.value);
        if (inp.value !== nextStr) inp.value = nextStr;
        // Once explicit per-rune ancient counts are entered, disable legacy whole-slot toggle so reg+anc stay exact
        if (h.rynu_ancient && arr[meta.idx] > 0) {
          h.rynu_ancient[slot] = 0;
        }
        if (typeof window.check_show_ryna_one === "function") {
          window.check_show_ryna_one(slot, n);
        }
        syncRuneUi(n, slot);
        if (clampedRes.limited && (!e || e.isTrusted !== false)) {
          notifyRuneLimit();
        }
      };
      inp.addEventListener("input", handleAncChange);
      inp.addEventListener("keyup", handleAncChange);

      blk.appendChild(img);
      blk.appendChild(inp);
      row.appendChild(blk);
    });
    sec.appendChild(row);

    // Insert right before the "Эффекты от рунных слов и заточек:" h5 heading
    var heading = panel.querySelector("h5");
    if (heading) panel.insertBefore(sec, heading);
    else panel.appendChild(sec);
  }

  function injectRunePresets() {
    for (var n = 0; n < 7; n++) {
      for (var slot = 0; slot < 12; slot++) {
        var panel = document.getElementById("select_rynu_" + slot + "_" + n);
        if (!panel) continue;
        injectAncientRuneRow(panel, n, slot);
        if (panel.querySelector(".ml-rune-preset-bar")) continue;
        var slotData = RUNE_PRESETS[slot];
        if (!slotData) continue;

        var bar = document.createElement("div");
        bar.className = "ml-rune-preset-bar";

        var sel = document.createElement("select");
        sel.className = "listbox_nw ml-rune-preset-select";
        sel.addEventListener("click", function (e) { e.stopPropagation(); });

        var defOpt = document.createElement("option");
        defOpt.value = "";
        defOpt.textContent = t("calc.runePreset");
        sel.appendChild(defOpt);

        [
          ["normal", "calc.runePresetGroupNormal", ""],
          ["ancient", "calc.runePresetGroupAncient", "[" + t("calc.runeTagAncient") + "] "],
          ["hybrid", "calc.runePresetGroupHybrid", "[" + t("calc.runeTagHybrid") + "] "]
        ].forEach(function (triple) {
          var mode = triple[0];
          var items = slotData[mode] || [];
          if (!items.length) return;
          var grp = document.createElement("optgroup");
          grp.label = t(triple[1]);
          items.forEach(function (item, idx) {
            var opt = document.createElement("option");
            opt.value = mode + ":" + idx;
            var runeTxt = item.runes.map(runeShortName).join("+");
            opt.textContent = triple[2] + runeTxt + " — " + tEffect(item.label);
            grp.appendChild(opt);
          });
          sel.appendChild(grp);
        });

        sel.addEventListener("change", (function (hIdx, sIdx, selectEl) {
          return function () {
            if (!selectEl.value) return;
            var parts = selectEl.value.split(":");
            applyRunePreset(hIdx, sIdx, parts[0], Number(parts[1]));
            selectEl.selectedIndex = 0;
          };
        })(n, slot, sel));

        var status = document.createElement("div");
        status.className = "ml-rune-status";
        status.style.display = "none";

        bar.appendChild(sel);
        bar.appendChild(status);
        var runesTarget = panel.querySelector(".ml-rp-runes") || panel;
        runesTarget.insertBefore(bar, runesTarget.firstChild);

        splitRuneAndSharpPanel(panel, n, slot);
        syncRuneUi(n, slot);
      }
    }
  }

  function refreshLabels() {
    var ex = document.getElementById("ml-export-json");
    if (ex) ex.textContent = t("calc.exportJson");
    var im = document.getElementById("ml-import-json");
    if (im) im.textContent = t("calc.importJson");
    var sInputs = document.querySelectorAll(".ml-set-search");
    for (var i = 0; i < sInputs.length; i++) sInputs[i].placeholder = t("calc.setSearch");
    var iInputs = document.querySelectorAll(".ml-item-search");
    for (var j = 0; j < iInputs.length; j++) iInputs[j].placeholder = t("calc.itemSearch");
    var allBtns = document.querySelectorAll('.ml-lvl-btn[data-lvl="0"]');
    for (var k = 0; k < allBtns.length; k++) allBtns[k].textContent = t("calc.allLevels");

    // Rebuild rune preset selects & ancient rune titles so language updates
    var oldBars = document.querySelectorAll(".ml-rune-preset-bar");
    for (var b = 0; b < oldBars.length; b++) oldBars[b].parentNode.removeChild(oldBars[b]);
    var ancTitles = document.querySelectorAll(".ml-anc-title");
    for (var a = 0; a < ancTitles.length; a++) ancTitles[a].textContent = t("calc.ancientRunesRow");
    document.querySelectorAll('.ml-rp-tab[data-tab="runes"]').forEach(function (el) { el.textContent = t("calc.runeTabRunes"); });
    document.querySelectorAll('.ml-rp-tab[data-tab="sharp"]').forEach(function (el) { el.textContent = t("calc.runeTabSharp"); });
    document.querySelectorAll(".ml-doll-legend").forEach(function (el) { el.textContent = t("calc.slotLegend"); });
    injectSlotControls();
    injectRunePresets();
  }

  function init() {
    injectBattleIo();
    injectSetFilters();
    injectItemSearches();
    injectRunePresets();
    injectSlotControls();
    if (typeof window.syncTowerUi === "function") {
      try { window.syncTowerUi(); } catch (_) {}
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Re-run once window loads (in case army templates finished injecting late)
  window.addEventListener("load", function () {
    init();
    if (window.MLI18N) {
      var prev = window.MLI18N.onChange;
      window.MLI18N.onChange = function () {
        if (typeof prev === "function") prev();
        refreshLabels();
      };
    }
  });

  window.MLKalkEnhancements = {
    exportBattleJson: exportBattleJson,
    applyBattleState: applyBattleState,
    refreshLabels: refreshLabels,
    syncRuneUi: syncRuneUi,
    notifyRuneLimit: notifyRuneLimit,
    switchRuneTab: switchRuneTab
  };
})();
