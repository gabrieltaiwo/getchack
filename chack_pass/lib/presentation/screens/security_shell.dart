import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'security/security_scanner_tab.dart';
import 'security/security_history_tab.dart';
import 'security/security_settings_tab.dart';
import '../providers/user_role_provider.dart';

class SecurityShell extends ConsumerStatefulWidget {
  const SecurityShell({super.key});

  @override
  ConsumerState<SecurityShell> createState() => _SecurityShellState();
}

class _SecurityShellState extends ConsumerState<SecurityShell> {
  int _currentIndex = 0;

  final List<Widget> _tabs = const [
    SecurityScannerTab(),
    SecurityHistoryTab(),
    SecuritySettingsTab(),
  ];

  @override
  Widget build(BuildContext context) {
    // Security tab uses dark mode aesthetics per Stitch
    return Scaffold(
      backgroundColor: Colors.black, // Dark mode base
      appBar: AppBar(
        title: const Text(
          'VisPass Security',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(
              Icons.swap_horiz,
              color: Color(0xFF0df26c),
            ), // Stitch green accent
            tooltip: 'Switch to Resident',
            onPressed: () {
              ref.read(userRoleProvider.notifier).toggleRole();
            },
          ),
        ],
      ),
      body: IndexedStack(index: _currentIndex, children: _tabs),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        backgroundColor: const Color(0xFF1A1A1A), // Darker grey for nav
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        selectedItemColor: const Color(0xFF0df26c), // Stitch green active
        unselectedItemColor: Colors.grey[600],
        showUnselectedLabels: true,
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.qr_code_scanner_outlined),
            activeIcon: Icon(Icons.qr_code_scanner),
            label: 'Scan',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.history_outlined),
            activeIcon: Icon(Icons.history),
            label: 'History',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.settings_outlined),
            activeIcon: Icon(Icons.settings),
            label: 'Settings',
          ),
        ],
      ),
    );
  }
}
