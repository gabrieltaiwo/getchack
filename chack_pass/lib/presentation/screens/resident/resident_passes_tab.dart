import 'package:flutter/material.dart';
import '../../../data/api_client.dart';
import '../pass_ready_screen.dart';
import '../../../domain/entities/pass_token.dart';

class ResidentPassesTab extends StatefulWidget {
  const ResidentPassesTab({super.key});

  @override
  State<ResidentPassesTab> createState() => _ResidentPassesTabState();
}

class _ResidentPassesTabState extends State<ResidentPassesTab> {
  bool _isLoading = true;
  List<dynamic> _passes = [];

  @override
  void initState() {
    super.initState();
    _fetchPasses();
  }

  Future<void> _fetchPasses() async {
    setState(() => _isLoading = true);
    try {
      final passes = await ApiClient().getPasses();
      setState(() {
        _passes = passes;
      });
    } catch (e) {
      debugPrint("Error fetching passes: $e");
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: Color(0xFFF9FAFB),
        body: Center(child: CircularProgressIndicator(color: Color(0xFF1152d4))),
      );
    }

    // Sort into active and expired
    // Active = no checkedInAt
    // Expired = checkedInAt is not null
    final activePasses = _passes.where((p) => p['checkedInAt'] == null).toList();
    final expiredPasses = _passes.where((p) => p['checkedInAt'] != null).toList();

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: Colors.grey[50], // Match Stitch background
        appBar: const PreferredSize(
          preferredSize: Size.fromHeight(50.0),
          child: SafeArea(
            child: Material(
              color: Colors.white,
              elevation: 0,
              child: TabBar(
                labelColor: Color(0xFF1152d4), // Stitch Accent
                unselectedLabelColor: Colors.grey,
                indicatorColor: Color(0xFF1152d4),
                indicatorWeight: 3,
                tabs: [
                  Tab(text: 'Active'),
                  Tab(text: 'Expired'),
                ],
              ),
            ),
          ),
        ),
        body: TabBarView(
          children: [
            // Active Passes View
            _PassListSegment(isActive: true, passes: activePasses, onRefresh: _fetchPasses),
            // Expired Passes View
            _PassListSegment(isActive: false, passes: expiredPasses, onRefresh: _fetchPasses),
          ],
        ),
      ),
    );
  }
}

class _PassListSegment extends StatelessWidget {
  final bool isActive;
  final List<dynamic> passes;
  final Future<void> Function() onRefresh;

  const _PassListSegment({required this.isActive, required this.passes, required this.onRefresh});

  @override
  Widget build(BuildContext context) {
    if (passes.isEmpty) {
      return RefreshIndicator(
        onRefresh: onRefresh,
        color: const Color(0xFF1152d4),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Container(
            height: MediaQuery.of(context).size.height * 0.5,
            alignment: Alignment.center,
            child: Text('No ${isActive ? 'active' : 'expired'} passes.'),
          ),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: onRefresh,
      color: const Color(0xFF1152d4),
      child: ListView.separated(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
        itemCount: passes.length,
        separatorBuilder: (_, _) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          final pass = passes[index];
          final dateStr = _formatDate(pass['visitDate']);
          
          return GestureDetector(
            onTap: () {
              if (isActive) {
                // View the active pass
                final token = PassToken(
                  id: pass['qrCode'],
                  guestName: pass['name'],
                  entryDate: DateTime.parse(pass['visitDate']),
                  contact: pass['phone'] ?? '',
                );
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => PassReadyScreen(token: token)),
                );
              }
            },
            child: Container(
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
              child: ListTile(
                contentPadding: const EdgeInsets.all(16),
                leading: Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    color: isActive
                        ? const Color(0xFF1152d4).withAlpha(20)
                        : Colors.grey[100],
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Center(
                    child: Icon(
                      isActive ? Icons.qr_code_scanner : Icons.qr_code,
                      color: isActive ? const Color(0xFF1152d4) : Colors.black54,
                    ),
                  ),
                ),
                title: Text(
                  pass['name'] ?? 'Unknown',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                    color: isActive ? Colors.black87 : Colors.grey[600],
                  ),
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 4.0),
                  child: Row(
                    children: [
                      Icon(
                        isActive ? Icons.check_circle : Icons.cancel,
                        size: 14,
                        color: isActive ? Colors.green : Colors.grey,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        isActive
                            ? 'Valid on $dateStr'
                            : 'Used/Expired',
                        style: TextStyle(color: Colors.grey[600], fontSize: 13),
                      ),
                    ],
                  ),
                ),
                trailing: isActive
                    ? const Icon(Icons.chevron_right, color: Colors.grey)
                    : null,
              ),
            ),
          );
        },
      ),
    );
  }

  String _formatDate(String? isoString) {
    if (isoString == null) return 'N/A';
    try {
      final date = DateTime.parse(isoString).toLocal();
      return '${date.day}/${date.month}/${date.year}';
    } catch (e) {
      return isoString;
    }
  }
}
