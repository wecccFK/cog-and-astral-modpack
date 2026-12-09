// priority: 5
// Cog & Astral — 服务端规则锁定与新手欢迎包

ServerEvents.loaded(event => {
  const server = event.server;
  // 策划案铁律：全服锁定死亡不掉落（不装墓碑），禁止关闭 mobGriefing 以保护村民繁殖
  server.runCommandSilent('gamerule keepInventory true');
  server.runCommandSilent('gamerule mobGriefing true');
  server.runCommandSilent('gamerule playersSleepingPercentage 50');
  console.info('[Cog & Astral] Applied server rules: keepInventory=true, mobGriefing=true');
});

PlayerEvents.loggedIn(event => {
  const player = event.player;
  if (!player.stages.has('cogastral_starter_kit')) {
    player.stages.add('cogastral_starter_kit');
    if (Platform.isLoaded('ftbquests')) {
      player.give('ftbquests:book');
    }
    player.give('farmersdelight:cooked_bacon');
    player.give('4x minecraft:torch');
    player.tell(Text.gold('欢迎来到《齿轮与星穹》！已为您开启全服死亡不掉落与苦力怕防炸保护。'));
  }
});

// 确保 Simply Swords 与 Cataclysm 武器被 Apotheosis 正确归类为重武器/神兵词条池
ServerEvents.tags('item', event => {
  const heavyWeapons = [
    '#simplyswords:swords',
    'cataclysm:the_incinerator',
    'cataclysm:void_forge',
    'cataclysm:gauntlet_of_guard'
  ];
  heavyWeapons.forEach(item => {
    event.add('apotheosis:affix_eligible_weapons', item);
  });
});
