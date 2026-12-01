import Foundation
import Vision
import CoreImage
import CoreVideo
import AVFoundation
import ImageIO
import CoreText
import CoreGraphics

struct Config {
    var inputPath = ""
    var outputPath = ""
    var proofPath: String? = nil
    var proofFrame: Int = 20
    var quality: String = "accurate"
    var blurRadius: Double = 0.65
    var gamma: Double = 1.0
    var toe: Double = 0.01
    var fps: String = "30"
    var zeroLeftPx: Int = 0
    var zeroRightPx: Int = 0
    var keepMain: Bool = false
}

func keepLargestForegroundComponents(_ buf: UnsafeMutablePointer<UInt8>, width: Int, height: Int) {
    let step = 4
    let gw = (width + step - 1) / step
    let gh = (height + step - 1) / step
    var fg = [UInt8](repeating: 0, count: gw * gh)
    for by in 0..<gh {
        let y0 = by * step
        let y1 = min(height, y0 + step)
        for bx in 0..<gw {
            let x0 = bx * step
            let x1 = min(width, x0 + step)
            var m: UInt8 = 0
            for y in y0..<y1 {
                let row = y * width
                for x in x0..<x1 {
                    let v = buf[row + x]
                    if v > m { m = v }
                }
            }
            if m >= 20 { fg[by * gw + bx] = 1 }
        }
    }

    var labels = [Int32](repeating: 0, count: gw * gh)
    var counts: [Int] = [0]
    var queue: [Int] = []
    queue.reserveCapacity(16384)
    var curLabel: Int32 = 0

    for i in 0..<(gw * gh) {
        if fg[i] == 1 && labels[i] == 0 {
            curLabel += 1
            labels[i] = curLabel
            queue.removeAll(keepingCapacity: true)
            queue.append(i)
            var head = 0
            while head < queue.count {
                let idx = queue[head]
                head += 1
                let x = idx % gw
                let y = idx / gw
                if x > 0 {
                    let n = idx - 1
                    if fg[n] == 1 && labels[n] == 0 { labels[n] = curLabel; queue.append(n) }
                }
                if x + 1 < gw {
                    let n = idx + 1
                    if fg[n] == 1 && labels[n] == 0 { labels[n] = curLabel; queue.append(n) }
                }
                if y > 0 {
                    let n = idx - gw
                    if fg[n] == 1 && labels[n] == 0 { labels[n] = curLabel; queue.append(n) }
                }
                if y + 1 < gh {
                    let n = idx + gw
                    if fg[n] == 1 && labels[n] == 0 { labels[n] = curLabel; queue.append(n) }
                }
            }
            counts.append(queue.count)
        }
    }

    guard let maxCount = counts.max(), maxCount > 0 else { return }
    let minKeep = max(1, maxCount / 4)
    var keepBase = [UInt8](repeating: 0, count: gw * gh)
    for i in 0..<(gw * gh) {
        let lbl = Int(labels[i])
        if lbl > 0 && counts[lbl] >= minKeep {
            keepBase[i] = 1
        }
    }

    // Dilate by 3 blocks (~12px radius at 1080p) to preserve wispy hair tips & fingers
    var keepDil = [UInt8](repeating: 0, count: gw * gh)
    let r = 3
    for by in 0..<gh {
        let yMin = max(0, by - r)
        let yMax = min(gh - 1, by + r)
        for bx in 0..<gw {
            let xMin = max(0, bx - r)
            let xMax = min(gw - 1, bx + r)
            var found: UInt8 = 0
            outer: for ny in yMin...yMax {
                let row = ny * gw
                for nx in xMin...xMax {
                    if keepBase[row + nx] == 1 {
                        found = 1
                        break outer
                    }
                }
            }
            keepDil[by * gw + bx] = found
        }
    }

    for by in 0..<gh {
        let y0 = by * step
        let y1 = min(height, y0 + step)
        for bx in 0..<gw {
            if keepDil[by * gw + bx] == 0 {
                let x0 = bx * step
                let x1 = min(width, x0 + step)
                for y in y0..<y1 {
                    let row = y * width
                    for x in x0..<x1 {
                        buf[row + x] = 0
                    }
                }
            }
        }
    }
}

func parseArgs() -> Config {
    var cfg = Config()
    let args = Array(CommandLine.arguments.dropFirst())
    var positional: [String] = []
    var i = 0
    while i < args.count {
        let a = args[i]
        switch a {
        case "--proof":
            i += 1; if i < args.count { cfg.proofPath = args[i] }
        case "--proof-frame":
            i += 1; if i < args.count { cfg.proofFrame = Int(args[i]) ?? 20 }
        case "--quality":
            i += 1; if i < args.count { cfg.quality = args[i] }
        case "--blur":
            i += 1; if i < args.count { cfg.blurRadius = Double(args[i]) ?? 0.65 }
        case "--gamma":
            i += 1; if i < args.count { cfg.gamma = Double(args[i]) ?? 1.0 }
        case "--toe":
            i += 1; if i < args.count { cfg.toe = Double(args[i]) ?? 0.01 }
        case "--fps":
            i += 1; if i < args.count { cfg.fps = args[i] }
        case "--zero-left":
            i += 1; if i < args.count { cfg.zeroLeftPx = Int(args[i]) ?? 0 }
        case "--zero-right":
            i += 1; if i < args.count { cfg.zeroRightPx = Int(args[i]) ?? 0 }
        case "--keep-main":
            cfg.keepMain = true
        default:
            positional.append(a)
        }
        i += 1
    }
    if positional.count >= 2 {
        cfg.inputPath = positional[0]
        cfg.outputPath = positional[1]
    }
    return cfg
}

func renderTextBanner(width: Int, height: Int, text: String) -> CIImage? {
    let cs = CGColorSpace(name: CGColorSpace.sRGB)!
    guard let ctx = CGContext(
        data: nil, width: width, height: height,
        bitsPerComponent: 8, bytesPerRow: width * 4,
        space: cs,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { return nil }

    // Matte obsidian backdrop with subtle gold horizontal architectural rules
    ctx.setFillColor(red: 0.07, green: 0.07, blue: 0.08, alpha: 1.0)
    ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))

    ctx.setStrokeColor(red: 0.875, green: 0.675, blue: 0.282, alpha: 0.35)
    ctx.setLineWidth(2.0)
    for y in stride(from: 240, to: height - 200, by: 240) {
        ctx.move(to: CGPoint(x: 60, y: y))
        ctx.addLine(to: CGPoint(x: width - 60, y: y))
        ctx.strokePath()
    }

    // Giant behind-subject typography in champagne gold (#DFAC48) & ivory (#F5F6EE)
    let lines = text.split(separator: "\n").map(String.init)
    let font = CTFontCreateWithName("HelveticaNeue-CondensedBlack" as CFString, CGFloat(width) * 0.22, nil)
    for (idx, line) in lines.enumerated() {
        let color = idx == 0
            ? CGColor(red: 0.875, green: 0.675, blue: 0.282, alpha: 1.0)
            : CGColor(red: 0.96, green: 0.965, blue: 0.933, alpha: 1.0)
        let attrs: [NSAttributedString.Key: Any] = [
            NSAttributedString.Key(kCTFontAttributeName as String): font,
            NSAttributedString.Key(kCTForegroundColorAttributeName as String): color
        ]
        let attrStr = NSAttributedString(string: line, attributes: attrs)
        let ctLine = CTLineCreateWithAttributedString(attrStr)
        let bounds = CTLineGetBoundsWithOptions(ctLine, .useOpticalBounds)
        let x = (CGFloat(width) - bounds.width) * 0.5
        let y = CGFloat(height) * (0.64 - CGFloat(idx) * 0.14)
        ctx.textPosition = CGPoint(x: x, y: y)
        CTLineDraw(ctLine, ctx)
    }

    guard let cg = ctx.makeImage() else { return nil }
    return CIImage(cgImage: cg)
}

func saveProofComposite(
    origColorPB: CVPixelBuffer,
    maskCI: CIImage,
    outW: Int,
    outH: Int,
    proofPath: String
) throws {
    let srgbCtx = CIContext(options: [.useSoftwareRenderer: false])
    let extent = CGRect(x: 0, y: 0, width: outW, height: outH)
    let origCI = CIImage(cvPixelBuffer: origColorPB).cropped(to: extent)

    // Dimmed original background (35% luma) + gold monument typography + foreground cutout
    let dimBG = origCI.applyingFilter("CIColorControls", parameters: [
        kCIInputBrightnessKey: -0.25,
        kCIInputContrastKey: 1.05,
        kCIInputSaturationKey: 0.5
    ])

    let posterText = renderTextBanner(width: outW, height: outH, text: "NOBLE\nMAGNOLLIA") ?? dimBG
    let textOverDim = posterText.applyingFilter("CIColorMatrix", parameters: [
        "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 0.72)
    ]).composited(over: dimBG)

    guard let cutoutFilter = CIFilter(name: "CIBlendWithMask") else {
        throw NSError(domain: "Seg", code: 10, userInfo: [NSLocalizedDescriptionKey: "Missing CIBlendWithMask"])
    }
    cutoutFilter.setValue(origCI, forKey: kCIInputImageKey)
    cutoutFilter.setValue(textOverDim, forKey: kCIInputBackgroundImageKey)
    cutoutFilter.setValue(maskCI, forKey: kCIInputMaskImageKey)
    let compCI = (cutoutFilter.outputImage ?? origCI).cropped(to: extent)

    // Full frame composite on left (540x960), full grayscale matte on right (540x960) -> 1080x960 proof
    let maskRGB = maskCI.applyingFilter("CIColorMatrix", parameters: [
        "inputRVector": CIVector(x: 1, y: 0, z: 0, w: 0),
        "inputGVector": CIVector(x: 1, y: 0, z: 0, w: 0),
        "inputBVector": CIVector(x: 1, y: 0, z: 0, w: 0),
        "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 1)
    ]).cropped(to: extent)

    let halfScale = CGAffineTransform(scaleX: 0.5, y: 0.5)
    let leftScaled = compCI.transformed(by: halfScale)
    let rightScaled = maskRGB.transformed(by: halfScale)
        .transformed(by: CGAffineTransform(translationX: CGFloat(outW) * 0.5, y: 0))

    let divider = CIImage(color: CIColor(red: 0.875, green: 0.675, blue: 0.282, alpha: 1.0))
        .cropped(to: CGRect(x: CGFloat(outW) * 0.5 - 2, y: 0, width: 4, height: CGFloat(outH) * 0.5))

    let proofExtent = CGRect(x: 0, y: 0, width: outW, height: outH / 2)
    let proofCI = divider.composited(over: leftScaled.composited(over: rightScaled)).cropped(to: proofExtent)
    let cs = CGColorSpace(name: CGColorSpace.sRGB)!
    try srgbCtx.writePNGRepresentation(of: proofCI, to: URL(fileURLWithPath: proofPath), format: .RGBA8, colorSpace: cs)
}

func run() throws {
    let cfg = parseArgs()
    guard !cfg.inputPath.isEmpty, !cfg.outputPath.isEmpty else {
        fputs("Usage: segment_clip <input.mp4> <output_matte.mkv> [--quality accurate|balanced|fast] [--blur 0.65] [--gamma 1.0] [--toe 0.01] [--fps 30] [--proof out.png] [--proof-frame 20]\n", stderr)
        exit(2)
    }

    let url = URL(fileURLWithPath: cfg.inputPath)
    let asset = AVURLAsset(url: url)
    guard let track = asset.tracks(withMediaType: .video).first else {
        throw NSError(domain: "Seg", code: 1, userInfo: [NSLocalizedDescriptionKey: "No video track in \(cfg.inputPath)"])
    }

    let natural = track.naturalSize
    let outW = Int(natural.width)
    let outH = Int(natural.height)
    let t = track.preferredTransform
    let isIdentity = abs(t.a - 1) < 1e-4 && abs(t.b) < 1e-4 && abs(t.c) < 1e-4 && abs(t.d - 1) < 1e-4
    if !isIdentity {
        fputs("WARNING: preferredTransform is non-identity (\(t)); normalized upright clip expected.\n", stderr)
    }

    let reader = try AVAssetReader(asset: asset)
    let trackOutput = AVAssetReaderTrackOutput(track: track, outputSettings: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA
    ])
    trackOutput.alwaysCopiesSampleData = false
    reader.add(trackOutput)
    guard reader.startReading() else {
        throw NSError(domain: "Seg", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to start AVAssetReader: \(String(describing: reader.error))"])
    }

    // Launch FFmpeg lossless FFV1 gray encoder reading raw 8-bit 0..255 matte frames via pipe
    let outDir = URL(fileURLWithPath: cfg.outputPath).deletingLastPathComponent()
    try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

    let pipe = Pipe()
    let ffProc = Process()
    ffProc.executableURL = URL(fileURLWithPath: "/usr/bin/env")
    ffProc.arguments = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pixel_format", "gray",
        "-video_size", "\(outW)x\(outH)", "-framerate", cfg.fps,
        "-i", "pipe:0",
        "-c:v", "ffv1", "-level", "3", "-g", "1", "-pix_fmt", "gray",
        cfg.outputPath
    ]
    ffProc.standardInput = pipe.fileHandleForReading
    let errPipe = Pipe()
    ffProc.standardError = errPipe
    try ffProc.run()
    try pipe.fileHandleForReading.close()
    let ffStdin = pipe.fileHandleForWriting

    let req = VNGeneratePersonSegmentationRequest()
    switch cfg.quality {
    case "fast": req.qualityLevel = .fast
    case "balanced": req.qualityLevel = .balanced
    default: req.qualityLevel = .accurate
    }
    req.outputPixelFormat = kCVPixelFormatType_OneComponent8

    let seqHandler = VNSequenceRequestHandler()
    // Linear raw math context for mask scaling/blur/gamma (NO gamma curve distortion!)
    let linearCtx = CIContext(options: [
        .workingColorSpace: NSNull(),
        .outputColorSpace: NSNull(),
        .useSoftwareRenderer: false
    ])

    var grayPBOpt: CVPixelBuffer? = nil
    let pbAttrs: [String: Any] = [
        kCVPixelBufferCGImageCompatibilityKey as String: true,
        kCVPixelBufferCGBitmapContextCompatibilityKey as String: true
    ]
    CVPixelBufferCreate(kCFAllocatorDefault, outW, outH, kCVPixelFormatType_OneComponent8, pbAttrs as CFDictionary, &grayPBOpt)
    guard let grayPB = grayPBOpt else {
        throw NSError(domain: "Seg", code: 3, userInfo: [NSLocalizedDescriptionKey: "Cannot allocate output CVPixelBuffer"])
    }

    let extent = CGRect(x: 0, y: 0, width: outW, height: outH)
    var frameIdx = 0
    let tStart = CFAbsoluteTimeGetCurrent()
    let rowData = UnsafeMutablePointer<UInt8>.allocate(capacity: outW * outH)
    defer { rowData.deallocate() }

    while let sample = trackOutput.copyNextSampleBuffer() {
        guard let pb = CMSampleBufferGetImageBuffer(sample) else { continue }
        try autoreleasepool {
            try seqHandler.perform([req], on: pb, orientation: .up)
            guard let res = req.results?.first else {
                throw NSError(domain: "Seg", code: 4, userInfo: [NSLocalizedDescriptionKey: "Missing segmentation result at frame \(frameIdx)"])
            }
            let rawMaskPB = res.pixelBuffer
            var maskCI = CIImage(cvPixelBuffer: rawMaskPB, options: [.colorSpace: NSNull()])
            let sx = Double(outW) / maskCI.extent.width
            let sy = Double(outH) / maskCI.extent.height
            maskCI = maskCI
                .transformed(by: CGAffineTransform(scaleX: sx, y: sy))
                .cropped(to: extent)

            if cfg.blurRadius > 0.01 {
                maskCI = maskCI
                    .clampedToExtent()
                    .applyingFilter("CIGaussianBlur", parameters: [kCIInputRadiusKey: cfg.blurRadius])
                    .cropped(to: extent)
            }
            if cfg.toe > 0.0001 {
                let scale = 1.0 / (1.0 - cfg.toe)
                let bias = -cfg.toe * scale
                maskCI = maskCI
                    .applyingFilter("CIColorMatrix", parameters: [
                        "inputRVector": CIVector(x: scale, y: 0, z: 0, w: 0),
                        "inputGVector": CIVector(x: scale, y: 0, z: 0, w: 0),
                        "inputBVector": CIVector(x: scale, y: 0, z: 0, w: 0),
                        "inputBiasVector": CIVector(x: bias, y: bias, z: bias, w: 0)
                    ])
                    .applyingFilter("CIColorClamp", parameters: [
                        "inputMinComponents": CIVector(x: 0, y: 0, z: 0, w: 0),
                        "inputMaxComponents": CIVector(x: 1, y: 1, z: 1, w: 1)
                    ])
            } else {
                maskCI = maskCI
                    .applyingFilter("CIColorMatrix", parameters: [
                        "inputRVector": CIVector(x: 1, y: 0, z: 0, w: 0),
                        "inputGVector": CIVector(x: 1, y: 0, z: 0, w: 0),
                        "inputBVector": CIVector(x: 1, y: 0, z: 0, w: 0)
                    ])
            }
            if abs(cfg.gamma - 1.0) > 0.001 {
                maskCI = maskCI.applyingFilter("CIGammaAdjust", parameters: ["inputPower": cfg.gamma])
            }
            if cfg.zeroLeftPx > 0 {
                let blackLeft = CIImage(color: .black)
                    .cropped(to: CGRect(x: 0, y: 0, width: cfg.zeroLeftPx, height: outH))
                maskCI = blackLeft.composited(over: maskCI).cropped(to: extent)
            }
            if cfg.zeroRightPx > 0 {
                let blackRight = CIImage(color: .black)
                    .cropped(to: CGRect(x: outW - cfg.zeroRightPx, y: 0, width: cfg.zeroRightPx, height: outH))
                maskCI = blackRight.composited(over: maskCI).cropped(to: extent)
            }

            linearCtx.render(maskCI, to: grayPB)

            if let proofPath = cfg.proofPath, (frameIdx == 0 || frameIdx == cfg.proofFrame) {
                try saveProofComposite(origColorPB: pb, maskCI: maskCI, outW: outW, outH: outH, proofPath: proofPath)
            }

            CVPixelBufferLockBaseAddress(grayPB, .readOnly)
            if let base = CVPixelBufferGetBaseAddress(grayPB) {
                let strideBytes = CVPixelBufferGetBytesPerRow(grayPB)
                if strideBytes == outW {
                    memcpy(rowData, base, outW * outH)
                } else {
                    for y in 0..<outH {
                        memcpy(rowData.advanced(by: y * outW), base.advanced(by: y * strideBytes), outW)
                    }
                }
                if cfg.keepMain {
                    keepLargestForegroundComponents(rowData, width: outW, height: outH)
                }
                let data = Data(bytesNoCopy: rowData, count: outW * outH, deallocator: .none)
                try ffStdin.write(contentsOf: data)
            }
            CVPixelBufferUnlockBaseAddress(grayPB, .readOnly)
        }
        frameIdx += 1
    }

    try ffStdin.close()
    ffProc.waitUntilExit()
    let ffErrData = errPipe.fileHandleForReading.readDataToEndOfFile()
    if ffProc.terminationStatus != 0 {
        let msg = String(data: ffErrData, encoding: .utf8) ?? "unknown error"
        throw NSError(domain: "Seg", code: 5, userInfo: [NSLocalizedDescriptionKey: "FFmpeg failed (\(ffProc.terminationStatus)): \(msg)"])
    }

    let elapsed = CFAbsoluteTimeGetCurrent() - tStart
    let msPerFrame = frameIdx > 0 ? (elapsed * 1000.0 / Double(frameIdx)) : 0.0
    print(String(format: "SEG_DONE input=%@ output=%@ frames=%d size=%dx%d quality=%@ elapsed_s=%.2f ms_per_frame=%.1f",
                 url.lastPathComponent, URL(fileURLWithPath: cfg.outputPath).lastPathComponent,
                 frameIdx, outW, outH, cfg.quality, elapsed, msPerFrame))
}

do {
    try run()
} catch {
    fputs("ERROR: \(error)\n", stderr)
    exit(1)
}
