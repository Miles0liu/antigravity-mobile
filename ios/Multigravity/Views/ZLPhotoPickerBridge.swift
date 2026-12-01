import PhotosUI
import UIKit
import UniformTypeIdentifiers

/// Out-of-process system privacy photo picker bridge (`PHPickerViewController`).
/// Initialized strictly WITHOUT `PHPhotoLibrary.shared()` so iOS runs in sandboxed privacy mode
/// and never requests full or limited Photo Library read permissions.
@MainActor
public final class ZLPhotoPickerBridge: NSObject, PHPickerViewControllerDelegate {
    public static let shared = ZLPhotoPickerBridge()

    private var onImagesPicked: (([UIImage]) -> Void)?

    private override init() {
        super.init()
    }

    public func present(maxCount: Int = 10, onImagesPicked: @escaping ([UIImage]) -> Void) {
        guard maxCount > 0 else { return }
        self.onImagesPicked = onImagesPicked

        presentWhenReady { [weak self] topVC in
            guard let self else { return }
            var config = PHPickerConfiguration()
            config.filter = .images
            config.selectionLimit = maxCount
            config.selection = .ordered
            config.preferredAssetRepresentationMode = .current

            let picker = PHPickerViewController(configuration: config)
            picker.delegate = self
            topVC.present(picker, animated: true)
        }
    }

    nonisolated public func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        Task { @MainActor in
            picker.dismiss(animated: true)
            let callback = self.onImagesPicked
            self.onImagesPicked = nil
            guard !results.isEmpty, let callback else { return }

            let loaded = await Self.loadImagesInOrder(from: results)
            if !loaded.isEmpty {
                callback(loaded)
            }
        }
    }

    private static func loadImagesInOrder(from results: [PHPickerResult]) async -> [UIImage] {
        var indexed: [(Int, UIImage)] = []
        indexed.reserveCapacity(results.count)
        for (idx, item) in results.enumerated() {
            if let img = await loadSingleImage(from: item.itemProvider) {
                indexed.append((idx, img))
            }
        }
        return indexed.sorted { $0.0 < $1.0 }.map(\.1)
    }

    private static func loadSingleImage(from provider: NSItemProvider) async -> UIImage? {
        if provider.canLoadObject(ofClass: UIImage.self) {
            let objImage: UIImage? = await withCheckedContinuation { cont in
                var resumed = false
                _ = provider.loadObject(ofClass: UIImage.self) { object, _ in
                    if !resumed {
                        resumed = true
                        cont.resume(returning: object as? UIImage)
                    }
                }
            }
            if let objImage {
                return objImage
            }
        }
        if provider.hasItemConformingToTypeIdentifier(UTType.image.identifier) {
            return await withCheckedContinuation { cont in
                var resumed = false
                _ = provider.loadDataRepresentation(forTypeIdentifier: UTType.image.identifier) { data, _ in
                    if !resumed {
                        resumed = true
                        cont.resume(returning: data.flatMap(UIImage.init(data:)))
                    }
                }
            }
        }
        return nil
    }

    fileprivate func presentWhenReady(attempt: Int = 0, block: @escaping @MainActor (UIViewController) -> Void) {
        if let topVC = Self.stableTopViewController() {
            block(topVC)
        } else if attempt < 12 {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) { [weak self] in
                self?.presentWhenReady(attempt: attempt + 1, block: block)
            }
        }
    }

    static func stableTopViewController() -> UIViewController? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        let activeScene = scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first
        guard let window = activeScene?.windows.first(where: { $0.isKeyWindow }) ?? activeScene?.windows.first,
              var top = window.rootViewController else {
            return nil
        }
        while let presented = top.presentedViewController {
            if presented.isBeingDismissed {
                return nil
            }
            top = presented
        }
        if top.isBeingDismissed {
            return nil
        }
        return top
    }
}

/// Out-of-process system document picker bridge filtered by category `UTType`s.
@MainActor
public final class SystemDocumentPickerBridge: NSObject, UIDocumentPickerDelegate {
    public static let shared = SystemDocumentPickerBridge()

    private var onFilesPicked: (([URL]) -> Void)?

    private override init() {
        super.init()
    }

    public func present(
        contentTypes: [UTType],
        allowsMultipleSelection: Bool = true,
        onFilesPicked: @escaping ([URL]) -> Void
    ) {
        self.onFilesPicked = onFilesPicked
        let effectiveTypes = contentTypes.isEmpty ? [UTType.item] : contentTypes

        presentWhenReady { [weak self] topVC in
            guard let self else { return }
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: effectiveTypes, asCopy: true)
            picker.allowsMultipleSelection = allowsMultipleSelection
            picker.delegate = self
            topVC.present(picker, animated: true)
        }
    }

    nonisolated public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        Task { @MainActor in
            let callback = self.onFilesPicked
            self.onFilesPicked = nil
            guard !urls.isEmpty else { return }
            callback?(urls)
        }
    }

    nonisolated public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        Task { @MainActor in
            self.onFilesPicked = nil
        }
    }

    private func presentWhenReady(attempt: Int = 0, block: @escaping @MainActor (UIViewController) -> Void) {
        if let topVC = ZLPhotoPickerBridge.stableTopViewController() {
            block(topVC)
        } else if attempt < 12 {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) { [weak self] in
                self?.presentWhenReady(attempt: attempt + 1, block: block)
            }
        }
    }
}
