import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/scanner_provider.dart';

class ManualPassEntryScreen extends ConsumerStatefulWidget {
  const ManualPassEntryScreen({super.key});

  @override
  ConsumerState<ManualPassEntryScreen> createState() =>
      _ManualPassEntryScreenState();
}

class _ManualPassEntryScreenState extends ConsumerState<ManualPassEntryScreen> {
  String _pin = '';

  void _onKeyPress(String key) {
    if (key == '<') {
      if (_pin.isNotEmpty) {
        setState(() {
          _pin = _pin.substring(0, _pin.length - 1);
        });
      }
    } else {
      if (_pin.length < 6) {
        setState(() {
          _pin += key;
        });
      }
    }
  }

  void _verifyPass() {
    if (_pin.length == 6) {
      ref.read(scannerProvider.notifier).processManualPin(_pin);
    }
  }

  @override
  Widget build(BuildContext context) {
    final scannerState = ref.watch(scannerProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF111420), // Dark background
      body: Stack(
        children: [
          SafeArea(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // AppBar area
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
                  child: Row(
                    children: [
                      Container(
                        decoration: BoxDecoration(
                          color: const Color(0xFF1B2338),
                          shape: BoxShape.circle,
                        ),
                        child: IconButton(
                          icon: const Icon(Icons.arrow_back, color: Color(0xFF1152d4), size: 20),
                          onPressed: () => Navigator.of(context).pop(),
                        ),
                      ),
                      const Expanded(
                        child: Text(
                          'Manual Pass Entry',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 48), // Balance for back button
                    ],
                  ),
                ),
                
                const SizedBox(height: 32),
                
                // Numpad icon
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: const Color(0xFF16213D),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Text('123', style: TextStyle(color: Color(0xFF1152d4), fontWeight: FontWeight.bold)),
                ),
                
                const SizedBox(height: 24),
                
                // Title
                const Text(
                  'Enter Guest Pass Code',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Scan failed? Manually enter the 6-digit code\nbelow.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Colors.grey,
                    fontSize: 13,
                    height: 1.5,
                  ),
                ),
                
                const SizedBox(height: 40),
                
                // PIN input display
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: List.generate(7, (index) {
                    if (index == 3) {
                      return Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 8.0),
                        child: Container(width: 4, height: 4, decoration: const BoxDecoration(color: Colors.grey, shape: BoxShape.circle)),
                      );
                    }
                    
                    final pinIndex = index < 3 ? index : index - 1;
                    final hasValue = pinIndex < _pin.length;
                    
                    return Container(
                      margin: const EdgeInsets.symmetric(horizontal: 4),
                      width: 45,
                      height: 55,
                      decoration: BoxDecoration(
                        color: Colors.transparent,
                        border: Border.all(color: hasValue ? const Color(0xFF1B2338) : const Color(0xFF2A344A)),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      alignment: Alignment.center,
                      child: hasValue 
                          ? Text(_pin[pinIndex], style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold))
                          : Container(width: 6, height: 6, decoration: const BoxDecoration(color: Color(0xFF2A344A), shape: BoxShape.circle)),
                    );
                  }),
                ),
                
                const SizedBox(height: 24),
                const Text(
                  'Enter the code provided by the guest',
                  style: TextStyle(color: Colors.grey, fontSize: 13),
                ),
                
                const Spacer(),
                
                // Custom Keypad
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24.0),
                  child: Column(
                    children: [
                      _buildKeypadRow(['1', '2', '3']),
                      const SizedBox(height: 12),
                      _buildKeypadRow(['4', '5', '6']),
                      const SizedBox(height: 12),
                      _buildKeypadRow(['7', '8', '9']),
                      const SizedBox(height: 12),
                      _buildKeypadRow(['', '0', '<']),
                    ],
                  ),
                ),
                
                const SizedBox(height: 32),
                
                // Verify Pass Button
                Padding(
                  padding: const EdgeInsets.only(left: 24.0, right: 24.0, bottom: 32.0),
                  child: SizedBox(
                    width: double.infinity,
                    height: 56,
                    child: ElevatedButton.icon(
                      onPressed: _pin.length == 6 && scannerState is! ScannerProcessing ? _verifyPass : null,
                      icon: scannerState is ScannerProcessing
                          ? const SizedBox.shrink()
                          : const Icon(Icons.verified_user, color: Colors.white, size: 20),
                      label: scannerState is ScannerProcessing
                          ? const SizedBox(
                              height: 24,
                              width: 24,
                              child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                            )
                          : const Text(
                              'Verify Pass',
                              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                            ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1152d4),
                        disabledBackgroundColor: const Color(0xFF1152d4).withAlpha(100),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        elevation: 0,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          
          // Result Overlays overlayed on top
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
        ],
      ),
    );
  }

  Widget _buildKeypadRow(List<String> keys) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: keys.map((key) {
        if (key.isEmpty) {
          return const Expanded(child: SizedBox());
        }
        
        final isBackspace = key == '<';
        
        return Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 6.0),
            child: InkWell(
              onTap: () => _onKeyPress(key),
              borderRadius: BorderRadius.circular(16),
              child: Container(
                height: 65,
                decoration: BoxDecoration(
                  color: const Color(0xFF1B2338),
                  borderRadius: BorderRadius.circular(16),
                ),
                alignment: Alignment.center,
                child: isBackspace
                    ? const Icon(Icons.backspace, color: Colors.white, size: 20)
                    : Text(
                        key,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 24,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
  
  Widget _buildResultOverlay({
    required Color color,
    required IconData icon,
    required String title,
    required String guestName,
  }) {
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
