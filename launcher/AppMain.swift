import AppKit
import Foundation

let officialBundleId = "com.google.antigravity"
let officialAppPath = "/Applications/Antigravity.app"
let helperPlist = FileManager.default.homeDirectoryForCurrentUser
    .appendingPathComponent("Library/LaunchAgents/local.agy-zh.auto.plist").path

func showFailure(_ message: String) {
    let application = NSApplication.shared
    application.setActivationPolicy(.accessory)
    application.activate(ignoringOtherApps: true)
    let alert = NSAlert()
    alert.messageText = "Antigravity 中文启动失败"
    alert.informativeText = message
    alert.alertStyle = .warning
    alert.addButton(withTitle: "好")
    alert.runModal()
}

// Behaves like the original icon: an already running app is only brought to the front.
func activateRunningApp() -> Bool {
    guard let running = NSRunningApplication.runningApplications(withBundleIdentifier: officialBundleId).first
    else { return false }
    running.activate(options: [.activateAllWindows])
    return true
}

// Opens the official app through LaunchServices with a loopback-only debugging port;
// the background helper attaches through DevToolsActivePort, so this entry exits at once.
func openWithLoopbackDebugging() -> Bool {
    let configuration = NSWorkspace.OpenConfiguration()
    configuration.arguments = ["--remote-debugging-port=0", "--remote-debugging-address=127.0.0.1"]
    configuration.activates = true
    let finished = DispatchSemaphore(value: 0)
    var failure: Error?
    NSWorkspace.shared.openApplication(at: URL(fileURLWithPath: officialAppPath),
                                       configuration: configuration) { _, error in
        failure = error
        finished.signal()
    }
    finished.wait()
    if let failure {
        showFailure("无法打开 Antigravity：\(failure.localizedDescription)")
        return false
    }
    return true
}

func runNodeLauncher() -> Int32 {
    let candidates = [
        "/opt/homebrew/opt/node@22/bin/node",
        "/opt/homebrew/bin/node",
        "/usr/local/bin/node"
    ]
    guard let node = candidates.first(where: { FileManager.default.isExecutableFile(atPath: $0) }),
          let resources = Bundle.main.resourceURL else {
        showFailure("请先安装 Node.js 22，再通过中文入口启动。")
        return 1
    }
    let log = FileManager.default.temporaryDirectory.appendingPathComponent("agy-zh-launcher.log")
    do {
        FileManager.default.createFile(atPath: log.path, contents: Data())
        let output = try FileHandle(forWritingTo: log)
        defer { try? output.close() }
        let process = Process()
        process.executableURL = URL(fileURLWithPath: node)
        process.arguments = [resources.appendingPathComponent("bin/agy-zh.mjs").path, "launch"]
        process.currentDirectoryURL = resources
        process.standardOutput = output
        process.standardError = output
        try process.run()
        process.waitUntilExit()
        if process.terminationStatus != 0 {
            let details = (try? String(contentsOf: log, encoding: .utf8))?
                .trimmingCharacters(in: .whitespacesAndNewlines)
            showFailure(details?.isEmpty == false ? details! : "启动未完成，请使用命令行入口查看详细原因。")
        }
        return process.terminationStatus
    } catch {
        showFailure("无法运行汉化启动器：\(error.localizedDescription)")
        return 1
    }
}

if activateRunningApp() { exit(0) }
if FileManager.default.fileExists(atPath: helperPlist) {
    exit(openWithLoopbackDebugging() ? 0 : 1)
}
exit(runNodeLauncher())
