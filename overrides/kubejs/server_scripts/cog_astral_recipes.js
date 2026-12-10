// priority: 10
// Cog & Astral — 工业与星穹跨模组深度联动配方

ServerEvents.recipes(event => {
  const { create } = event.recipes;

  // 1. 机械动力序列组装：批量炼制高阶奥术墨水 (Iron's Spells Epic Ink)
  // 路径：普通墨水 -> 注液液态经验 -> 辊压紫水晶粉 -> 机械手嵌入青金石 -> 注液炽焰精华
  create.sequenced_assembly(
    [
      Item.of('irons_spellbooks:epic_ink').withChance(0.85),
      Item.of('irons_spellbooks:rare_ink').withChance(0.15)
    ],
    'irons_spellbooks:common_ink',
    [
      create.filling('irons_spellbooks:uncommon_ink', [
        'irons_spellbooks:uncommon_ink',
        Fluid.of('create_enchantment_industry:experience', 100)
      ]),
      create.deploying('irons_spellbooks:uncommon_ink', [
        'irons_spellbooks:uncommon_ink',
        'minecraft:amethyst_shard'
      ]),
      create.deploying('irons_spellbooks:uncommon_ink', [
        'irons_spellbooks:uncommon_ink',
        'minecraft:lapis_lazuli'
      ]),
      create.pressing('irons_spellbooks:uncommon_ink', 'irons_spellbooks:uncommon_ink')
    ]
  )
    .transitionalItem('irons_spellbooks:uncommon_ink')
    .loops(2)
    .id('cogastral:sequenced_epic_ink');

  // 2. 机械动力动力混合：利用炽焰燃烧室将史诗墨水与高阶经验金粒升华至传奇墨水 (Legendary Ink)
  create.mixing('irons_spellbooks:legendary_ink', [
    'irons_spellbooks:epic_ink',
    'irons_spellbooks:arcane_essence',
    'create_enchantment_industry:super_experience_nugget',
    Fluid.of('create_enchantment_industry:experience', 250)
  ])
    .superheated()
    .id('cogastral:superheated_legendary_ink');

  // 3. 粉碎轮提纯宝石粉末：联动 Apotheosis 神化重铸材料
  create.crushing(
    [
      'apotheosis:gem_dust',
      Item.of('apotheosis:gem_dust').withChance(0.5),
      Item.of('minecraft:quartz').withChance(0.25)
    ],
    'minecraft:amethyst_block'
  ).id('cogastral:crush_amethyst_to_gem_dust');

  // 4. 黄铜精密部件 + 魔导核心 -> 星穹观测仪（Astral Astrolabe）
  create.mechanical_crafting('cogastral:astral_astrolabe', [
    ' B B ',
    'BAGAB',
    ' GCG ',
    'BAGAB',
    ' B B '
  ], {
    B: 'create:brass_sheet',
    A: 'irons_spellbooks:arcane_ingot',
    G: 'create:precision_mechanism',
    C: 'minecraft:compass'
  }).id('cogastral:mechanical_astral_astrolabe');

  // 5. 星穹试炼信标：工业级补给合成灾变 Boss 召唤/定位信物辅助件
  create.compacting('cogastral:astral_trial_sigil', [
    '2x create:sturdy_sheet',
    'irons_spellbooks:arcane_essence',
    'apotheosis:gem_dust',
    'cogastral:kinetic_arcane_core',
    'minecraft:ender_pearl'
  ])
    .heated()
    .id('cogastral:compacting_trial_sigil');

  // 6. 动能魔导核心：精密部件 + 奥术精华 + 烈焰棒热压成型（试炼信标与星象罗盘线的工业催化剂）
  create.compacting('cogastral:kinetic_arcane_core', [
    '2x create:precision_mechanism',
    'irons_spellbooks:arcane_essence',
    'minecraft:blaze_rod'
  ])
    .heated()
    .id('cogastral:compacting_kinetic_arcane_core');
});
