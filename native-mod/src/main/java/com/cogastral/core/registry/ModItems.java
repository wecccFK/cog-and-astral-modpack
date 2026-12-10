package com.cogastral.core.registry;

import com.cogastral.core.CogAstralCoreMod;
import com.cogastral.core.astral.AstralPhase;
import net.minecraft.ChatFormatting;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResultHolder;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.monster.Zombie;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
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
            () -> new AstralTrialSigilItem(new Item.Properties().stacksTo(16).rarity(Rarity.EPIC)));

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

    /** 星象罗盘：右键读取当前星象，并立刻获得该星象的增益。 */
    public static class AstralAstrolabeItem extends Item {
        private static final int EFFECT_DURATION = 20 * 60;
        private static final int COOLDOWN = 200;

        public AstralAstrolabeItem(Properties properties) {
            super(properties);
        }

        @Override
        public InteractionResultHolder<ItemStack> use(Level level, Player player, InteractionHand hand) {
            ItemStack stack = player.getItemInHand(hand);
            if (!level.isClientSide()) {
                AstralPhase phase = AstralPhase.current(level.getDayTime());
                player.displayClientMessage(
                        Component.translatable("message.cogastral.astrolabe.phase",
                                        phase.getDisplayName(), phase.getEffectDescription())
                                .withStyle(ChatFormatting.GOLD),
                        true);
                player.addEffect(new MobEffectInstance(
                        phase.getEffect(), EFFECT_DURATION, phase.getAmplifier(), true, false, true));
                player.getCooldowns().addCooldown(this, COOLDOWN);
            }
            return InteractionResultHolder.sidedSuccess(stack, level.isClientSide());
        }
    }

    /** 星穹试炼信标：消耗一个，召唤一波持剑僵尸并给予试炼者短暂的力量。 */
    public static class AstralTrialSigilItem extends Item {
        private static final int TRIAL_SIZE = 3;
        private static final int BUFF_DURATION = 20 * 60;
        private static final int COOLDOWN = 600;

        public AstralTrialSigilItem(Properties properties) {
            super(properties);
        }

        @Override
        public InteractionResultHolder<ItemStack> use(Level level, Player player, InteractionHand hand) {
            ItemStack stack = player.getItemInHand(hand);
            if (!(level instanceof ServerLevel serverLevel)) {
                return InteractionResultHolder.sidedSuccess(stack, level.isClientSide());
            }
            if (player.getCooldowns().isOnCooldown(this)) {
                return InteractionResultHolder.fail(stack);
            }

            spawnTrial(serverLevel, player);
            player.addEffect(new MobEffectInstance(
                    MobEffects.DAMAGE_BOOST, BUFF_DURATION, 0, true, false, true));
            player.displayClientMessage(
                    Component.translatable("message.cogastral.sigil.summon")
                            .withStyle(ChatFormatting.RED),
                    false);
            player.getCooldowns().addCooldown(this, COOLDOWN);
            stack.consume(1, player);
            return InteractionResultHolder.sidedSuccess(stack, false);
        }

        private static void spawnTrial(ServerLevel level, Player player) {
            for (int i = 0; i < TRIAL_SIZE; i++) {
                Zombie zombie = new Zombie(level);
                double x = player.getX() + (level.getRandom().nextDouble() - 0.5D) * 6.0D;
                double z = player.getZ() + (level.getRandom().nextDouble() - 0.5D) * 6.0D;
                zombie.moveTo(x, player.getY(), z, player.getYRot() + 180.0F, 0.0F);
                zombie.setItemSlot(EquipmentSlot.MAINHAND, new ItemStack(Items.IRON_SWORD));
                zombie.setDropChance(EquipmentSlot.MAINHAND, 0.5F);
                zombie.setItemSlot(EquipmentSlot.OFFHAND, new ItemStack(Items.EMERALD));
                zombie.setDropChance(EquipmentSlot.OFFHAND, 1.0F);
                zombie.addEffect(new MobEffectInstance(
                        MobEffects.DAMAGE_BOOST, BUFF_DURATION, 0, true, false, true));
                zombie.setPersistenceRequired();
                level.addFreshEntity(zombie);
            }
        }
    }
}
