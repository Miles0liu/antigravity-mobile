import SwiftUI
import UIKit
import ObjectiveC.runtime

// MARK: - Interactive Swipe-Back Support

private var systemEdgePopDelegateKey: UInt8 = 0
private var systemContentPopDelegateKey: UInt8 = 0

private final class WeakGestureDelegateBox: NSObject {
    weak var delegate: UIGestureRecognizerDelegate?

    init(_ delegate: UIGestureRecognizerDelegate) {
        self.delegate = delegate
    }
}

final class SwipeBackHookView: UIView {
    weak var coordinator: SwipeBackEnabler.Coordinator?
    var isSplitDetail: Bool = false
    var onPushTransitionComplete: (() -> Void)?
    private var hasNotifiedPushComplete = false
    
    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window != nil {
            configure()
            observePushTransitionIfNeeded()
        }
    }
    
    override func didMoveToSuperview() {
        super.didMoveToSuperview()
        if superview != nil {
            configure()
        }
    }

    private func observePushTransitionIfNeeded() {
        guard !hasNotifiedPushComplete, onPushTransitionComplete != nil else { return }
        if let tc = nearestViewController?.transitionCoordinator ?? nearestNavigationController?.transitionCoordinator {
            hasNotifiedPushComplete = true
            tc.animate(alongsideTransition: nil) { [weak self] context in
                guard !context.isCancelled else { return }
                DispatchQueue.main.async {
                    self?.onPushTransitionComplete?()
                }
            }
            return
        }
        // If SwiftUI attaches the view 1 tick before UIKit wires the transitionCoordinator, re-check once on next main turn.
        DispatchQueue.main.async { [weak self] in
            guard let self, !self.hasNotifiedPushComplete, self.window != nil, self.onPushTransitionComplete != nil else { return }
            self.hasNotifiedPushComplete = true
            if let tc = self.nearestViewController?.transitionCoordinator ?? self.nearestNavigationController?.transitionCoordinator {
                tc.animate(alongsideTransition: nil) { [weak self] context in
                    guard !context.isCancelled else { return }
                    DispatchQueue.main.async {
                        self?.onPushTransitionComplete?()
                    }
                }
            } else if self.isSplitDetail {
                self.onPushTransitionComplete?()
            } else {
                // Fallback for non-split push without an exposed coordinator: wait for standard 0.36s push curve.
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.36) { [weak self] in
                    self?.onPushTransitionComplete?()
                }
            }
        }
    }
    
    func configure() {
        guard let nav = nearestNavigationController, let coordinator else { return }
        coordinator.navigationController = nav
        coordinator.hostView = self
        install(on: nav, coordinator: coordinator)
        
        if let topVC = nearestViewController {
            topVC.navigationItem.hidesBackButton = true
            topVC.navigationController?.navigationBar.topItem?.hidesBackButton = true
        }
        
        DispatchQueue.main.async { [weak self, weak nav] in
            guard let self, let nav, let coordinator = self.coordinator else { return }
            guard nav.topViewController === self.nearestViewController else { return }
            self.install(on: nav, coordinator: coordinator)
            if let topVC = self.nearestViewController {
                topVC.navigationItem.hidesBackButton = true
                topVC.navigationController?.navigationBar.topItem?.hidesBackButton = true
            }
        }
    }

    private func install(on nav: UINavigationController, coordinator: SwipeBackEnabler.Coordinator) {
        if let edgePop = nav.interactivePopGestureRecognizer {
            if let current = edgePop.delegate, current !== coordinator {
                if !(current is SwipeBackEnabler.Coordinator) {
                    objc_setAssociatedObject(
                        nav,
                        &systemEdgePopDelegateKey,
                        WeakGestureDelegateBox(current),
                        .OBJC_ASSOCIATION_RETAIN_NONATOMIC
                    )
                }
                coordinator.previousEdgeDelegate = current
            }
            edgePop.isEnabled = true
            edgePop.delegate = coordinator
        }

        if #available(iOS 26.0, *), let contentPop = nav.interactiveContentPopGestureRecognizer {
            if let current = contentPop.delegate, current !== coordinator {
                if !(current is SwipeBackEnabler.Coordinator) {
                    objc_setAssociatedObject(
                        nav,
                        &systemContentPopDelegateKey,
                        WeakGestureDelegateBox(current),
                        .OBJC_ASSOCIATION_RETAIN_NONATOMIC
                    )
                }
                coordinator.previousContentDelegate = current
            }
            contentPop.isEnabled = true
            contentPop.delegate = coordinator
        }
    }
}

struct SwipeBackEnabler: UIViewRepresentable {
    var isDisabled: Bool = false
    var isSplitDetail: Bool = false
    var onPushTransitionComplete: (() -> Void)? = nil

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }
    
    func makeUIView(context: Context) -> SwipeBackHookView {
        let view = SwipeBackHookView()
        view.isUserInteractionEnabled = false
        view.backgroundColor = .clear
        context.coordinator.isDisabled = isDisabled
        view.coordinator = context.coordinator
        view.isSplitDetail = isSplitDetail
        view.onPushTransitionComplete = onPushTransitionComplete
        DispatchQueue.main.async {
            view.configure()
        }
        return view
    }
    
    func updateUIView(_ uiView: SwipeBackHookView, context: Context) {
        context.coordinator.isDisabled = isDisabled
        uiView.coordinator = context.coordinator
        uiView.isSplitDetail = isSplitDetail
        uiView.onPushTransitionComplete = onPushTransitionComplete
        if let nav = context.coordinator.navigationController {
            guard nav.topViewController === uiView.nearestViewController else { return }
            let edgeNeedsFix = nav.interactivePopGestureRecognizer?.delegate !== context.coordinator
                || nav.interactivePopGestureRecognizer?.isEnabled != true
            let contentNeedsFix: Bool
            if #available(iOS 26.0, *) {
                contentNeedsFix = nav.interactiveContentPopGestureRecognizer?.delegate !== context.coordinator
                    || nav.interactiveContentPopGestureRecognizer?.isEnabled != true
            } else {
                contentNeedsFix = false
            }
            if edgeNeedsFix || contentNeedsFix {
                uiView.configure()
            }
        } else {
            uiView.configure()
        }
    }

    static func dismantleUIView(_ uiView: SwipeBackHookView, coordinator: Coordinator) {
        guard let nav = coordinator.navigationController else { return }
        if let edgePop = nav.interactivePopGestureRecognizer, edgePop.delegate === coordinator {
            edgePop.delegate = resolvedRestoreDelegate(
                previous: coordinator.previousEdgeDelegate,
                excluding: coordinator,
                systemKey: &systemEdgePopDelegateKey,
                on: nav
            )
        }
        if #available(iOS 26.0, *), let contentPop = nav.interactiveContentPopGestureRecognizer, contentPop.delegate === coordinator {
            contentPop.delegate = resolvedRestoreDelegate(
                previous: coordinator.previousContentDelegate,
                excluding: coordinator,
                systemKey: &systemContentPopDelegateKey,
                on: nav
            )
        }
    }

    private static func resolvedRestoreDelegate(
        previous: UIGestureRecognizerDelegate?,
        excluding coordinator: Coordinator,
        systemKey: UnsafeRawPointer,
        on nav: UINavigationController
    ) -> UIGestureRecognizerDelegate? {
        let systemDelegate = (objc_getAssociatedObject(nav, systemKey) as? WeakGestureDelegateBox)?.delegate
        guard let previous, previous !== coordinator else {
            return systemDelegate
        }
        if let prevCoord = previous as? Coordinator, prevCoord.hostView?.window == nil {
            return systemDelegate
        }
        return previous
    }
    
    class Coordinator: NSObject, UIGestureRecognizerDelegate {
        /// Leading-edge bezel hit zone (pt) that preserves forgiving diagonal swipe tolerance (~49°).
        /// Touches anywhere else in the chat content area use iOS 26+'s official native
        /// `interactiveContentPopGestureRecognizer` with stricter horizontal-intent gating
        /// (matching Apple Messages' full-screen right-swipe-to-pop behavior).
        private static let leadingEdgeWidth: CGFloat = 36

        weak var navigationController: UINavigationController?
        weak var hostView: SwipeBackHookView?
        weak var previousEdgeDelegate: UIGestureRecognizerDelegate?
        weak var previousContentDelegate: UIGestureRecognizerDelegate?
        var isDisabled: Bool = false
        private var contentTouchDownTime: CFTimeInterval = 0
        private var contentTouchStartedInLeadingEdge: Bool = false

        private func isContentPop(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
            if #available(iOS 26.0, *) {
                return gestureRecognizer === navigationController?.interactiveContentPopGestureRecognizer
            }
            return false
        }

        private func isSiblingPop(_ other: UIGestureRecognizer, of gestureRecognizer: UIGestureRecognizer) -> Bool {
            guard let nav = navigationController else { return false }
            if other === nav.interactivePopGestureRecognizer && other !== gestureRecognizer {
                return true
            }
            if #available(iOS 26.0, *), other === nav.interactiveContentPopGestureRecognizer && other !== gestureRecognizer {
                return true
            }
            return false
        }

        private func isPointInExcludedRegion(_ point: CGPoint, in nav: UINavigationController) -> Bool {
            guard let navWindow = nav.view.window else { return false }
            let scopeRoot = nav.topViewController?.view ?? nav.view
            for region in SwipeBackExclusionRegionView.activeRegions.allObjects {
                guard region.isExclusionActive,
                      !region.isHidden,
                      region.alpha > 0.01,
                      region.window === navWindow,
                      region.bounds.width > 0,
                      region.bounds.height > 0,
                      let scopeRoot,
                      region.isDescendant(of: scopeRoot) else {
                    continue
                }
                let rectInNav = region.convert(region.bounds, to: nav.view)
                if rectInNav.contains(point) {
                    return true
                }
            }
            return false
        }

        private func isScrollViewAtLeadingEdge(_ scrollView: UIScrollView, isRTL: Bool) -> Bool {
            if isRTL {
                let maxOffsetX = max(
                    -scrollView.adjustedContentInset.left,
                    scrollView.contentSize.width - scrollView.bounds.width + scrollView.adjustedContentInset.right
                )
                return scrollView.contentOffset.x >= maxOffsetX - 1
            } else {
                let minOffsetX = -scrollView.adjustedContentInset.left
                return scrollView.contentOffset.x <= minOffsetX + 1
            }
        }

        private func hasBlockingInteractiveContainer(at point: CGPoint, in rootView: UIView, isRTL: Bool) -> Bool {
            var current: UIView? = rootView.hitTest(point, with: nil)
            while let view = current, view !== rootView {
                if view is UITextView
                    || view is UITextField
                    || view is UISlider
                    || view is UISwitch
                    || view is UISegmentedControl
                    || view is ChipLongPressSlideGestureOverlay.ChipGestureHostView {
                    return true
                }
                let className = String(describing: type(of: view))
                if className.contains("WKWebView") || className.contains("WKContentView") {
                    return true
                }
                if let scrollView = view as? UIScrollView, scrollView.isScrollEnabled {
                    let canScrollHorizontally = scrollView.contentSize.width > scrollView.bounds.width + 1
                    if canScrollHorizontally && !isScrollViewAtLeadingEdge(scrollView, isRTL: isRTL) {
                        return true
                    }
                }
                current = view.superview
            }
            return false
        }

        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
            guard !isDisabled,
                  let nav = navigationController,
                  nav.viewControllers.count > 1 else {
                return false
            }
            if isContentPop(gestureRecognizer) {
                let loc = touch.location(in: nav.view)
                let isRTL = nav.view.effectiveUserInterfaceLayoutDirection == .rightToLeft
                let leadingDistance = isRTL ? (nav.view.bounds.width - loc.x) : loc.x
                guard leadingDistance >= 0 else {
                    return false
                }
                if !nav.isNavigationBarHidden && loc.y <= nav.navigationBar.frame.maxY {
                    return false
                }
                let startedInLeadingEdge = leadingDistance <= Self.leadingEdgeWidth
                if !startedInLeadingEdge && isPointInExcludedRegion(loc, in: nav) {
                    return false
                }
                if hasBlockingInteractiveContainer(at: loc, in: nav.view, isRTL: isRTL) {
                    return false
                }
                contentTouchStartedInLeadingEdge = startedInLeadingEdge
                contentTouchDownTime = CACurrentMediaTime()
            }
            return true
        }
        
        func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
            guard !isDisabled,
                  let nav = navigationController,
                  nav.viewControllers.count > 1,
                  nav.transitionCoordinator == nil,
                  gestureRecognizer.numberOfTouches <= 1 else {
                return false
            }
            let contentPop = isContentPop(gestureRecognizer)
            if contentPop,
               contentTouchDownTime > 0,
               CACurrentMediaTime() - contentTouchDownTime > 0.35 {
                // Ignore long-press-then-drag gestures (e.g. context menus or slide pickers).
                return false
            }
            if let pan = gestureRecognizer as? UIPanGestureRecognizer {
                let isRTL = nav.view.effectiveUserInterfaceLayoutDirection == .rightToLeft
                let velocity = pan.velocity(in: nav.view)
                let translation = pan.translation(in: nav.view)
                // Leading-edge touches keep forgiving diagonal tolerance (~49°); full-screen content-area
                // swipes require clear horizontal leading-to-trailing intent (~31°) so angled vertical
                // chat scrolling never triggers an accidental pop.
                let maxVelocitySlope: CGFloat = (!contentPop || contentTouchStartedInLeadingEdge) ? 1.15 : 0.6
                let maxTranslationSlope: CGFloat = (!contentPop || contentTouchStartedInLeadingEdge) ? 1.2 : 0.7

                if velocity != .zero {
                    let forwardVelocity = isRTL ? -velocity.x : velocity.x
                    if forwardVelocity <= 0 || abs(velocity.y) > forwardVelocity * maxVelocitySlope {
                        return false
                    }
                }
                if hypot(translation.x, translation.y) > 4 {
                    let forwardTranslation = isRTL ? -translation.x : translation.x
                    if forwardTranslation <= 0 || abs(translation.y) > forwardTranslation * maxTranslationSlope {
                        return false
                    }
                }
            }
            return true
        }
        
        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
            if isSiblingPop(otherGestureRecognizer, of: gestureRecognizer) {
                return false
            }
            // Prevent UIScrollView from scrolling concurrently while an interactive pop is active.
            if otherGestureRecognizer is UIPanGestureRecognizer && otherGestureRecognizer.view is UIScrollView {
                return false
            }
            // Never run concurrently with an active long press (context menu / slide picker).
            if otherGestureRecognizer is UILongPressGestureRecognizer,
               otherGestureRecognizer.state == .began || otherGestureRecognizer.state == .changed {
                return false
            }
            // Allow SwiftUI's internal responder/relationship recognizers (notably UIKitResponderGestureRecognizer,
            // which enters .began on touch-down before edge/content pop crosses its pan threshold).
            // Returning false unconditionally blocks interactive pop from starting on iOS 26/27.
            return true
        }

        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldBeRequiredToFailBy otherGestureRecognizer: UIGestureRecognizer) -> Bool {
            guard let scrollView = otherGestureRecognizer.view as? UIScrollView,
                  otherGestureRecognizer === scrollView.panGestureRecognizer else {
                return false
            }
            if !isContentPop(gestureRecognizer) {
                return true
            }
            let canScrollHorizontally = scrollView.contentSize.width > scrollView.bounds.width + 1
            if !canScrollHorizontally {
                return true
            }
            // When a horizontally scrollable container (e.g. code block or Markdown table) rests at
            // its leading edge, let content-pop evaluate first so rightward swipes pop cleanly
            // instead of dead-end rubber-banding, while leftward swipes immediately fail content-pop.
            let isRTL = (navigationController?.view.effectiveUserInterfaceLayoutDirection ?? .leftToRight) == .rightToLeft
            return isScrollViewAtLeadingEdge(scrollView, isRTL: isRTL)
        }
    }
}

/// Zero-overhead non-interactive marker view tracking subregions (such as the bottom composer bar
/// or a paged carousel past page 0) that should opt out of mid-screen `interactiveContentPopGestureRecognizer`.
/// Leading-edge bezel swipes (`<= 36pt`) remain unaffected unless `SwipeBackEnabler.isDisabled` is true.
final class SwipeBackExclusionRegionView: UIView {
    static let activeRegions = NSHashTable<SwipeBackExclusionRegionView>.weakObjects()
    var isExclusionActive: Bool = true

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window != nil {
            Self.activeRegions.add(self)
        } else {
            Self.activeRegions.remove(self)
        }
    }
}

private struct SwipeBackExclusionRegionRepresentable: UIViewRepresentable {
    let isActive: Bool

    func makeUIView(context: Context) -> SwipeBackExclusionRegionView {
        let view = SwipeBackExclusionRegionView()
        view.isUserInteractionEnabled = false
        view.backgroundColor = .clear
        view.isExclusionActive = isActive
        return view
    }

    func updateUIView(_ uiView: SwipeBackExclusionRegionView, context: Context) {
        uiView.isExclusionActive = isActive
    }
}

extension View {
    /// Excludes this view's live bounding rect from mid-screen full-content swipe-back (`iOS 26+`).
    func excludeFromContentSwipeBack(isActive: Bool = true) -> some View {
        background(
            SwipeBackExclusionRegionRepresentable(isActive: isActive)
                .allowsHitTesting(false)
        )
    }
}

private extension UIView {
    var nearestViewController: UIViewController? {
        var responder: UIResponder? = self
        while let next = responder?.next {
            if let vc = next as? UIViewController {
                return vc
            }
            responder = next
        }
        return nil
    }
    
    var nearestNavigationController: UINavigationController? {
        var responder: UIResponder? = self
        while let next = responder?.next {
            if let nav = next as? UINavigationController {
                return nav
            }
            if let vc = next as? UIViewController, let nav = vc.navigationController {
                return nav
            }
            responder = next
        }
        return nil
    }
}
