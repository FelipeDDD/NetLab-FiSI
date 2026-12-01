import { unicastAddress, validRemotePool, remotePoolsConflict, type RemotePoolSettings, type RelaySettings } from './engine/dhcpRelay';
import { applyServerPreset, isServerPreset, requestServerServices, type ServerPreset } from './serverPresets';
import { translate, useLanguage } from './i18n';
import { samePortVlan, validTrunk, validVid, type PortVlan } from './engine/vlan';
import { planStaticRouteEdit, type RouteEditError, type RouteEditInput } from './staticRouteEdit';
import { parseDnsRecords } from './dnsRecords';
import { editorMessage, type EditorMessage } from './editorMessages';
import { dhcpConfiguration, applyDhcpConfiguration, legacyPoolInterface, validateDhcpPool, type PoolSettings } from './engine/dhcpPools';
import { hasTerminalKind } from './engine/device';
import { normalizeWifiRange } from './engine/wirelessRange';
import { create } from 'zustand';
import { applyEdgeChanges, applyNodeChanges } from '@xyflow/react';
import type { Connection, Edge, EdgeChange, Node, NodeChange } from '@xyflow/react';
import LZString from 'lz-string';
import { sameIpv4, validIpv4, type InterfaceIpv4 } from './engine/ipv4Config';
import { runDhclient } from './commands/dhclient';
import { addNftMasquerade, type MasqueradeRuleError } from './commands/nft';
import { Network, type PingProgress } from './engine/network';
import { observeIcmpActivity, observePingActivity } from './networkObservations';
import { PacketCapture, type PacketCaptureState } from './packetCapture';
import { trafficProtocolLayers, type TrafficProtocol } from './packetProtocols';
import { natSecondHost, natConfiguration, natHostReady, natIntroComplete, natInvestigationComplete, NAT_INTRO_RESULTS, NAT_INVESTIGATION_RESULTS, NAT_LOCAL_IP, NAT_PEER_IP } from './labs/natLearning';
import { normalizePingAnimationSpeed, sequencePacketAnimation, packetAnimationDuration, type AnimatedTransfer } from './packetAnimation';
import { preferredPingAnimationSpeed } from './pingAnimationPreference';
import { readPingAnimationPosition, type PingAnimationPosition } from './pingAnimationPosition';
import { advanceGuidedPacket, toggleGuidedPlayback, followGuidedPacket, emptyGuidedPacket, updateGuidedObservation, observeGuidedPacket, observeGuidedPingProgress, pingIcmpIdentity, replayGuidedPacket, stepGuidedPacket, validateGuidedPacket, type GuidedPacketState, type PacketVisualizationMode } from './guidedPacket';
import { createDevice } from './engine/factory';
import { ROUTER_IDS, ROUTER_LINKS, routerPreparationError, routerConditions, routerSignature, type RouterWarning } from './tutorials/routerChapter';
import { STATIC_IDS, STATIC_EXTENSION_IDS, STATIC_EXTENSION_LINKS, staticBaseReady, type StaticWarning } from './tutorials/staticRoutingChapter';
import { ALTERNATIVE_IDS, ALTERNATIVE_PCS, ALTERNATIVE_LINKS, pcPreparationError, type AlternativeWarning } from './tutorials/alternativePathsChapter';
import { Host, IpDevice, RouterDevice, ServerDevice } from './engine/ipdevice';
import { chooseHostOs, effectiveHostCreationMode, normalizeHostCreationMode, readHostCreationMode, saveHostCreationMode, type HostCreationMode, type HostOs } from './hostOs';
import type { DeviceKind } from './engine/device';
import { serializeNetwork, type SaveFile } from './engine/serialize';
import { disposeNetwork } from './engine/networkLifecycle';
import { captureTopologyDocument, prepareTopologyDocument, type PreparedTopology } from './persistence/topologyDocument';
import { activateTopologyNetwork } from './persistence/topologyActivation';
import type { WorkspaceIdentity, WorkspacePersistenceSink } from './persistence/sessionTypes';
import type { ProjectDocument } from './projects/types';
import { listRuleset } from './engine/firewall-fmt';
import { cidrToString, parseCidr, parseIp } from './engine/ip';
import { ApDevice, SwitchDevice, type ModemColor } from './engine/switch';
import { disposeSession, getSession, refreshSessionProfile } from './terminals';
import { canQuickPing, pingAddresses, preferredPingAddress, quickPingCommand, type QuickPingSelection } from './quickPing';
import { sim } from './sim';
import type { LabDef } from './labs/types';
import { runChecks } from './labs/checker';
import { LABS } from './labs/library';
import { PROGRESSIVE_NAT_PAT_ID } from './labs/progressiveNatPat';
import { EXAMPLES } from './labs/examples';
import { zipSync, strToU8 } from 'fflate';
import { configBundle } from './export/configs';
import { containerlabYaml } from './export/containerlab';
import { composeYaml } from './export/compose';
import { svgToPngBlob, topologySvg } from './export/diagram';
import { networkReport } from './export/report';
import { adjacentTerminal, type TerminalDirection } from './terminalShortcuts';
import { activatePanelSession, equalizeTerminalPanels, prunePanelSessions, normalizeTerminalLayoutMode, MIN_TERMINAL_PANEL_WIDTH, movePanelSession, type TerminalTabDestination, type TerminalPanel, type TerminalLayoutMode } from './terminalPanels';
import { DEFAULT_TERMINAL_COLORS, DEFAULT_TERMINAL_APPEARANCE, hasTerminalColor, normalizeTerminalAppearance, normalizeTerminalColor, type AppearanceSaveFile, type TerminalAppearance } from './terminalAppearance';
import { applyPanelPreferences, readPanelPreferences, rememberPanelPreferences, writePanelPreferences } from './terminalPanelPreferences';
import { forgetSavedTabs, insertSavedTab, mergeTabLayouts, readTabLayouts, TAB_LAYOUT_KEY, writeTabLayouts, type TerminalTabLayouts } from './terminalTabPreferences';
import { capturePresentationSelection } from './terminalPresentationSelection';
import { moveTerminalPanel } from './terminalPanels';
import { applyMovement, emptyTopologyHistory, recordMovement, recordOperation, isInspectorOperation, sameServicePorts, sortedServicePorts, type Point, type TopologyHistory, type TopologyOperation } from './topologyHistory';
import { applyAccessVlan, applyInspectorEdit, applyLinkEdit, canApplyLinkEdit, dhcpSettings, sortedDnsRecords, captureCreation, captureLink, restoreCreation, restoreDeletedDevices } from './topologyEdits';
import { CABLE_COLORS, automaticCableAppearance, initialCableColors, isCableColor, readCableColors, sameCableAppearance, type CableColor, type CableAppearances } from './cableAppearance';
import { firstReconnectInterface, reconnectTargetError } from './cableInteraction';
import type { HistoryLink } from './topologyHistory';
import { DEFAULT_MARKING, markingBounds, pruneAreaMarkings, readBaseOffsets, readMarkingRect, readMarkingTextOffset, validBaseOffsets, validMarkingStyle, type AreaMarking, type MarkingBaseOffsets, type MarkingStyle } from './areaMarkings';
import { readExtensions, touchesArea, validAreaRect, type AreaRect, type MarkingExtension } from './markingGeometry';
import { captureDeviceClipboard, prepareDevicePaste, type DeviceClipboard } from './deviceClipboard';
import { deviceSize, freePosition, groupBounds, insertionPosition, placementBox, type PlacementBox } from './devicePlacement';
import { SUBNET_PC_ID, SUBNET_LINK_ID, subnetPeers, subnetPreparationError, type SubnetWarning } from './tutorials/subnetChapter';
import { FIRST_DEVICES } from './tutorials/firstConnection';

export interface DevNodeData extends Record<string, unknown> {
  kind: DeviceKind;
  label: string;
  ips: string[];
  os?: HostOs;
  fw?: boolean;
}

export interface DropFlash {
  id: number;
  deviceId: string;
  start: number;
  until: number;
  protocols?: ReturnType<typeof trafficProtocolLayers>;
}

export type DevNode = Node<DevNodeData>;

const AUTOSAVE_KEY = 'netsim:autosave:v1';
import { loadCableStyle, type CableStyle } from './cableGeometry';

function deviceNode(id: string, kind: DeviceKind, label: string, x: number, y: number): DevNode {
  const d = sim.net.devices.get(id);
  return { id, type: 'device', position: { x, y }, data: { kind, label, ips: [], ...(d instanceof Host ? { os: d.os } : {}) } };
}

function edgesFromEngine(): Edge[] {
  return [...sim.net.links.values()].map((l) => {
    const wireless = l.medium === 'wireless';
    return {
      id: l.id,
      source: l.a.device.id,
      target: l.b.device.id,
      type: 'floating',
      ...(wireless ? { style: { strokeDasharray: '7 5' } } : {}),
    };
  });
}

function deviceIps(id: string): string[] {
  const d = sim.net.devices.get(id);
  if (!d) return [];
  const configured = d.interfaces.filter((i) => i.ip);
  if (d.kind === 'notebook' || d.kind === 'smartphone') configured.sort((a,b) => Number(!!b.link?.operational) - Number(!!a.link?.operational));
  return configured.map((i) => cidrToString(i.ip!.addr, i.ip!.prefix));
}

interface NetsimState {
  studioPresentation: unknown;
  setStudioPresentation(value: import('./studioPresentation').StudioPresentationData, generation: number): boolean;
  workspaceIdentity: WorkspaceIdentity | null;
  captureWorkspaceDocument(): ProjectDocument;
  pingAnimationPosition: PingAnimationPosition;
  setPingAnimationPosition(value: PingAnimationPosition): void;
  attachChapterHistory(handler:(id:string,direction:'undo'|'redo')=>void):()=>void;
  installChapterHistory(history:TopologyHistory):void;
  activateWorkspaceDocument(prepared: PreparedTopology, identity: WorkspaceIdentity): void;
  attachWorkspacePersistence(sink: WorkspacePersistenceSink): () => void;
  protectLegacyAutosave(): void;
  topologyGeneration: number;
  autosavePending: boolean;
  autosaveBlocked: boolean;
  autosaveError: EditorMessage | null;
  protectedAutosave: string | null;
  rejectedDocument: { text: string; error: string; presentation?: EditorMessage } | null;
  pendingShare: string | null;
  shareLink: string | null;
  retryAutosave(): void;
  saveTemporaryTopology(): void;
  exportProtectedAutosave(): void;
  exportRejectedDocument(): void;
  dismissRejectedDocument(): void;
  openPendingShare(): void;
  dismissPendingShare(): void;
  receiveShareLink(): void;
  hostCreationMode: HostCreationMode;
  setHostCreationMode(mode: HostCreationMode): void;
  tutorialHostCreation: { draftId: string; mode: HostCreationMode } | null;
  setTutorialHostCreationDraft(draftId: string | null): void;
  setPaletteHostCreationMode(mode: HostCreationMode): void;
  setHostOs(id: string, os: HostOs): void;
  setModemColor(id: string, color: ModemColor): void;
  topologyHistory: TopologyHistory;
  beginNodeMovement(source: 'drag' | 'keyboard'): void;
  finishNodeMovement(): void;
  cancelNodeMovement(): void;
  editStaticRoute(deviceId:string, expected:string, original:import('./engine/ipdevice').Route|null, input:RouteEditInput|null):RouteEditError|null;
  addNatMasquerade(device: RouterDevice, iface: string, source: string): MasqueradeRuleError | null;
  invalidateTopologyHistory(): void;
  undoTopology(): void;
  redoTopology(): void;
  nodes: DevNode[];
  edges: Edge[];
  cableColors: CableAppearances;
  areaMarkings: AreaMarking[];
  selectedMarkingId: string | null;
  markingPreview: AreaMarking | null;
  pendingMarkingRect: AreaRect | null;
  drawingMarking: boolean;
  beginMarkingDrawing(): void;
  setPendingMarkingRect(rect: AreaRect | null): void;
  previewMarking(style: MarkingStyle | null): void;
  selectMarking(id: string | null): void;
  createMarking(style: MarkingStyle): string | null;
  createFreeMarking(style: MarkingStyle): string | null;
  updateMarking(id: string, style: MarkingStyle, editGroup?: object): void;
  setMarkingTextOffset(id: string, offset: { x: number; y: number }, expected?: { x: number; y: number }): void;
  changeMarkingMembers(id: string, action: 'add' | 'remove'): void;
  markingGeometry: { areaId: string; mode: 'draw' | 'edit' } | null;
  markingExtensionPreview: { areaId: string; extensions: MarkingExtension[]; baseOffsets?: MarkingBaseOffsets; bounds?: AreaRect } | null;
  setMarkingGeometry(id: string | null, mode?: 'draw' | 'edit'): void;
  addMarkingExtension(id: string, rect: AreaRect, zoom?: number): boolean;
  setMarkingExtensions(id: string, extensions: MarkingExtension[]): void;
  setMarkingBaseOffsets(id: string, offsets: MarkingBaseOffsets): void;
  setFreeMarkingBounds(id: string, bounds: AreaRect): void;
  removeMarking(id: string): void;
  setCableColor(id: string, color: CableColor): void;
  resetCableColor(id: string): void;
  reconnectingCable: { id: string; end: 'a' | 'b'; before: HistoryLink } | null;
  beginCableReconnect(id: string, end: 'a' | 'b'): void;
  cancelCableReconnect(): void;
  quickPing: QuickPingSelection | null;
  beginQuickPing(sourceId: string): void;
  cancelQuickPing(): void;
  chooseQuickPingTarget(targetId: string, address?: string): void;
  reconnectCable(deviceId: string, ifaceName?: string): string | null;
  hoveredLinkId: string | null;
  cableStyle: CableStyle;
  setCableStyle(style: CableStyle): void;
  hoverLink(id: string | null): void;
  clearLinkSelection(): void;
  packets: AnimatedTransfer[];
  packetAnimationClock: number;
  packetAnimationSpeed: number;
  setPacketAnimationSpeed(speed: number): void;
  packetVisualizationMode: PacketVisualizationMode;
  animationProtocols: readonly TrafficProtocol[];
  setAnimationProtocols(protocols: readonly TrafficProtocol[]): void;
  guidedPacket: GuidedPacketState;
  setPacketVisualizationMode(mode: PacketVisualizationMode): void;
  toggleGuidedPlayback(): void;
  nextGuidedHop(): void;
  replayGuidedPacket(): void;
  followGuidedPacket(): void;
  packetCapture: PacketCaptureState;
  packetInspectorOpen: boolean;
  setPacketInspectorOpen(open: boolean): void;
  startPacketCapture(linkId?: string | null): void;
  pausePacketCapture(): void;
  resumePacketCapture(): void;
  stopPacketCapture(): void;
  clearPacketCapture(): void;
  dropFlashes: DropFlash[];
  clock: number;
  uiPulse: number;
  selected: string | null;
  terminals: string[];
  activeTerminal: string | null;
  terminalPanels: TerminalPanel[];
  terminalLayoutMode: TerminalLayoutMode;
  terminalHasFocus: boolean;
  terminalDockCollapsed: boolean;
  terminalFocusRequest: number;
  terminalColors: Record<string, string>;
  terminalAppearance: TerminalAppearance;
  paused: boolean;
  // Runtime UI intent only; not part of topology/session serialization.
  pauseReason: 'activation' | 'manual' | null;
  speed: number;
  notice: EditorMessage | null;

  lab: LabDef | null;
  labStep: number;
  labResults: Record<string, { pass: boolean; detail: string }>;
  labChecking: boolean;
  quizAnswers: Record<string, number>;

  addDeviceAt(kind: DeviceKind, pos: { x: number; y: number }, preset?: ServerPreset): void;
  addSubnetTutorialPC(pcC: string): SubnetWarning | null;
  addRouterTutorialGroup(pcC: string): RouterWarning | null;
  addStaticRoutingLan(): StaticWarning | null;
  addAlternativeRoutingPCs(): AlternativeWarning | null;
  repeatRouterTutorialTask(step:5|6, signature:string, pcC:string):RouterWarning|null;
  addDeviceSmart(kind: DeviceKind, visible: PlacementBox, preset?: ServerPreset): void;
  copySelectedDevices(): boolean;
  pasteDevices(desired: Point, visible?: PlacementBox): boolean;
  onNodesChange(changes: NodeChange<DevNode>[]): void;
  onEdgesChange(changes: EdgeChange[]): void;
  onConnect(c: Connection): void;
  select(id: string | null): void;
  deleteDevice(id: string): void;
  deleteTopologyElements(nodeIds: string[], edgeIds?: string[]): void;
  renameDevice(id: string, name: string): void;
  setIfaceIp(deviceId: string, ifaceName: string, value: string): string | null;
  setInterfaceIpv4(deviceId: string, ifaceName: string, value: InterfaceIpv4, editGroup?: object): string | null;
  renewInterfaceDhcp(deviceId: string, ifaceName: string): void;
  toggleIface(deviceId: string, ifaceName: string): void;
  setServices(deviceId: string, proto: 'tcp' | 'udp', text: string): string | null;
  copyDeviceConfig(deviceId: string): void;
  setNameserver(deviceId: string, text: string): string | null;
  bindLegacyDhcp(deviceId:string,ifaceName:string):string|null;
  setDhcpPool(deviceId:string,ifaceName:string,settings:PoolSettings):string|null;
  setDhcpRelay(deviceId:string,ifaceName:string,value:RelaySettings|null):boolean;
  setRemoteDhcpPool(deviceId:string,id:string,value:RemotePoolSettings|null):boolean;
  setDhcpServerEnabled(deviceId: string, enabled: boolean): void;
  clearArpCache(deviceId: string): void;
  toggleDhcpServer(deviceId: string): void;
  setDhcpField(deviceId: string, field: 'rangeStart' | 'rangeEnd' | 'router' | 'dns', text: string): string | null;
  toggleDnsServer(deviceId: string): void;
  setDnsRecords(deviceId: string, text: string): string | null;
  toggleHttpServer(deviceId: string): void;
  setHttpPort(deviceId: string, text: string): string | null;
  setHttpBody(deviceId: string, text: string): void;
  toggleRip(deviceId: string): void;
  setForwarding(deviceId: string, enabled: boolean): void;
  setPortVlan(deviceId: string, port: string, text: string): string | null;
  configureSwitchVlan(deviceId: string, port: string, expected: PortVlan, next: PortVlan): boolean;
  resizeSwitch(deviceId: string, delta: 1 | -1): string | null;
  setWifiRange(deviceId: string, meters: number, editGroup?: object): void;
  setSsid(deviceId: string, text: string): string | null;
  enableWireless(deviceId: string): void;
  associateWireless(deviceId: string, apId: string | null): string | null;
  openTerminal(id: string): void;
  closeTerminal(id: string): void;
  setActiveTerminal(id: string): void;
  noteTerminalFocus(id: string): void;
  noteTerminalPanelFocus(id: string): void;
  releaseTerminalFocus(): void;
  setTerminalDockCollapsed(collapsed: boolean): void;
  setTerminalPanels(panels: TerminalPanel[]): void;
  distributeTerminalPanels(): void;
  toggleTerminalPanelLock(id: string, widths: Record<string, number>): void;
  moveTerminalTab(id: string, destination: TerminalTabDestination): void;
  reorderTerminalPanel(id: string, beforeId: string | null): void;
  setTerminalLayoutMode(mode: TerminalLayoutMode): void;
  cycleTerminal(direction: TerminalDirection, origin?: string): void;
  setTerminalColor(id: string, color: string | null): void;
  setTerminalAppearance(preference: Partial<TerminalAppearance>): void;
  resetTerminalAppearance(): void;
  refresh(): void;
  flushAutosave(): void;
  tick(dtMs: number): void;
  setPaused(p: boolean, reason?: 'activation' | 'manual'): void;
  setSpeed(s: number): void;
  setNotice(msg: EditorMessage | null): void;
  newTopology(): void;
  loadDemo(): void;
  createDemoDocument(): ProjectDocument;
  exportJson(): void;
  exportConfigs(): void;
  exportContainerlab(): void;
  exportCompose(): void;
  exportSvg(): void;
  exportPng(): void;
  exportReport(): void;
  importJson(text: string, approveReplacement?: () => boolean): string | null;
  shareUrl(): void;
  boot(): void;

  loadBundledLab(index: number): void;
  loadExample(index: number): void;
  setLabStep(step: number): void;
  answerQuiz(qid: string, choice: number): void;
  checkStep(objectiveId?: string): void;
  recordLabResult(id: string, pass: boolean, detail: string, configuration?: string): void;
  exportAttempt(): void;
  closeLab(): void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let noticeTimer: ReturnType<typeof setTimeout> | null = null;
let lastPulse = 0;

export const useStore = create<NetsimState>()((set, get) => {
  let workspacePersistence: WorkspacePersistenceSink | null = null;
  let deviceClipboard: DeviceClipboard | null = null;
  let lastCreatedId: string | null = null;
  let legacyReadOnly = false;
  const capture = new PacketCapture((packetCapture) => set({ packetCapture }));
  // Set before advancing the scheduler so new emissions use this frame's
  // presentation time, including after a long gap in browser callbacks.
  let animationNow = 0;
  // One lifecycle marker, also in Live, so entering Guided cannot select an
  // older continuous ping merely because its next attempt happens first.
  let latestPing: { start: Extract<PingProgress, { type: 'started' }>; finished: boolean } | null = null;
  const armGuided = () => {
    const state = latestPing ? observeGuidedPingProgress(emptyGuidedPacket(), latestPing.start, sim.net.now) : emptyGuidedPacket();
    return latestPing?.finished ? observeGuidedPingProgress(state, { ...latestPing.start, type: 'finished' }, sim.net.now) : state;
  };
  const currentGuided = () => validateGuidedPacket(get().guidedPacket, (hop) => {
    const link = sim.net.links.get(hop.linkId);
    if (!link) return false;
    const from = link.a.device.id === hop.fromDeviceId ? link.a : link.b;
    const to = link.other(from);
    return from.device.id === hop.fromDeviceId && to.device.id === hop.toDeviceId &&
      from.name === hop.fromInterface && to.name === hop.toInterface;
  });
  let movement: { source: 'drag' | 'keyboard'; before: Map<string, Point> } | null = null;
  let ignoreDrag = false;
  let labCheckGeneration = 0;
  const natPings = new Map<string, { target: number; configuration: string }>();
  // Detection only: no serialized snapshot is ever applied to the live engine.
  const configuration = () => JSON.stringify(serializeNetwork(sim.net, {}));
  let chapterHistory:((id:string,direction:'undo'|'redo')=>void)|undefined;
  let historyConfiguration = '';
  // Only this form's consecutive confirmations may merge. Any other history
  // edit/navigation or invalidation breaks the group without a second history.
  let rangeEditGroup: { token: object; history: TopologyHistory } | null = null;
  let ipv4EditGroup: { token: object; history: TopologyHistory } | null = null;
  let markingEditGroup: { token: object; history: TopologyHistory } | null = null;
  const checkHistoryConfiguration = () => {
    const current = configuration();
    if (historyConfiguration && current !== historyConfiguration) get().invalidateTopologyHistory();
    historyConfiguration = current;
  };
  const prepareEdit = () => { get().finishNodeMovement(); checkHistoryConfiguration(); };
  const commitEdit = (operation: TopologyOperation) => {
    historyConfiguration = configuration();
    set({ topologyHistory: recordOperation(get().topologyHistory, operation) });
  };
  const toggleExistingServer = (device: IpDevice, server: 'dhcpServer' | 'dnsServer' | 'httpServer'): boolean => {
    const config = device[server]; if (!config) return false;
    prepareEdit(); const before = config.enabled; config.enabled = !before;
    get().refresh();
    commitEdit({ type: 'set-server-enabled', label: (config.enabled ? 'Enable ' : 'Disable ') + server.replace('Server', '').toUpperCase() + ' server', deviceId: device.id, server, before, after: config.enabled });
    saveSoon(); return true;
  };
  const navigateHistory = (direction: 'undo' | 'redo') => {
    set({ markingGeometry: null, markingExtensionPreview: null, pendingMarkingRect: null, markingPreview: null, drawingMarking: false });
    get().cancelCableReconnect();
    get().cancelQuickPing();
    if (movement?.source === 'drag' || ignoreDrag) return;
    get().finishNodeMovement();
    checkHistoryConfiguration();
    const history = get().topologyHistory;
    const stack = direction === 'undo' ? history.past : history.future;
    const operation = stack.at(-1);
    if (!operation) return;
    if(operation.type==='chapter-restore'){chapterHistory?.(operation.id,direction);return;}
    if (operation.type === 'move-nodes') {
      const nodes = applyMovement(get().nodes, operation, direction);
      if (!nodes) { get().invalidateTopologyHistory(); return; }
      set({ nodes });
    } else if (operation.type === 'set-area-markings') {
      const from = direction === 'undo' ? operation.after : operation.before;
      const to = direction === 'undo' ? operation.before : operation.after;
      if (JSON.stringify(get().areaMarkings) !== JSON.stringify(from)) { get().invalidateTopologyHistory(); return; }
      set({ areaMarkings: structuredClone(to), selectedMarkingId: null });
    } else if (operation.type === 'set-cable-color') {
      const from = direction === 'undo' ? operation.after : operation.before;
      const to = direction === 'undo' ? operation.before : operation.after;
      if (!sim.net.links.has(operation.linkId) || !sameCableAppearance(get().cableColors[operation.linkId], from)) { get().invalidateTopologyHistory(); return; }
      const colors = { ...get().cableColors }; delete colors[operation.linkId];
      if (to) colors[operation.linkId] = to;
      set({ cableColors: colors });
    } else if (operation.type === 'reconnect-link') {
      const from = direction === 'undo' ? operation.after : operation.before;
      const to = direction === 'undo' ? operation.before : operation.after;
      const fromColor = direction === 'undo' ? operation.afterColor : operation.beforeColor;
      const toColor = direction === 'undo' ? operation.beforeColor : operation.afterColor;
      const link = sim.net.links.get(from.id);
      if (!link || JSON.stringify(captureLink(link)) !== JSON.stringify(from) || !sameCableAppearance(get().cableColors[from.id], fromColor)) { get().invalidateTopologyHistory(); return; }
      const [deviceId, ifaceName] = to[operation.end];
      const error = sim.net.reconnectError(link.id, operation.end, deviceId, ifaceName);
      if (error) { get().setNotice(error); return; }
      sim.net.reconnect(link.id, operation.end, deviceId, ifaceName);
      const cableColors = { ...get().cableColors }; delete cableColors[link.id];
      if (toColor) cableColors[link.id] = toColor;
      set({ edges: edgesFromEngine(), cableColors, packets: get().packets.filter(p => p.linkId !== link.id), guidedPacket: currentGuided() });
      get().refresh();
    } else if (isInspectorOperation(operation)) {
      if (operation.type === 'resize-switch') {
        const device = sim.net.devices.get(operation.deviceId);
        const delta = (direction === 'undo' ? operation.before - operation.after : operation.after - operation.before) > 0 ? 1 : -1;
        const error = device instanceof SwitchDevice ? device.portChangeError(delta) : 'Switch nicht verfügbar.';
        if (error) { get().setNotice(error); return; }
      }
      if (!applyInspectorEdit(sim.net, operation, direction)) { get().invalidateTopologyHistory(); return; }
      if (operation.type === 'set-host-os') refreshSessionProfile(operation.deviceId);
      get().refresh();
    } else if (operation.type === 'create-device') {
      const { device: creation } = operation, { saved } = creation;
      if (direction === 'undo') {
        const device = sim.net.devices.get(saved.id);
        const node = get().nodes.find((n) => n.id === saved.id);
        if (!device || !node || node.position.x !== saved.x || node.position.y !== saved.y ||
            device.interfaces.some((i) => i.link || i.mac !== creation.macs[i.name])) {
          get().invalidateTopologyHistory(); return;
        }
        removeElements([saved.id], []);
      } else {
        if (sim.net.devices.has(saved.id) || get().nodes.some((n) => n.id === saved.id)) { get().invalidateTopologyHistory(); return; }
        const device = restoreCreation(sim.net, creation);
        const nodes = [...get().nodes];
        nodes.splice(creation.index, 0, deviceNode(device.id, device.kind, device.name, saved.x, saved.y));
        set({ nodes });
        get().refresh();
        if (Object.keys(tabLayouts).length) saveTabs();
      }
    } else if (operation.type === 'delete-devices' || operation.type === 'paste-devices') {
      const ids = operation.devices.map((d) => d.saved.id);
      const markings = operation.type === 'delete-devices' ? operation.markings : undefined;
      const restoring = (operation.type === 'delete-devices') === (direction === 'undo');
      if (markings && JSON.stringify(get().areaMarkings) !== JSON.stringify(direction === 'undo' ? markings.after : markings.before)) { get().invalidateTopologyHistory(); return; }
      if (restoring) {
        if (get().nodes.some((n) => ids.includes(n.id)) || !restoreDeletedDevices(sim.net, operation.devices, operation.links)) {
          get().invalidateTopologyHistory(); get().setNotice(editorMessage('navigation.restoreDevicesFailed')); return;
        }
        const nodes = [...get().nodes];
        for (const { saved, index } of [...operation.devices].sort((a, b) => a.index - b.index)) {
          nodes.splice(index, 0, deviceNode(saved.id, saved.kind, saved.name, saved.x, saved.y));
        }
        set({ nodes: operation.type === 'paste-devices' ? nodes.map(n=>({...n,selected:ids.includes(n.id)})) : nodes,
          edges: edgesFromEngine(), terminalColors: { ...get().terminalColors, ...operation.colors }, cableColors: { ...get().cableColors, ...operation.cableColors } });
        if (markings) set({ areaMarkings: structuredClone(markings.before) });
        get().refresh();
        if (Object.keys(tabLayouts).length) saveTabs();
      } else {
        const linkIds = operation.links.map((l) => l.id);
        const valid = operation.devices.every((snapshot) => {
          const device = sim.net.devices.get(snapshot.saved.id), node = get().nodes.find((n) => n.id === snapshot.saved.id);
          return device && node && !device.disposed &&
            device.interfaces.every((i) => !i.link || linkIds.includes(i.link.id)) &&
            JSON.stringify(captureCreation(sim.net, device, node.position, snapshot.index)) === JSON.stringify(snapshot);
        });
        if (!valid || !canApplyLinkEdit(sim.net, operation.links, false)) { get().invalidateTopologyHistory(); return; }
        removeElements(ids, linkIds);
      }
    } else {
      const add = (operation.type === 'add-links') === (direction === 'redo');
      if (!applyLinkEdit(sim.net, operation.links, add)) { get().invalidateTopologyHistory(); return; }
      const cableColors = Object.fromEntries(Object.entries(get().cableColors).filter(([id]) => !operation.links.some(l => l.id === id)));
      set({ edges: edgesFromEngine(), cableColors: add ? { ...cableColors, ...operation.cableColors } : cableColors,
        packets: get().packets.filter((p) => !operation.links.some((l) => l.id === p.linkId)), guidedPacket: currentGuided() });
    }
    historyConfiguration = configuration();
    set({ topologyHistory: direction === 'undo'
      ? { past: history.past.slice(0, -1), future: [...history.future, operation] }
      : { past: [...history.past, operation], future: history.future.slice(0, -1) } });
    saveSoon();
  };
  let panelPreferences = readPanelPreferences();
  let tabLayouts: TerminalTabLayouts = {};
  const tabDevices = () => [...sim.net.devices.values()].map(({ id, kind }) => ({ id, kind }));
  const saveTabs = () => writeTabLayouts(tabDevices(), tabLayouts);
  const forgetTabs = (ids: string[]) => {
    if (!Object.keys(tabLayouts).length) return;
    tabLayouts = forgetSavedTabs(tabLayouts, ids);
    saveTabs();
  };
  const rememberPanels = (panels: TerminalPanel[], removed: string[] = [], force = false) => {
    const mode = get().terminalLayoutMode;
    if (!force && !Object.keys(panelPreferences[mode]).length) return;
    const next = rememberPanelPreferences(panelPreferences, mode, panels, removed);
    if (JSON.stringify(next) === JSON.stringify(panelPreferences)) return;
    panelPreferences = next;
    writePanelPreferences(next);
  };
  let flashSeq = 0;
  let wiredNetwork: Network | null = null;
  const wireNet = (net: Network) => {
    if (wiredNetwork && wiredNetwork !== net) {
      wiredNetwork.onWireTransfer = null;
      wiredNetwork.observeDecisions();
      wiredNetwork.onFwDrop = null;
      wiredNetwork.onPingProgress = null;
      wiredNetwork.onClientConfiguration = null;
      capture.reset();
    }
    wiredNetwork = net;
    natPings.clear();
    latestPing = null;
    net.onClientConfiguration = () => {
      if (sim.net !== net) return;
      checkHistoryConfiguration(); get().refresh(); saveSoon();
    };
    net.onWireTransfer = (t, context, trace) => {
      if (sim.net !== net) return;
      observeIcmpActivity(net, t, context);
      const before = get().guidedPacket, payload = context.frame.payload;
      const to = net.devices.get(t.toDeviceId);
      const iface = to?.getInterface(context.toInterface);
      const destination = payload.kind === 'ipv4' && to instanceof IpDevice && to.hasIp(payload.dst) &&
        iface?.up === true && iface.mac === context.frame.dstMac;
      // The existing ping observer now follows automatically, independently of
      // the technical Live/Guided API and of Packet Capture.
      const guidedPacket = updateGuidedObservation(observeGuidedPacket(currentGuided(), t, context, trace, destination), net.now);
      if (guidedPacket !== before) set({ guidedPacket });
      if (get().packetVisualizationMode === 'live') {
        const packets = get().packets;
        const speed = get().lab?.id === PROGRESSIVE_NAT_PAT_ID ? 0.25 : 1;
        const visual = sequencePacketAnimation(t, trace, packets, animationNow, packetAnimationDuration(speed));
        const { application } = trafficProtocolLayers(payload);
        if (application) visual.application = application;
        visual.pingTraffic = !!trace?.arpPing || payload.kind === 'ipv4' && payload.l4.kind === 'icmp' && !!pingIcmpIdentity(payload.l4.msg);
        set({ packets: [...packets, visual] });
      }
      if (sim.net === net) capture.observe(t, context, trace?.parentTransferId, trace, net.packetTrace?.responseId(payload));
    };
    net.onPingProgress = (event) => {
      if (sim.net !== net) return;
      const state = get(), key = event.deviceId + ':' + event.icmpId;
      if (state.lab?.id === PROGRESSIVE_NAT_PAT_ID && state.labStep === 1) {
        const host = natSecondHost(net, state.labResults['nat-host']?.detail);
        const first = net.devices.get('PC1');
        if (event.type === 'started' && natHostReady(net, host) &&
            first?.getInterface('eth0')?.ip?.addr === NAT_LOCAL_IP &&
            (event.deviceId === host?.id || event.deviceId === first.id)) {
          natPings.set(key, {
            target: event.deviceId === first.id ? NAT_PEER_IP : NAT_LOCAL_IP,
            configuration: natConfiguration(net),
          });
        } else if (event.type === 'settled') {
          const proof = natPings.get(key);
          if (proof && event.replyFrom === proof.target && proof.configuration === natConfiguration(net) &&
              [...net.devices.values()].filter(d => d.interfaces.some(i => i.ip?.addr === proof.target)).length === 1) {
            state.recordLabResult('nat-before-local', true, 'Echo Reply recebido.', proof.configuration);
            natPings.delete(key);
          }
        }
      }
      if (event.type === 'finished') natPings.delete(key);
      observePingActivity(net, event);
      if (event.type === 'started') latestPing = { start: event, finished: false };
      else if (event.type === 'finished' && latestPing?.start.deviceId === event.deviceId && latestPing.start.icmpId === event.icmpId) latestPing.finished = true;
      if (event.type !== 'started' && latestPing &&
        (event.deviceId !== latestPing.start.deviceId || event.icmpId !== latestPing.start.icmpId)) return;
      const guidedPacket = observeGuidedPingProgress(currentGuided(), event, net.now);
      if (guidedPacket !== get().guidedPacket) set({ guidedPacket });
    };
    net.onFwDrop = (deviceId, packet) => {
      if (sim.net !== net) return;
      const now = net.scheduler.now;
      set({
        dropFlashes: [
          ...get().dropFlashes.slice(-19),
          { id: ++flashSeq, deviceId, start: now, until: now + 700, ...(packet && { protocols: trafficProtocolLayers(packet) }) },
        ],
      });
    };
  };
  wireNet(sim.net);

  const currentSave = () => captureTopologyDocument(sim.net, get());

  const download = (filename: string, blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentSvg = () =>
    topologySvg(
      sim.net,
      get().nodes.map((n) => ({ id: n.id, x: n.position.x, y: n.position.y })),
    );

  const saveNow = () => {
    if (workspacePersistence) { workspacePersistence.flush(); return; }
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    if (legacyReadOnly || get().autosaveBlocked) return;
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(currentSave()));
      set({ autosavePending: false, autosaveError: null });
    } catch (error) {
      set({ autosavePending: true, autosaveError: editorMessage('navigation.autosaveFailed') });
    }
  };

  const saveSoon = () => {
    if (workspacePersistence) { workspacePersistence.changed(); return; }
    if (saveTimer) clearTimeout(saveTimer);
    set({ autosavePending: true });
    if (get().autosaveBlocked) { saveTimer = null; return; }
    saveTimer = setTimeout(saveNow, 500);
  };

  const removeElements = (nodeIds: string[], edgeIds: string[]) => {
    const ids = new Set(nodeIds), links = new Set(edgeIds), oldPanels = get().terminalPanels;
    const ping = get().quickPing;
    if (ping && (ids.has(ping.sourceId) || ids.has(ping.targetId ?? ''))) get().cancelQuickPing();
    if (ids.size) { labCheckGeneration++; set({ labChecking: false }); }
    for (const id of ids) disposeSession(id);
    for (const id of links) sim.net.disconnect(id);
    for (const id of ids) sim.net.removeDevice(id);
    const terminals = get().terminals.filter((id) => !ids.has(id));
    forgetTabs(nodeIds);
    set({
      nodes: get().nodes.filter((n) => !ids.has(n.id)), edges: edgesFromEngine(),
      cableColors: readCableColors(get().cableColors, sim.net.links.keys()), reconnectingCable: null,
      packets: get().packets.filter((p) => !ids.has(p.fromDeviceId) && !ids.has(p.toDeviceId) && !links.has(p.linkId)),
      guidedPacket: currentGuided(),
      dropFlashes: get().dropFlashes.filter((f) => !ids.has(f.deviceId)),
      terminals, terminalDockCollapsed: get().terminalDockCollapsed && terminals.length > 0,
      ...prunePanelSessions(get().terminalPanels, terminals, get().activeTerminal),
      terminalHasFocus: get().terminalHasFocus && !ids.has(get().activeTerminal ?? ''),
      selected: ids.has(get().selected ?? '') ? null : get().selected,
      terminalColors: Object.fromEntries(Object.entries(get().terminalColors).filter(([id]) => !ids.has(id))),
      areaMarkings: pruneAreaMarkings(get().areaMarkings, sim.net.devices.keys()),
      selectedMarkingId: null,
      markingPreview: null,
      pendingMarkingRect: null,
      drawingMarking: false,
      markingGeometry: null,
      markingExtensionPreview: null,
    });
    rememberPanels(get().terminalPanels, oldPanels.filter((p) => !get().terminalPanels.some((next) => next.id === p.id)).map((p) => p.id));
    saveSoon();
  };

  const activatePrepared = ({ document: data, network, presentation }: PreparedTopology, workspaceIdentity: WorkspaceIdentity | null = null) => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    labCheckGeneration++;
    activateTopologyNetwork(network);
    tabLayouts = readTabLayouts(tabDevices());
    wireNet(sim.net);
    animationNow = 0;
    lastPulse = 0;
    flashSeq = 0;
    rangeEditGroup = null;
    ipv4EditGroup = null;
    markingEditGroup = null;
    lastCreatedId = null;
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = null;
    const nodes = data.devices.map((d) => deviceNode(d.id, d.kind, d.name, d.x, d.y));
    // Older saves embed the lab definition, including the retired final ping.
    const lab = data.lab?.id === PROGRESSIVE_NAT_PAT_ID
      ? { ...data.lab, steps: data.lab.steps.map(step => ({
          ...step, objectives: step.objectives.filter(objective => objective.id !== 'nat-after-local'),
        })) }
      : data.lab ?? null;
    set({
      workspaceIdentity,
      topologyGeneration: get().topologyGeneration + 1,
      clock: network.now, packetAnimationClock: 0, uiPulse: 0,
      notice: null, autosavePending: false, shareLink: null,
      nodes,
      edges: edgesFromEngine(),
      ...presentation, reconnectingCable: null, quickPing: null,
      hoveredLinkId: null,
      packets: [],
      guidedPacket: emptyGuidedPacket(),
      dropFlashes: [],
      selected: null,
      selectedMarkingId: null,
      markingPreview: null,
      pendingMarkingRect: null,
      drawingMarking: false,
      markingGeometry: null,
      markingExtensionPreview: null,
      terminals: [],
      activeTerminal: null,
      terminalPanels: [],
      terminalHasFocus: false,
      terminalFocusRequest: 0,
      terminalDockCollapsed: false,
      lab,
      labStep: data.labProgress?.step ?? 0,
      labResults: data.labProgress?.results ?? {},
      labChecking: false,
      quizAnswers: data.labProgress?.quiz ?? {},
    });
    get().refresh();
    get().invalidateTopologyHistory();
    ignoreDrag = false;
  };
  const adoptSave = (data: AppearanceSaveFile, approveReplacement?: () => boolean) => {
    const prepared = prepareTopologyDocument(data);
    if (approveReplacement && !approveReplacement()) {
      disposeNetwork(prepared.network);
      return false;
    }
    activatePrepared(prepared);
    return true;
  };

  return {
    // Normal workspace boot claims this protection before any asynchronous I/O.
    // It is permanent for this page, even if opening/restoring IDB later fails.
    protectLegacyAutosave() {
      legacyReadOnly = true;
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = null;
      set({ autosaveBlocked: true, autosavePending: false });
    },
    workspaceIdentity: null,
    studioPresentation: null,
    setStudioPresentation(value, generation) {
      // A late modal/effect from another draft must never change this plan.
      if (generation !== get().topologyGeneration || workspacePersistence && !get().workspaceIdentity?.draftId) return false;
      if (JSON.stringify(value) === JSON.stringify(get().studioPresentation)) return true;
      set({ studioPresentation: structuredClone(value) }); saveSoon(); return true;
    },
    captureWorkspaceDocument: () => ({ schemaVersion: 1, topology: currentSave() }),
    pingAnimationPosition: { remember: false },
    setPingAnimationPosition(value) {
      const preference = readPingAnimationPosition(value);
      if (JSON.stringify(preference) === JSON.stringify(get().pingAnimationPosition)) return;
      set({ pingAnimationPosition: preference }); saveSoon();
    },
    attachChapterHistory(handler){chapterHistory=handler;return()=>{if(chapterHistory===handler)chapterHistory=undefined;};},
    installChapterHistory(history){historyConfiguration=configuration();set({topologyHistory:history});},
    activateWorkspaceDocument: (prepared, identity) => activatePrepared(prepared, identity),
    attachWorkspacePersistence(sink) {
      if (workspacePersistence) throw new Error('A workspace controller already owns this store.');
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = null;
      workspacePersistence = sink;
      // Explicit experimental ownership protects the legacy key, including
      // after disposal. Only the existing explicit boot resets this protection.
      set({ autosaveBlocked: true, autosavePending: false });
      return () => { if (workspacePersistence === sink) workspacePersistence = null; };
    },
    topologyGeneration: 0,
    autosavePending: false,
    autosaveBlocked: false,
    autosaveError: null,
    protectedAutosave: null,
    rejectedDocument: null,
    pendingShare: null,
    shareLink: null,
    retryAutosave() {
      if (legacyReadOnly) return;
      if (get().autosaveBlocked) {
        try {
          const original = localStorage.getItem(AUTOSAVE_KEY);
          if (original !== null) {
            set({ protectedAutosave: original, autosaveError: editorMessage('navigation.autosaveProtected') });
            return;
          }
          set({ autosaveBlocked: false });
        } catch (error) {
          set({ autosaveError: editorMessage('navigation.autosaveUnreadable') });
          return;
        }
      }
      saveNow();
    },
    // Explicit recovery action; the UI confirms replacement after offering the original.
    saveTemporaryTopology() {
      if (legacyReadOnly) return;
      try {
        const original = localStorage.getItem(AUTOSAVE_KEY);
        if (original !== get().protectedAutosave) {
          set({ autosaveError: editorMessage('navigation.autosaveChanged') });
          return;
        }
        set({ autosaveBlocked: false });
        saveNow();
        if (!get().autosavePending) set({ protectedAutosave: null });
      } catch (error) {
        set({ autosaveError: editorMessage('navigation.autosaveUnchecked') });
      }
    },
    exportProtectedAutosave() {
      const original = get().protectedAutosave;
      if (original !== null) download('netsim-autosave-original.json', new Blob([original], { type: 'application/json' }));
    },
    exportRejectedDocument() {
      const original = get().rejectedDocument;
      if (original) download('netsim-import-original.json', new Blob([original.text], { type: 'application/json' }));
    },
    dismissRejectedDocument() { set({ rejectedDocument: null }); },
    openPendingShare() {
      const text = get().pendingShare;
      if (text !== null && get().importJson(text) === null) set({ pendingShare: null });
    },
    dismissPendingShare() { set({ pendingShare: null }); },
    receiveShareLink() {
      if (!location.hash.startsWith('#t=')) return;
      const original = location.hash;
      try {
        const json = LZString.decompressFromEncodedURIComponent(original.slice(3));
        if (!json) throw new Error('Share Link konnte nicht gelesen werden.');
        set({ pendingShare: json });
      } catch (error) {
        set({ rejectedDocument: { text: original, error: String(error), presentation: editorMessage('navigation.shareInvalid') } });
      }
      history.replaceState(null, '', location.pathname + (location.search ?? ''));
    },
    areaMarkings: [],
    markingGeometry: null,
    markingExtensionPreview: null,
    setMarkingGeometry(id, mode = 'draw') {
      const area = get().areaMarkings.find(m => m.id === id);
      if (area) { get().cancelQuickPing(); get().cancelCableReconnect(); }
      set({ markingGeometry: area ? { areaId: area.id, mode } : null, selectedMarkingId: null, markingPreview: null, markingExtensionPreview: null, pendingMarkingRect: null, drawingMarking: false });
    },
    addMarkingExtension(id, rect, zoom = 1) {
      const area = get().areaMarkings.find(m => m.id === id), base = area && markingBounds(area, get().nodes, zoom);
      if (!area || !base || !validAreaRect(rect) || ![base, ...area.extensions ?? []].some(r => touchesArea(rect, r))) return false;
      get().setMarkingExtensions(id, [...area.extensions ?? [], { ...rect, id: crypto.randomUUID() }]); return true;
    },
    setMarkingExtensions(id, extensions) {
      const before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!current) return;
      const checked = readExtensions(extensions);
      if (checked.length !== extensions.length || JSON.stringify(current.extensions ?? []) === JSON.stringify(checked)) return;
      const { extensions: _old, ...base } = current;
      const after = before.map(m => m.id === id ? { ...base, ...(checked.length ? { extensions: checked } : {}) } : m);
      prepareEdit(); set({ areaMarkings: after });
      commitEdit({ type: 'set-area-markings', label: 'Teilflächen bearbeiten', before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    setMarkingBaseOffsets(id, offsets) {
      if (!validBaseOffsets(offsets)) return;
      const before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!current || current.geometry === 'free') return;
      const baseOffsets = readBaseOffsets(offsets);
      if (JSON.stringify(current.baseOffsets) === JSON.stringify(baseOffsets)) return;
      const { baseOffsets: _old, ...base } = current;
      const after = before.map(m => m.id === id ? { ...base, ...(baseOffsets ? { baseOffsets } : {}) } : m);
      prepareEdit(); set({ areaMarkings: after });
      commitEdit({ type: 'set-area-markings', label: 'Hauptfläche anpassen', before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    setFreeMarkingBounds(id, bounds) {
      const checked = readMarkingRect(bounds), before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!checked || current?.geometry !== 'free' || JSON.stringify(current.bounds) === JSON.stringify(checked)) return;
      const after = before.map(m => m.id === id ? { ...m, bounds: checked } : m);
      prepareEdit(); set({ areaMarkings: after });
      commitEdit({ type: 'set-area-markings', label: 'Hauptfläche anpassen', before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    selectedMarkingId: null,
    markingPreview: null,
    pendingMarkingRect: null,
    drawingMarking: false,
    beginMarkingDrawing() {
      get().cancelQuickPing(); get().cancelCableReconnect();
      set({ drawingMarking: true, markingGeometry: null, markingExtensionPreview: null, selectedMarkingId: null, pendingMarkingRect: null, markingPreview: null });
    },
    setPendingMarkingRect(rect) {
      const bounds = readMarkingRect(rect) ?? null;
      set({ pendingMarkingRect: bounds, drawingMarking: false, selectedMarkingId: null,
        markingPreview: bounds ? { ...DEFAULT_MARKING, id: 'marking-preview', geometry: 'free', bounds: { ...bounds }, deviceIds: [] } : null });
    },
    previewMarking(style) {
      const deviceIds = get().nodes.filter(n => n.selected && sim.net.devices.has(n.id)).map(n => n.id);
      const bounds = get().pendingMarkingRect;
      if (bounds) {
        if (style && validMarkingStyle(style)) set({ markingPreview: { ...style, id: 'marking-preview', geometry: 'free', bounds: { ...bounds }, deviceIds: [] } });
        return; // Closing a popover must not discard a completed marquee draft.
      }
      set({ markingPreview: style && deviceIds.length >= 2 && validMarkingStyle(style) ? { ...style, id: 'marking-preview', deviceIds } : null });
    },
    selectMarking(id) {
      const selectedMarkingId = get().areaMarkings.some(m => m.id === id) ? id : null;
      set({ selectedMarkingId, ...(selectedMarkingId ? { pendingMarkingRect: null, markingPreview: null, drawingMarking: false } : {}) });
    },
    createFreeMarking(style) {
      const bounds = readMarkingRect(get().pendingMarkingRect);
      if (!bounds || !validMarkingStyle(style)) return null;
      prepareEdit(); const before = structuredClone(get().areaMarkings);
      const marking: AreaMarking = { ...style, name: style.name.trim(), id: crypto.randomUUID(), deviceIds: [], geometry: 'free', bounds };
      const after = [...before, marking];
      set({ areaMarkings: after, selectedMarkingId: marking.id, pendingMarkingRect: null, markingPreview: null });
      commitEdit({ type: 'set-area-markings', label: 'Bereich speichern', before, after });
      saveSoon(); return marking.id;
    },
    createMarking(style) {
      const deviceIds = get().nodes.filter(n => n.selected && sim.net.devices.has(n.id)).map(n => n.id);
      if (deviceIds.length < 2 || !validMarkingStyle(style)) return null;
      prepareEdit();
      const before = structuredClone(get().areaMarkings);
      const marking: AreaMarking = { ...style, name: style.name.trim(), id: crypto.randomUUID(), deviceIds };
      const after = [...before, marking];
      set({ areaMarkings: after, selectedMarkingId: marking.id, pendingMarkingRect: null, markingPreview: null });
      commitEdit({ type: 'set-area-markings', label: 'Bereich markieren', before, after });
      saveSoon(); return marking.id;
    },
    updateMarking(id, style, editGroup) {
      if (!validMarkingStyle(style)) return;
      const before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!current) return;
      const after = before.map(m => m.id === id ? { ...m, ...style } : m);
      if (JSON.stringify(before) === JSON.stringify(after)) return;
      prepareEdit(); set({ areaMarkings: after });
      const history = get().topologyHistory, last = history.past.at(-1);
      if (editGroup && markingEditGroup?.token === editGroup && markingEditGroup.history === history && last?.type === 'set-area-markings') {
        set({ topologyHistory: { past: [...history.past.slice(0, -1), { ...last, after: structuredClone(after) }], future: [] } });
      } else commitEdit({ type: 'set-area-markings', label: 'Markierung bearbeiten', before: structuredClone(before), after: structuredClone(after) });
      markingEditGroup = editGroup ? { token: editGroup, history: get().topologyHistory } : null;
      saveSoon();
    },
    setMarkingTextOffset(id, offset, expected) {
      const before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!current || !Number.isFinite(offset.x) || !Number.isFinite(offset.y) || Math.abs(offset.x) > Number.MAX_SAFE_INTEGER || Math.abs(offset.y) > Number.MAX_SAFE_INTEGER) return;
      const previous = current.textOffset ?? { x: 0, y: 0 };
      if (expected && (expected.x !== previous.x || expected.y !== previous.y)) return;
      const next = readMarkingTextOffset(offset);
      if (JSON.stringify(current.textOffset) === JSON.stringify(next)) return;
      const after = before.map(m => {
        if (m.id !== id) return m;
        const { textOffset: _old, ...rest } = m;
        return next ? { ...rest, textOffset: next } : rest;
      });
      prepareEdit(); set({ areaMarkings: after });
      commitEdit({ type: 'set-area-markings', label: 'Textposition ändern', before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    changeMarkingMembers(id, action) {
      const before = get().areaMarkings, current = before.find(m => m.id === id);
      if (!current) return;
      const selected = new Set(get().nodes.filter(n => n.selected && sim.net.devices.has(n.id)).map(n => n.id));
      const deviceIds = action === 'add' ? [...new Set([...current.deviceIds, ...selected])]
        : current.deviceIds.filter(deviceId => !selected.has(deviceId));
      // Never delete an area implicitly. The editor explains the last-member
      // guard and offers the explicit, separately undoable area removal action.
      if ((!deviceIds.length && current.geometry !== 'free') || JSON.stringify(deviceIds) === JSON.stringify(current.deviceIds)) return;
      prepareEdit();
      const after = before.map(m => m.id === id ? { ...m, deviceIds } : m);
      set({ areaMarkings: after });
      commitEdit({ type: 'set-area-markings', label: action === 'add' ? 'Auswahl hinzufügen' : 'Auswahl entfernen',
        before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    removeMarking(id) {
      const before = get().areaMarkings, after = before.filter(m => m.id !== id);
      if (before.length === after.length) return;
      prepareEdit(); set({ areaMarkings: after, selectedMarkingId: null });
      commitEdit({ type: 'set-area-markings', label: 'Markierung entfernen', before: structuredClone(before), after: structuredClone(after) });
      saveSoon();
    },
    cableColors: {},
    reconnectingCable: null,
    setCableColor(id, color) {
      if (!sim.net.links.has(id) || !isCableColor(color)) return;
      const before = get().cableColors[id] ?? null, after = { mode: 'manual' as const, color: CABLE_COLORS[color].value };
      if (sameCableAppearance(before, after)) return;
      prepareEdit();
      set({ cableColors: { ...get().cableColors, [id]: after } });
      commitEdit({ type: 'set-cable-color', label: 'Kabelfarbe ändern', linkId: id, before, after });
      saveSoon();
    },
    resetCableColor(id) {
      if (!sim.net.links.has(id)) return;
      const before = get().cableColors[id] ?? null, after = automaticCableAppearance(sim.net, id, get().cableColors);
      if (sameCableAppearance(before, after)) return;
      prepareEdit();
      set({ cableColors: { ...get().cableColors, [id]: after } });
      commitEdit({ type: 'set-cable-color', label: 'Automatische Kabelfarbe', linkId: id, before, after });
      saveSoon();
    },
    beginCableReconnect(id, end) {
      const link = sim.net.links.get(id);
      if (!link || link.medium !== 'ethernet' || (end !== 'a' && end !== 'b')) return;
      get().finishNodeMovement();
      set({ reconnectingCable: { id, end, before: captureLink(link) }, hoveredLinkId: null, quickPing: null });
    },
    quickPing: null,
    beginQuickPing(sourceId) {
      if (get().quickPing?.sourceId === sourceId) { get().cancelQuickPing(); return; }
      if (!canQuickPing(sim.net.devices.get(sourceId))) return;
      get().finishNodeMovement();
      set({ quickPing: { sourceId }, reconnectingCable: null, hoveredLinkId: null });
    },
    cancelQuickPing() { set({ quickPing: null }); },
    chooseQuickPingTarget(targetId, address) {
      const selection = get().quickPing;
      if (!selection || selection.pending) return;
      const source = sim.net.devices.get(selection.sourceId), target = sim.net.devices.get(targetId);
      if (!canQuickPing(source)) { get().cancelQuickPing(); return; }
      const addresses = pingAddresses(target);
      if (!target || !addresses.length) {
        set({ quickPing: { sourceId: source.id, message: 'Dieses Gerät hat keine nutzbare IPv4-Adresse.' } }); return;
      }
      const chosen = address === undefined ? preferredPingAddress(source, target) : addresses.find(a => a.address === address)?.address;
      if (!chosen) {
        set({ quickPing: { sourceId: source.id, targetId, addresses, message: 'IPv4-Adresse auswählen' } }); return;
      }
      get().openTerminal(source.id);
      const pending: QuickPingSelection = { sourceId: source.id, pending: true, message: 'Ping wird vorbereitet…' };
      set({ quickPing: pending });
      getSession(source).executeQuickPing(quickPingCommand(source, chosen), result => {
        if (get().quickPing !== pending) return;
        if (result === 'accepted' || result === 'cancelled' || result === 'disposed') { set({ quickPing: null }); return; }
        set({ quickPing: { sourceId: source.id, message: 'Das Quellterminal ist beschäftigt. Aktuellen Befehl mit Ctrl+C beenden und Ziel erneut auswählen.' } });
      }, () => get().quickPing === pending && sim.net.devices.get(source.id) === source && !source.disposed);
    },
    cancelCableReconnect() { set({ reconnectingCable: null }); },
    reconnectCable(deviceId, ifaceName) {
      const draft = get().reconnectingCable, link = draft && sim.net.links.get(draft.id);
      if (!draft || !link || JSON.stringify(captureLink(link)) !== JSON.stringify(draft.before)) return 'Kabel wurde geändert. Umstecken bitte neu starten.';
      if (ifaceName === undefined) {
        const iface = firstReconnectInterface(sim.net, draft, deviceId);
        if (!iface) return reconnectTargetError(sim.net, draft, deviceId);
        ifaceName = iface.name;
      }
      const error = sim.net.reconnectError(draft.id, draft.end, deviceId, ifaceName);
      if (error) return error;
      if (link[draft.end].device.id === deviceId && link[draft.end].name === ifaceName) { get().cancelCableReconnect(); return null; }
      prepareEdit();
      const beforeColor = get().cableColors[draft.id] ?? null;
      sim.net.reconnect(draft.id, draft.end, deviceId, ifaceName);
      const afterColor = beforeColor?.mode === 'manual' ? beforeColor : automaticCableAppearance(sim.net, draft.id, get().cableColors);
      set({ edges: edgesFromEngine().map(e => e.id === draft.id ? { ...e, selected: true } : e), reconnectingCable: null,
        cableColors: { ...get().cableColors, [draft.id]: afterColor },
        packets: get().packets.filter(p => p.linkId !== draft.id), guidedPacket: currentGuided() });
      get().refresh();
      commitEdit({ type: 'reconnect-link', label: 'Kabel umstecken', end: draft.end, before: draft.before, after: captureLink(link), beforeColor, afterColor });
      saveSoon();
      return null;
    },
    cableStyle: loadCableStyle(),
    setCableStyle(style) {
      const cableStyle = style === 'hybrid' ? 'hybrid' : 'straight';
      set({ cableStyle });
      try { localStorage.setItem('netlab-cable-style', cableStyle); } catch { /* Session preference still works. */ }
    },
    packetVisualizationMode: 'live',
    animationProtocols: [],
    setAnimationProtocols: animationProtocols => set({ animationProtocols }),
    guidedPacket: emptyGuidedPacket(),
    setPacketVisualizationMode(packetVisualizationMode) {
      if (packetVisualizationMode === get().packetVisualizationMode) return;
      set({ packetVisualizationMode, guidedPacket: packetVisualizationMode === 'guided' ? armGuided() : emptyGuidedPacket(), packets: [] });
    },
    toggleGuidedPlayback() {
      const state = currentGuided();
      set({ guidedPacket: toggleGuidedPlayback(state) });
    },
    nextGuidedHop() { set({ guidedPacket: stepGuidedPacket(currentGuided()) }); },
    replayGuidedPacket() { set({ guidedPacket: replayGuidedPacket(currentGuided()) }); },
    followGuidedPacket() { set({ guidedPacket: followGuidedPacket(currentGuided()) }); },
    packetAnimationClock: animationNow,
    // Only an explicit remember-speed preference affects startup. Technical
    // speed setters (including temporary tutorial overrides) never persist.
    packetAnimationSpeed: preferredPingAnimationSpeed(),
    setPacketAnimationSpeed(value) {
      const speed = normalizePingAnimationSpeed(value);
      if (speed === get().packetAnimationSpeed) return;
      // Ping playback stores fractional progress, so changing its duration
      // affects only subsequent movement. Live traffic and protocol time stay put.
      set({ packetAnimationSpeed: speed });
    },
    packetCapture: capture.state,
    packetInspectorOpen: false,
    setPacketInspectorOpen(packetInspectorOpen) { set({ packetInspectorOpen }); },
    startPacketCapture(linkId = null) {
      if (linkId !== null && !sim.net.links.has(linkId)) return;
      capture.start(linkId);
      sim.net.observeDecisions(capture.recordDecision);
    },
    pausePacketCapture() { capture.pause(); sim.net.observeDecisions(); },
    resumePacketCapture() {
      capture.resume();
      if (capture.state.status === 'capturing') sim.net.observeDecisions(capture.recordDecision);
    },
    stopPacketCapture() { capture.stop(); sim.net.observeDecisions(); },
    clearPacketCapture() {
      capture.clear();
      sim.net.observeDecisions(capture.state.status === 'capturing' ? capture.recordDecision : undefined);
    },
    topologyHistory: emptyTopologyHistory(),
    beginNodeMovement(source) {
      checkHistoryConfiguration();
      if (movement?.source === source) return;
      get().finishNodeMovement();
      ignoreDrag = false;
      movement = { source, before: new Map(get().nodes.map((n) => [n.id, { ...n.position }])) };
    },
    finishNodeMovement() {
      checkHistoryConfiguration();
      const pending = movement;
      movement = null;
      ignoreDrag = false;
      if (!pending) return;
      const changes = get().nodes.flatMap((n) => {
        const before = pending.before.get(n.id);
        return before ? [{ id: n.id, before, after: n.position }] : [];
      });
      const history = recordMovement(get().topologyHistory, changes);
      if (history !== get().topologyHistory) { set({ topologyHistory: history }); saveSoon(); }
    },
    cancelNodeMovement() {
      if (!movement) return;
      const pending = movement;
      movement = null;
      ignoreDrag = pending.source === 'drag';
      set({ nodes: get().nodes.map((n) => pending.before.has(n.id) ? { ...n, position: { ...pending.before.get(n.id)! } } : n) });
      saveSoon();
    },
    invalidateTopologyHistory() {
      if (movement?.source === 'drag') ignoreDrag = true;
      movement = null;
      historyConfiguration = '';
      if (get().topologyHistory.past.length || get().topologyHistory.future.length) set({ topologyHistory: emptyTopologyHistory() });
    },
    undoTopology() { navigateHistory('undo'); },
    redoTopology() { navigateHistory('redo'); },
    nodes: [],
    edges: [],
    packets: [],
    dropFlashes: [],
    clock: 0,
    uiPulse: 0,
    selected: null,
    hoveredLinkId: null,
    hoverLink(id) { set({ hoveredLinkId: id }); },
    clearLinkSelection() { set({ hoveredLinkId: null, edges: get().edges.map(e => e.selected ? { ...e, selected: false } : e) }); },
    terminals: [],
    activeTerminal: null,
    terminalPanels: [],
    terminalHasFocus: false,
    terminalFocusRequest: 0,
    terminalDockCollapsed: false,
    terminalLayoutMode: 'free',
    terminalColors: {},
    terminalAppearance: { ...DEFAULT_TERMINAL_APPEARANCE },
    paused: false,
    pauseReason: null,
    speed: 1,
    notice: null,

    lab: null,
    labStep: 0,
    labResults: {},
    labChecking: false,
    quizAnswers: {},

    hostCreationMode: readHostCreationMode(),
    tutorialHostCreation: null,
    setTutorialHostCreationDraft(draftId) {
      if ((get().tutorialHostCreation?.draftId ?? null) === draftId) return;
      set({ tutorialHostCreation: draftId ? { draftId, mode: 'linux' } : null });
    },
    setPaletteHostCreationMode(value) {
      const state = get(), context = state.tutorialHostCreation;
      if (context && context.draftId === state.workspaceIdentity?.draftId) {
        set({ tutorialHostCreation: { ...context, mode: normalizeHostCreationMode(value) } });
      } else state.setHostCreationMode(value);
    },
    setHostCreationMode(value) {
      const mode = normalizeHostCreationMode(value);
      set({ hostCreationMode: mode }); saveHostCreationMode(mode);
    },
    setHostOs(id, os) {
      const d = sim.net.devices.get(id);
      if (!(d instanceof Host) || d.disposed || (os !== 'linux' && os !== 'windows') || d.os === os) return;
      prepareEdit();
      const before = d.os; d.os = os;
      refreshSessionProfile(id);
      get().refresh();
      commitEdit({ type: 'set-host-os', label: 'Change host OS', deviceId: id, before, after: os });
      saveSoon();
    },
    setModemColor(id, color) {
      const device = sim.net.devices.get(id);
      if (!(device instanceof SwitchDevice) || device.kind !== 'modem' || device.disposed ||
          (color !== 'white' && color !== 'dark') || device.modemColor === color) return;
      prepareEdit();
      const before = device.modemColor;
      device.modemColor = color;
      get().refresh();
      commitEdit({ type: 'set-modem-color', label: 'Change modem color', deviceId: id, before, after: color });
      saveSoon();
    },
    addDeviceAt(kind, pos, preset) {
      if(preset!==undefined&&(kind!=='server'||!isServerPreset(preset)))return;
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
      prepareEdit();
      const d = createDevice(sim.net, kind, (kind === 'host' || kind === 'notebook') ? { os: chooseHostOs(effectiveHostCreationMode(get())) } : {});
      if(preset&&d instanceof ServerDevice)applyServerPreset(d,preset,translate(useLanguage.getState().language,preset==='web'?'navigation.presetWeb':preset==='dns'?'navigation.presetDns':'navigation.presetDhcp'));
      const creation = captureCreation(sim.net, d, pos, get().nodes.length);
      set({ nodes: [...get().nodes, deviceNode(d.id, kind, d.name, pos.x, pos.y)] });
      if(preset){set({selected:d.id});requestServerServices(sim.net,d.id);}
      lastCreatedId = d.id;
      commitEdit({ type: 'create-device', label: `Create ${d.name}`, device: creation });
      if (Object.keys(tabLayouts).length) saveTabs();
      saveSoon();
    },
    addSubnetTutorialPC(pcC) {
      const error = subnetPreparationError(sim.net, pcC);
      if (error) return error;
      if (get().nodes.some(n => n.id === SUBNET_PC_ID)) return 'conflict';
      const peers = subnetPeers(sim.net, pcC)!, switchNode = get().nodes.find(n => n.id === FIRST_DEVICES.sw);
      if (!switchNode) return 'missing';
      const port = peers.sw.interfaces.find(i => !i.link && i.up && i.medium === 'ethernet' && peers.sw.vlanOf(i.name) === peers.vlan)!;
      const box = placementBox(switchNode);
      const position = freePosition([{ x: 0, y: 0, ...deviceSize('host') }], get().nodes.map(placementBox), { x: box.x, y: box.y + box.height + 32 });
      prepareEdit();
      try {
        const d = createDevice(sim.net, 'host', { id: SUBNET_PC_ID, name: 'PC D', os: 'linux' });
        d.getInterface('eth0')!.configureIpv4({ mode: 'static', ip: parseCidr('192.168.10.12/28'), gateway: null, dns: null });
        const link = sim.net.connect(d.id, peers.sw.id, { id: SUBNET_LINK_ID, aIface: 'eth0', bIface: port.name });
        const devices = [captureCreation(sim.net, d, position, get().nodes.length)], links = [captureLink(link)];
        const cableColors = { [link.id]: automaticCableAppearance(sim.net, link.id, get().cableColors) };
        set({ nodes: [...get().nodes, deviceNode(d.id, d.kind, d.name, position.x, position.y)], edges: edgesFromEngine(), cableColors: { ...get().cableColors, ...cableColors } });
        commitEdit({ type: 'paste-devices', label: 'Tutorial: PC D hinzufügen', devices, links, colors: {}, cableColors });
        saveSoon(); return null;
      } catch {
        sim.net.removeDevice(SUBNET_PC_ID);
        return 'conflict';
      }
    },
    addRouterTutorialGroup(pcC) {
      const error = routerPreparationError(sim.net, pcC); if (error) return error;
      const sw = get().nodes.find(n => n.id === FIRST_DEVICES.sw); if (!sw) return 'missing';
      const anchor = placementBox(sw);
      const layout = [
        { id: ROUTER_IDS.router, kind: 'router' as const, name: 'Router', x: 0, y: 138 },
        { id: ROUTER_IDS.sw, kind: 'switch' as const, name: 'Switch B', x: 330, y: 150 },
        { id: ROUTER_IDS.e, kind: 'host' as const, name: 'PC E', x: 660, y: 0 },
        { id: ROUTER_IDS.f, kind: 'host' as const, name: 'PC F', x: 660, y: 340 },
      ];
      const occupied=get().nodes.map(placementBox);
      const position = freePosition(layout.map(d => ({x:d.x,y:d.y,...deviceSize(d.kind)})), occupied, {x:Math.max(anchor.x+640,...occupied.map(b=>b.x+b.width+96)),y:anchor.y-150});
      prepareEdit();
      try {
        const devices = layout.map((d,i) => {
          const created = createDevice(sim.net,d.kind,{id:d.id,name:d.name,os:'linux'});
          if (created instanceof IpDevice && d.id === ROUTER_IDS.e) created.interfaces[0].configureIpv4({mode:'static',ip:parseCidr('192.168.20.10/24'),gateway:null,dns:null});
          return captureCreation(sim.net,created,{x:position.x+d.x,y:position.y+d.y},get().nodes.length+i);
        });
        const links = [captureLink(sim.net.connect(ROUTER_IDS.e,ROUTER_IDS.sw,{id:ROUTER_LINKS.e,aIface:'eth0',bIface:'eth0'}))];
        const cableColors = Object.fromEntries(links.map(l=>[l.id,automaticCableAppearance(sim.net,l.id,get().cableColors)]));
        set({nodes:[...get().nodes,...layout.map(d=>deviceNode(d.id,d.kind,d.name,position.x+d.x,position.y+d.y))],edges:edgesFromEngine(),cableColors:{...get().cableColors,...cableColors}});
        commitEdit({type:'paste-devices',label:'Tutorial: LAN B und Router',devices,links,colors:{},cableColors}); saveSoon(); return null;
      } catch { Object.values(ROUTER_IDS).forEach(id=>sim.net.removeDevice(id)); return 'conflict'; }
    },
    addStaticRoutingLan() {
      if (!staticBaseReady(sim.net)) return 'network';
      const router = sim.net.devices.get(STATIC_IDS.r2), port = router?.getInterface('eth2'), node = get().nodes.find(n => n.id === STATIC_IDS.r2);
      if (!node || !port) return 'missing';
      if (port.link || !port.up) return 'port';
      if (STATIC_EXTENSION_IDS.some(id => sim.net.devices.has(id) || get().nodes.some(n => n.id === id)) || STATIC_EXTENSION_LINKS.some(id => sim.net.links.has(id))) return 'conflict';
      const layout = [{ id: STATIC_IDS.sc, kind: 'switch' as const, name: 'Switch C', x: 0, y: 180 }, { id: STATIC_IDS.c, kind: 'host' as const, name: 'PC C', x: 0, y: 0 }];
      const anchor = placementBox(node), position = freePosition(layout.map(d => ({ x: d.x, y: d.y, ...deviceSize(d.kind) })), get().nodes.map(placementBox), { x: anchor.x, y: anchor.y - 360 });
      prepareEdit();
      try {
        const devices = layout.map((d, i) => captureCreation(sim.net, createDevice(sim.net, d.kind, { id: d.id, name: d.name, os: 'linux' }), { x: position.x + d.x, y: position.y + d.y }, get().nodes.length + i));
        const links = [captureLink(sim.net.connect(STATIC_IDS.r2, STATIC_IDS.sc, { id: STATIC_EXTENSION_LINKS[0], aIface: 'eth2', bIface: 'eth1' })), captureLink(sim.net.connect(STATIC_IDS.c, STATIC_IDS.sc, { id: STATIC_EXTENSION_LINKS[1], aIface: 'eth0', bIface: 'eth0' }))];
        const cableColors = Object.fromEntries(links.map(l => [l.id, automaticCableAppearance(sim.net, l.id, get().cableColors)]));
        set({ nodes: [...get().nodes, ...layout.map(d => deviceNode(d.id, d.kind, d.name, position.x + d.x, position.y + d.y))], edges: edgesFromEngine(), cableColors: { ...get().cableColors, ...cableColors } });
        commitEdit({ type: 'paste-devices', label: 'Tutorial: LAN C hinzufügen', devices, links, colors: {}, cableColors }); saveSoon(); return null;
      } catch { STATIC_EXTENSION_IDS.forEach(id => sim.net.removeDevice(id)); return 'conflict'; }
    },
    addAlternativeRoutingPCs() {
      const error = pcPreparationError(sim.net); if (error) return error;
      const rows = [{ id: ALTERNATIVE_IDS.a, router: ALTERNATIVE_IDS.r1, name: 'PC A', link: ALTERNATIVE_LINKS.a, dx: -360 }, { id: ALTERNATIVE_IDS.b, router: ALTERNATIVE_IDS.r3, name: 'PC B', link: ALTERNATIVE_LINKS.b, dx: 360 }];
      const occupied = get().nodes.map(placementBox), positions: Record<string, { x: number; y: number }> = {};
      for (const row of rows) {
        const router = get().nodes.find(n => n.id === row.router); if (!router) return 'missing';
        const box = placementBox(router), position = freePosition([{ x: 0, y: 0, ...deviceSize('host') }], occupied, { x: box.x + row.dx, y: box.y + 180 });
        positions[row.id] = position; occupied.push({ ...position, ...deviceSize('host') });
      }
      prepareEdit();
      try {
        const devices = rows.map((row, index) => captureCreation(sim.net, createDevice(sim.net, 'host', { id: row.id, name: row.name, os: 'linux' }), positions[row.id], get().nodes.length + index));
        const links = rows.map(row => captureLink(sim.net.connect(row.id, row.router, { id: row.link, aIface: 'eth0', bIface: 'eth2' })));
        const cableColors = Object.fromEntries(links.map(link => [link.id, automaticCableAppearance(sim.net, link.id, get().cableColors)]));
        set({ nodes: [...get().nodes, ...rows.map(row => deviceNode(row.id, 'host', row.name, positions[row.id].x, positions[row.id].y))], edges: edgesFromEngine(), cableColors: { ...get().cableColors, ...cableColors } });
        commitEdit({ type: 'paste-devices', label: 'Tutorial: PC A und PC B hinzufügen', devices, links, colors: {}, cableColors }); saveSoon(); return null;
      } catch { ALTERNATIVE_PCS.forEach(id => sim.net.removeDevice(id)); return 'conflict'; }
    },
    editStaticRoute(deviceId,expected,original,input) {
      const device=sim.net.devices.get(deviceId);if(!(device instanceof IpDevice))return 'stale';
      const result=planStaticRouteEdit(device,expected,original,input);if('error' in result)return result.error;
      prepareEdit();const before=structuredClone(device.staticRoutes),after=result.routes;
      if(JSON.stringify(before)===JSON.stringify(after))return null;
      device.staticRoutes=structuredClone(after);get().refresh();
      commitEdit({type:'set-static-routes',label:translate(useLanguage.getState().language,'routeEditor.title'),deviceId,before,after});saveSoon();return null;
    },
    addNatMasquerade(device, iface, source) {
      if (sim.net.devices.get(device.id) !== device) return 'stale';
      const error = addNftMasquerade(device, iface, source);
      if (error) return error;
      checkHistoryConfiguration();
      get().refresh();
      saveSoon();
      return null;
    },
    repeatRouterTutorialTask(step,signature,pcC) {
      if(routerSignature(sim.net)!==signature)return 'repeatUnsafe';
      const c=routerConditions(sim.net,pcC),d=sim.net.devices.get(step===5?FIRST_DEVICES.a:ROUTER_IDS.f),i=d?.getInterface('eth0');
      if(!(d instanceof Host)||!i||i.ipv4Mode!=='static'||!i.ip||!c.hostIp)return 'repeatUnsafe';
      if(step===5) {
        if(!c.gateways||i.gateway===null)return 'repeatUnsafe';
        return get().setInterfaceIpv4(d.id,i.name,{...i.ipv4,gateway:null})?'repeatUnsafe':null;
      }
      const defaults=d.staticRoutes.filter(r=>r.prefix===0),effective=d.lookupRoute(parseIp('192.168.10.10')!);
      if(!c.defaultRoute||i.gateway!==null||defaults.length!==1||defaults[0]!==effective)return 'repeatUnsafe';
      const before=structuredClone(d.staticRoutes),after=before.filter(r=>r.prefix!==0);
      prepareEdit();d.staticRoutes=structuredClone(after);get().refresh();
      commitEdit({type:'set-static-routes',label:'Tutorial: Standardroute erneut üben',deviceId:d.id,before,after});saveSoon();return null;
    },
    addDeviceSmart(kind, visible, preset) {
      const state=get(), selected=state.nodes.filter(n=>n.selected);
      const reference=selected[0]?.id ?? state.selected ?? lastCreatedId;
      state.addDeviceAt(kind,insertionPosition(kind,state.nodes,reference,visible),preset);
    },
    copySelectedDevices() {
      const state=get();
      if (state.drawingMarking || state.pendingMarkingRect || state.markingGeometry || state.quickPing || state.reconnectingCable) return false;
      const copy=captureDeviceClipboard(sim.net,state.nodes,state.nodes.filter(n=>n.selected).map(n=>n.id),state.terminalColors,state.cableColors);
      if (!copy) return false;
      deviceClipboard=copy;
      return true;
    },
    pasteDevices(desired, visible) {
      const state=get();
      if (!deviceClipboard || state.drawingMarking || state.pendingMarkingRect || state.markingGeometry || state.quickPing || state.reconnectingCable || !Number.isFinite(desired.x) || !Number.isFinite(desired.y)) return false;
      prepareEdit();
      const bounds=groupBounds(deviceClipboard.boxes), position=freePosition(deviceClipboard.boxes,state.nodes.map(placementBox),desired,visible);
      const batch=prepareDevicePaste(sim.net,deviceClipboard,{x:position.x-bounds.x,y:position.y-bounds.y},state.nodes.length);
      if (!restoreDeletedDevices(sim.net,batch.devices,batch.links)) { get().setNotice(editorMessage('navigation.pasteFailed')); return false; }
      const added=batch.devices.map(({saved})=>({...deviceNode(saved.id,saved.kind,saved.name,saved.x,saved.y),selected:true}));
      set({nodes:[...get().nodes.map(n=>({...n,selected:false})),...added],edges:edgesFromEngine(),selected:null,
        terminalColors:{...state.terminalColors,...batch.colors},cableColors:{...state.cableColors,...batch.cableColors}});
      lastCreatedId=added.at(-1)!.id;
      get().refresh();
      commitEdit({type:'paste-devices',label:`${added.length} Geräte einfügen`,...batch});
      get().setNotice(editorMessage(added.length === 1 ? 'navigation.pastedOne' : 'navigation.pastedMany', { count: added.length }));
      saveSoon(); return true;
    },

    onNodesChange(changes) {
      const removed = changes.filter((c) => c.type === 'remove').map((c) => c.id);
      if (removed.length) get().deleteTopologyElements(removed);
      changes = changes.filter((c) => c.type !== 'remove');
      const structural = changes.some((c) => c.type === 'add' || c.type === 'replace');
      if (structural) get().invalidateTopologyHistory();
      if (ignoreDrag) changes = changes.filter((c) => c.type !== 'position');
      const positions = changes.filter((c) => c.type === 'position');
      if (!structural && positions.length && !ignoreDrag && !movement) get().beginNodeMovement('drag');
      set({ nodes: applyNodeChanges(changes, get().nodes) });
      if (changes.some((c) => c.type === 'position' && !c.dragging)) saveSoon();
      if (!structural && movement?.source === 'drag' && positions.length && !positions.some((c) => c.dragging)) get().finishNodeMovement();
    },

    onEdgesChange(changes) {
      const unsupported = changes.some((c) => c.type === 'add' || c.type === 'replace');
      if (changes.some((c) => c.type === 'remove')) prepareEdit();
      if (unsupported) get().invalidateTopologyHistory();
      const removed = [...new Set(changes.filter((c) => c.type === 'remove').map((c) => c.id))]
        .flatMap((id) => { const link = sim.net.links.get(id); return link ? [captureLink(link)] : []; });
      const cableColors = readCableColors(get().cableColors, removed.map(l => l.id));
      for (const ch of changes) {
        if (ch.type === 'remove') sim.net.disconnect(ch.id);
      }
      set({ edges: applyEdgeChanges(changes, get().edges), cableColors: readCableColors(get().cableColors, sim.net.links.keys()),
        ...(removed.length ? { reconnectingCable: null } : {}), packets: get().packets.filter((p) => !removed.some((l) => l.id === p.linkId)), guidedPacket: currentGuided() });
      if (removed.length && !unsupported) commitEdit({ type: 'remove-links', label: removed.length === 1 ? 'Remove cable' : `Remove ${removed.length} cables`, links: removed, cableColors });
      if (changes.some((c) => c.type === 'remove')) saveSoon();
    },

    onConnect(c) {
      if (!c.source || !c.target) return;
      prepareEdit();
      try {
        const link = sim.net.connect(c.source, c.target);
        const cableColors = { [link.id]: automaticCableAppearance(sim.net, link.id, get().cableColors) };
        set({ edges: edgesFromEngine(), cableColors: { ...get().cableColors, ...cableColors } });
        commitEdit({ type: 'add-links', label: 'Connect devices', links: [captureLink(link)], cableColors });
        saveSoon();
      } catch (e) {
        get().setNotice(editorMessage('navigation.connectionFailed'));
      }
    },

    select(id) {
      set({ selected: id });
    },

    deleteDevice(id) { get().deleteTopologyElements([id]); },

    deleteTopologyElements(nodeIds, edgeIds = []) {
      prepareEdit();
      const ids = new Set(nodeIds.filter((id) => sim.net.devices.has(id)));
      const devices = get().nodes.flatMap((n, index) => ids.has(n.id)
        ? [captureCreation(sim.net, sim.net.devices.get(n.id)!, n.position, index)] : []);
      // Include explicitly selected cables as well as every incident cable;
      // iterating the engine map deduplicates shared links in multi-node deletes.
      const links = [...sim.net.links.values()].filter((l) => edgeIds.includes(l.id) || ids.has(l.a.device.id) || ids.has(l.b.device.id)).map(captureLink);
      if (!devices.length && !links.length) return;
      const colors = Object.fromEntries(Object.entries(get().terminalColors).filter(([id]) => ids.has(id)));
      const cableColors = readCableColors(get().cableColors, links.map(l => l.id));
      const markingsBefore = structuredClone(get().areaMarkings);
      removeElements([...ids], links.map((l) => l.id));
      commitEdit(devices.length ? {
        type: 'delete-devices', label: devices.length === 1 ? 'Delete device' : `Delete ${devices.length} devices`, devices, links, colors, cableColors,
        ...(markingsBefore.length ? { markings: { before: markingsBefore, after: structuredClone(get().areaMarkings) } } : {}),
      } : { type: 'remove-links', label: links.length === 1 ? 'Remove cable' : `Remove ${links.length} cables`, links, cableColors });
    },

    renameDevice(id, name) {
      const d = sim.net.devices.get(id);
      const after = name.trim();
      if (!d || d.disposed || !after || d.name === after) return;
      prepareEdit();
      const before = d.name;
      d.name = after;
      get().refresh();
      commitEdit({ type: 'rename-device', label: 'Rename device', deviceId: id, before, after });
      saveSoon();
    },

    setIfaceIp(deviceId, ifaceName, value) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return 'not an IP device';
      const iface = d.getInterface(ifaceName);
      if (!iface) return 'no such interface';
      const trimmed = value.trim();
      const after = trimmed === '' ? null : parseCidr(trimmed);
      if (trimmed && !after) return 'use CIDR form, e.g. 192.168.1.10/24';
      return get().setInterfaceIpv4(deviceId, ifaceName, { mode: after ? 'static' : 'unconfigured', ip: after,
        gateway: after && iface.ipv4Mode === 'static' ? iface.gateway : null, dns: after && iface.ipv4Mode === 'static' ? iface.dns : null });
    },

    setInterfaceIpv4(deviceId, ifaceName, value, editGroup) {
      const d = sim.net.devices.get(deviceId), iface = d?.getInterface(ifaceName);
      if (!(d instanceof IpDevice) || d.disposed || !iface) return 'Interface nicht verfügbar.';
      if (!validIpv4(value)) return 'Ungültige IPv4-Konfiguration.';
      const before = iface.ipv4, after = structuredClone(value);
      if (sameIpv4(before, after)) return null;
      prepareEdit();
      const history = get().topologyHistory, previous = history.past.at(-1);
      const merge = editGroup && ipv4EditGroup?.token === editGroup && ipv4EditGroup.history === history
        && !history.future.length && previous?.type === 'set-interface-ipv4'
        && previous.deviceId === deviceId && previous.ifaceName === ifaceName && sameIpv4(previous.after, before);
      const cancelledGroup = merge && previous?.type === 'set-interface-ipv4' && sameIpv4(previous.before, after);
      iface.configureIpv4(after);
      get().refresh();
      if (merge && previous?.type === 'set-interface-ipv4') {
        historyConfiguration = configuration();
        const operation = { ...previous, after };
        set({ topologyHistory: { past: sameIpv4(previous.before, after) ? history.past.slice(0, -1)
          : [...history.past.slice(0, -1), structuredClone(operation)], future: [] } });
      } else commitEdit({ type: 'set-interface-ipv4', label: 'Configure interface IPv4', deviceId, ifaceName, before, after });
      ipv4EditGroup = editGroup && !cancelledGroup ? { token: editGroup, history: get().topologyHistory } : null;
      saveSoon();
      return null;
    },

    renewInterfaceDhcp(deviceId, ifaceName) {
      const d = sim.net.devices.get(deviceId), net = sim.net;
      const iface = d?.getInterface(ifaceName);
      if (!(d instanceof IpDevice) || d.disposed || !iface || iface.ipv4Mode !== 'dhcp' || iface.cancelDhcp) return;
      let message = '';
      runDhclient(d, [ifaceName], (text) => { message = text; }, () => {
        if (sim.net !== net || d.disposed) return;
        get().refresh();
        if (message) get().setNotice(message.trim());
      });
      get().refresh();
    },

    toggleIface(deviceId, ifaceName) {
      const d = sim.net.devices.get(deviceId);
      const iface = d?.getInterface(ifaceName);
      if (!d || d.disposed || !iface) return;
      prepareEdit();
      const before = iface.up, after = !before;
      iface.up = after;
      get().refresh();
      commitEdit({ type: 'set-iface-state', label: `Set interface ${after ? 'UP' : 'DOWN'}`, deviceId, ifaceName, before, after });
      saveSoon();
    },

    setServices(deviceId, proto, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return 'not an IP device';
      const ports = new Set<number>();
      for (const part of text.split(',').map((p) => p.trim()).filter(Boolean)) {
        const n = Number(part);
        if (!Number.isInteger(n) || n < 1 || n > 65535) return `invalid port "${part}"`;
        ports.add(n);
      }
      const after = sortedServicePorts(ports);
      if (sameServicePorts(d.services[proto], after)) return null;
      prepareEdit();
      const before = sortedServicePorts(d.services[proto]);
      d.services[proto] = new Set(after);
      get().refresh();
      commitEdit({ type: 'set-services', label: `Set ${proto.toUpperCase()} ports`, deviceId, proto, before, after });
      saveSoon();
      return null;
    },

    copyDeviceConfig(deviceId) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice)) return;
      const text = listRuleset(d.fw);
      Promise.resolve().then(() => navigator.clipboard.writeText(text))
        .then(() => get().setNotice(editorMessage('navigation.configCopied', { name: d.name })))
        .catch(() => get().setNotice(editorMessage('navigation.clipboardFailed')));
    },

    setNameserver(deviceId, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return 'not an IP device';
      const trimmed = text.trim();
      const after = trimmed === '' ? null : parseIp(trimmed);
      if (trimmed && after === null) return 'invalid nameserver address';
      if (d.manualNameserver === after) return null;
      prepareEdit();
      const before = d.manualNameserver;
      d.nameserver = after;
      get().refresh();
      commitEdit({ type: 'set-nameserver', label: after === null ? 'Remove nameserver' : 'Set nameserver', deviceId, before, after });
      saveSoon();
      return null;
    },

    bindLegacyDhcp(deviceId,ifaceName) {
      const d=sim.net.devices.get(deviceId);if(!(d instanceof IpDevice)||!d.dhcpServer)return 'Kein alter Pool vorhanden.';
      if(d.dhcpPools.has(ifaceName))return 'Diese Schnittstelle besitzt bereits einen Pool.';
      const error=validateDhcpPool(d,ifaceName,d.dhcpServer);if(error)return error;
      prepareEdit();const before=dhcpConfiguration(d),after=structuredClone(before);after.legacy!.interfaceName=ifaceName;
      applyDhcpConfiguration(d,after);get().refresh();commitEdit({type:'set-dhcp-configuration',label:'DHCP zuordnen',deviceId,before,after});saveSoon();return null;
    },
    setDhcpRelay(deviceId,ifaceName,value) {
      const d=sim.net.devices.get(deviceId);if(!(d instanceof RouterDevice)||!d.getInterface(ifaceName)||(value&&(!unicastAddress(value.server)||typeof value.enabled!=='boolean')))return false;
      prepareEdit();const before=dhcpConfiguration(d),after=structuredClone(before);after.relays??={};if(value)after.relays[ifaceName]={...value};else delete after.relays[ifaceName];if(!Object.keys(after.relays).length)delete after.relays;
      applyDhcpConfiguration(d,after);get().refresh();commitEdit({type:'set-dhcp-configuration',label:'DHCP Relay',deviceId,before,after});saveSoon();return true;
    },
    setRemoteDhcpPool(deviceId,id,value) {
      const d=sim.net.devices.get(deviceId);if(!(d instanceof IpDevice)||!id||(value&&(!validRemotePool(value)||remotePoolsConflict(d,value,id))))return false;
      prepareEdit();const before=dhcpConfiguration(d),after=structuredClone(before);after.remote??={};if(value)after.remote[id]={...value};else delete after.remote[id];if(!Object.keys(after.remote).length)delete after.remote;
      applyDhcpConfiguration(d,after);get().refresh();commitEdit({type:'set-dhcp-configuration',label:'DHCP remote pool',deviceId,before,after});saveSoon();return true;
    },
    setDhcpPool(deviceId,ifaceName,settings) {
      const d=sim.net.devices.get(deviceId);
      if(!(d instanceof IpDevice) || d.disposed || !d.getInterface(ifaceName)) return 'Schnittstelle nicht verfügbar.';
      const error=validateDhcpPool(d,ifaceName,settings); if(error && settings.enabled) return error;
      // Disabled drafts still require valid addresses/subnet when IPv4 exists.
      const current=d.dhcpPool(ifaceName);
      const onlyDisabling=current && !settings.enabled && settings.rangeStart===current.rangeStart && settings.rangeEnd===current.rangeEnd && settings.router===current.router && settings.dns===current.dns;
      if(error && d.getInterface(ifaceName)!.ip && !onlyDisabling) return error;
      prepareEdit(); const before=dhcpConfiguration(d),after=structuredClone(before);
      if(legacyPoolInterface(d)===ifaceName && !d.dhcpPools.has(ifaceName)) after.legacy={...settings,interfaceName:ifaceName};
      else after.pools[ifaceName]={...settings};
      applyDhcpConfiguration(d,after); get().refresh();
      commitEdit({type:'set-dhcp-configuration',label:'DHCP '+ifaceName,deviceId,before,after});saveSoon();return null;
    },
    clearArpCache(deviceId) {
      const device = sim.net.devices.get(deviceId);
      if (!(device instanceof IpDevice) || device.disposed) return;
      device.clearArpCache();
      get().refresh();
    },
    setDhcpServerEnabled(deviceId, enabled) {
      const device = sim.net.devices.get(deviceId);
      if (!(device instanceof RouterDevice) || device.disposed || typeof enabled !== 'boolean' || device.dhcpServerEnabled === enabled) return;
      prepareEdit();
      const before = device.dhcpServerEnabled;
      device.dhcpServerEnabled = enabled;
      get().refresh();
      commitEdit({type:'set-dhcp-server-enabled',label:'DHCP-Server global',deviceId,before,after:enabled});
      saveSoon();
    },
    toggleDhcpServer(deviceId) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return;
      if (d.dhcpPools.size) {
        prepareEdit(); const before=dhcpConfiguration(d),after=structuredClone(before);
        // Compatibility action: disabling must also work for configured pools
        // that are currently invalid/unbound and therefore cannot serve DHCP.
        const enabled=![...Object.values(before.pools), ...(before.legacy ? [before.legacy] : [])].some(c=>c.enabled);
        for(const c of Object.values(after.pools)) c.enabled=enabled;
        if(after.legacy) after.legacy.enabled=enabled;
        if(enabled) {
          const entries:[string,PoolSettings][]=Object.entries(after.pools);
          const legacy=legacyPoolInterface(d);if(legacy && after.legacy && !after.pools[legacy])entries.push([legacy,after.legacy]);
          for(const [name,c] of entries) {const error=validateDhcpPool(d,name,c,entries);if(error){get().setNotice(error);return;}}
        }
        applyDhcpConfiguration(d,after);get().refresh();
        commitEdit({type:'set-dhcp-configuration',label:'DHCP-Dienst',deviceId,before,after});saveSoon();return;
      }
      if (toggleExistingServer(d, 'dhcpServer')) return;
      prepareEdit();
      const iface = d.interfaces.find((i) => i.ip);
      const base = iface?.ip ? (iface.ip.addr & 0xffffff00) >>> 0 : parseIp('192.168.0.0')!;
      d.dhcpServer = { enabled: true, rangeStart: (base | 100) >>> 0, rangeEnd: (base | 150) >>> 0,
        router: iface?.ip?.addr ?? null, dns: d.nameserver, leases: new Map() };
      get().refresh();
      commitEdit({ type: 'create-dhcp-server', label: 'Create DHCP server', deviceId, after: dhcpSettings(d)! });
      saveSoon();
    },

    setDhcpField(deviceId, field, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed || !d.dhcpServer) return 'DHCP server not enabled';
      const trimmed = text.trim(), after = trimmed === '' ? null : parseIp(trimmed);
      if ((field === 'rangeStart' || field === 'rangeEnd' || trimmed !== '') && after === null) return 'invalid address';
      const c = d.dhcpServer;
      if (c[field] === after) return null;
      prepareEdit();
      if (field === 'router' || field === 'dns') {
        const before = c[field]; c[field] = after;
        commitEdit({ type: 'set-dhcp-field', label: 'Set DHCP ' + field, deviceId, field, before, after });
      } else {
        if (after === null) return 'invalid address';
        const before = c[field]; c[field] = after;
        commitEdit({ type: 'set-dhcp-field', label: 'Set DHCP ' + field, deviceId, field, before, after });
      }
      get().refresh(); saveSoon(); return null;
    },

    toggleDnsServer(deviceId) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return;
      if (toggleExistingServer(d, 'dnsServer')) return;
      prepareEdit(); d.dnsServer = { enabled: true, records: new Map() };
      get().refresh();
      commitEdit({ type: 'create-dns-server', label: 'Create DNS server', deviceId, after: { enabled: true, records: [] } });
      saveSoon();
    },

    setDnsRecords(deviceId, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed || !d.dnsServer) return 'DNS server not enabled';
      const parsed = parseDnsRecords(text);
      if (parsed.error !== undefined) return parsed.error;
      const records = parsed.records;
      const before = sortedDnsRecords(d.dnsServer.records), after = sortedDnsRecords(records);
      if (JSON.stringify(before) === JSON.stringify(after)) return null;
      prepareEdit(); d.dnsServer.records = new Map(after);
      get().refresh(); commitEdit({ type: 'set-dns-records', label: 'Set DNS A records', deviceId, before, after });
      saveSoon(); return null;
    },

    toggleHttpServer(deviceId) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return;
      if (toggleExistingServer(d, 'httpServer')) return;
      prepareEdit();
      d.httpServer = { enabled: true, port: 80, body: '<html><body><h1>Hello from ' + d.name + '</h1></body></html>' };
      get().refresh();
      commitEdit({ type: 'create-http-server', label: 'Create HTTP server', deviceId, after: { ...d.httpServer } });
      saveSoon();
    },

    setHttpPort(deviceId, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed || !d.httpServer) return 'web server not enabled';
      const after = Number(text.trim());
      if (!Number.isInteger(after) || after < 1 || after > 65535) return 'invalid port';
      if (d.httpServer.port === after) return null;
      prepareEdit(); const before = d.httpServer.port; d.httpServer.port = after;
      get().refresh(); commitEdit({ type: 'set-http-port', label: 'Set HTTP port', deviceId, before, after });
      saveSoon(); return null;
    },

    setHttpBody(deviceId, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed || !d.httpServer || d.httpServer.body === text) return;
      prepareEdit(); const before = d.httpServer.body; d.httpServer.body = text;
      get().refresh(); commitEdit({ type: 'set-http-body', label: 'Set HTTP response', deviceId, before, after: text });
      saveSoon();
    },

    setForwarding(deviceId, enabled) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed || d.forwarding === enabled) return;
      prepareEdit(); const before = d.forwarding; d.forwarding = enabled;
      get().refresh();
      commitEdit({ type: 'set-forwarding', label: enabled ? 'Enable IP forwarding' : 'Disable IP forwarding', deviceId, before, after: enabled });
      saveSoon();
    },
    toggleRip(deviceId) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof IpDevice) || d.disposed) return;
      prepareEdit();
      const before = d.ripEnabled, after = !before;
      d.enableRip(after);
      get().refresh();
      commitEdit({ type: 'set-rip-enabled', label: after ? 'Enable RIP' : 'Disable RIP', deviceId, before, after });
      saveSoon();
    },

    resizeSwitch(deviceId, delta) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof SwitchDevice) || (delta !== 1 && delta !== -1)) return 'Kein anpassbarer Switch.';
      const error = d.portChangeError(delta);
      if (error) return error;
      prepareEdit();
      const before = d.interfaces.length;
      const port = delta === 1 ? d.addPort() : d.removeLastPort();
      get().refresh();
      commitEdit({ type: 'resize-switch', label: delta === 1 ? 'Add switch port' : 'Remove switch port', deviceId, before, after: d.interfaces.length, port: { name: port.name, mac: port.mac } });
      saveSoon();
      return null;
    },

    configureSwitchVlan(deviceId, port, expected, next) {
      const device = sim.net.devices.get(deviceId);
      if (!(device instanceof SwitchDevice) || device.kind !== 'switch' || device.disposed || !device.getInterface(port)) return false;
      const before = device.portVlan(port);
      if (!samePortVlan(before, expected)) return false;
      if (typeof next === 'number' ? !validVid(next) : !validTrunk(next) || !next.allowedVlans.length) return false;
      const after = typeof next === 'number' ? next : { ...next, allowedVlans: [...next.allowedVlans].sort((a, b) => a - b) };
      if (samePortVlan(before, after)) return true;
      prepareEdit();
      device.setPortVlanConfig(port, after);
      get().refresh();
      commitEdit({ type: 'set-port-vlan-config', label: 'Configure port VLAN', deviceId, port, before, after });
      saveSoon();
      return true;
    },

    setPortVlan(deviceId, port, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof SwitchDevice) || d.disposed) return 'not a switch';
      if (!d.getInterface(port)) return 'no such interface';
      const before = d.vlanOf(port);
      if (before === undefined) return 'Port is configured as a VLAN trunk';
      const vlan = Number(text.trim());
      if (!Number.isInteger(vlan) || vlan < 1 || vlan > 4094) return 'VLAN must be 1–4094';
      if (before === vlan) return null;
      prepareEdit();
      applyAccessVlan(d, port, vlan);
      get().refresh();
      commitEdit({ type: 'set-port-vlan', label: 'Set access VLAN', deviceId, port, before, after: vlan });
      saveSoon();
      return null;
    },

    enableWireless(deviceId) {
      if (sim.net.devices.get(deviceId)?.getInterface('wlan0')) return;
      prepareEdit();
      const iface = sim.net.enableWireless(deviceId);
      get().refresh();
      commitEdit({ type: 'enable-wireless', label: 'WLAN hinzufügen', deviceId, mac: iface.mac }); saveSoon();
    },
    associateWireless(deviceId, apId) {
      const host = sim.net.devices.get(deviceId), wlan = host?.getInterface('wlan0');
      if (!wlan) return 'WLAN zuerst hinzufügen.';
      if (apId && (wlan.link || host!.interfaces.some(i => i.medium === 'ethernet' && i.link))) return 'Zuerst bestehende Verbindung trennen.';
      prepareEdit();
      try {
        if (apId) {
          const link = sim.net.associate(deviceId, apId);
          const cableColors = { [link.id]: automaticCableAppearance(sim.net, link.id, get().cableColors) };
          set({ cableColors: { ...get().cableColors, ...cableColors } });
          commitEdit({ type: 'add-links', label: 'WLAN verbinden', links: [captureLink(link)], cableColors });
        } else if (wlan.link) {
          const link = captureLink(wlan.link), cableColors = readCableColors(get().cableColors, [link.id]); sim.net.disconnect(link.id);
          commitEdit({ type: 'remove-links', label: 'WLAN trennen', links: [link], cableColors });
        }
        set({ edges: edgesFromEngine(), cableColors: readCableColors(get().cableColors, sim.net.links.keys()) }); get().refresh(); saveSoon(); return null;
      } catch (e) { return String(e); }
    },
    setWifiRange(deviceId, meters, editGroup) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof ApDevice)) return;
      const after = normalizeWifiRange(meters); if (d.rangeMeters === after) return;
      prepareEdit(); const before = d.rangeMeters; d.rangeMeters = after; get().refresh();
      const history = get().topologyHistory, last = history.past.at(-1);
      const merge = editGroup && rangeEditGroup?.token === editGroup && rangeEditGroup.history === history && last?.type === 'set-wifi-range' && last.deviceId === deviceId;
      if (merge) {
        historyConfiguration = configuration();
        set({ topologyHistory: { past: [...history.past.slice(0, -1), { ...last, after }], future: [] } });
      } else commitEdit({ type: 'set-wifi-range', label: 'WLAN-Reichweite', deviceId, before, after });
      rangeEditGroup = editGroup ? { token: editGroup, history: get().topologyHistory } : null;
      saveSoon();
    },
    setSsid(deviceId, text) {
      const d = sim.net.devices.get(deviceId);
      if (!(d instanceof ApDevice) || d.disposed) return 'not an access point';
      const after = text.trim();
      if (!after) return 'SSID cannot be empty';
      if (d.ssid === after) return null;
      prepareEdit();
      const before = d.ssid;
      d.ssid = after;
      get().refresh();
      commitEdit({ type: 'set-ssid', label: 'Set access point SSID', deviceId, before, after });
      saveSoon();
      return null;
    },

    openTerminal(id) {
      if (!hasTerminalKind(sim.net.devices.get(id)?.kind ?? 'smartphone')) return;
      const d = sim.net.devices.get(id);
      if (!d || !(d instanceof IpDevice)) return;
      getSession(d, {
        onSchedulerRequired: () => {
          if (d.network !== sim.net || d.disposed || !get().paused) return;
          if (get().pauseReason === 'activation') get().setPaused(false);
          else if (get().pauseReason === 'manual') return 'manual-pause';
        },
        onAfterCommand: (configurationChanged) => {
          // A completed ping must not invalidate newer movement history just
          // because another editor action changed configuration while it ran.
          if (configurationChanged) checkHistoryConfiguration();
          get().refresh();
          if (configurationChanged) saveSoon();
        },
      });
      const terminals = get().terminals.includes(id) ? get().terminals : [...get().terminals, id];
      const mode = get().terminalLayoutMode;
      let terminalPanels = insertSavedTab(get().terminalPanels, id, get().activeTerminal, mode, tabDevices(), tabLayouts[mode]);
      if (terminalPanels.some((panel) => !get().terminalPanels.some((old) => old.id === panel.id) && panelPreferences[get().terminalLayoutMode][panel.id])) {
        terminalPanels = applyPanelPreferences(terminalPanels, panelPreferences, get().terminalLayoutMode);
      }
      if (terminalPanels.length !== get().terminalPanels.length) terminalPanels = equalizeTerminalPanels(terminalPanels);
      rememberPanels(terminalPanels);
      if (tabLayouts[mode] && !tabLayouts[mode]!.some((panel) => panel.tabs.includes(id))) {
        tabLayouts[mode] = mergeTabLayouts(tabLayouts[mode], terminalPanels, terminals);
        saveTabs();
      }
      set({ terminals, terminalPanels,
        activeTerminal: id, terminalHasFocus: true, terminalDockCollapsed: false, terminalFocusRequest: get().terminalFocusRequest + 1 });
    },

    closeTerminal(id) {
      forgetTabs([id]);
      const oldPanels = get().terminalPanels;
      disposeSession(id);
      const terminals = get().terminals.filter((t) => t !== id);
      const next = prunePanelSessions(get().terminalPanels, terminals, get().activeTerminal);
      const refocus = !get().terminalDockCollapsed && id === get().activeTerminal && next.activeTerminal !== null;
      rememberPanels(next.terminalPanels, oldPanels.filter((p) => !next.terminalPanels.some((next) => next.id === p.id)).map((p) => p.id));
      set({
        terminals,
        ...next,
        terminalDockCollapsed: terminals.length > 0 && get().terminalDockCollapsed,
        terminalHasFocus: refocus || (next.activeTerminal !== null && get().terminalHasFocus),
        terminalFocusRequest: get().terminalFocusRequest + (refocus ? 1 : 0),
      });
    },

    setActiveTerminal(id) {
      if (!get().terminals.includes(id)) return;
      set({ terminalPanels: activatePanelSession(get().terminalPanels, id), activeTerminal: id,
        terminalHasFocus: true, terminalDockCollapsed: false, terminalFocusRequest: get().terminalFocusRequest + 1 });
    },

    noteTerminalFocus(id) {
      if (!get().terminals.includes(id) || (get().activeTerminal === id && get().terminalHasFocus)) return;
      set({ terminalPanels: activatePanelSession(get().terminalPanels, id), activeTerminal: id, terminalHasFocus: true });
    },

    noteTerminalPanelFocus(id) {
      const panel = get().terminalPanels.find((item) => item.id === id);
      if (panel && (get().activeTerminal !== panel.active || get().terminalHasFocus)) set({ activeTerminal: panel.active, terminalHasFocus: false });
    },

    releaseTerminalFocus() {
      if (get().terminalHasFocus) set({ terminalHasFocus: false });
    },

    setTerminalDockCollapsed(collapsed) {
      if (!get().terminals.length || collapsed === get().terminalDockCollapsed) return;
      set({ terminalDockCollapsed: collapsed, terminalHasFocus: !collapsed && get().activeTerminal !== null,
        terminalFocusRequest: get().terminalFocusRequest + (collapsed ? 0 : 1) });
    },

    setTerminalPanels(panels) {
      // Width changes only; membership and order have their own actions.
      set({ terminalPanels: get().terminalPanels.map((panel) => {
        const next = panels.find((item) => item.id === panel.id);
        if (!next || !Number.isFinite(next.weight) || next.weight <= 0) return panel;
        if (panel.lockedWidth === undefined) return { ...panel, weight: next.weight };
        // An explicit resize updates the protected pixels without changing the lock.
        const width = next.lockedWidth;
        return width !== undefined && Number.isFinite(width) && width >= MIN_TERMINAL_PANEL_WIDTH && width <= 32768
          ? { ...panel, weight: next.weight, lockedWidth: width } : panel;
      }) });
      rememberPanels(get().terminalPanels, [], true);
    },

    distributeTerminalPanels() {
      const panels = equalizeTerminalPanels(get().terminalPanels);
      if (panels === get().terminalPanels) return;
      set({ terminalPanels: panels });
      rememberPanels(panels, [], true);
    },

    toggleTerminalPanelLock(id, widths) {
      const target = get().terminalPanels.find((panel) => panel.id === id);
      if (!target || !Number.isFinite(widths[id]) || widths[id] < MIN_TERMINAL_PANEL_WIDTH) return;
      const panels = get().terminalPanels.map((panel) => {
        const width = Number.isFinite(widths[panel.id]) ? Math.max(MIN_TERMINAL_PANEL_WIDTH, widths[panel.id]) : panel.weight;
        const next = panel.lockedWidth === undefined || panel.id === id ? { ...panel, weight: width } : panel;
        if (panel.id !== id) return next;
        if (panel.lockedWidth === undefined) return { ...next, lockedWidth: Math.min(32768, widths[id]) };
        const { lockedWidth: _lockedWidth, ...unlocked } = next;
        return unlocked;
      });
      set({ terminalPanels: panels });
      rememberPanels(panels, [], true);
    },

    moveTerminalTab(id, destination) {
      const previous = get().terminalPanels;
      const mode = get().terminalLayoutMode;
      const panels = movePanelSession(previous, id, destination, mode, tabLayouts[mode]?.map((p) => p.id));
      if (panels === previous) return;
      for (const openId of get().terminals) {
        const device = sim.net.devices.get(openId);
        if (device instanceof IpDevice) capturePresentationSelection(getSession(device).term);
      }
      tabLayouts[mode] = mergeTabLayouts(tabLayouts[mode], panels, get().terminals);
      saveTabs();
      rememberPanels(panels, previous.filter((old) => !panels.some((panel) => panel.id === old.id)).map((panel) => panel.id), true);
      set({ terminalPanels: panels, activeTerminal: id, terminalHasFocus: true, terminalDockCollapsed: false,
        terminalFocusRequest: get().terminalFocusRequest + 1 });
    },

    reorderTerminalPanel(id, beforeId) {
      const panels = moveTerminalPanel(get().terminalPanels, id, beforeId);
      if (panels === get().terminalPanels) return;
      const mode = get().terminalLayoutMode;
      tabLayouts[mode] = mergeTabLayouts(tabLayouts[mode], panels, get().terminals);
      saveTabs();
      rememberPanels(panels, [], true);
      // Moving a focused DOM subtree can clear native focus even though React
      // keeps its identity. Ask the existing active session to focus again.
      set({ terminalPanels: panels, terminalFocusRequest: get().terminalFocusRequest + (get().terminalHasFocus ? 1 : 0) });
    },

    setTerminalLayoutMode(value) {
      const mode = normalizeTerminalLayoutMode(value);
      if (mode === get().terminalLayoutMode) return;
      const ids = get().terminals;
      const active = get().activeTerminal;
      const terminalPanels = ids.reduce<TerminalPanel[]>((panels, id) => insertSavedTab(panels, id, active, mode, tabDevices(), tabLayouts[mode]), []);
      const activated = active ? activatePanelSession(terminalPanels, active) : terminalPanels;
      set({ terminalLayoutMode: mode, terminalPanels: applyPanelPreferences(activated, panelPreferences, mode) });
      saveSoon();
    },

    cycleTerminal(direction, origin) {
      // Read the presentation order at navigation time; never cache a second list.
      const order = get().terminalPanels.flatMap((panel) => panel.tabs);
      const next = adjacentTerminal(order, origin ?? get().activeTerminal, direction);
      if (next !== null) get().setActiveTerminal(next);
    },

    setTerminalColor(id, value) {
      const device = sim.net.devices.get(id);
      if (!device || !hasTerminalColor(device.kind)) return;
      const color = value === null ? null : normalizeTerminalColor(value);
      if (value !== null && !color) return;
      const custom = color === DEFAULT_TERMINAL_COLORS[device.kind] ? null : color;
      if ((get().terminalColors[id] ?? null) === custom) return;
      const colors = { ...get().terminalColors };
      if (custom) Object.defineProperty(colors, id, { value: custom, enumerable: true, configurable: true, writable: true });
      else delete colors[id];
      set({ terminalColors: colors });
      saveSoon();
    },

    setTerminalAppearance(preference) {
      const next = normalizeTerminalAppearance({ ...get().terminalAppearance, ...preference });
      const current = get().terminalAppearance;
      if (next.style === current.style && next.intensity === current.intensity && next.fontSize === current.fontSize && next.fontFamily === current.fontFamily) return;
      set({ terminalAppearance: next });
      saveSoon();
    },

    resetTerminalAppearance() {
      const current = get().terminalAppearance;
      const defaults = DEFAULT_TERMINAL_APPEARANCE;
      if (!Object.keys(get().terminalColors).length && Object.entries(defaults).every(([key, value]) => current[key as keyof TerminalAppearance] === value)) return;
      set({ terminalColors: {}, terminalAppearance: { ...defaults } });
      saveSoon();
    },

    flushAutosave() {
      if (workspacePersistence) { workspacePersistence.flush(); return; }
      if (get().autosavePending) saveNow();
    },

    refresh() {
      set({
        nodes: get().nodes.map((n) => {
          const d = sim.net.devices.get(n.id);
          if (!d) return n;
          const fw = d instanceof IpDevice ? d.fw.active() : false;
          return { ...n, data: { ...n.data, label: d.name, ips: deviceIps(n.id), fw, ...(d instanceof Host ? { os: d.os } : {}) } };
        }),
      });
    },

    tick(dtMs) {
      const elapsed = Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0;
      if (get().paused) {
        // Guided playback is independent of network pause; collecting still waits for simulated delivery.
        if (get().guidedPacket.observation.session) {
          const guidedPacket = advanceGuidedPacket(currentGuided(), elapsed, packetAnimationDuration(get().packetAnimationSpeed));
          if (guidedPacket !== get().guidedPacket) set({ guidedPacket });
        }
        return;
      }
      animationNow += Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0;
      const dt = Math.min(elapsed, 100);
      sim.net.scheduler.advanceTo(sim.net.scheduler.now + dt);
      const now = sim.net.scheduler.now;
      const packets = get().packets;
      const alive = packets.filter((p) => p.visualStart + p.visualDuration > animationNow);
      const flashes = get().dropFlashes;
      const aliveFlashes = flashes.filter((f) => f.until > now);
      const pulse = Math.floor(now / 400);
      set({
        clock: now,
        ...(get().guidedPacket.observation.session ? { guidedPacket: advanceGuidedPacket(
          updateGuidedObservation(currentGuided(), now), elapsed, packetAnimationDuration(get().packetAnimationSpeed)) } : {}),
        packetAnimationClock: animationNow,
        ...(alive.length !== packets.length ? { packets: alive } : {}),
        ...(aliveFlashes.length !== flashes.length ? { dropFlashes: aliveFlashes } : {}),
        ...(pulse !== lastPulse ? { uiPulse: pulse } : {}),
      });
      lastPulse = pulse;
    },

    setPaused(p, reason = 'manual') {
      // Activation must not erase an explicit Pause, including across plan tabs.
      const pauseReason = !p ? null : reason === 'activation' && get().paused && get().pauseReason === 'manual' ? 'manual' : reason;
      set({ paused: p, pauseReason });
    },

    setSpeed(_s) {
      // Keep the compatibility API while the protocol clock stays at 1×.
      set({ speed: 1 });
    },

    setNotice(msg) {
      if (noticeTimer) clearTimeout(noticeTimer);
      set({ notice: msg });
      if (msg) noticeTimer = setTimeout(() => set({ notice: null }), 4000);
    },

    newTopology() {
      adoptSave({ app: 'netsim', version: 1, devices: [], links: [], ui: { terminalAppearance: { ...DEFAULT_TERMINAL_APPEARANCE } } });
      tabLayouts = {};
      try { if (localStorage.getItem(TAB_LAYOUT_KEY)) writeTabLayouts([], {}); } catch { /* Optional persistence. */ }
      panelPreferences = readPanelPreferences();
      saveSoon();
    },

    createDemoDocument() {
      // Construct the built-in document off to the side, just like an import.
      const net = new Network();
      const pc1 = createDevice(net, 'host') as IpDevice;
      const pc2 = createDevice(net, 'host') as IpDevice;
      const sw1 = createDevice(net, 'switch');
      const r1 = createDevice(net, 'router') as IpDevice;
      const srv1 = createDevice(net, 'server') as IpDevice;
      net.connect(pc1.id, sw1.id);
      net.connect(pc2.id, sw1.id);
      net.connect(sw1.id, r1.id); // r1 eth0 = LAN side
      net.connect(r1.id, srv1.id); // r1 eth1 = server side
      pc1.getInterface('eth0')!.ip = parseCidr('192.168.1.10/24');
      // pc2 is left unconfigured on purpose: run `dhclient` on it.
      r1.getInterface('eth0')!.ip = parseCidr('192.168.1.1/24');
      r1.getInterface('eth1')!.ip = parseCidr('10.0.0.1/24');
      srv1.getInterface('eth0')!.ip = parseCidr('10.0.0.20/24');
      pc1.addRoute(0, 0, parseIp('192.168.1.1')!);
      srv1.addRoute(0, 0, parseIp('10.0.0.1')!);
      pc1.nameserver = parseIp('10.0.0.20');
      r1.dhcpServer = {
        enabled: true,
        rangeStart: parseIp('192.168.1.100')!,
        rangeEnd: parseIp('192.168.1.150')!,
        router: parseIp('192.168.1.1'),
        dns: parseIp('10.0.0.20'),
        leases: new Map(),
      };
      srv1.dnsServer = {
        enabled: true,
        records: new Map([
          ['web.lan', parseIp('10.0.0.20')!],
          ['pc1.lan', parseIp('192.168.1.10')!],
        ]),
      };
      srv1.httpServer = {
        enabled: true,
        port: 80,
        body: '<html><body><h1>It works!</h1><p>Served by srv1 over simulated TCP.</p></body></html>',
      };
      const data = captureTopologyDocument(net, {
        nodes: [
          { id: pc1.id, position: { x: 60, y: 120 } },
          { id: pc2.id, position: { x: 60, y: 320 } },
          { id: sw1.id, position: { x: 290, y: 220 } },
          { id: r1.id, position: { x: 510, y: 220 } },
          { id: srv1.id, position: { x: 730, y: 220 } },
        ],
        cableColors: initialCableColors(net), terminalColors: {},
        terminalAppearance: { ...DEFAULT_TERMINAL_APPEARANCE }, terminalLayoutMode: 'free', studioPresentation: null,
        lab: null, labStep: 0, labResults: {}, quizAnswers: {},
      });
      disposeNetwork(net);
      return { schemaVersion: 1, topology: data };
    },

    loadDemo() {
      adoptSave(get().createDemoDocument().topology);
      tabLayouts = {};
      try { if (localStorage.getItem(TAB_LAYOUT_KEY)) writeTabLayouts([], {}); } catch { /* Optional persistence. */ }
      saveSoon();
    },

    exportJson() {
      download('netsim-topology.json', new Blob([JSON.stringify(currentSave(), null, 2)], { type: 'application/json' }));
    },

    exportConfigs() {
      const files = configBundle(sim.net);
      const entries: Record<string, Uint8Array> = {};
      for (const f of files) entries[`netsim-configs/${f.path}`] = strToU8(f.content);
      const zipped = zipSync(entries);
      download('netsim-configs.zip', new Blob([zipped.slice().buffer], { type: 'application/zip' }));
      get().setNotice(editorMessage('navigation.configsExported'));
    },

    exportContainerlab() {
      download('netsim.clab.yml', new Blob([containerlabYaml(sim.net)], { type: 'text/yaml' }));
      get().setNotice(editorMessage('navigation.containerlabExported'));
    },

    exportCompose() {
      download('docker-compose.yml', new Blob([composeYaml(sim.net)], { type: 'text/yaml' }));
      get().setNotice(editorMessage('navigation.composeExported'));
    },

    exportSvg() {
      download('netsim-topology.svg', new Blob([currentSvg()], { type: 'image/svg+xml' }));
    },

    exportPng() {
      svgToPngBlob(currentSvg())
        .then((blob) => download('netsim-topology.png', blob))
        .catch(() => get().setNotice(editorMessage('navigation.pngFailed')));
    },

    exportReport() {
      const positions = get().nodes.map((n) => ({ id: n.id, x: n.position.x, y: n.position.y }));
      const html = networkReport(sim.net, positions, new Date().toLocaleString());
      download('netsim-report.html', new Blob([html], { type: 'text/html' }));
    },

    importJson(text, approveReplacement) {
      try {
        const data = JSON.parse(text) as SaveFile;
        if (!adoptSave(data, approveReplacement)) return null;
        set({ rejectedDocument: null });
        saveSoon();
        return null;
      } catch (e) {
        const error = e instanceof Error ? e.message : 'invalid file';
        set({ rejectedDocument: { text, error, presentation: editorMessage('navigation.importFailed') } });
        return error;
      }
    },

    shareUrl() {
      const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(currentSave()));
      const url = `${location.origin}${location.pathname}#t=${compressed}`;
      set({ shareLink: url });
      Promise.resolve().then(() => navigator.clipboard.writeText(url))
        .then(() => get().setNotice(editorMessage('navigation.shareCopied')))
        .catch(() => get().setNotice(editorMessage('navigation.shareCopyFailed')));
    },

    boot() {
      if (legacyReadOnly) return;
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = null;
      set({ autosavePending: false, autosaveBlocked: false, autosaveError: null, protectedAutosave: null, pendingShare: null, rejectedDocument: null, shareLink: null });
      set({ packetAnimationSpeed: preferredPingAnimationSpeed() });
      panelPreferences = readPanelPreferences();
      get().receiveShareLink();
      try {
        const saved = localStorage.getItem(AUTOSAVE_KEY);
        if (saved !== null) {
          try {
            adoptSave(JSON.parse(saved) as SaveFile);
            return;
          } catch (error) {
            set({ autosaveBlocked: true, protectedAutosave: saved, autosaveError: editorMessage('navigation.autosaveInvalid') });
          }
        }
      } catch (error) {
        set({ autosaveBlocked: true, autosaveError: editorMessage('navigation.autosaveUnavailable') });
      }
      get().loadDemo();
    },

    loadBundledLab(index) {
      const lab = LABS[index];
      if (!lab) return;
      adoptSave(JSON.parse(JSON.stringify(lab)) as SaveFile);
      saveSoon();
    },

    loadExample(index) {
      const ex = EXAMPLES[index];
      if (!ex) return;
      adoptSave(JSON.parse(JSON.stringify(ex.file)) as SaveFile);
      saveSoon();
    },

    setLabStep(step) {
      const lab = get().lab;
      if (!lab) return;
      natPings.clear();
      set({ labStep: Math.max(0, Math.min(lab.steps.length - 1, step)) });
      saveSoon();
    },

    answerQuiz(qid, choice) {
      set({ quizAnswers: { ...get().quizAnswers, [qid]: choice } });
      saveSoon();
    },

    recordLabResult(id, pass, detail, configuration) {
      if (get().lab?.id !== PROGRESSIVE_NAT_PAT_ID) return;
      const results = get().labResults;
      if (NAT_INTRO_RESULTS.some(key => key === id) && natIntroComplete(results)) return;
      if (NAT_INVESTIGATION_RESULTS.some(key => key === id) && natInvestigationComplete(results, get().quizAnswers['nat-rule-screen'])) return;
      const previous = results[id];
      if (previous?.pass === pass && previous.detail === detail &&
          (configuration === undefined || get().labResults['nat-proof-' + id]?.detail === configuration)) return;
      set({ labResults: { ...get().labResults, [id]: { pass, detail },
        ...(configuration === undefined ? {} : { ['nat-proof-' + id]: { pass, detail: configuration } }) } });
      saveSoon();
    },

    checkStep(objectiveId) {
      const lab = get().lab;
      if (!lab || get().labChecking) return;
      const step = lab.steps[get().labStep];
      if (!step || step.objectives.length === 0) return;
      if (lab.id === PROGRESSIVE_NAT_PAT_ID && get().labStep === 1 &&
          natInvestigationComplete(get().labResults, get().quizAnswers['nat-rule-screen'])) return;
      set({ labChecking: true, paused: false, pauseReason: null });
      const generation = ++labCheckGeneration;
      const natSignature = lab.id === PROGRESSIVE_NAT_PAT_ID ? natConfiguration(sim.net) : null;
      runChecks(
        sim.net,
        step.objectives.filter(o => !objectiveId || o.id === objectiveId).map(o => {
          if (lab.id !== PROGRESSIVE_NAT_PAT_ID) return o;
          const host = natSecondHost(sim.net, get().labResults['nat-host']?.detail);
          const check = { ...o.check };
          if ('from' in check && check.from === 'PC2') check.from = host?.id ?? '__missing_nat_host__';
          if ('peer' in check && check.peer === 'PC2') check.peer = host?.id ?? '__missing_nat_host__';
          return { ...o, check };
        }),
        (r) => {
          if (natSignature !== null && NAT_INVESTIGATION_RESULTS.some(id => id === r.id) &&
              natInvestigationComplete(get().labResults, get().quizAnswers['nat-rule-screen'])) return;
          const unchanged = natSignature === null || natSignature === natConfiguration(sim.net);
          set({
            labResults: { ...get().labResults,
              ...(natSignature === null ? {} : { ['nat-proof-' + r.id]: { pass: unchanged, detail: natSignature } }),
              [r.id]: { pass: unchanged && r.pass, detail: unchanged ? r.detail : 'A configuração mudou durante o teste. Execute uma nova verificação.' } },
          });
        },
        () => {
          set({ labChecking: false });
          get().refresh();
          saveSoon();
        },
        () => generation === labCheckGeneration,
      );
    },

    exportAttempt() {
      const lab = get().lab;
      if (!lab) return;
      const blob = new Blob([JSON.stringify(currentSave(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `netsim-attempt-${lab.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      get().setNotice(editorMessage('navigation.attemptExported'));
    },

    closeLab() {
      labCheckGeneration++;
      natPings.clear();
      set({ lab: null, labStep: 0, labResults: {}, quizAnswers: {}, labChecking: false });
      saveSoon();
    },
  };
});

// World positions are shared with the engine, including drag, keyboard and Undo/Redo.
useStore.subscribe((state, previous) => {
  if (state.nodes === previous.nodes) return;
  for (const node of state.nodes) {
    const device = sim.net.devices.get(node.id);
    if (device) device.position = { ...node.position };
  }
});
