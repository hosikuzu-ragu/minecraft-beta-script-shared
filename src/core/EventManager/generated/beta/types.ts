// 【生成層 / beta 2.12.0-beta.1.26.66-stable ライン】イベント名 → イベント型の対応表。
// 生成元: @minecraft/server@2.12.0-beta.1.26.66-stable の index.d.ts
// （tools/generate-types-n-signals.ts で生成）。
// 手で編集しないこと（再生成で上書きされる）。
import type {
  ChatSendBeforeEvent,
  EffectAddBeforeEvent,
  EntityHealBeforeEvent,
  EntityHurtBeforeEvent,
  EntityItemPickupBeforeEvent,
  EntityRemoveBeforeEvent,
  EntityTamedBeforeEvent,
  ExplosionBeforeEvent,
  ItemUseBeforeEvent,
  PlayerBreakBlockBeforeEvent,
  PlayerGameModeChangeBeforeEvent,
  PlayerInteractWithBlockBeforeEvent,
  PlayerInteractWithEntityBeforeEvent,
  PlayerItemAttackEntityBeforeEvent,
  PlayerLeaveBeforeEvent,
  PlayerPlaceBlockBeforeEvent,
  WeatherChangeBeforeEvent,
  WorldClockOnRestartBeforeEvent,
  BlockContainerClosedAfterEvent,
  BlockContainerOpenedAfterEvent,
  BlockExplodeAfterEvent,
  ButtonPushAfterEvent,
  ChatSendAfterEvent,
  DataDrivenEntityTriggerAfterEvent,
  EffectAddAfterEvent,
  EntityContainerClosedAfterEvent,
  EntityContainerOpenedAfterEvent,
  EntityDieAfterEvent,
  EntityHealAfterEvent,
  EntityHealthChangedAfterEvent,
  EntityHitBlockAfterEvent,
  EntityHitEntityAfterEvent,
  EntityHurtAfterEvent,
  EntityItemDropAfterEvent,
  EntityItemPickupAfterEvent,
  EntityLoadAfterEvent,
  EntityRemoveAfterEvent,
  EntitySpawnAfterEvent,
  EntityStartSneakingAfterEvent,
  EntityStopSneakingAfterEvent,
  EntityTamedAfterEvent,
  EntityUpgradeAfterEvent,
  ExplosionAfterEvent,
  GameRuleChangeAfterEvent,
  ItemCompleteUseAfterEvent,
  ItemReleaseUseAfterEvent,
  ItemStartUseAfterEvent,
  ItemStartUseOnAfterEvent,
  ItemStopUseAfterEvent,
  ItemStopUseOnAfterEvent,
  ItemUseAfterEvent,
  LeverActionAfterEvent,
  MessageReceiveAfterEvent,
  PackSettingChangeAfterEvent,
  PistonActivateAfterEvent,
  PlayerBreakBlockAfterEvent,
  PlayerButtonInputAfterEvent,
  PlayerCancelBreakingBlockAfterEvent,
  PlayerCraftRecipeAfterEvent,
  PlayerCursorItemGrabAfterEvent,
  PlayerCursorItemReleaseAfterEvent,
  PlayerDimensionChangeAfterEvent,
  PlayerEmoteAfterEvent,
  PlayerGameModeChangeAfterEvent,
  PlayerHotbarSelectedSlotChangeAfterEvent,
  PlayerInputModeChangeAfterEvent,
  PlayerInputPermissionCategoryChangeAfterEvent,
  PlayerInteractWithBlockAfterEvent,
  PlayerInteractWithEntityAfterEvent,
  PlayerInventoryItemChangeAfterEvent,
  PlayerJoinAfterEvent,
  PlayerLeaveAfterEvent,
  PlayerPlaceBlockAfterEvent,
  PlayerSpawnAfterEvent,
  PlayerStartBreakingBlockAfterEvent,
  PlayerSwingStartAfterEvent,
  PlayerUseNameTagAfterEvent,
  PressurePlatePopAfterEvent,
  PressurePlatePushAfterEvent,
  ProjectileHitBlockAfterEvent,
  ProjectileHitEntityAfterEvent,
  SoundCompletedAfterEvent,
  TargetBlockHitAfterEvent,
  TripWireTripAfterEvent,
  WeatherChangeAfterEvent,
  WorldClockOnPausedAfterEvent,
  WorldClockOnResumedAfterEvent,
  WorldClockOnTimeMarkerAfterEvent,
  WorldClockOnTimeModifiedAfterEvent,
  WorldLoadAfterEvent,
  ShutdownEvent,
  StartupEvent,
  WatchdogTerminateBeforeEvent,
  ScriptEventCommandMessageAfterEvent,
} from "@minecraft/server";

export interface WorldBeforeEventMap {
  chatSend: ChatSendBeforeEvent;
  effectAdd: EffectAddBeforeEvent;
  entityHeal: EntityHealBeforeEvent;
  entityHurt: EntityHurtBeforeEvent;
  entityItemPickup: EntityItemPickupBeforeEvent;
  entityRemove: EntityRemoveBeforeEvent;
  entityTamed: EntityTamedBeforeEvent;
  explosion: ExplosionBeforeEvent;
  itemUse: ItemUseBeforeEvent;
  playerBreakBlock: PlayerBreakBlockBeforeEvent;
  playerGameModeChange: PlayerGameModeChangeBeforeEvent;
  playerInteractWithBlock: PlayerInteractWithBlockBeforeEvent;
  playerInteractWithEntity: PlayerInteractWithEntityBeforeEvent;
  playerItemAttackEntity: PlayerItemAttackEntityBeforeEvent;
  playerLeave: PlayerLeaveBeforeEvent;
  playerPlaceBlock: PlayerPlaceBlockBeforeEvent;
  weatherChange: WeatherChangeBeforeEvent;
  worldClockOnRestart: WorldClockOnRestartBeforeEvent;
}

export interface WorldAfterEventMap {
  blockContainerClosed: BlockContainerClosedAfterEvent;
  blockContainerOpened: BlockContainerOpenedAfterEvent;
  blockExplode: BlockExplodeAfterEvent;
  buttonPush: ButtonPushAfterEvent;
  chatSend: ChatSendAfterEvent;
  dataDrivenEntityTrigger: DataDrivenEntityTriggerAfterEvent;
  effectAdd: EffectAddAfterEvent;
  entityContainerClosed: EntityContainerClosedAfterEvent;
  entityContainerOpened: EntityContainerOpenedAfterEvent;
  entityDie: EntityDieAfterEvent;
  entityHeal: EntityHealAfterEvent;
  entityHealthChanged: EntityHealthChangedAfterEvent;
  entityHitBlock: EntityHitBlockAfterEvent;
  entityHitEntity: EntityHitEntityAfterEvent;
  entityHurt: EntityHurtAfterEvent;
  entityItemDrop: EntityItemDropAfterEvent;
  entityItemPickup: EntityItemPickupAfterEvent;
  entityLoad: EntityLoadAfterEvent;
  entityRemove: EntityRemoveAfterEvent;
  entitySpawn: EntitySpawnAfterEvent;
  entityStartSneaking: EntityStartSneakingAfterEvent;
  entityStopSneaking: EntityStopSneakingAfterEvent;
  entityTamed: EntityTamedAfterEvent;
  entityUpgrade: EntityUpgradeAfterEvent;
  explosion: ExplosionAfterEvent;
  gameRuleChange: GameRuleChangeAfterEvent;
  itemCompleteUse: ItemCompleteUseAfterEvent;
  itemReleaseUse: ItemReleaseUseAfterEvent;
  itemStartUse: ItemStartUseAfterEvent;
  itemStartUseOn: ItemStartUseOnAfterEvent;
  itemStopUse: ItemStopUseAfterEvent;
  itemStopUseOn: ItemStopUseOnAfterEvent;
  itemUse: ItemUseAfterEvent;
  leverAction: LeverActionAfterEvent;
  messageReceive: MessageReceiveAfterEvent;
  packSettingChange: PackSettingChangeAfterEvent;
  pistonActivate: PistonActivateAfterEvent;
  playerBreakBlock: PlayerBreakBlockAfterEvent;
  playerButtonInput: PlayerButtonInputAfterEvent;
  playerCancelBreakingBlock: PlayerCancelBreakingBlockAfterEvent;
  playerCraftRecipe: PlayerCraftRecipeAfterEvent;
  playerCursorItemGrab: PlayerCursorItemGrabAfterEvent;
  playerCursorItemRelease: PlayerCursorItemReleaseAfterEvent;
  playerDimensionChange: PlayerDimensionChangeAfterEvent;
  playerEmote: PlayerEmoteAfterEvent;
  playerGameModeChange: PlayerGameModeChangeAfterEvent;
  playerHotbarSelectedSlotChange: PlayerHotbarSelectedSlotChangeAfterEvent;
  playerInputModeChange: PlayerInputModeChangeAfterEvent;
  playerInputPermissionCategoryChange: PlayerInputPermissionCategoryChangeAfterEvent;
  playerInteractWithBlock: PlayerInteractWithBlockAfterEvent;
  playerInteractWithEntity: PlayerInteractWithEntityAfterEvent;
  playerInventoryItemChange: PlayerInventoryItemChangeAfterEvent;
  playerJoin: PlayerJoinAfterEvent;
  playerLeave: PlayerLeaveAfterEvent;
  playerPlaceBlock: PlayerPlaceBlockAfterEvent;
  playerSpawn: PlayerSpawnAfterEvent;
  playerStartBreakingBlock: PlayerStartBreakingBlockAfterEvent;
  playerSwingStart: PlayerSwingStartAfterEvent;
  playerUseNameTag: PlayerUseNameTagAfterEvent;
  pressurePlatePop: PressurePlatePopAfterEvent;
  pressurePlatePush: PressurePlatePushAfterEvent;
  projectileHitBlock: ProjectileHitBlockAfterEvent;
  projectileHitEntity: ProjectileHitEntityAfterEvent;
  soundCompleted: SoundCompletedAfterEvent;
  targetBlockHit: TargetBlockHitAfterEvent;
  tripWireTrip: TripWireTripAfterEvent;
  weatherChange: WeatherChangeAfterEvent;
  worldClockOnPaused: WorldClockOnPausedAfterEvent;
  worldClockOnResumed: WorldClockOnResumedAfterEvent;
  worldClockOnTimeMarker: WorldClockOnTimeMarkerAfterEvent;
  worldClockOnTimeModified: WorldClockOnTimeModifiedAfterEvent;
  worldLoad: WorldLoadAfterEvent;
}

export interface SystemBeforeEventMap {
  shutdown: ShutdownEvent;
  startup: StartupEvent;
  watchdogTerminate: WatchdogTerminateBeforeEvent;
}

export interface SystemAfterEventMap {
  scriptEventReceive: ScriptEventCommandMessageAfterEvent;
}
