import UIKit
import WebKit
import UniformTypeIdentifiers

// Light WebView shell (~1-2 MB IPA): it only opens the live game.
// WKAppBoundDomains (Info.plist) + limitsNavigationsToAppBoundDomains let the page register
// its service worker, so the game's own Offline Mode downloads the packs in the background,
// most important files first, and shows the progress in Offline Mode.
// It also exposes the FLNative bridge so the game can export saves to the Files app
// (Downloads) and import a JSON save with the system document picker.
class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler, UIDocumentPickerDelegate {
    private var webView: WKWebView!
    private var pendingImport = false
    private var tempExportURL: URL?

    override func viewDidLoad() {
        super.viewDidLoad()
        let bg = UIColor(red: 29.0 / 255.0, green: 58.0 / 255.0, blue: 107.0 / 255.0, alpha: 1.0)
        view.backgroundColor = bg

        let cfg = WKWebViewConfiguration()
        cfg.limitsNavigationsToAppBoundDomains = true
        cfg.allowsInlineMediaPlayback = true
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.defaultWebpagePreferences.allowsContentJavaScript = true
        let controller = WKUserContentController()
        controller.add(self, name: "FLNative")
        cfg.userContentController = controller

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

    // MARK: - Native save export / import bridge

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "FLNative", let body = message.body as? [String: Any] else { return }
        let action = body["action"] as? String ?? ""
        if action == "export" {
            let name = Self.safeName(body["filename"] as? String ?? "nabloolife-save.json")
            let content = body["content"] as? String ?? ""
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
            do {
                try content.write(to: url, atomically: true, encoding: .utf8)
                tempExportURL = url
                DispatchQueue.main.async {
                    let picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
                    picker.delegate = self
                    self.present(picker, animated: true)
                }
            } catch {
                reply("export", "ERR", nil)
            }
        } else if action == "import" {
            let types: [UTType] = [UTType.json, UTType.plainText, UTType.data]
            DispatchQueue.main.async {
                let picker = UIDocumentPickerViewController(forOpeningContentTypes: types, asCopy: true)
                picker.delegate = self
                self.pendingImport = true
                self.present(picker, animated: true)
            }
        }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        if pendingImport {
            pendingImport = false
            guard let url = urls.first else {
                reply("import", "CANCEL", nil)
                return
            }
            let access = url.startAccessingSecurityScopedResource()
            defer { if access { url.stopAccessingSecurityScopedResource() } }
            do {
                let data = try Data(contentsOf: url)
                reply("import", "OK", data.base64EncodedString())
            } catch {
                reply("import", "ERR", nil)
            }
        } else {
            if let url = tempExportURL {
                try? FileManager.default.removeItem(at: url)
                tempExportURL = nil
            }
            reply("export", "OK", nil)
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        if pendingImport {
            pendingImport = false
            reply("import", "CANCEL", nil)
        } else {
            reply("export", "CANCEL", nil)
        }
    }

    private static func safeName(_ name: String) -> String {
        let allowed = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-")
        var out = ""
        for u in name.unicodeScalars {
            if allowed.contains(u) {
                out.unicodeScalars.append(u)
            } else {
                out.append("_")
            }
        }
        if out.isEmpty || out.hasPrefix(".") { out = "nabloolife-save.json" }
        if !out.lowercased().hasSuffix(".json") { out += ".json" }
        return out
    }

    private func jsLiteral(_ s: String) -> String {
        if let data = try? JSONSerialization.data(withJSONObject: [s]),
           let json = String(data: data, encoding: .utf8), json.count >= 2 {
            return String(json.dropFirst().dropLast())
        }
        return "\"\""
    }

    private func reply(_ action: String, _ status: String, _ data: String?) {
        let payload = "window.__flNativeResult&&window.__flNativeResult(\(jsLiteral(action)),\(jsLiteral(status)),\(data == nil ? "null" : jsLiteral(data!)))"
        DispatchQueue.main.async { [weak self] in
            self?.webView?.evaluateJavaScript(payload, completionHandler: nil)
        }
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.top, .bottom] }
}
