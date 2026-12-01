import SwiftUI

public enum RunningTaskCommandSanitizer {
    /// Extracts an executable shell command from `RunningTaskItem.commandLine`.
    /// Returns `nil` when `commandLine` is internal non-shell tool JSON (e.g. `{"Action":"list"}`),
    /// and unwraps `{"CommandLine":"..."}` (including truncated JSON payloads) into clean shell text.
    public static func extractDisplayCommand(_ raw: String) -> String? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return nil }
        guard trimmed.hasPrefix("{") else { return trimmed }

        if let data = trimmed.data(using: .utf8),
           let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
            for key in ["CommandLine", "commandLine", "command", "cmd", "Script"] {
                if let val = (obj[key] as? String)?.trimmingCharacters(in: .whitespacesAndNewlines),
                   !val.isEmpty {
                    return val
                }
            }
            return nil
        }

        // Fallback for truncated tool argument JSON strings such as `{"CommandLine":"ssh -o ...`
        for prefix in ["{\"CommandLine\":\"", "{\"commandLine\":\"", "{\"command\":\""] {
            if trimmed.hasPrefix(prefix) {
                var body = String(trimmed.dropFirst(prefix.count))
                if body.hasSuffix("\"}") {
                    body.removeLast(2)
                } else if body.hasSuffix("\"") {
                    body.removeLast()
                }
                body = body
                    .replacingOccurrences(of: "\\u003c", with: "<")
                    .replacingOccurrences(of: "\\u003e", with: ">")
                    .replacingOccurrences(of: "\\u0026", with: "&")
                    .replacingOccurrences(of: "\\n", with: "\n")
                    .replacingOccurrences(of: "\\t", with: "\t")
                    .replacingOccurrences(of: "\\\"", with: "\"")
                    .replacingOccurrences(of: "\\\\", with: "\\")
                    .trimmingCharacters(in: .whitespacesAndNewlines)
                return body.isEmpty ? nil : body
            }
        }
        return nil
    }
}

public struct RunningTasksCardView: View {
    public let cascadeId: String
    public let items: [RunningTaskItem]
    public let onStop: @MainActor @Sendable (RunningTaskItem) -> Void
    public let onSendToBackground: (@MainActor @Sendable (RunningTaskItem) -> Void)?
    public let onToggleExpand: (@MainActor @Sendable (Bool) -> Void)?
    
    @State private var settings = AppSettings.shared
    @State private var isCardExpanded: Bool
    @State private var expandedCommandIds: Set<String> = []
    @State private var copiedCommandId: String? = nil
    @State private var showTerminalPanel: Bool = false
    @State private var pendingStopDaemonTask: RunningTaskItem? = nil
    
    public init(
        cascadeId: String = "",
        items: [RunningTaskItem],
        onStop: @escaping @MainActor @Sendable (RunningTaskItem) -> Void,
        onSendToBackground: (@MainActor @Sendable (RunningTaskItem) -> Void)? = nil,
        onToggleExpand: (@MainActor @Sendable (Bool) -> Void)? = nil
    ) {
        self.cascadeId = cascadeId
        self.items = items
        self.onStop = onStop
        self.onSendToBackground = onSendToBackground
        self.onToggleExpand = onToggleExpand
        _isCardExpanded = State(initialValue: !AppSettings.shared.shouldCollapseRunningTasks)
    }
    
    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Header Row
            HStack(spacing: 8) {
                ProgressView()
                    .controlSize(.small)
                    .tint(.accentColor)
                
                Text("\(items.count) 个任务正在执行")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(.primary)
                
                // Count Badge
                Text("\(items.count)")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(.secondary)
                    .padding(.horizontal, 7)
                    .padding(.vertical, 2.5)
                    .background(Color(uiColor: .tertiarySystemFill))
                    .clipShape(Capsule())
                
                Spacer()

                if isCardExpanded || !settings.shouldCollapseRunningTasks {
                    Button {
                        withAnimation(.easeInOut(duration: 0.2)) {
                            showTerminalPanel.toggle()
                        }
                    } label: {
                        HStack(spacing: 4) {
                            Image(systemName: "terminal")
                                .font(.system(size: 11, weight: .semibold))
                            Text(showTerminalPanel ? String(localized: "收起终端") : String(localized: "终端交互"))
                                .font(.system(size: 11, weight: .medium))
                                .lineLimit(1)
                        }
                        .foregroundColor(showTerminalPanel ? .white : .indigo)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(showTerminalPanel ? Color.indigo : Color.indigo.opacity(0.12))
                        .clipShape(Capsule())
                        .fixedSize(horizontal: true, vertical: false)
                    }
                    .buttonStyle(.plain)
                } else if items.count == 1, let singleTask = items.first {
                    Button(action: {
                        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                        if singleTask.isDaemon == true {
                            pendingStopDaemonTask = singleTask
                        } else {
                            onStop(singleTask)
                        }
                    }) {
                        Image(systemName: "stop.circle.fill")
                            .font(.system(size: 20))
                            .foregroundColor(.red.opacity(0.9))
                    }
                    .buttonStyle(.plain)
                    .padding(.trailing, 6)
                    .accessibilityLabel("终止任务")
                    .help("终止任务")
                }
                
                // Expand / Collapse Card Toggle
                Button(action: {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                        isCardExpanded.toggle()
                    }
                    onToggleExpand?(isCardExpanded)
                }) {
                    Image(systemName: "chevron.down")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundColor(.secondary)
                        .rotationEffect(.degrees(isCardExpanded ? 0 : 180))
                        .frame(width: 28, height: 28)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(isCardExpanded ? String(localized: "折叠任务") : String(localized: "展开任务"))
                .help(isCardExpanded ? String(localized: "折叠任务") : String(localized: "展开任务"))
            }
            .zIndex(10)
            
            // Expandable Content
            if isCardExpanded {
                VStack(spacing: 8) {
                    ForEach(items) { item in
                        taskRow(item: item)
                        
                        if item.id != items.last?.id {
                            Divider().opacity(0.4)
                        }
                    }

                    if showTerminalPanel {
                        InteractiveTerminalPanelView(cascadeId: cascadeId)
                    }
                }
                .clipped()
                .zIndex(1)
                .transition(
                    .asymmetric(
                        insertion: .opacity.combined(with: .scale(scale: 0.98, anchor: .top)),
                        removal: .opacity
                    )
                )
            }
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .clipped()
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Color(uiColor: .secondarySystemGroupedBackground))
        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(Color.primary.opacity(0.08), lineWidth: 0.8)
        )
        .shadow(color: Color.black.opacity(0.12), radius: 10, x: 0, y: 4)
        .padding(.horizontal, 12)
        .padding(.bottom, 6)
        .onChange(of: settings.shouldCollapseRunningTasks) { _, shouldCollapse in
            withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                isCardExpanded = !shouldCollapse
            }
        }
        .onChange(of: cascadeId) { _, _ in
            isCardExpanded = !settings.shouldCollapseRunningTasks
        }
        .confirmationDialog(
            "停止常驻服务？",
            isPresented: Binding(
                get: { pendingStopDaemonTask != nil },
                set: { if !$0 { pendingStopDaemonTask = nil } }
            ),
            titleVisibility: .visible,
            presenting: pendingStopDaemonTask
        ) { item in
            Button("停止服务", role: .destructive) {
                onStop(item)
                pendingStopDaemonTask = nil
            }
            Button("取消", role: .cancel) {
                pendingStopDaemonTask = nil
            }
        } message: { item in
            let title = item.toolSummary ?? item.toolAction ?? ToolLocalization.localizedName(for: item.toolName)
            Text("「\(title)」为常驻服务任务，终止后对应本地端口或开发服务将下线。")
        }
    }
    
    @ViewBuilder
    private func taskRow(item: RunningTaskItem) -> some View {
        let cleanCmd = RunningTaskCommandSanitizer.extractDisplayCommand(item.commandLine)
        let isCmdExpanded = expandedCommandIds.contains(item.id)
        let isCopied = copiedCommandId == item.id
        let isLong = cleanCmd.map(isCommandLong) ?? false
        
        VStack(alignment: .leading, spacing: 6) {
            // Task title and action buttons
            HStack(alignment: .center, spacing: 8) {
                let desc = item.toolSummary ?? item.toolAction ?? ToolLocalization.localizedName(for: item.toolName)
                if !desc.isEmpty {
                    Text(desc)
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundColor(.primary)
                        .lineLimit(1)
                }
                
                Spacer()

                if item.isDaemon != true, let onSendToBackground {
                    Button {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        onSendToBackground(item)
                    } label: {
                        Text("转后台")
                            .font(.system(size: 10.5, weight: .semibold))
                            .lineLimit(1)
                            .foregroundColor(.indigo)
                            .padding(.horizontal, 7)
                            .padding(.vertical, 3.5)
                            .background(Color.indigo.opacity(0.12))
                            .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
                            .fixedSize(horizontal: true, vertical: false)
                    }
                    .buttonStyle(.plain)
                    .layoutPriority(1)
                }
                
                // Stop Task Button
                Button(action: {
                    UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                    if item.isDaemon == true {
                        pendingStopDaemonTask = item
                    } else {
                        onStop(item)
                    }
                }) {
                    Image(systemName: "stop.circle.fill")
                        .font(.system(size: 20))
                        .foregroundColor(.red.opacity(0.9))
                }
                .buttonStyle(.plain)
                .fixedSize()
                .layoutPriority(2)
                .accessibilityLabel("终止任务")
                .help("终止任务")
            }
            
            // Terminal-style command block (only when an actual shell command exists)
            if let cleanCmd {
                VStack(alignment: .leading, spacing: 4) {
                    Text(highlightCommand(cleanCmd))
                        .font(.system(size: 11, design: .monospaced))
                        .lineLimit(isCmdExpanded ? nil : 3)
                        .multilineTextAlignment(.leading)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    
                    if isLong {
                        Button(action: {
                            withAnimation(.easeInOut(duration: 0.2)) {
                                if isCmdExpanded {
                                    expandedCommandIds.remove(item.id)
                                } else {
                                    expandedCommandIds.insert(item.id)
                                }
                            }
                        }) {
                            HStack(spacing: 2) {
                                Text(isCmdExpanded ? String(localized: "收起") : String(localized: "展开完整命令"))
                                    .font(.system(size: 10, weight: .medium))
                                Image(systemName: isCmdExpanded ? "chevron.up" : "chevron.down")
                                    .font(.system(size: 8, weight: .bold))
                            }
                            .foregroundColor(.accentColor)
                        }
                        .buttonStyle(.plain)
                        .padding(.top, 2)
                    }
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 6)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color(uiColor: .tertiarySystemFill).opacity(0.8))
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(alignment: .topTrailing) {
                    if isCopied {
                        HStack(spacing: 3) {
                            Image(systemName: "checkmark")
                                .font(.system(size: 9, weight: .bold))
                            Text("已复制")
                                .font(.system(size: 10, weight: .semibold))
                        }
                        .foregroundColor(.white)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2.5)
                        .background(Color.green.opacity(0.9))
                        .clipShape(Capsule())
                        .padding(4)
                        .transition(.opacity.combined(with: .scale(scale: 0.9)))
                    }
                }
                .contentShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .onLongPressGesture(minimumDuration: 0.4) {
                    copyCommand(cleanCmd, id: item.id)
                }
                .contextMenu {
                    Button {
                        copyCommand(cleanCmd, id: item.id)
                    } label: {
                        Label("复制完整命令", systemImage: "doc.on.doc")
                    }
                }
            }
        }
        .padding(.vertical, 2)
    }

    private func isCommandLong(_ cmd: String) -> Bool {
        return cmd.count > 100 || cmd.components(separatedBy: "\n").count > 3
    }

    private func copyCommand(_ cmd: String, id: String) {
        UIPasteboard.general.string = cmd
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        copiedCommandId = id
        Task {
            try? await Task.sleep(nanoseconds: 1_500_000_000)
            if copiedCommandId == id {
                copiedCommandId = nil
            }
        }
    }

    private func highlightCommand(_ command: String) -> AttributedString {
        var result = AttributedString("$ ")
        result.foregroundColor = Color.green.opacity(0.8)
        result.font = .system(size: 11, weight: .bold, design: .monospaced)

        let parts = command.components(separatedBy: " ")
        var isFirstWord = true
        for (idx, part) in parts.enumerated() {
            if idx > 0 {
                result.append(AttributedString(" "))
            }
            var attrPart = AttributedString(part)
            attrPart.font = .system(size: 11, design: .monospaced)
            if part.hasPrefix("-") {
                attrPart.foregroundColor = Color.orange
            } else if part == "&&" || part == "||" || part == "|" || part == ";" {
                attrPart.foregroundColor = Color.indigo
                isFirstWord = true
            } else if isFirstWord && !part.isEmpty {
                attrPart.foregroundColor = Color.accentColor
                attrPart.font = .system(size: 11, weight: .semibold, design: .monospaced)
                isFirstWord = false
            } else {
                attrPart.foregroundColor = Color.primary.opacity(0.85)
            }
            result.append(attrPart)
        }
        return result
    }
}

@MainActor
@Observable
private final class TerminalStreamSession {
    var terminals: [TerminalItem] = []
    var selectedTerminalId: String = ""
    var outputText: String = ""
    var isConnected = false
    var errorText: String? = nil

    private var wsTask: GatewayWebSocketTask?

    func refreshTerminals() async {
        guard let gwUrl = AppSettings.shared.gatewayURL else { return }
        if let list = try? await APIClient.shared.listTerminals(baseURL: gwUrl) {
            terminals = list
            if selectedTerminalId.isEmpty || !list.contains(where: { $0.effectiveId == selectedTerminalId }) {
                if let first = list.first {
                    connect(terminalId: first.effectiveId)
                }
            }
        }
    }

    func connect(terminalId: String) {
        disconnect()
        selectedTerminalId = terminalId
        guard !terminalId.isEmpty, let gwUrl = AppSettings.shared.gatewayURL else { return }
        let q = terminalId.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? terminalId
        guard let req = APIClient.shared.authorizedWebSocketRequest(pathAndQuery: "gateway/terminal/stream?terminalId=\(q)", baseURL: gwUrl) else { return }
        let ws = GatewayWebSocketTask(request: req)
        wsTask = ws
        isConnected = true
        outputText = ""
        ws.resume()
        receiveNext()
    }

    func disconnect() {
        isConnected = false
        wsTask?.cancel()
        wsTask = nil
    }

    func sendInput(_ input: String, cascadeId: String) {
        let tid = selectedTerminalId
        guard !tid.isEmpty, let gwUrl = AppSettings.shared.gatewayURL else { return }
        Task {
            try? await APIClient.shared.sendTerminalInput(terminalId: tid, input: input, conversationId: cascadeId, baseURL: gwUrl)
        }
    }

    private func receiveNext() {
        guard isConnected, let ws = wsTask else { return }
        ws.receive { [weak self] result in
            Task { @MainActor in
                guard let self, self.isConnected else { return }
                switch result {
                case .success(let msg):
                    if case .string(let str) = msg {
                        self.appendOutput(str)
                    } else if case .data(let data) = msg, let str = String(data: data, encoding: .utf8) {
                        self.appendOutput(str)
                    }
                    self.receiveNext()
                case .failure(let err):
                    self.errorText = err.localizedDescription
                    self.isConnected = false
                }
            }
        }
    }

    private func appendOutput(_ raw: String) {
        var chunk = raw
        if let data = raw.data(using: .utf8),
           let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
            chunk = (obj["data"] as? String) ?? (obj["output"] as? String) ?? (obj["text"] as? String) ?? raw
        }
        outputText.append(chunk)
        if outputText.count > 12000 {
            outputText = String(outputText.suffix(12000))
        }
    }
}

struct InteractiveTerminalPanelView: View {
    let cascadeId: String
    @State private var session = TerminalStreamSession()
    @State private var commandInput = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 6) {
                Text("交互终端")
                    .font(.system(size: 11.5, weight: .semibold))
                    .foregroundColor(.indigo)

                if !session.terminals.isEmpty {
                    Menu {
                        ForEach(session.terminals) { t in
                            Button(t.displayTitle) {
                                session.connect(terminalId: t.effectiveId)
                            }
                        }
                    } label: {
                        HStack(spacing: 4) {
                            Text(session.terminals.first(where: { $0.effectiveId == session.selectedTerminalId })?.displayTitle ?? String(localized: "选择终端"))
                                .font(.system(size: 11, design: .monospaced))
                                .lineLimit(1)
                            Image(systemName: "chevron.down")
                                .font(.system(size: 9))
                        }
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Color(uiColor: .tertiarySystemFill))
                        .clipShape(Capsule())
                    }
                }

                Spacer()

                Button {
                    Task { await session.refreshTerminals() }
                } label: {
                    Image(systemName: "arrow.clockwise")
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                }
                .buttonStyle(.plain)
            }

            ScrollView {
                Text(session.outputText.isEmpty ? (session.terminals.isEmpty ? String(localized: "暂无活动终端输出") : String(localized: "等待终端输出...")) : session.outputText)
                    .font(.system(size: 10.5, design: .monospaced))
                    .foregroundColor(.primary.opacity(0.9))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .textSelection(.enabled)
            }
            .frame(maxHeight: 130)
            .padding(8)
            .background(Color(uiColor: .tertiarySystemBackground))
            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))

            HStack(spacing: 6) {
                quickKey("y", send: "y\n")
                quickKey("n", send: "n\n")
                quickKey("Enter", send: "\n")
                quickKey("Ctrl+C", send: "\u{0003}")
            }

            HStack(spacing: 6) {
                TextField("向终端发送输入...", text: $commandInput)
                    .font(.system(size: 12, design: .monospaced))
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .padding(.horizontal, 8)
                    .padding(.vertical, 6)
                    .background(Color(uiColor: .tertiarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    .onSubmit { submitLine() }

                Button("发送") { submitLine() }
                    .font(.system(size: 11.5, weight: .semibold))
                    .buttonStyle(.borderedProminent)
                    .tint(.indigo)
                    .disabled(session.selectedTerminalId.isEmpty)
            }
        }
        .padding(8)
        .background(Color(uiColor: .secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .task { await session.refreshTerminals() }
        .onDisappear { session.disconnect() }
    }

    private func quickKey(_ label: String, send: String) -> some View {
        Button(label) {
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            session.sendInput(send, cascadeId: cascadeId)
        }
        .font(.system(size: 10.5, weight: .semibold, design: .monospaced))
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(Color(uiColor: .tertiarySystemFill))
        .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
        .buttonStyle(.plain)
        .disabled(session.selectedTerminalId.isEmpty)
    }

    private func submitLine() {
        let txt = commandInput
        commandInput = ""
        session.sendInput(txt + "\n", cascadeId: cascadeId)
    }
}

// MARK: - Web-Aligned Top-Right Collapsible Activity Overview Floating Hub

public struct ChatActivityFloatingHubView: View {
    public let cascadeId: String
    public let runningTasks: [RunningTaskItem]
    public let subagents: [SubagentItem]
    public let canStopSubagents: Bool
    public let maxAvailableHeight: CGFloat
    public let onStopTask: @MainActor @Sendable (RunningTaskItem) -> Void
    public let onSendTaskToBackground: (@MainActor @Sendable (RunningTaskItem) -> Void)?
    public let onStopSubagent: @MainActor @Sendable (SubagentItem) -> Void

    @Environment(\.colorScheme) private var colorScheme
    @State private var isExpanded: Bool = false
    @State private var showTerminalPanel: Bool = false
    @State private var expandedCommandIds: Set<String> = []
    @State private var copiedCommandId: String? = nil
    @State private var pendingStopDaemonTask: RunningTaskItem? = nil
    @State private var pendingStopSubagent: SubagentItem? = nil
    @State private var translatedLabels: [String: String] = [:]

    public init(
        cascadeId: String,
        runningTasks: [RunningTaskItem],
        subagents: [SubagentItem],
        canStopSubagents: Bool,
        maxAvailableHeight: CGFloat = 440,
        onStopTask: @escaping @MainActor @Sendable (RunningTaskItem) -> Void,
        onSendTaskToBackground: (@MainActor @Sendable (RunningTaskItem) -> Void)? = nil,
        onStopSubagent: @escaping @MainActor @Sendable (SubagentItem) -> Void
    ) {
        self.cascadeId = cascadeId
        self.runningTasks = runningTasks
        self.subagents = subagents
        self.canStopSubagents = canStopSubagents
        self.maxAvailableHeight = maxAvailableHeight
        self.onStopTask = onStopTask
        self.onSendTaskToBackground = onSendTaskToBackground
        self.onStopSubagent = onStopSubagent
    }

    private var runningSubagents: [SubagentItem] {
        subagents.filter(\.isRunning)
    }

    private var orderedSubagents: [SubagentItem] {
        let running = subagents.filter(\.isRunning)
        let others = subagents.filter { !$0.isRunning }
        return running + others
    }

    private var shouldDisplayHub: Bool {
        !runningTasks.isEmpty || !runningSubagents.isEmpty
    }

    private var collapsedSummaryText: String {
        let taskCount = runningTasks.count
        let activeSubCount = runningSubagents.count
        switch AppUILanguage.current {
        case .zhHans:
            if taskCount > 0 && activeSubCount > 0 {
                return "终端 \(taskCount) · 子智能体 \(activeSubCount)"
            }
            if taskCount > 0 {
                return "终端运行 \(taskCount)"
            }
            return "子智能体 \(activeSubCount)"
        case .zhHant:
            if taskCount > 0 && activeSubCount > 0 {
                return "終端 \(taskCount) · 子智慧體 \(activeSubCount)"
            }
            if taskCount > 0 {
                return "終端執行 \(taskCount)"
            }
            return "子智慧體 \(activeSubCount)"
        case .ja:
            if taskCount > 0 && activeSubCount > 0 {
                return "ターミナル \(taskCount) · サブAgent \(activeSubCount)"
            }
            if taskCount > 0 {
                return "ターミナル \(taskCount)"
            }
            return "サブAgent \(activeSubCount)"
        case .en:
            if taskCount > 0 && activeSubCount > 0 {
                return "Tasks \(taskCount) · Agents \(activeSubCount)"
            }
            if taskCount > 0 {
                return "Tasks \(taskCount)"
            }
            return "Subagents \(activeSubCount)"
        }
    }

    private var labelTranslationSignature: String {
        let taskTitles = runningTasks.compactMap { $0.toolSummary }.joined(separator: "|")
        let subRoles = subagents.map(\.displayName).joined(separator: "|")
        return "\(cascadeId)#\(taskTitles)#\(subRoles)"
    }

    public var body: some View {
        if shouldDisplayHub {
            ZStack(alignment: .topTrailing) {
                if isExpanded {
                    Color.black.opacity(0.001)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .contentShape(Rectangle())
                        .onTapGesture {
                            withAnimation(.spring(response: 0.26, dampingFraction: 0.88)) {
                                isExpanded = false
                            }
                        }
                }

                Group {
                    if isExpanded {
                        expandedPanel
                            .transition(
                                .asymmetric(
                                    insertion: .scale(scale: 0.92, anchor: .topTrailing).combined(with: .opacity),
                                    removal: .scale(scale: 0.95, anchor: .topTrailing).combined(with: .opacity)
                                )
                            )
                    } else {
                        collapsedPill
                            .transition(.scale(scale: 0.92, anchor: .topTrailing).combined(with: .opacity))
                    }
                }
                .padding(.top, 8)
                .padding(.trailing, 12)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
            .onChange(of: cascadeId) { _, _ in
                isExpanded = false
                showTerminalPanel = false
                expandedCommandIds.removeAll()
            }
            .task(id: labelTranslationSignature) {
                await translateLabelsIfNeeded()
            }
            .confirmationDialog(
                "停止常驻服务？",
                isPresented: Binding(
                    get: { pendingStopDaemonTask != nil },
                    set: { if !$0 { pendingStopDaemonTask = nil } }
                ),
                titleVisibility: .visible,
                presenting: pendingStopDaemonTask
            ) { item in
                Button("停止服务", role: .destructive) {
                    onStopTask(item)
                    pendingStopDaemonTask = nil
                }
                Button("取消", role: .cancel) {
                    pendingStopDaemonTask = nil
                }
            } message: { item in
                let title = resolvedLabel(item.toolSummary ?? item.toolAction ?? ToolLocalization.localizedName(for: item.toolName))
                Text("「\(title)」为常驻服务任务，终止后对应本地端口或开发服务将下线。")
            }
            .confirmationDialog(
                "关停子代理？",
                isPresented: Binding(
                    get: { pendingStopSubagent != nil },
                    set: { if !$0 { pendingStopSubagent = nil } }
                ),
                titleVisibility: .visible,
                presenting: pendingStopSubagent
            ) { item in
                Button("关停「\(resolvedLabel(item.displayName))」", role: .destructive) {
                    onStopSubagent(item)
                    pendingStopSubagent = nil
                }
                Button("取消", role: .cancel) {
                    pendingStopSubagent = nil
                }
            } message: { _ in
                Text("它正在进行的工作会被中断，已完成的内容会保留。")
            }
        }
    }

    private var collapsedPill: some View {
        Button {
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            withAnimation(.spring(response: 0.28, dampingFraction: 0.86)) {
                isExpanded = true
            }
        } label: {
            HStack(spacing: 6) {
                StepPlanDotSpinner(size: 12)
                Text(collapsedSummaryText)
                    .font(.system(size: 12, weight: .semibold).monospacedDigit())
                    .foregroundColor(.primary)
                    .lineLimit(1)
                Image(systemName: "chevron.down")
                    .font(.system(size: 9.5, weight: .bold))
                    .foregroundColor(.secondary)
            }
            .padding(.horizontal, 11)
            .frame(height: 30)
            .background(
                ZStack {
                    Capsule().fill(.ultraThinMaterial)
                    Capsule().fill(Color(uiColor: .secondarySystemGroupedBackground).opacity(colorScheme == .dark ? 0.84 : 0.90))
                }
            )
            .overlay(
                Capsule()
                    .strokeBorder(Color.primary.opacity(colorScheme == .dark ? 0.14 : 0.09), lineWidth: 0.8)
            )
            .shadow(color: Color.black.opacity(colorScheme == .dark ? 0.28 : 0.10), radius: 8, x: 0, y: 3)
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(collapsedSummaryText)
    }

    private var expandedPanel: some View {
        let maxCardHeight = min(max(220, maxAvailableHeight - 20), 450)
        return VStack(alignment: .leading, spacing: 0) {
            // Web-aligned Overview Header
            HStack(spacing: 8) {
                Text(AppUILanguage.current == .en ? "Overview" : (AppUILanguage.current == .ja ? "実行概要" : "运行概览"))
                    .font(.system(size: 12.5, weight: .semibold))
                    .foregroundColor(.secondary)

                Spacer()

                if !runningTasks.isEmpty {
                    Button {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        withAnimation(.easeInOut(duration: 0.2)) {
                            showTerminalPanel.toggle()
                        }
                    } label: {
                        HStack(spacing: 4) {
                            Image(systemName: "terminal")
                                .font(.system(size: 10.5, weight: .semibold))
                            Text(showTerminalPanel ? String(localized: "收起终端") : String(localized: "终端交互"))
                                .font(.system(size: 11, weight: .medium))
                                .lineLimit(1)
                        }
                        .foregroundColor(showTerminalPanel ? .white : .indigo)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3.5)
                        .background(showTerminalPanel ? Color.indigo : Color.indigo.opacity(0.14))
                        .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }

                Button {
                    UIImpactFeedbackGenerator(style: .light).impactOccurred()
                    withAnimation(.spring(response: 0.26, dampingFraction: 0.88)) {
                        isExpanded = false
                    }
                } label: {
                    Image(systemName: "chevron.up")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundColor(.secondary)
                        .frame(width: 24, height: 24)
                        .background(Color(uiColor: .tertiarySystemFill))
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(String(localized: "收起运行概览"))
            }
            .padding(.horizontal, 14)
            .padding(.top, 11)
            .padding(.bottom, 9)

            Divider().opacity(0.35)

            ScrollView(.vertical, showsIndicators: true) {
                VStack(alignment: .leading, spacing: 10) {
                    if !runningTasks.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            sectionHeader(
                                title: AppUILanguage.current == .en ? "Background Tasks" : (AppUILanguage.current == .ja ? "実行中タスク" : "终端与任务"),
                                count: runningTasks.count
                            )

                            ForEach(runningTasks) { task in
                                hubTaskRow(task)
                                if task.id != runningTasks.last?.id {
                                    Divider().opacity(0.3)
                                }
                            }

                            if showTerminalPanel {
                                InteractiveTerminalPanelView(cascadeId: cascadeId)
                            }
                        }
                    }

                    if !runningTasks.isEmpty && !orderedSubagents.isEmpty {
                        Divider().opacity(0.45)
                    }

                    if !orderedSubagents.isEmpty {
                        VStack(alignment: .leading, spacing: 6) {
                            sectionHeader(
                                title: AppUILanguage.current == .en ? "Subagents" : (AppUILanguage.current == .ja ? "サブエージェント" : "子智能体"),
                                count: orderedSubagents.count
                            )

                            ForEach(orderedSubagents) { item in
                                hubSubagentRow(item)
                                if item.id != orderedSubagents.last?.id {
                                    Divider().opacity(0.3)
                                }
                            }
                        }
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
            }
            .frame(maxHeight: maxCardHeight - 46)
        }
        .frame(width: 336)
        .fixedSize(horizontal: false, vertical: true)
        .background(
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(.ultraThinMaterial)
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(Color(uiColor: .secondarySystemGroupedBackground).opacity(colorScheme == .dark ? 0.90 : 0.95))
            }
        )
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.primary.opacity(colorScheme == .dark ? 0.14 : 0.08), lineWidth: 0.8)
        )
        .shadow(color: Color.black.opacity(colorScheme == .dark ? 0.36 : 0.14), radius: 16, x: 0, y: 8)
    }

    private func sectionHeader(title: String, count: Int) -> some View {
        HStack(spacing: 6) {
            Text(title)
                .font(.system(size: 11.5, weight: .semibold))
                .foregroundColor(.secondary)
            Text("\(count)")
                .font(.system(size: 10.5, weight: .bold).monospacedDigit())
                .foregroundColor(.secondary)
                .padding(.horizontal, 6)
                .padding(.vertical, 1.5)
                .background(Color(uiColor: .tertiarySystemFill))
                .clipShape(Capsule())
            Spacer()
        }
    }

    @ViewBuilder
    private func hubTaskRow(_ item: RunningTaskItem) -> some View {
        let cleanCmd = RunningTaskCommandSanitizer.extractDisplayCommand(item.commandLine)
        let isCmdExpanded = expandedCommandIds.contains(item.id)
        let isCopied = copiedCommandId == item.id
        let isLong = cleanCmd.map { $0.count > 90 || $0.components(separatedBy: "\n").count > 3 } ?? false
        let rawTitle = item.toolSummary ?? item.toolAction ?? ToolLocalization.localizedName(for: item.toolName)
        let displayTitle = resolvedLabel(rawTitle)

        VStack(alignment: .leading, spacing: 5) {
            HStack(alignment: .center, spacing: 6) {
                Circle()
                    .fill(item.isDaemon == true ? Color.indigo : Color.green)
                    .frame(width: 6, height: 6)
                Text(displayTitle.isEmpty ? String(localized: "终端命令") : displayTitle)
                    .font(.system(size: 12.5, weight: .medium))
                    .foregroundColor(.primary)
                    .lineLimit(1)

                Spacer(minLength: 4)

                if item.isDaemon != true, let onSendTaskToBackground {
                    Button {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        onSendTaskToBackground(item)
                    } label: {
                        Text("转后台")
                            .font(.system(size: 10.5, weight: .semibold))
                            .foregroundColor(.indigo)
                            .padding(.horizontal, 6.5)
                            .padding(.vertical, 3)
                            .background(Color.indigo.opacity(0.13))
                            .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }

                Button {
                    UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                    if item.isDaemon == true {
                        pendingStopDaemonTask = item
                    } else {
                        onStopTask(item)
                    }
                } label: {
                    Image(systemName: "stop.circle.fill")
                        .font(.system(size: 18))
                        .foregroundColor(.red.opacity(0.9))
                }
                .buttonStyle(.plain)
            }

            if let cleanCmd {
                VStack(alignment: .leading, spacing: 3) {
                    Text(highlightHubCommand(cleanCmd))
                        .font(.system(size: 10.5, design: .monospaced))
                        .lineLimit(isCmdExpanded ? nil : 2)
                        .multilineTextAlignment(.leading)
                        .frame(maxWidth: .infinity, alignment: .leading)

                    if isLong {
                        Button {
                            withAnimation(.easeInOut(duration: 0.18)) {
                                if isCmdExpanded {
                                    expandedCommandIds.remove(item.id)
                                } else {
                                    expandedCommandIds.insert(item.id)
                                }
                            }
                        } label: {
                            HStack(spacing: 2) {
                                Text(isCmdExpanded ? String(localized: "收起") : String(localized: "展开完整命令"))
                                    .font(.system(size: 10, weight: .medium))
                                Image(systemName: isCmdExpanded ? "chevron.up" : "chevron.down")
                                    .font(.system(size: 8, weight: .bold))
                            }
                            .foregroundColor(.accentColor)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 5.5)
                .background(Color(uiColor: .tertiarySystemFill).opacity(0.75))
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(alignment: .topTrailing) {
                    if isCopied {
                        Text("已复制")
                            .font(.system(size: 9.5, weight: .semibold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(Color.green.opacity(0.9))
                            .clipShape(Capsule())
                            .padding(4)
                    }
                }
                .contentShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .onLongPressGesture(minimumDuration: 0.4) {
                    copyHubCommand(cleanCmd, id: item.id)
                }
                .contextMenu {
                    Button {
                        copyHubCommand(cleanCmd, id: item.id)
                    } label: {
                        Label("复制完整命令", systemImage: "doc.on.doc")
                    }
                }
            }
        }
        .padding(.vertical, 2)
    }

    @ViewBuilder
    private func hubSubagentRow(_ item: SubagentItem) -> some View {
        let displayRole = resolvedLabel(item.displayName)
        let rowBody = HStack(spacing: 8) {
            Circle()
                .fill(item.isRunning ? Color.green : Color.secondary.opacity(0.45))
                .frame(width: 6.5, height: 6.5)

            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 5) {
                    Text(displayRole)
                        .font(.system(size: 12.5, weight: .medium))
                        .foregroundColor(item.isGone ? .secondary : .primary)
                        .lineLimit(1)
                    if let t = SubagentTypeLocalizer.badge(for: item.typeName, displayName: displayRole) {
                        Text(t)
                            .font(.system(size: 9.5, weight: .medium))
                            .foregroundColor(.secondary)
                            .padding(.horizontal, 5.5)
                            .padding(.vertical, 1.5)
                            .background(Color(uiColor: .tertiarySystemFill))
                            .clipShape(Capsule())
                    }
                }
                HStack(spacing: 5) {
                    if !item.statusText.isEmpty {
                        Text(item.statusText)
                    }
                    if let n = item.stepCount, n > 0 {
                        Text("· \(n) 步")
                    }
                }
                .font(.system(size: 10.5))
                .foregroundColor(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            if !item.isGone {
                Image(systemName: "chevron.right")
                    .font(.system(size: 10.5, weight: .semibold))
                    .foregroundColor(.secondary.opacity(0.6))
            }
        }
        .contentShape(Rectangle())

        HStack(spacing: 8) {
            if item.isGone {
                rowBody
            } else {
                NavigationLink(value: item.conversationItem) {
                    rowBody
                }
                .buttonStyle(.plain)
            }

            if item.isRunning && canStopSubagents {
                Button {
                    UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                    pendingStopSubagent = item
                } label: {
                    Image(systemName: "stop.circle.fill")
                        .font(.system(size: 18))
                        .foregroundColor(.red.opacity(0.9))
                }
                .buttonStyle(.plain)
                .accessibilityLabel("关停子代理")
            }
        }
        .padding(.vertical, 3)
    }

    private func resolvedLabel(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, AIAssistManager.shared.isAnyContentTranslateActive else { return raw }
        if let tr = translatedLabels[trimmed] ?? AIAssistManager.shared.cachedStepDetailTranslation(kind: "title", text: trimmed) {
            return tr
        }
        return raw
    }

    private func translateLabelsIfNeeded() async {
        let assist = AIAssistManager.shared
        guard assist.isAnyContentTranslateActive else { return }
        var candidates: [String] = []
        for t in runningTasks {
            if let s = t.toolSummary?.trimmingCharacters(in: .whitespacesAndNewlines), !s.isEmpty {
                candidates.append(s)
            }
        }
        for sa in subagents {
            let s = sa.displayName.trimmingCharacters(in: .whitespacesAndNewlines)
            if !s.isEmpty {
                candidates.append(s)
            }
        }
        var seen = Set<String>()
        let uncached = candidates.filter { s in
            seen.insert(s).inserted
                && AIAssistManager.needsStepDetailTranslation(s)
                && translatedLabels[s] == nil
                && assist.cachedStepDetailTranslation(kind: "title", text: s) == nil
        }
        guard !uncached.isEmpty else { return }
        let items = uncached.enumerated().map { idx, text in
            (id: "hl_\(idx)", kind: "title", text: text)
        }
        let res = await assist.translateStepDetailsOnDemand(
            items: items,
            sourceModule: "ios.activity_hub",
            cascadeId: cascadeId,
            allowAnyContentGate: true
        )
        for (idx, src) in uncached.enumerated() {
            if let tr = res["hl_\(idx)"] {
                translatedLabels[src] = tr
            }
        }
    }

    private func copyHubCommand(_ cmd: String, id: String) {
        UIPasteboard.general.string = cmd
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        copiedCommandId = id
        Task {
            try? await Task.sleep(nanoseconds: 1_500_000_000)
            if copiedCommandId == id {
                copiedCommandId = nil
            }
        }
    }

    private func highlightHubCommand(_ command: String) -> AttributedString {
        var result = AttributedString("$ ")
        result.foregroundColor = Color.green.opacity(0.8)
        result.font = .system(size: 10.5, weight: .bold, design: .monospaced)

        let parts = command.components(separatedBy: " ")
        var isFirstWord = true
        for (idx, part) in parts.enumerated() {
            if idx > 0 {
                result.append(AttributedString(" "))
            }
            var attrPart = AttributedString(part)
            attrPart.font = .system(size: 10.5, design: .monospaced)
            if part.hasPrefix("-") {
                attrPart.foregroundColor = Color.orange
            } else if part == "&&" || part == "||" || part == "|" || part == ";" {
                attrPart.foregroundColor = Color.indigo
                isFirstWord = true
            } else if isFirstWord && !part.isEmpty {
                attrPart.foregroundColor = Color.accentColor
                attrPart.font = .system(size: 10.5, weight: .semibold, design: .monospaced)
                isFirstWord = false
            } else {
                attrPart.foregroundColor = Color.primary.opacity(0.85)
            }
            result.append(attrPart)
        }
        return result
    }
}

public enum SubagentTypeLocalizer {
    public static func badge(for rawType: String?, displayName: String) -> String? {
        guard let raw = rawType?.trimmingCharacters(in: .whitespacesAndNewlines), !raw.isEmpty else {
            return nil
        }
        if raw == displayName { return nil }
        guard AppUILanguage.current != .en else { return raw }
        switch raw.lowercased() {
        case "browser":
            return AppUILanguage.current == .ja ? "ブラウザ" : "浏览器"
        case "research":
            return AppUILanguage.current == .ja ? "調査" : "调研"
        case "self":
            return AppUILanguage.current == .ja ? "汎用" : "通用"
        case "image-generator", "image_generator":
            return AppUILanguage.current == .ja ? "画像生成" : "图像"
        default:
            return raw
        }
    }
}
