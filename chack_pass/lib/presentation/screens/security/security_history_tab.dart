import 'package:flutter/material.dart';

class SecurityHistoryTab extends StatelessWidget {
  const SecurityHistoryTab({super.key});

  @override
  Widget build(BuildContext context) {
    // Stub history log representing SQLite data
    final history = [
      {'id': 'PASS-9823', 'time': '10:45 AM', 'status': 'Granted'},
      {'id': 'PASS-7712', 'time': '09:30 AM', 'status': 'Denied'},
      {'id': 'PASS-1029', 'time': '08:15 AM', 'status': 'Granted'},
      {'id': 'PASS-4421', 'time': 'Yesterday, 6:00 PM', 'status': 'Granted'},
    ];

    return Scaffold(
      backgroundColor: Colors.black, // Dark mode base
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Scan History',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Showing recent local scans. Unsynced: 2',
                style: TextStyle(color: Colors.grey, fontSize: 14),
              ),
              const SizedBox(height: 24),

              Expanded(
                child: ListView.separated(
                  itemCount: history.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final item = history[index];
                    final isGranted = item['status'] == 'Granted';

                    return Container(
                      decoration: BoxDecoration(
                        color: const Color(0xFF1A1A1A), // Dark surface
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: Colors.white10),
                      ),
                      child: ListTile(
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        leading: Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: isGranted
                                ? const Color(0xFF0df26c).withAlpha(20)
                                : Colors.redAccent.withAlpha(20),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            isGranted ? Icons.check_circle : Icons.cancel,
                            color: isGranted
                                ? const Color(0xFF0df26c)
                                : Colors.redAccent,
                          ),
                        ),
                        title: Text(
                          item['id']!,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        subtitle: Text(
                          'Scanned at ${item['time']}',
                          style: TextStyle(
                            color: Colors.grey[500],
                            fontSize: 12,
                          ),
                        ),
                        trailing: Icon(
                          Icons.cloud_upload_outlined,
                          color: index < 2
                              ? Colors.orangeAccent
                              : Colors.grey[700], // Mock unsynced
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
