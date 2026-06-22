import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/user_role_provider.dart';
import '../../data/api_client.dart';
import 'home_screen.dart';

class SecurityLoginPage extends ConsumerStatefulWidget {
  const SecurityLoginPage({super.key});

  @override
  ConsumerState<SecurityLoginPage> createState() => _SecurityLoginPageState();
}

class _SecurityLoginPageState extends ConsumerState<SecurityLoginPage> {
  final _idController = TextEditingController();
  final _codeController = TextEditingController();

  bool _isLoading = false;

  Future<void> _initializeScanner() async {
    final securityId = _idController.text.trim();
    final gateCode = _codeController.text.trim();

    if (securityId.isEmpty || gateCode.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter Security ID and Gate Code')),
      );
      return;
    }

    setState(() => _isLoading = true);

    try {
      await ApiClient().securityLogin(securityId, gateCode);
      
      if (!mounted) return;
      ref.read(userRoleProvider.notifier).setRole(UserRole.security);
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (context) => const HomeScreen()),
        (route) => false,
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Login failed: ${e.toString()}'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  void dispose() {
    _idController.dispose();
    _codeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // A custom dark grid painter to match the high-tech matrix background
    return Scaffold(
      backgroundColor: const Color(0xFF0A1310), // Deep forest/black background
      body: CustomPaint(
        painter: GridPainter(),
        child: SafeArea(
          child: Column(
            children: [
              // Back Button Overlay
              Align(
                alignment: Alignment.centerLeft,
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16.0,
                    vertical: 8.0,
                  ),
                  child: IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(
                      Icons.arrow_back_ios_new,
                      color: Colors.white,
                      size: 20,
                    ),
                  ),
                ),
              ),

              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 24.0,
                    vertical: 16.0,
                  ),
                  child: Column(
                    children: [
                      const SizedBox(height: 24),

                      // Security Portal Header
                      const Text(
                        'SECURITY PORTAL',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 3.0,
                        ),
                      ),

                      const SizedBox(height: 64),

                      // Glowing Shield Logo
                      Container(
                        width: 120,
                        height: 120,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: const Color(0xFF2EED59).withAlpha(50),
                            width: 2,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: const Color(0xFF2EED59).withAlpha(20),
                              blurRadius: 40,
                              spreadRadius: 10,
                            ),
                          ],
                        ),
                        child: const Center(
                          child: Icon(
                            Icons
                                .local_police_outlined, // Shield-like tech icon
                            color: Color(0xFF2EED59),
                            size: 48,
                          ),
                        ),
                      ),

                      const SizedBox(height: 80),

                      // Inputs
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'SECURITY ID',
                            style: TextStyle(
                              color: Colors.white70,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.5,
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextField(
                            controller: _idController,
                            style: const TextStyle(color: Colors.white),
                            decoration: InputDecoration(
                              hintText: 'Enter 8-digit ID',
                              hintStyle: TextStyle(
                                color: Colors.white.withAlpha(70),
                                fontSize: 14,
                              ),
                              prefixIcon: Icon(
                                Icons.badge_outlined,
                                color: Colors.white.withAlpha(100),
                              ),
                              filled: true,
                              fillColor: Colors.black.withAlpha(
                                50,
                              ), // Transparent dark fill
                              contentPadding: const EdgeInsets.symmetric(
                                vertical: 20,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: BorderSide(
                                  color: Colors.white.withAlpha(30),
                                  width: 1,
                                ),
                              ),
                              focusedBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: const BorderSide(
                                  color: Color(0xFF2EED59),
                                  width: 1,
                                ),
                              ),
                            ),
                          ),

                          const SizedBox(height: 24),

                          const Text(
                            'GATE CODE',
                            style: TextStyle(
                              color: Colors.white70,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.5,
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextField(
                            controller: _codeController,
                            style: const TextStyle(color: Colors.white),
                            obscureText: true,
                            decoration: InputDecoration(
                              hintText: 'Enter Authorization Code',
                              hintStyle: TextStyle(
                                color: Colors.white.withAlpha(70),
                                fontSize: 14,
                              ),
                              prefixIcon: Icon(
                                Icons.dialpad,
                                color: Colors.white.withAlpha(100),
                              ),
                              suffixIcon: Icon(
                                Icons.visibility_outlined,
                                color: Colors.white.withAlpha(100),
                              ),
                              filled: true,
                              fillColor: Colors.black.withAlpha(50),
                              contentPadding: const EdgeInsets.symmetric(
                                vertical: 20,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: BorderSide(
                                  color: Colors.white.withAlpha(30),
                                  width: 1,
                                ),
                              ),
                              focusedBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: const BorderSide(
                                  color: Color(0xFF2EED59),
                                  width: 1,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              // Bottom Actions Spacer & Area
              Padding(
                padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
                child: Column(
                  children: [
                    SizedBox(
                      width: double.infinity,
                      height: 56,
                      child: ElevatedButton.icon(
                        onPressed: _isLoading ? null : _initializeScanner,
                        icon: _isLoading 
                            ? const SizedBox(
                                width: 20, 
                                height: 20, 
                                child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFF0A1310))
                              )
                            : const Icon(
                                Icons.qr_code_scanner,
                                color: Color(0xFF0A1310),
                                size: 20,
                              ),
                        label: Text(
                          _isLoading ? 'AUTHENTICATING...' : 'Initialize Scanner',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(
                            0xFF2EED59,
                          ), // Neon Green
                          foregroundColor: const Color(
                            0xFF0A1310,
                          ), // Deep Dark text on green
                          elevation: 8,
                          shadowColor: const Color(0xFF2EED59).withAlpha(50),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.lock_outline,
                          size: 12,
                          color: Colors.white.withAlpha(100),
                        ),
                        const SizedBox(width: 6),
                        Text(
                          'Encrypted Connection Active',
                          style: TextStyle(
                            fontSize: 11,
                            color: Colors.white.withAlpha(100),
                            letterSpacing: 0.5,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// Background Grid Painter for the tech aesthetic
class GridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    var paint = Paint()
      ..color = Colors.white
          .withAlpha(10) // Faint grid lines
      ..strokeWidth = 1.0;

    // Grid spacing
    double step = 40.0;

    // Draw vertical lines
    for (double i = 0; i < size.width; i += step) {
      canvas.drawLine(Offset(i, 0), Offset(i, size.height), paint);
    }

    // Draw horizontal lines
    for (double i = 0; i < size.height; i += step) {
      canvas.drawLine(Offset(0, i), Offset(size.width, i), paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) {
    return false;
  }
}
