import UIKit
import WebKit

// Light WebView shell (~1-2 MB IPA): it only opens the live game.
// WKAppBoundDomains (Info.plist) + limitsNavigationsToAppBoundDomains let the page register
// its service worker, so the game's own Offline Mode downloads the packs in the background,
// most important files first, and shows the progress in Offline Mode.
class GameViewController: UIViewController, WKNavigationDelegate {
    private var webView: WKWebView!

    override func viewDidLoad() {
        super.viewDidLoad()
        let bg = UIColor(red: 29.0 / 255.0, green: 58.0 / 255.0, blue: 107.0 / 255.0, alpha: 1.0)
        view.backgroundColor = bg

        let cfg = WKWebViewConfiguration()
        cfg.limitsNavigationsToAppBoundDomains = true
        cfg.allowsInlineMediaPlayback = true
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.defaultWebpagePreferences.allowsContentJavaScript = true

        webView = WKWebView(frame: view.bounds, configuration: cfg)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = bg
        webView.scrollView.bounces = false
        view.addSubview(webView)

        if let url = URL(string: "https://www.nabloolife.com/index.html?app=1") {
            webView.load(URLRequest(url: url))
        }
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.top, .bottom] }
}
