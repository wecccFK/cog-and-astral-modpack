package com.cogastral.core.registry;

import com.cogastral.core.CogAstralCoreMod;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResultHolder;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Rarity;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

public class ModItems {
    public static final DeferredRegister.Items ITEMS =
            DeferredRegister.createItems(CogAstralCoreMod.MOD_ID);

    public static final DeferredRegister<CreativeModeTab> CREATIVE_TABS =
            DeferredRegister.create(Registries.CREATIVE_MODE_TAB, CogAstralCoreMod.MOD_ID);

    public static final DeferredItem<Item> ASTRAL_ASTROLABE = ITEMS.register("astral_astrolabe",
            () -> new AstralAstrolabeItem(new Item.Properties().stacksTo(1).rarity(Rarity.RARE)));

    public static final DeferredItem<Item> ASTRAL_TRIAL_SIGIL = ITEMS.register("astral_trial_sigil",
            () -> new Item(new Item.Properties().stacksTo(16).rarity(Rarity.EPIC)));

    public static final DeferredItem<Item> KINETIC_ARCANE_CORE = ITEMS.register("kinetic_arcane_core",
            () -> new Item(new Item.Properties().stacksTo(64).rarity(Rarity.UNCOMMON)));

    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> COG_ASTRAL_TAB =
            CREATIVE_TABS.register("cog_astral_tab", () -> CreativeModeTab.builder()
                    .title(Component.translatable("itemGroup.cogastral"))
                    .icon(() -> ASTRAL_ASTROLABE.get().getDefaultInstance())
                    .displayItems((params, output) -> {
                        output.accept(ASTRAL_ASTROLABE.get());
                        output.accept(KINETIC_ARCANE_CORE.get());
                        output.accept(ASTRAL_TRIAL_SIGIL.get());
                    })
                    .build());

    public static class AstralAstrolabeItem extends Item {
        public AstralAstrolabeItem(Properties properties) {
            super(properties);
        }

        @Override
        public InteractionResultHolder<ItemStack> use(Level level, Player player, InteractionHand hand) {
            ItemStack stack = player.getItemInHand(hand);
            if (!level.isClientSide()) {
                long dayTime = level.getDayTime();
                int phaseIndex = (int) ((dayTime / 24000L) % 4);
                String phaseName = switch (phaseIndex) {
                    case 0 -> "齿轮新月（工业效率 +10%）";
                    case 1 -> "苍穹弦月（施法共鸣加速）";
                    case 2 -> "星穹满月（秘境战利品共鸣）";
                    default -> "深空晦夜（灾变试炼降临）";
                };
                player.displayClientMessage(
                        Component.literal("§6[星象罗盘] §f当前星象：" + phaseName), true);
                player.addEffect(new MobEffectInstance(MobEffects.NIGHT_VISION, 20 * 30, 0, true, false));
                player.getCooldowns().addCooldown(this, 60);
            }
            return InteractionResultHolder.sidedSuccess(stack, level.isClientSide());
        }
    }
}
