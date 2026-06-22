import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';
import '../../domain/entities/pass_token.dart';
import '../widgets/qr_pass_widget.dart';
import '../../data/repositories/security_repository_impl.dart';

class PassReadyScreen extends StatelessWidget {
  final PassToken token;

  const PassReadyScreen({super.key, required this.token});

  void _sharePass(BuildContext context) {
    final securityRepo = SecurityRepositoryImpl();
    final encryptedHash = securityRepo.encryptPass(token);

    final shareText =
        '''✅ *VisPass Gate Access* ✅
Guest: ${token.guestName}
Valid On: ${token.entryDate.toString().split(' ')[0]}

Show this secure code at the gate:
```
$encryptedHash
```
''';

    // ignore: deprecated_member_use
    Share.share(shareText, subject: 'Your VisPass Access Code');
  }

  void _copyToClipboard(BuildContext context, String text) {
    Clipboard.setData(ClipboardData(text: text)).then((_) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Row(
              children: const [
                Icon(Icons.check_circle, color: Colors.white, size: 18),
                SizedBox(width: 8),
                Text('Pass ID copied to clipboard'),
              ],
            ),
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
            ),
            backgroundColor: const Color(0xFF1A1F36),
            duration: const Duration(seconds: 2),
          ),
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    const primaryBlue = Color(0xFF1152d4);
    const darkSlate = Color(0xFF1A2B4C); // For text

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(
            Icons.arrow_back_ios_new,
            color: darkSlate,
            size: 20,
          ),
          onPressed: () => Navigator.of(
            context,
          ).pop(), // Will typically just pop back if navigating, but in our flow it might be first route
        ),
        title: const Text(
          'Share Pass',
          style: TextStyle(
            color: darkSlate,
            fontWeight: FontWeight.bold,
            fontSize: 18,
          ),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          // Step Progress Indicator
          Container(
            color: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Stack(
                  children: [
                    Container(
                      height: 2,
                      width: double.infinity,
                      color: primaryBlue.withAlpha(30),
                    ),
                    Container(
                      height: 2,
                      width: double.infinity, // Step 2 is full
                      color: primaryBlue,
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const Text(
                  'STEP 2 OF 2: SHARE PASS',
                  style: TextStyle(
                    color: primaryBlue,
                    fontSize: 10,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 1.5,
                  ),
                ),
                const SizedBox(height: 4),
              ],
            ),
          ),

          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                children: [
                  // Success Chip
                  Container(
                    margin: const EdgeInsets.only(bottom: 24),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFE8F5E9), // Light green bg
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: const [
                        Icon(
                          Icons.check_circle_outline,
                          color: Color(0xFF2E7D32),
                          size: 16,
                        ),
                        SizedBox(width: 8),
                        Text(
                          'Pass Generated Successfully',
                          style: TextStyle(
                            color: Color(0xFF2E7D32),
                            fontWeight: FontWeight.w600,
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),

                  // The Main Pass Card
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withAlpha(5),
                          blurRadius: 20,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      children: [
                        // The QR Widget container replaces the image placeholder
                        Container(
                          width: double.infinity,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: Colors.grey.shade100,
                              width: 2,
                            ),
                          ),
                          padding: const EdgeInsets.all(16),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 48),
                            decoration: BoxDecoration(
                              color: const Color(
                                0xFF2D4B48,
                              ), // Dark rich green background for QR
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Center(child: QrPassWidget(token: token)),
                          ),
                        ),

                        const SizedBox(height: 32),
                        
                        // Pass ID Display Area
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 24,
                            vertical: 16,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF8F9FB),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: Colors.grey.shade200,
                            ),
                          ),
                          child: Stack(
                            children: [
                              Column(
                                children: [
                                  const Text(
                                    'PASS ID',
                                    style: TextStyle(
                                      color: Color(0xFF9E9E9E),
                                      fontSize: 10,
                                      fontWeight: FontWeight.w800,
                                      letterSpacing: 1.5,
                                    ),
                                  ),
                                  const SizedBox(height: 8),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(
                                        '${token.id.substring(0, 3)} - ${token.id.substring(3)}',
                                        style: const TextStyle(
                                          color: Color(0xFF1A2B4C),
                                          fontSize: 28,
                                          fontWeight: FontWeight.w900,
                                          letterSpacing: 4.0,
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                              Positioned(
                                top: 0,
                                right: 0,
                                child: Material(
                                  color: Colors.transparent,
                                  child: InkWell(
                                    onTap: () => _copyToClipboard(context, token.id),
                                    borderRadius: BorderRadius.circular(8),
                                    child: Padding(
                                      padding: const EdgeInsets.all(4.0),
                                      child: Icon(
                                        Icons.copy_all_rounded,
                                        size: 18,
                                        color: Colors.grey.shade400,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        
                        const SizedBox(height: 32),
                        const Divider(color: Color(0xFFF0F0F0), thickness: 1),
                        const SizedBox(height: 24),

                        // Formatted Text Data
                        _buildDataRow(
                          'GUEST NAME',
                          token.guestName,
                          isBold: true,
                        ),
                        const SizedBox(height: 16),
                        _buildDataRow('VISIT TYPE', 'Guest', isPill: true),
                        const SizedBox(height: 16),
                        _buildDataRow(
                          'VALID UNTIL',
                          '${_formatDate(token.entryDate)}, ${_formatTime(token.entryDate)}',
                          isBold: true,
                        ),
                        const SizedBox(height: 8),
                      ],
                    ),
                  ),

                  const SizedBox(height: 40),
                  const Text(
                    'Share this QR code with your guest. They will\nneed to present it at the main security gate for\nentry.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: Colors.grey,
                      fontSize: 13,
                      height: 1.5,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Bottom Footer Area
          Container(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
            decoration: const BoxDecoration(
              color: Colors.transparent, // Background shows through
            ),
            child: Column(
              children: [
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton.icon(
                    onPressed: () => _sharePass(context),
                    icon: const Icon(
                      Icons.send_rounded,
                      color: Colors.white,
                      size: 20,
                    ),
                    label: const Text(
                      'Share via WhatsApp or Text Message',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryBlue,
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                TextButton(
                  onPressed: () {
                    Navigator.of(context).popUntil((route) => route.isFirst);
                  },
                  child: const Text(
                    'Done, Go to Dashboard',
                    style: TextStyle(
                      color: primaryBlue,
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDataRow(
    String label,
    String value, {
    bool isBold = false,
    bool isPill = false,
  }) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: const TextStyle(
            color: Color(0xFF9E9E9E),
            fontSize: 12,
            fontWeight: FontWeight.w700,
            letterSpacing: 1.0,
          ),
        ),
        if (isPill)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: const Color(0xFF1152d4).withAlpha(15),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              value,
              style: const TextStyle(
                color: Color(0xFF1152d4),
                fontWeight: FontWeight.bold,
                fontSize: 13,
              ),
            ),
          )
        else
          Text(
            value,
            style: TextStyle(
              color: const Color(0xFF1A2B4C),
              fontSize: 15,
              fontWeight: isBold ? FontWeight.bold : FontWeight.w600,
            ),
          ),
      ],
    );
  }

  String _formatDate(DateTime date) {
    // Simple mock formatting for the assignment, normally use intl package
    final now = DateTime.now();
    if (date.year == now.year &&
        date.month == now.month &&
        date.day == now.day) {
      return 'Today';
    }
    return '${date.month}/${date.day}/${date.year}';
  }

  String _formatTime(DateTime date) {
    final hour = date.hour > 12
        ? date.hour - 12
        : (date.hour == 0 ? 12 : date.hour);
    final period = date.hour >= 12 ? 'PM' : 'AM';
    final minuteStr = date.minute.toString().padLeft(2, '0');
    return '$hour:$minuteStr $period';
  }
}
