import 'package:flutter/material.dart';

class SecuritySettingsTab extends StatelessWidget {
  const SecuritySettingsTab({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black, // Dark mode base
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Settings',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 32),

              // Officer Profile Header
              Row(
                children: [
                  CircleAvatar(
                    radius: 30,
                    backgroundColor: const Color(0xFF0df26c).withAlpha(30),
                    child: const Icon(
                      Icons.security,
                      color: Color(0xFF0df26c),
                      size: 30,
                    ),
                  ),
                  const SizedBox(width: 16),
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Officer J. Miller',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Badge ID: #4429-0',
                        style: TextStyle(color: Colors.grey, fontSize: 14),
                      ),
                    ],
                  ),
                ],
              ),

              const SizedBox(height: 40),

              // Device & Scanner Section
              _buildSectionHeader('Device & Scanner'),
              const SizedBox(height: 16),
              _buildSettingsCard(
                children: [
                  _buildSettingsTile(
                    icon: Icons.straighten,
                    title: 'Scanner Calibration',
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.flashlight_on,
                    title: 'Flashlight Preferences',
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.volume_up,
                    title: 'Notification Sounds',
                  ),
                ],
              ),

              const SizedBox(height: 32),

              // Security Section
              _buildSectionHeader('Security'),
              const SizedBox(height: 16),
              _buildSettingsCard(
                children: [
                  _buildSettingsTile(
                    icon: Icons.badge,
                    title: 'Security ID Info',
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.logout,
                    title: 'Log Out',
                    titleColor: Colors.redAccent,
                    iconColor: Colors.redAccent,
                    trailing: const SizedBox.shrink(),
                  ),
                ],
              ),

              const SizedBox(height: 48),
              const Center(
                child: Text(
                  'VISPASS v2.4.0-SECURE',
                  style: TextStyle(
                    color: Colors.grey,
                    fontSize: 13,
                    letterSpacing: 1.5,
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Text(
      title,
      style: const TextStyle(
        fontSize: 18,
        fontWeight: FontWeight.w700,
        color: Colors.white70,
      ),
    );
  }

  Widget _buildSettingsCard({required List<Widget> children}) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF1A1A1A),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(children: children),
    );
  }

  Widget _buildSettingsTile({
    required IconData icon,
    required String title,
    Color titleColor = Colors.white,
    Color iconColor = const Color(0xFF0df26c),
    Widget? trailing,
  }) {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      leading: Icon(icon, color: iconColor, size: 24),
      title: Text(
        title,
        style: TextStyle(
          fontWeight: FontWeight.w600,
          fontSize: 16,
          color: titleColor,
        ),
      ),
      trailing:
          trailing ??
          const Icon(Icons.chevron_right, color: Colors.grey, size: 20),
    );
  }

  Widget _buildDivider() {
    return const Divider(
      height: 1,
      thickness: 1,
      color: Colors.white10,
      indent: 64,
    );
  }
}
