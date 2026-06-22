import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../providers/scanner_provider.dart';
import 'manual_pass_entry_screen.dart';

class SecurityScanTab extends ConsumerStatefulWidget {
  const SecurityScanTab({super.key});

  @override
  ConsumerState<SecurityScanTab> createState() => _SecurityScanTabState();
}

class _SecurityScanTabState extends ConsumerState<SecurityScanTab> {
  late MobileScannerController controller;
  bool isFlashOn = false;

  @override
  void initState() {
    super.initState();
    controller = MobileScannerController(
      formats: const [BarcodeFormat.qrCode],
      detectionSpeed: DetectionSpeed.normal,
    );
  }

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scannerState = ref.watch(scannerProvider);

    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          // The Camera View
          MobileScanner(
            controller: controller,
            onDetect: (capture) {
              final List<Barcode> barcodes = capture.barcodes;
              if (barcodes.isNotEmpty) {
                final String? rawValue = barcodes.first.rawValue;
                ref.read(scannerProvider.notifier).processScan(rawValue);
              }
            },
          ),

          // Dark Overlay with Cutout
          Container(
            decoration: BoxDecoration(color: Colors.black.withAlpha(180)),
          ),

          SafeArea(
            child: Column(
              children: [
                // Top Action Bar
                Padding(
                  padding: const EdgeInsets.all(24.0),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Ready to Scan',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1.2,
                        ),
                      ),
                      IconButton(
                        icon: Icon(
                          isFlashOn ? Icons.flash_on : Icons.flash_off,
                          color: isFlashOn
                              ? const Color(0xFF0df26c)
                              : Colors.white,
                        ),
                        onPressed: () {
                          setState(() {
                            isFlashOn = !isFlashOn;
                          });
                          controller.toggleTorch();
                        },
                      ),
                    ],
                  ),
                ),

                const Spacer(),

                // Viewfinder Target (Stitch Glowing Green)
                Stack(
                  alignment: Alignment.center,
                  children: [
                    Container(
                      width: 250,
                      height: 250,
                      decoration: BoxDecoration(
                        color: Colors
                            .transparent, // Cutout area would go here in advanced clipping
                        border: Border.all(
                          color: const Color(0xFF0df26c),
                          width: 2,
                        ),
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF0df26c).withAlpha(40),
                            blurRadius: 30,
                            spreadRadius: 5,
                          ),
                        ],
                      ),
                    ),
                    // Simulated Laser Line
                    Container(
                      width: 230,
                      height: 2,
                      decoration: BoxDecoration(
                        color: const Color(0xFF0df26c),
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF0df26c),
                            blurRadius: 10,
                            spreadRadius: 2,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),

                const Spacer(),

                // Bottom Status Footer & Manual Entry Button
                Padding(
                  padding: const EdgeInsets.only(bottom: 32.0, left: 24.0, right: 24.0),
                  child: Column(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFF0df26c).withAlpha(20),
                          borderRadius: BorderRadius.circular(30),
                          border: Border.all(
                            color: const Color(0xFF0df26c).withAlpha(50),
                          ),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.center_focus_strong,
                              color: Color(0xFF0df26c),
                              size: 16,
                            ),
                            SizedBox(width: 8),
                            Text(
                              'Align QR Code in frame',
                              style: TextStyle(
                                color: Color(0xFF0df26c),
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      TextButton(
                        onPressed: () {
                          // Pause scanner while on manual entry
                          controller.stop();
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (ctx) => const ManualPassEntryScreen(),
                            ),
                          ).then((_) {
                            // Resume scanner when coming back
                            controller.start();
                          });
                        },
                        child: const Text(
                          'Manual Entry',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            decoration: TextDecoration.underline,
                            decorationColor: Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Logic Overlays (Stitch Granted / Denied Modal States)
          if (scannerState is ScannerSuccess)
            _buildResultOverlay(
              color: const Color(0xFF0df26c),
              icon: Icons.check_circle_outline,
              title: 'ACCESS GRANTED',
              guestName: scannerState.token.guestName,
            ),

          if (scannerState is ScannerError)
            _buildResultOverlay(
              color: Colors.redAccent,
              icon: Icons.error_outline,
              title: 'ACCESS DENIED',
              guestName: scannerState.message,
            ),

          if (scannerState is ScannerProcessing)
            Container(
              color: Colors.black87,
              child: const Center(
                child: CircularProgressIndicator(color: Color(0xFF0df26c)),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildResultOverlay({
    required Color color,
    required IconData icon,
    required String title,
    required String guestName,
  }) {
    // High fidelity result screen block matching Stitch
    return Container(
      color: Colors.black.withAlpha(240),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: color.withAlpha(20),
                shape: BoxShape.circle,
                border: Border.all(color: color.withAlpha(50), width: 2),
              ),
              child: Icon(icon, size: 100, color: color),
            ),
            const SizedBox(height: 32),
            Text(
              title,
              style: TextStyle(
                color: color,
                fontSize: 32,
                fontWeight: FontWeight.bold,
                letterSpacing: 2,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              guestName,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white70, fontSize: 20),
            ),
          ],
        ),
      ),
    );
  }
}
