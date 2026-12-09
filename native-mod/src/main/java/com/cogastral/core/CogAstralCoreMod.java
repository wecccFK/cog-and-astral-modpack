package com.cogastral.core;

import com.cogastral.core.client.AstralHudOverlay;
import com.cogastral.core.event.AstralCycleHandler;
import com.cogastral.core.registry.ModItems;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.fml.loading.FMLEnvironment;
import net.neoforged.neoforge.common.NeoForge;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Mod(CogAstralCoreMod.MOD_ID)
public class CogAstralCoreMod {
    public static final String MOD_ID = "cogastral";
    public static final Logger LOGGER = LoggerFactory.getLogger(CogAstralCoreMod.class);

    public CogAstralCoreMod(IEventBus modEventBus) {
        ModItems.ITEMS.register(modEventBus);
        ModItems.CREATIVE_TABS.register(modEventBus);

        // 双端通用星象周期与试炼信标事件
        NeoForge.EVENT_BUS.register(new AstralCycleHandler());

        // 严格隔离：仅在客户端注册星象 HUD 渲染器，确保独立服务端 0 崩溃
        if (FMLEnvironment.dist == Dist.CLIENT) {
            modEventBus.addListener(AstralHudOverlay::registerGuiLayers);
        }

        LOGGER.info("[Cog & Astral Core] Initialized for Minecraft 1.21.1 NeoForge.");
    }
}
