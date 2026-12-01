import SwiftUI
import UIKit
import UniformTypeIdentifiers
import VisionKit

/// Compact, privacy-first attachment & file-type selector sheet behind the chat "+" button.
/// Replaces full-library photo scanning with 5 clear file/media categories and Apple's out-of-process `PHPicker`.
struct AttachmentPickerSheet: View {
    let remainingImageSlots: Int
    let onPhotosPicked: ([UIImage]) -> Void
    let onOpenAudioRecorder: () -> Void
    let onOpenCamera: () -> Void
    let onOpenDocumentScanner: () -> Void
    let onFilesPicked: ([URL]) -> Void

    @Environment(\.dismiss) private var dismiss
    @Environment(\.colorScheme) private var colorScheme

    private enum CategoryKind: Identifiable {
        case photos
        case documents
        case codeAndConfig
        case audioAndVideo
        case archivesAndAll

        var id: String {
            switch self {
            case .photos: return "photos"
            case .documents: return "documents"
            case .codeAndConfig: return "code"
            case .audioAndVideo: return "media"
            case .archivesAndAll: return "all"
            }
        }
    }

    private static var documentContentTypes: [UTType] {
        var types: [UTType] = [
            .pdf,
            .plainText,
            .rtf,
            .rtfd,
            .html,
            .spreadsheet,
            .presentation,
            .commaSeparatedText,
            .tabSeparatedText,
            .epub
        ]
        for ext in ["md", "markdown", "docx", "doc", "xlsx", "xls", "pptx", "ppt", "odt"] {
            if let ut = UTType(filenameExtension: ext), !types.contains(ut) {
                types.append(ut)
            }
        }
        return types
    }

    private static var codeContentTypes: [UTType] {
        var types: [UTType] = [
            .sourceCode,
            .json,
            .yaml,
            .xml,
            .propertyList,
            .shellScript,
            .pythonScript,
            .javaScript,
            .plainText,
            .log
        ]
        for ext in ["ts", "tsx", "jsx", "swift", "go", "rs", "py", "rb", "java", "kt", "c", "cpp", "h", "cs", "php", "sql", "toml", "ini", "conf", "vue", "svelte", "css", "scss"] {
            if let ut = UTType(filenameExtension: ext), !types.contains(ut) {
                types.append(ut)
            }
        }
        return types
    }

    private static var mediaContentTypes: [UTType] {
        [
            .audio,
            .movie,
            .video,
            .mpeg4Movie,
            .quickTimeMovie,
            .mp3,
            .wav,
            .aiff
        ]
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            headerBar
                .padding(.top, 18)
                .padding(.horizontal, 18)

            VStack(spacing: 8) {
                attachmentRow(
                    icon: "photo.on.rectangle.angled",
                    tint: .indigo,
                    title: localized("照片与图片", "照片與圖片", "写真と画像", "Photos & Images"),
                    subtitle: remainingImageSlots > 0
                        ? localized("系统隐私选图，无需授权整个相册", "系統隱私選圖，無需授權整個相簿", "プライバシー保護モードで選択（権限不要）", "System privacy picker, no album permission needed")
                        : localized("当前草稿图片数量已达上限", "目前草稿圖片數量已達上限", "添付可能な画像の上限に達しました", "Image limit reached for this message"),
                    isDisabled: remainingImageSlots <= 0,
                    trailingActionTitle: remainingImageSlots > 0 ? localized("拍照", "拍照", "カメラ", "Camera") : nil,
                    trailingActionIcon: "camera.fill",
                    onPrimaryTap: {
                        guard remainingImageSlots > 0 else {
                            UIImpactFeedbackGenerator(style: .rigid).impactOccurred()
                            return
                        }
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        let slots = remainingImageSlots
                        let callback = onPhotosPicked
                        dismiss()
                        ZLPhotoPickerBridge.shared.present(maxCount: slots, onImagesPicked: callback)
                    },
                    onTrailingTap: {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        dismiss()
                        onOpenCamera()
                    }
                )

                attachmentRow(
                    icon: "doc.richtext.fill",
                    tint: .orange,
                    title: localized("文档与表格", "文件與試算表", "ドキュメント・表", "Documents & Sheets"),
                    subtitle: localized("PDF、Markdown、Office、TXT、CSV", "PDF、Markdown、Office、TXT、CSV", "PDF、Markdown、Office、TXT、CSV", "PDF, Markdown, Office, TXT, CSV"),
                    trailingActionTitle: VNDocumentCameraViewController.isSupported ? localized("扫描", "掃描", "スキャン", "Scan") : nil,
                    trailingActionIcon: "doc.viewfinder",
                    onPrimaryTap: {
                        openDocumentPicker(types: Self.documentContentTypes)
                    },
                    onTrailingTap: VNDocumentCameraViewController.isSupported ? {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        dismiss()
                        onOpenDocumentScanner()
                    } : nil
                )

                attachmentRow(
                    icon: "curlybraces",
                    tint: .teal,
                    title: localized("代码与配置", "程式碼與設定", "コード・設定ファイル", "Code & Configs"),
                    subtitle: localized("源码、JSON / YAML、脚本与日志文件", "原始碼、JSON / YAML、腳本與日誌檔", "ソースコード、JSON/YAML、スクリプト、ログ", "Source code, JSON/YAML, scripts & logs"),
                    onPrimaryTap: {
                        openDocumentPicker(types: Self.codeContentTypes)
                    }
                )

                attachmentRow(
                    icon: "waveform",
                    tint: .purple,
                    title: localized("音频与视频", "音訊與影片", "音声・動画メディア", "Audio & Video"),
                    subtitle: localized("MP3、M4A、WAV、MP4、MOV 媒体文件", "MP3、M4A、WAV、MP4、MOV 媒體檔案", "MP3、M4A、WAV、MP4、MOV メディア", "MP3, M4A, WAV, MP4, MOV media files"),
                    trailingActionTitle: localized("录音", "錄音", "録音", "Record"),
                    trailingActionIcon: "mic.fill",
                    onPrimaryTap: {
                        openDocumentPicker(types: Self.mediaContentTypes)
                    },
                    onTrailingTap: {
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                        dismiss()
                        onOpenAudioRecorder()
                    }
                )

                attachmentRow(
                    icon: "archivebox.fill",
                    tint: .blue,
                    title: localized("压缩包与全部文件", "壓縮檔與所有檔案", "アーカイブ・すべてのファイル", "Archives & Any File"),
                    subtitle: localized("ZIP、TAR、GZ 及任意扩展名本地文件", "ZIP、TAR、GZ 及任意副檔名本機檔案", "ZIP、TAR、GZ および任意のファイル", "ZIP, TAR, GZ, and any file format"),
                    onPrimaryTap: {
                        openDocumentPicker(types: [.item])
                    }
                )
            }
            .padding(.horizontal, 14)

            Spacer(minLength: 8)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(
            colorScheme == .dark
                ? Color(uiColor: .systemGroupedBackground)
                : Color(uiColor: .systemGroupedBackground)
        )
        .presentationDetents([.height(438)])
        .presentationDragIndicator(.visible)
        .presentationCornerRadius(28)
    }

    private var headerBar: some View {
        HStack(alignment: .center, spacing: 10) {
            VStack(alignment: .leading, spacing: 2) {
                Text(localized("添加附件", "新增附件", "添付ファイルを追加", "Add Attachment"))
                    .font(.system(size: 17, weight: .bold))
                    .foregroundColor(.primary)
                Text(localized("长按输入框 + 号可快捷引用 @ 上下文", "長按輸入框 + 號可快捷引用 @ 上下文", "入力欄の + 長押しで @ コンテキスト参照", "Long-press + in composer for @ context"))
                    .font(.system(size: 11.5))
                    .foregroundColor(.secondary)
                    .lineLimit(1)
            }
            Spacer(minLength: 6)
            HStack(spacing: 4) {
                Image(systemName: "lock.shield")
                    .font(.system(size: 10.5, weight: .semibold))
                Text(localized("隐私保护", "隱私保護", "プライバシー保護", "Privacy Safe"))
                    .font(.system(size: 11, weight: .semibold))
            }
            .foregroundColor(.indigo)
            .padding(.horizontal, 9)
            .padding(.vertical, 4.5)
            .background(Color.indigo.opacity(colorScheme == .dark ? 0.16 : 0.10))
            .clipShape(Capsule())
        }
    }

    @ViewBuilder
    private func attachmentRow(
        icon: String,
        tint: Color,
        title: String,
        subtitle: String,
        isDisabled: Bool = false,
        trailingActionTitle: String? = nil,
        trailingActionIcon: String? = nil,
        onPrimaryTap: @escaping () -> Void,
        onTrailingTap: (() -> Void)? = nil
    ) -> some View {
        HStack(spacing: 12) {
            Button(action: onPrimaryTap) {
                HStack(spacing: 12) {
                    ZStack {
                        RoundedRectangle(cornerRadius: 11, style: .continuous)
                            .fill(tint.opacity(colorScheme == .dark ? 0.18 : 0.12))
                            .frame(width: 40, height: 40)
                        Image(systemName: icon)
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundColor(isDisabled ? .secondary : tint)
                    }

                    VStack(alignment: .leading, spacing: 2.5) {
                        Text(title)
                            .font(.system(size: 14.5, weight: .semibold))
                            .foregroundColor(isDisabled ? .secondary : .primary)
                            .lineLimit(1)
                        Text(subtitle)
                            .font(.system(size: 12))
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                    }

                    Spacer(minLength: 4)

                    if trailingActionTitle == nil {
                        Image(systemName: "chevron.right")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(.secondary.opacity(0.55))
                    }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)

            if let actionTitle = trailingActionTitle, let onTrailingTap {
                Button(action: onTrailingTap) {
                    HStack(spacing: 4.5) {
                        if let actionIcon = trailingActionIcon {
                            Image(systemName: actionIcon)
                                .font(.system(size: 11.5, weight: .semibold))
                        }
                        Text(actionTitle)
                            .font(.system(size: 12, weight: .semibold))
                    }
                    .foregroundColor(tint)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6.5)
                    .background(tint.opacity(colorScheme == .dark ? 0.16 : 0.10))
                    .clipShape(Capsule())
                    .overlay(
                        Capsule()
                            .strokeBorder(tint.opacity(0.24), lineWidth: 0.7)
                    )
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
        .background(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Color(uiColor: .secondarySystemGroupedBackground))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.primary.opacity(colorScheme == .dark ? 0.08 : 0.05), lineWidth: 0.7)
        )
    }

    private func openDocumentPicker(types: [UTType]) {
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        let callback = onFilesPicked
        dismiss()
        SystemDocumentPickerBridge.shared.present(
            contentTypes: types,
            allowsMultipleSelection: true,
            onFilesPicked: callback
        )
    }

    private func localized(_ zhHans: String, _ zhHant: String, _ ja: String, _ en: String) -> String {
        switch AppUILanguage.current {
        case .zhHans: return zhHans
        case .zhHant: return zhHant
        case .ja: return ja
        case .en: return en
        }
    }
}

// MARK: - Native Thin Glass Button Style (原生薄玻璃按钮样式)

public struct NativeThinGlassButtonStyle: ButtonStyle {
    public var tintColor: Color

    public init(tintColor: Color = .indigo) {
        self.tintColor = tintColor
    }

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(
                ZStack {
                    Capsule()
                        .fill(.thinMaterial)
                    Capsule()
                        .fill(tintColor.opacity(configuration.isPressed ? 0.20 : 0.08))
                }
            )
            .overlay(
                Capsule()
                    .stroke(
                        tintColor.opacity(configuration.isPressed ? 0.35 : 0.22),
                        lineWidth: 0.8
                    )
            )
            .overlay(
                Capsule()
                    .stroke(Color.white.opacity(0.35), lineWidth: 0.5)
            )
            .shadow(
                color: tintColor.opacity(configuration.isPressed ? 0.04 : 0.12),
                radius: configuration.isPressed ? 2 : 6,
                x: 0,
                y: configuration.isPressed ? 1 : 2.5
            )
            .scaleEffect(configuration.isPressed ? 0.98 : 1.0)
            .opacity(configuration.isPressed ? 0.88 : 1.0)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }
}
