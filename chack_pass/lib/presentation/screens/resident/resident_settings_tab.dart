import 'package:flutter/material.dart';

class ResidentSettingsTab extends StatelessWidget {
  const ResidentSettingsTab({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[50], // Match Stitch background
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
                  color: Color(0xFF1E293B),
                ),
              ),
              const SizedBox(height: 32),

              // Account Section
              _buildSectionHeader('Account'),
              const SizedBox(height: 16),
              _buildSettingsCard(
                children: [
                  _buildSettingsTile(
                    icon: Icons.person_outline,
                    title: 'Resident Profile',
                    subtitle: 'Edit personal details',
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.phone_outlined,
                    title: 'Phone Number',
                    subtitle: '+1 (555) 000-1234',
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.email_outlined,
                    title: 'Email Address',
                    subtitle: 'resident@vispass.com',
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
                    icon: Icons.fingerprint,
                    title: 'FaceID / TouchID',
                    trailing: Switch(
                      value: true,
                      onChanged: (v) {},
                      activeThumbColor: const Color(0xFF1152d4),
                    ),
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.lock_outline,
                    title: 'Change PIN',
                  ),
                ],
              ),

              const SizedBox(height: 32),

              // Preferences Section
              _buildSectionHeader('Preferences'),
              const SizedBox(height: 16),
              _buildSettingsCard(
                children: [
                  _buildSettingsTile(
                    icon: Icons.notifications_none,
                    title: 'Notifications',
                    trailing: const Icon(
                      Icons.chevron_right,
                      color: Colors.grey,
                    ),
                  ),
                  _buildDivider(),
                  _buildSettingsTile(
                    icon: Icons.help_outline,
                    title: 'Help & Support',
                    trailing: const Icon(
                      Icons.chevron_right,
                      color: Colors.grey,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 48),
              const Center(
                child: Text(
                  'VisPass Version 2.4.0 (Premium)',
                  style: TextStyle(color: Colors.grey, fontSize: 13),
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
        color: Color(0xFF1E293B),
      ),
    );
  }

  Widget _buildSettingsCard({required List<Widget> children}) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withAlpha(5),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(children: children),
    );
  }

  Widget _buildSettingsTile({
    required IconData icon,
    required String title,
    String? subtitle,
    Widget? trailing,
  }) {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      leading: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: const Color(0xFF1152d4).withAlpha(15),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Icon(icon, color: const Color(0xFF1152d4), size: 22),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontWeight: FontWeight.w600,
          fontSize: 16,
          color: Colors.black87,
        ),
      ),
      subtitle: subtitle != null
          ? Text(subtitle, style: TextStyle(color: Colors.grey[600]))
          : null,
      trailing:
          trailing ??
          const Icon(Icons.edit_outlined, color: Colors.grey, size: 20),
    );
  }

  Widget _buildDivider() {
    return Divider(
      height: 1,
      thickness: 1,
      color: Colors.grey[100],
      indent: 64,
    );
  }
}
