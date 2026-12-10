// priority: 8
// Cog & Astral — 分支融合与产线门禁：炉火（农村/烹饪）↔ 齿轮（机械）↔ 奥术（魔法）↔ 灾变（战斗）↔ 物流
// 设计原则：
// 1) 门禁条目必须先移除原模组廉价配方，确保必须走机械动力/跨分支产线；
// 2) 保留实体捕获型机器（空鸡蛋采集器、空黄铜区块加载器）的“制作空壳 → 世界内抓鸡/附着烈焰”原汁玩法；
// 3) 修正鱿鱼打印机为真实方块 create_biotech:squid_printer，修正流体打包机避免自锁。

ServerEvents.recipes(event => {
  const { create } = event.recipes;

  // ── 清理被跨分支门禁接管的原模组直出配方 ─────────────────────
  event.remove({ id: 'kaleidoscope_cookery:millstone' });
  event.remove({ id: 'kaleidoscope_cookery:steamer' });
  event.remove({ id: 'kaleidoscope_tavern:pressing_tub' });
  event.remove({ output: 'createeggproduction:empty_egg_collector_block' });
  event.remove({ output: 'create_biotech:bionic_mechanism' });
  event.remove({ output: 'create_biotech:squid_printer' });
  event.remove({ output: 'create_biotech:creeper_blast_chamber' });
  event.remove({ id: 'fluidlogistics:fluid_packager' });
  event.remove({ output: 'create_biotech:allay_courier' });
  event.remove({ output: 'trading_floor:trading_depot' });
  event.remove({ output: 'create_power_loader:empty_brass_chunk_loader' });

  // ────────────────────────────────────────────────────────────────
  // 一、农村 → 魔法：森罗茶酒成为奥术材料的催化与升华介质（保留原产线作为高效捷径）
  // ────────────────────────────────────────────────────────────────

  // 1. 茶催化墨水：碧螺春把普通墨水推上精良，省掉一整轮注液
  create.mixing('irons_spellbooks:uncommon_ink', [
    'irons_spellbooks:common_ink',
    'kaleidoscope_cookery:biluochun',
    'minecraft:amethyst_shard'
  ]).id('cogastral:fusion_tea_ink');

  // 2. 陈酿升华：威士忌 + 生物科技经验芽 → 奥术精华（超热）
  create.mixing('irons_spellbooks:arcane_essence', [
    'kaleidoscope_tavern:whiskey',
    'create_biotech:budding_experience',
    'minecraft:amethyst_shard'
  ]).superheated().id('cogastral:fusion_whiskey_essence');

  // 3. 魔法 → 农村：奥术精华回灌茶汤，产出高阶秘茶
  create.mixing('kaleidoscope_cookery:mystery_tea', [
    'kaleidoscope_cookery:oolong',
    'irons_spellbooks:arcane_essence',
    'create_biotech:cream_bucket'
  ]).id('cogastral:fusion_mystery_tea');

  // ────────────────────────────────────────────────────────────────
  // 二、机械 → 农村：厨房与酒馆的核心设备必须走机械动力产线
  // ────────────────────────────────────────────────────────────────

  // 4. 磨盘：安山石外壳 + 传动轴 + 齿轮
  create.mechanical_crafting('kaleidoscope_cookery:millstone', [
    '  A  ',
    ' B B ',
    'ACCCA',
    ' B B ',
    '  A  '
  ], {
    A: 'create:andesite_casing',
    B: 'create:shaft',
    C: 'create:cogwheel'
  }).id('cogastral:mech_millstone');

  // 5. 压榨槽：黄铜板材 + 坚固板 + 安山石合金
  create.mechanical_crafting('kaleidoscope_tavern:pressing_tub', [
    'B   B',
    'BCCCB',
    'BAAAB',
    'B   B'
  ], {
    A: 'create:andesite_alloy',
    B: 'create:brass_sheet',
    C: 'create:sturdy_sheet'
  }).id('cogastral:mech_pressing_tub');

  // 6. 蒸笼：铜板 + 黄铜板（保留蒸包/蒸饺等成品装笼配方）
  create.mechanical_crafting('kaleidoscope_cookery:steamer', [
    '  B  ',
    ' C C ',
    'BBBBB'
  ], {
    B: 'create:copper_sheet',
    C: 'create:brass_sheet'
  }).id('cogastral:mech_steamer');

  // 7. 空鸡蛋采集器：接入生物科技外壳，合成后再到世界内右键鸡捕获激活
  create.mechanical_crafting('createeggproduction:empty_egg_collector_block', [
    ' C ',
    'ABA',
    ' C '
  ], {
    A: 'create:andesite_casing',
    B: 'create_biotech:biotech_casing',
    C: 'create:shaft'
  }).id('cogastral:mech_empty_egg_collector');

  // ────────────────────────────────────────────────────────────────
  // 三、魔法 → 机械：仿生机构必须经奥术锭赋能
  // ────────────────────────────────────────────────────────────────

  // 8. 仿生机构：精密部件为基底，嵌入奥术锭与超级胶水
  create.sequenced_assembly(
    ['create_biotech:bionic_mechanism'],
    'create:precision_mechanism',
    [
      create.deploying('create:incomplete_precision_mechanism', [
        'create:incomplete_precision_mechanism',
        'irons_spellbooks:arcane_ingot'
      ]),
      create.deploying('create:incomplete_precision_mechanism', [
        'create:incomplete_precision_mechanism',
        'create_biotech:smart_super_glue'
      ]),
      create.pressing('create:incomplete_precision_mechanism', 'create:incomplete_precision_mechanism')
    ]
  )
    .transitionalItem('create:incomplete_precision_mechanism')
    .loops(2)
    .id('cogastral:fusion_bionic_mechanism');

  // 9. 鱿鱼打印机（附魔书复制机）：附魔工业的超凡模板 + 奥术卷轴 + 仿生机构
  create.mechanical_crafting('create_biotech:squid_printer', [
    ' B ',
    'ACA',
    ' D '
  ], {
    A: 'create_biotech:bionic_mechanism',
    B: 'create_enchantment_industry:super_enchanting_template',
    C: 'irons_spellbooks:scroll',
    D: 'create:brass_casing'
  }).id('cogastral:fusion_squid_printer');

  // ────────────────────────────────────────────────────────────────
  // 四、机械 ↔ 战斗：苦力怕爆破室与星穹宴席
  // ────────────────────────────────────────────────────────────────

  // 10. 苦力怕爆破室：烈焰燃烧室 + 坚固板 + 生物外壳
  create.mechanical_crafting('create_biotech:creeper_blast_chamber', [
    ' ABA ',
    'ACDCA',
    ' ABA '
  ], {
    A: 'create:sturdy_sheet',
    B: 'create_biotech:biotech_casing',
    C: 'create:blaze_burner',
    D: 'minecraft:gunpowder'
  }).id('cogastral:fusion_creeper_blast_chamber');

  // 11. 星穹宴席：Boss 战前的最高阶补给，热压成型
  create.compacting('kaleidoscope_cookery:buddha_jumps_over_the_wall', [
    'kaleidoscope_cookery:braised_beef',
    'kaleidoscope_cookery:dongpo_pork',
    'create_biotech:super_butter',
    'irons_spellbooks:arcane_essence'
  ]).heated().id('cogastral:fusion_astral_feast');

  // ────────────────────────────────────────────────────────────────
  // 五、物流 ↔ 存储 ↔ 传送
  // ────────────────────────────────────────────────────────────────

  // 12. 流体打包机：Create 打包机 + 流体储罐 + 铜板（修正循环依赖）
  create.mechanical_crafting('fluidlogistics:fluid_packager', [
    'ABA',
    'CDC',
    'ABA'
  ], {
    A: 'create:andesite_casing',
    B: 'create:copper_sheet',
    C: 'create:packager',
    D: 'create:fluid_tank'
  }).id('cogastral:fusion_fluid_packager');

  // 13. 悦灵快递员：AE2 形成核心 + 仿生机构，机械物流接入 AE2 网络
  create.mechanical_crafting('create_biotech:allay_courier', [
    ' A ',
    'ABA',
    ' C '
  ], {
    A: 'ae2:formation_core',
    B: 'create_biotech:bionic_mechanism',
    C: 'create:brass_casing'
  }).id('cogastral:fusion_allay_courier');

  // 14. 交易站：精密部件 + 铜/黄铜板材，把村民经济接进机械线
  create.mechanical_crafting('trading_floor:trading_depot', [
    'B B',
    'ACA',
    'B B'
  ], {
    A: 'create:andesite_casing',
    B: 'create:brass_sheet',
    C: 'create:precision_mechanism'
  }).id('cogastral:mech_trading_depot');

  // ────────────────────────────────────────────────────────────────
  // 六、主线门禁：自研核心成为后期机械的必需件
  // ────────────────────────────────────────────────────────────────

  // 15. 空黄铜区块加载器：必须投入动能魔导核心，完成后再到世界内捕捉恶魂/烈焰人激活
  create.mechanical_crafting('create_power_loader:empty_brass_chunk_loader', [
    ' ABA ',
    'ACDCA',
    ' ABA '
  ], {
    A: 'create:brass_casing',
    B: 'create:precision_mechanism',
    C: 'cogastral:kinetic_arcane_core',
    D: 'minecraft:ender_pearl'
  }).id('cogastral:gated_empty_brass_chunk_loader');
});
