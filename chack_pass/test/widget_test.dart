import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:vis_pass/main.dart';

void main() {
  testWidgets('Role switching widget test', (WidgetTester tester) async {
    // Build our app and trigger a frame. Ensure it's wrapped in ProviderScope for Riverpod
    await tester.pumpWidget(const ProviderScope(child: MyApp()));

    // Verify that we start in the Resident role.
    expect(find.text('My Active Passes'), findsOneWidget);
    expect(find.text('Security Scanner'), findsNothing);

    // Tap the swap role icon.
    await tester.tap(find.byIcon(Icons.swap_horiz));
    await tester.pump();

    // Verify that the UI switched to the Security role.
    expect(find.text('Security Scanner'), findsOneWidget);
    expect(find.text('My Active Passes'), findsNothing);
  });
}
